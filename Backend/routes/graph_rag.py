from fastapi import APIRouter, HTTPException
from models.request_models import RepoRequest, QueryRequest
import json
from services import fetch_service, chunk_service, embed_service, graph_service, llm_service
import uuid

router = APIRouter()

@router.post("/process-repo")
async def process_repo(request: RepoRequest):
    """
    Handles full pipeline:
    1. Clone the repo
    2. Extract and resolve code chunks
    3. Save chunks preview
    4. Build Neo4j graph
    5. Generate embeddings
    6. Store embeddings in Neo4j
    """

    # 1️⃣ Clone repository
    # repo_dir = fetch_service.clone_repo(request.repo_url)
    unique_folder = f"repo_{uuid.uuid4().hex}"
    repo_dir = fetch_service.clone_repo(request.repo_url, clone_dir=unique_folder)


    # 2️⃣ Extract chunks
    chunks, files_info = chunk_service.extract_repo_info(repo_dir)
    chunks = chunk_service.resolve_dependencies(chunks, files_info)
    print(chunks)
    # Save intermediate data
    with open("code_chunks_preview.json", "w", encoding="utf-8") as f:
        json.dump({"chunks": chunks, "files_info": files_info}, f, indent=2)
    print("💾 Preview JSON saved as code_chunks_preview.json (includes resolved calls)")

    # 3️⃣ Build Graph in Neo4j
    graph_service.build_neo4j_graph(chunks=chunks, files_info=files_info)

    # 4️⃣ Generate embeddings
    CHUNKS_JSON = "code_chunks_preview.json"
    with open(CHUNKS_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)
        chunks = data["chunks"]
    embed_service.generate_embeddings_for_chunks(chunks)

    # 5️⃣ Store embeddings in Neo4j
    graph_service.store_embeddings_in_neo4j(chunks)

    return {"status": "✅ Repo processed successfully", "chunks": len(chunks)}


# Optional: Query endpoint
@router.post("/query")
def query_codebase(request: QueryRequest):
    """
    Query the codebase using Neo4j + LLM for code understanding.
    """
    from services.llm_service import answer_query  # lazy import to avoid circular imports
    response = answer_query(request.query, top_k=request.top_k)
    return response
