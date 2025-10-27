from fastapi import APIRouter, HTTPException
from models.request_models import RepoR
from services.github_services import get_commits
from urllib.parse import urlparse

def extract_repo_details(url: str):
    """Extracts owner and repo name from GitHub URL"""
    try:
        parts = urlparse(url).path.strip("/").split("/")
        return parts[0], parts[1]
    except Exception:
        return None, None

router = APIRouter(prefix="/timeline", tags=["Timeline"])


@router.post("/t")
def get_repo_timeline(request: RepoR):
    """Fetch commit timeline for a GitHub repository"""
    owner, repo = extract_repo_details(request.repo_url)

    if not owner or not repo:
        raise HTTPException(status_code=400, detail="Invalid GitHub repository URL.")

    commits = get_commits(owner, repo, request.token, request.max_commits)

    return {
        "repository": f"{owner}/{repo}",
        "total_commits": len(commits),
        "commits": commits,
    }
