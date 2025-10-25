from pydantic import BaseModel

class RepoRequest(BaseModel):
    repo_url: str

class QueryRequest(BaseModel):
    query: str
    top_k: int = 5




