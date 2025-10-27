from fastapi import APIRouter, HTTPException
from models.request_models import RepoRequest
import google.generativeai as genai
import os
from dotenv import load_dotenv

# ✅ Load environment variables
load_dotenv()

# ✅ Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyBLTuY7iBydFYNUWfQHQboZjGJNicplwl0")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-2.5-pro")

genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel(MODEL_NAME)

# ✅ Initialize FastAPI router
app = APIRouter()

@app.post("/summary_repo/")
async def summarize_repo(data: RepoRequest):
    """
    Given a GitHub repo URL, ask Gemini to summarize it directly.
    The summary includes:
    - What the repo is about
    - Flow / structure of repo
    - Tech stack used
    - Developer-friendly summary
    -Also While generating response Generate it directly dont write extra sentences ofCourse and all
    """
    try:
        repo_url = data.repo_url.strip()

        if not repo_url.startswith("http"):
            raise HTTPException(status_code=400, detail="Invalid GitHub URL")

        prompt = f"""
You are an expert software analyst.

Analyze the following GitHub repository based on its structure, documentation, and accessible files:

🔗 Repository URL: {repo_url}

Provide a short but meaningful summary including:

1. *What this repo is about* - main purpose or project description.  
2. *Flow / Structure* - explain the general flow or architecture (frontend/backend, modules, etc.) if detectable.  
3. *Tech Stack* – key languages, frameworks, and tools used.  
4. *Summary for Developers* – how a developer could understand or extend it.  
5. Do not give answer with "Here is your summary" just start proper flow.

Keep the summary concise, clear, and developer-friendly.
        """

        response = model.generate_content(prompt)
        summary = response.text or "No summary generated."

        return {"repo_url": repo_url, "summary": summary}

    except Exception as e:
        raise HTTPException(status_code=500,detail=str(e))