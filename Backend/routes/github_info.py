# # github_info.py
# import re
# import requests
# from fastapi import APIRouter, HTTPException, Request

# router = APIRouter()

# # Extract owner/repo from GitHub URL
# def extract_owner_repo(url: str):
#     pattern = r"github\.com/([^/]+)/([^/]+)"
#     match = re.search(pattern, url)
#     if match:
#         return match.group(1), match.group(2)
#     else:
#         raise HTTPException(status_code=400, detail="Invalid GitHub URL")

# # Route to fetch GitHub data using POST JSON body
# @router.post("/fetch_repo")
# async def fetch_github_data(request: Request):
#     print("✅ Route called")
    

#     body = await request.json()
#     print("Body received:", body)
#     repo_url = body.get("repo_path")  # expecting {"repo_path": "https://github.com/owner/repo"}
    
#     if not repo_url:
#         raise HTTPException(status_code=400, detail="repo_path not provided in request body")

#     owner, repo = extract_owner_repo(repo_url)
#     repo_api_url = f"https://api.github.com/repos/{owner}/{repo}"

#     # Fetch main repo info
#     repo_response = requests.get(repo_api_url)
#     print("GitHub status:", repo_response.status_code)
#     print("GitHub response:", repo_response.text)
#     if repo_response.status_code != 200:
#         raise HTTPException(status_code=repo_response.status_code, detail="Error fetching repository data")

#     repo_data = repo_response.json()

#     # Fetch contributors
#     contributors_response = requests.get(repo_data["contributors_url"])
#     contributors_data = contributors_response.json()

#     # Fetch languages
#     languages_response = requests.get(repo_data["languages_url"])
#     languages_data = languages_response.json()

#     # Format data as JSON
#     output = {
#         "repository": repo_data["full_name"],
#         "owner": repo_data["owner"]["login"],
#         "stars": repo_data["stargazers_count"],
#         "forks": repo_data["forks_count"],
#         "open_issues": repo_data["open_issues_count"],
#         "description": repo_data["description"],
#         "created_at": repo_data["created_at"],
#         "updated_at": repo_data["updated_at"],
#         "top_contributors": [
#             {"name": c["login"], "contributions": c["contributions"]}
#             for c in contributors_data[:5]
#         ],
#         "languages": languages_data
#     }

#     return output

import re
import requests
import os
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, Request

# Load environment variables
load_dotenv()

router = APIRouter()

# Extract owner/repo from GitHub URL
def extract_owner_repo(url: str):
    pattern = r"github\.com/([^/]+)/([^/]+)"
    match = re.search(pattern, url)
    if match:
        return match.group(1), match.group(2)
    else:
        raise HTTPException(status_code=400, detail="Invalid GitHub URL")

@router.post("/fetch_repo")
async def fetch_github_data(request: Request):
    print("✅ Route called")

    body = await request.json()
    print("Body received:", body)
    repo_url = body.get("repo_path")

    if not repo_url:
        raise HTTPException(status_code=400, detail="repo_path not provided in request body")

    owner, repo = extract_owner_repo(repo_url)
    repo_api_url = f"https://api.github.com/repos/{owner}/{repo}"

    # Prepare headers
    GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
    headers = {"User-Agent": "FastAPI-App"}
    if GITHUB_TOKEN:
        headers["Authorization"] = f"token {GITHUB_TOKEN}"

    # Fetch main repo info
    repo_response = requests.get(repo_api_url, headers=headers)
    print("GitHub status:", repo_response.status_code)
    if repo_response.status_code != 200:
        print("GitHub response:", repo_response.text)
        raise HTTPException(status_code=repo_response.status_code, detail="Error fetching repository data")

    repo_data = repo_response.json()

    # Fetch contributors
    contributors_response = requests.get(repo_data["contributors_url"], headers=headers)
    contributors_data = contributors_response.json()

    # Fetch languages
    languages_response = requests.get(repo_data["languages_url"], headers=headers)
    languages_data = languages_response.json()

    # Format data as JSON
    output = {
        "repository": repo_data["full_name"],
        "owner": repo_data["owner"]["login"],
        "stars": repo_data["stargazers_count"],
        "forks": repo_data["forks_count"],
        "open_issues": repo_data["open_issues_count"],
        "description": repo_data["description"],
        "created_at": repo_data["created_at"],
        "updated_at": repo_data["updated_at"],
        "top_contributors": [
            {"name": c["login"], "contributions": c["contributions"]}
            for c in contributors_data[:5]
        ],
        "languages": languages_data
    }

    return output
