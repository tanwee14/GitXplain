from fastapi import APIRouter, HTTPException, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel # Import BaseModel
import tempfile
import subprocess
import os
import shutil
import stat # Import stat for file permissions

router = APIRouter()

# --- Helper Function to Build the File Tree ---
def build_file_tree(directory, repo_root):
    """
    Recursively builds a tree structure for the given directory.
    """
    tree = []
    # Ignore the .git directory explicitly at the start if necessary
    # Although the loop below also skips it.
    
    try:
        for entry in os.listdir(directory):
            # Full path of the current entry
            full_path = os.path.join(directory, entry)
            # Relative path from the repo root
            relative_path = os.path.relpath(full_path, repo_root)

            # Ignore .git folder contents
            if ".git" in full_path.split(os.sep):
                 continue
            
            # --- Check if it's a symbolic link and ignore if broken ---
            # This can prevent errors if cloning resulted in broken links
            if os.path.islink(full_path) and not os.path.exists(full_path):
                 print(f"Skipping broken symbolic link: {relative_path}")
                 continue
            # --- End Symbolic Link Check ---

            if os.path.isdir(full_path):
                # It's a directory, recurse
                children = build_file_tree(full_path, repo_root)
                # Only add directory if it's not empty (optional, keeps tree cleaner)
                # if children: 
                tree.append({
                    "id": relative_path.replace("\\", "/"), # Use forward slashes for consistency
                    "name": entry,
                    "type": "directory",
                    "children": children
                })
            else:
                # It's a file
                tree.append({
                    "id": relative_path.replace("\\", "/"), # Use forward slashes for consistency
                    "name": entry,
                    "type": "file"
                })
    except OSError as e:
        # Handle cases like permission denied
        print(f"Could not scan directory {directory}: {e}")
        pass # Skip this directory/file

    # Sort entries: directories first, then files, both alphabetically
    tree.sort(key=lambda x: (x['type'] != 'directory', x['name']))
    return tree

# --- Pydantic Model for JSON Request Body ---
class RepoRequest(BaseModel):
    repo_path: str # Changed from repo_url to repo_path as in your provided code

# --- API Route ---
@router.post("/analyze-repo/") # Changed route path
async def analyze_repo(request: RepoRequest): # Changed to accept RepoRequest model
    """
    Clones a GitHub repo (URL provided in JSON body field 'repo_path')
    and returns its complete file and directory structure as a JSON tree.
    """
    repo_url = request.repo_path # Extract URL from the request body

    if "github.com" not in repo_url:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid GitHub URL")

    temp_dir = tempfile.mkdtemp()
    repo_path_on_disk = "" # Keep track of the actual clone path for cleanup
    try:
        # Extract owner/repo from URL
        parts = repo_url.rstrip("/").split("/")
        if len(parts) < 2:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not parse GitHub URL")
        
        owner, repo = parts[-2], parts[-1]
        
        # Clean repo name (e.g., if it ends with .git)
        if repo.endswith(".git"):
            repo = repo[:-4]
            
        repo_path_on_disk = os.path.join(temp_dir, repo) # Store the path for cleanup
        
        # --- Clone the repository ---
        git_command = [
            "git", "clone", 
            "--depth", "1", # Shallow clone for speed
            "--no-checkout", # Don't checkout files initially
            repo_url, 
            repo_path_on_disk
        ]
        clone_process = subprocess.run(
            git_command, 
            check=False, # Don't raise exception immediately
            capture_output=True, text=True, timeout=120 # Add a timeout (e.g., 2 minutes)
        )

        if clone_process.returncode != 0:
             print(f"Git Clone Error: {clone_process.stderr}")
             raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to clone repository: {clone_process.stderr}")
        
        # --- Sparse checkout setup to get only the file list ---
        # This is much faster for large repos than cloning everything
        git_sparse_checkout_init = ["git", "sparse-checkout", "init", "--cone"]
        subprocess.run(git_sparse_checkout_init, cwd=repo_path_on_disk, check=True, capture_output=True, text=True)

        # List all files tracked by git in the default branch
        git_ls_tree = ["git", "ls-tree", "-r", "--name-only", "HEAD"]
        ls_tree_process = subprocess.run(git_ls_tree, cwd=repo_path_on_disk, check=True, capture_output=True, text=True)
        
        all_files = ls_tree_process.stdout.strip().split('\n')
        
        # Build the tree structure from the file list
        file_tree_root = {"name": repo, "type": "directory", "children": []}
        tree_nodes = {repo: file_tree_root} # Store nodes to build hierarchy

        for file_path in all_files:
            path_parts = file_path.split('/')
            current_level = file_tree_root["children"]
            current_path_id_base = repo # Base for id generation
            
            for i, part in enumerate(path_parts):
                current_path_id = f"{current_path_id_base}/{part}" if current_path_id_base else part
                
                # Check if it's the last part (a file)
                if i == len(path_parts) - 1:
                    current_level.append({"id": current_path_id, "name": part, "type": "file"})
                else:
                    # It's a directory
                    # Find or create the directory node
                    dir_node = next((node for node in current_level if node["name"] == part and node["type"] == "directory"), None)
                    if not dir_node:
                        dir_node = {"id": current_path_id, "name": part, "type": "directory", "children": []}
                        current_level.append(dir_node)
                    
                    # Move to the next level
                    current_level = dir_node["children"]
                    current_path_id_base = current_path_id # Update base path for next iteration


        # --- Sort the tree recursively ---
        def sort_tree(node):
            if node.get("type") == "directory" and node.get("children"):
                node["children"].sort(key=lambda x: (x['type'] != 'directory', x['name']))
                for child in node["children"]:
                    sort_tree(child)

        sort_tree(file_tree_root)
        # --- End Sort ---

        # Return the structure starting from the repo name
        return JSONResponse(content=file_tree_root)

    except subprocess.TimeoutExpired:
        print("Git operation timed out.")
        raise HTTPException(status_code=status.HTTP_504_GATEWAY_TIMEOUT, detail="Repository cloning timed out.")
    except subprocess.CalledProcessError as e:
        print(f"Git Command Error: {e.stderr}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed during git operation: {e.stderr}")
    except HTTPException as e:
        # Re-raise HTTPExceptions directly
        raise e
    except Exception as e:
        print(f"Unexpected Error: {e}")
        # Log the full exception traceback here in a real application
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"An unexpected error occurred: {str(e)}")
    finally:
        # --- CRITICAL: Robust cleanup ---
        if os.path.exists(temp_dir):
            # Define the error handler function for shutil.rmtree
            def remove_readonly_onerror(func, path, exc_info):
                 """
                 Error handler for shutil.rmtree.

                 If the error is due to an access error (read only file)
                 it attempts to add write permission and then retries.

                 If the error is for another reason it re-raises the error.
                 
                 Usage: shutil.rmtree(path, onerror=remove_readonly_onerror)
                 """
                 # Is the error an access error?
                 if not os.access(path, os.W_OK):
                     os.chmod(path, stat.S_IWUSR)
                     func(path)
                 else:
                     # Re-raise the error if it's not a permission issue
                     # Note: exc_info contains exception type, value, and traceback
                     # You might want to log this information
                     print(f"Error removing {path}: {exc_info[1]}")
                     # Re-raising the original exception might be better depending on context
                     # raise exc_info[1] 


            # Attempt to remove the directory, using the handler for permission errors
            try:
                shutil.rmtree(temp_dir, onerror=remove_readonly_onerror)
                # print(f"Successfully cleaned up temp directory: {temp_dir}")
            except Exception as cleanup_exc:
                # Log error if cleanup fails for reasons other than permissions
                print(f"Failed to clean up temporary directory {temp_dir}: {cleanup_exc}")
        # --- End Cleanup ---

