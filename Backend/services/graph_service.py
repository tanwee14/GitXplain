from neo4j import GraphDatabase
from typing import List, Dict
import json
from  db import driver

def store_embeddings_in_neo4j(chunks):
    """
    Store the 'embedding' vector for each Chunk node in Neo4j.
    Assumes chunk nodes already exist with id = file_path:function_name.
    """
    #driver = GraphDatabase.driver(uri, auth=(user, password))

    with driver.session() as session:
        for chunk in chunks:
            chunk_id = f"{chunk['file_path']}:{chunk['function_name']}"
            embedding = chunk.get("embedding", [])
            if embedding:  # skip if embedding not generated
                session.run(
                    """
                    MATCH (c:Chunk {id: $chunk_id})
                    SET c.embedding = $embedding
                    """,
                    chunk_id=chunk_id,
                    embedding=embedding
                )
    # driver.close()
    print(f"✅ Stored embeddings in Neo4j for {len(chunks)} chunks.")

# ----------------------------
# Neo4j ingestion (fixed)
# ----------------------------
def build_neo4j_graph( chunks: List[Dict], files_info: Dict[str, Dict]):
    # driver = GraphDatabase.driver(uri, auth=(user, password))
    # driver.verify_connectivity()

    # create uniqueness constraints (idempotent)
    with driver.session() as session:
        session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (f:File) REQUIRE f.path IS UNIQUE")
        session.run("CREATE CONSTRAINT IF NOT EXISTS FOR (c:Chunk) REQUIRE c.id IS UNIQUE")

    def _tx_create_file_and_chunk(tx, file_path, file_props, chunk):
        # Serialize dicts/lists to JSON for safe storage
        imports_json = json.dumps(file_props.get("imports", []))
        exports_json = json.dumps(file_props.get("exports", []))
        called_json = json.dumps(chunk.get("called_functions", []))
        unresolved_json = json.dumps(chunk.get("unresolved_calls", []))
        referenced_json = json.dumps(chunk.get("referenced_files", []))

        # Merge file
        tx.run(
            """
            MERGE (f:File {path: $path})
            SET f.imports = $imports,
                f.exports = $exports
            """,
            path=file_path,
            imports=imports_json,
            exports=exports_json
        )

        # Merge chunk
        chunk_id = f"{chunk['file_path']}:{chunk['function_name']}"
        tx.run(
            """
            MERGE (c:Chunk {id: $cid})
            SET c.function_name = $fn,
                c.file_path = $file_path,
                c.code = $code,
                c.called_functions = $called,
                c.unresolved_calls = $unresolved,
                c.referenced_files = $referenced
            """,
            cid=chunk_id,
            fn=chunk["function_name"],
            file_path=chunk["file_path"],
            code=chunk.get("code", ""),
            called=called_json,
            unresolved=unresolved_json,
            referenced=referenced_json
        )

        # File -> Chunk relationship
        tx.run(
            """
            MATCH (f:File {path: $path}), (c:Chunk {id: $cid})
            MERGE (f)-[:CONTAINS]->(c)
            """,
            path=file_path,
            cid=chunk_id
        )

    def _tx_create_calls_relationships(tx, caller_chunk, resolved_calls):
        caller_id = f"{caller_chunk['file_path']}:{caller_chunk['function_name']}"
        for rc in resolved_calls:
            fn_called = rc["function"]
            target_files = rc.get("target_files", [])
            for tf in target_files:
                target_chunk_id = f"{tf}:{fn_called.split('.')[-1]}"
                tx.run(
                    """
                    MATCH (caller:Chunk {id: $caller_id})
                    MERGE (target:Chunk {id: $target_id})
                    MERGE (caller)-[:CALLS]->(target)
                    """,
                    caller_id=caller_id,
                    target_id=target_chunk_id
                )
                # Connect to file node
                tx.run(
                    """
                    MATCH (tfile:File {path: $tfile_path}), (target:Chunk {id: $target_id})
                    MERGE (tfile)-[:CONTAINS]->(target)
                    """,
                    tfile_path=tf,
                    target_id=target_chunk_id
                )

    def _tx_create_unresolved_file_refs(tx, caller_chunk):
        caller_id = f"{caller_chunk['file_path']}:{caller_chunk['function_name']}"
        for rf in caller_chunk.get("referenced_files", []):
            tx.run(
                """
                MATCH (caller:Chunk {id: $caller_id}), (f:File {path: $fpath})
                MERGE (caller)-[:REFERENCES_FILE]->(f)
                """,
                caller_id=caller_id,
                fpath=rf
            )

    # ---- execute transactions ----
    with driver.session() as session:
        # 1) files and chunks
        for file_path, info in files_info.items():
            file_chunks = [c for c in chunks if c["file_path"] == file_path]
            for chunk in file_chunks:
                session.execute_write(_tx_create_file_and_chunk, file_path, info, chunk)

        # 2) relationships
        for chunk in chunks:
            session.execute_write(_tx_create_calls_relationships, chunk, chunk.get("resolved_calls", []))
            session.execute_write(_tx_create_unresolved_file_refs, chunk)

    # driver.close()
    print("✅ Neo4j graph build complete.")