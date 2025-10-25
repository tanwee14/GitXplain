from sentence_transformers import SentenceTransformer
def generate_embeddings_for_chunks(chunks, model_name="sentence-transformers/all-mpnet-base-v2"):
    """
    Generate embeddings for each code chunk using a SentenceTransformer model.
    Adds 'embedding' key to each chunk dictionary.
    """
    model = SentenceTransformer(model_name)

    for chunk in chunks:
        code_text = chunk.get("code", "")
        # Generate embedding as a list of floats
        embedding = model.encode(code_text).tolist()
        chunk["embedding"] = embedding

    print(f"✅ Generated embeddings for {len(chunks)} chunks.")
    return chunks
