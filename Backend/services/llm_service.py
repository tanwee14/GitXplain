# services/llm_service.py

import google.generativeai as genai
from sentence_transformers import SentenceTransformer
#from services.retrieve_service import retrieve_chunks
from db import driver
# Load API key & model details from environment
import os







GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-2.5-pro")

genai.configure(api_key=GEMINI_API_KEY)


def embed_text(text: str, model_name="sentence-transformers/all-mpnet-base-v2"):
    """
    Generate embedding for input text using SentenceTransformer.
    """
    model = SentenceTransformer(model_name)
    embedding = model.encode(text)
    return embedding.tolist()


def answer_query(user_query: str, top_k: int = 5):
    """
    Answer user query using Gemini LLM based on top retrieved code chunks.
    """
    # Step 1: Generate query embedding
    query_emb = embed_text(user_query)

    # Step 2: Retrieve code chunks using Neo4j graph
    context_chunks = retrieve_chunks(query_emb, top_k=top_k)

    # Step 3: Combine code context
    context_text = "\n\n".join([c["code"] for c in context_chunks])

    # Step 4: Prepare LLM prompt
    prompt = f"""
You are an advanced AI assistant. Use ONLY the context provided from the codebase chunks to answer the question.
Do NOT hallucinate. If the context does not fully contain the answer, respond with "Not enough information in context".
The answer should be in a paragraph format. Do not give function-wise output; give a proper structured answer
consisting of bullet points, paragraphs, and function names — in simple, clear English.

### CONTEXT:
{context_text}

### USER QUERY:
{user_query}
"""

    # Step 5: Get Gemini LLM response
    response = genai.GenerativeModel(MODEL_NAME).generate_content(prompt)

    return {
        "query": user_query,
        "response": response.text,
        "context_chunks": context_chunks
    }


def retrieve_chunks(query_embedding, top_k=5, expand_calls=True):
    """
    Retrieve top-K relevant code chunks based on cosine similarity of embeddings.
    Optionally expand via CALLS relationships.
    """
    query = """
    MATCH (c:Chunk)
    WHERE c.embedding IS NOT NULL
    WITH c, gds.similarity.cosine(c.embedding, $query_emb) AS score
    ORDER BY score DESC
    LIMIT $top_k
    RETURN c.id AS id, c.code AS code, c.function_name AS fn, c.file_path AS file
    """

    with driver.session() as session:
        result = session.run(query, query_emb=query_embedding, top_k=top_k)
        top_chunks = [record.data() for record in result]

        if expand_calls:
            expanded = []
            for chunk in top_chunks:
                call_query = """
                MATCH (c:Chunk {id: $chunk_id})-[:CALLS*0..2]->(related:Chunk)
                RETURN collect(related.code) AS related_code
                """
                related_result = session.run(call_query, chunk_id=chunk["id"])
                related_code = related_result.single()["related_code"] or []
                chunk["code"] += "\n\n" + "\n\n".join(related_code)
                expanded.append(chunk)

            return expanded

        return top_chunks
