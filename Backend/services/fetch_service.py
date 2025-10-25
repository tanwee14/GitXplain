# import os
# import subprocess
# from git import Repo
# def clone_repo(repo_url: str, clone_dir: str = "repo"):
#     if not os.path.exists(clone_dir):
#         Repo.clone_from(repo_url, clone_dir)
#     return clone_dir


import os
import shutil
from git import Repo

def clone_repo(repo_url: str, clone_dir: str = None):
    """
    Clones a git repo into a unique folder.
    If clone_dir is None, a unique folder is created automatically.
    """
    if clone_dir is None:
        import uuid
        clone_dir = f"repo_{uuid.uuid4().hex}"

    # Delete folder if it exists (safety)
    if os.path.exists(clone_dir):
        shutil.rmtree(clone_dir)

    # Clone repo
    Repo.clone_from(repo_url, clone_dir)
    return clone_dir
