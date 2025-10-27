import requests
from fastapi import HTTPException

def get_commits(owner, repo, token=None, max_commits=50):
    """Fetch commit history from GitHub API"""
    api_url = f"https://api.github.com/repos/{owner}/{repo}/commits"
    headers = {"Authorization": f"token {token}"} if token else {}

    response = requests.get(api_url, headers=headers)

    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code,
            detail=f"GitHub API Error: {response.reason}",
        )

    commits_data = response.json()
    commits = [
        {
            "date": c["commit"]["author"]["date"],
            "author": c["commit"]["author"]["name"],
            "message": c["commit"]["message"],
            "url": c["html_url"],
        }
        for c in commits_data[:max_commits]
    ]
    return commits