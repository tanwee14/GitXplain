from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
import os
import json
import google.generativeai as genai
import requests

router = APIRouter()

# ✅ Load environment variables
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-pro")

genai.configure(api_key=GEMINI_API_KEY)

class RepoURLRequest(BaseModel):
    repo_url: str

@router.post("/generate-readme")
async def generate_readme(request: RepoURLRequest):
    try:
        # -----------------------------
        # 1️⃣ Extract repo details
        # -----------------------------
        repo_url = request.repo_url.strip()
        if not repo_url.startswith("https://github.com/"):
            raise HTTPException(status_code=400, detail="Invalid GitHub repository URL.")
        
        parts = repo_url.replace("https://github.com/", "").split("/")
        if len(parts) < 2:
            raise HTTPException(status_code=400, detail="Invalid GitHub repository URL.")
        
        owner, repo = parts[0], parts[1].replace(".git", "")
        api_url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/main?recursive=1"

        # -----------------------------
        # 2️⃣ Fetch directory structure from GitHub
        # -----------------------------
        dir_response = requests.get(api_url)
        if dir_response.status_code != 200:
            raise HTTPException(status_code=dir_response.status_code, detail=f"Failed to fetch directory data: {dir_response.text}")

        dir_data = dir_response.json()
        tree = dir_data.get("tree", [])
        if not tree:
            raise HTTPException(status_code=404, detail="No directory structure found for this repository.")

        # Create a human-readable folder tree
        directory_tree = []
        for item in tree:
            path = item.get("path", "")
            directory_tree.append(path)

        # -----------------------------
        # 3️⃣ Load local code chunks
        # -----------------------------
        json_path = "code_chunks_preview.json"
        if not os.path.exists(json_path):
            raise HTTPException(status_code=404, detail="Code chunks file not found. Please run /process-repo first.")

        with open(json_path, "r", encoding="utf-8") as f:
            chunk_data = json.load(f)
            chunks = chunk_data.get("chunks", [])
            if not chunks:
                raise HTTPException(status_code=400, detail="No code chunks found for README generation.")

        # -----------------------------
        # 4️⃣ Prepare data for Gemini
        # -----------------------------
        combined_code = "\n\n".join([chunk.get("code", "") for chunk in chunks[:50]])

        prompt = f"""
        You are a professional technical writer.
        Create a detailed, beginner-friendly README.md file for the GitHub repository "{repo}".
        Make sure the language is easy. Do not write text like "Here is your Readme.md" directly give readme file.
        --- DIRECTORY STRUCTURE ---
        {json.dumps(directory_tree[:100], indent=2)}  # limit to first 100 paths for readability

        --- CODE SNIPPETS ---
        {combined_code[:15000]}

        The README must include:
        1. Project Overview
        2. Key Features
        3. Folder/File Structure
        4. Setup Instructions
        5. How to Run
        6. Example Usage
        7. Tech Stack
        8. Contribution Guidelines
        9. License Section

        Format everything nicely in Markdown.
        """

        # -----------------------------
        # 5️⃣ Generate README with Gemini
        # -----------------------------
        model = genai.GenerativeModel(GEMINI_MODEL)
        response = model.generate_content(prompt)
        readme_text = response.text.strip()

        # -----------------------------
        # 6️⃣ Save the README
        # -----------------------------
        readme_path = f"README_{repo}.md"
        with open(readme_path, "w", encoding="utf-8") as f:
            f.write(readme_text)

        return {
            "repo": repo,
            "readme": readme_text,
            "directory_count": len(directory_tree),
            "file_saved": readme_path
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
