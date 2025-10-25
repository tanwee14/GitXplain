from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.graph_visualizer import router as graph_router
from routes.graph_rag import router as graph_rag_router  

# Import Neo4j driver from db
from db import driver

app = FastAPI(title="GitXplain + GraphRAG Backend", version="1.0.0")

# ------------------ CORS ------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------ ROUTES ------------------
# Graph visualizer routes
app.include_router(graph_router, prefix="/graph", tags=["Graph Visualizer"])

# GraphRAG routes (from your friend’s code)
app.include_router(graph_rag_router, prefix="/graph-rag", tags=["GraphRAG"])

# ------------------ TEST ROUTES ------------------
@app.get("/")
def home():
    return {"message": "Welcome to GitXplain + GraphRAG Backend 🚀"}

@app.on_event("shutdown")
def shutdown_event():
    driver.close()
    print("Neo4j driver closed.")

    
@app.get("/test-neo4j")
def test_neo4j():
    with driver.session() as session:
        result = session.run("RETURN 'Neo4j connection successful!' AS message")
        message = result.single()["message"]
        return {"message": message}
    



# from fastapi import FastAPI
# from fastapi.middleware.cors import CORSMiddleware
# from routes.graph_visualizer import router as graph_router

# app = FastAPI()

# # Enable CORS (Frontend–Backend connection)
# # app.add_middleware(
# #     CORSMiddleware,
# #     allow_origins=["*"],  # change to ["http://localhost:5173"] later for safety
# #     allow_credentials=True,
# #     allow_methods=["*"],
# #     allow_headers=["*"],
# # )


# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],  # not just "*"
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )


# # --- ROUTE REGISTRATION ---
# app.include_router(graph_router, prefix="/graph", tags=["Graph Visualizer"])

# # Example home route
# @app.get("/")
# def home():
#     return {"message": "Welcome to GitXplain Backend API 🚀"}
