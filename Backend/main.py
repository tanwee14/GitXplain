from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.graph_visualizer import router as graph_router

app = FastAPI()

# Enable CORS (Frontend–Backend connection)
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],  # change to ["http://localhost:5173"] later for safety
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],  # not just "*"
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- ROUTE REGISTRATION ---
app.include_router(graph_router, prefix="/graph", tags=["Graph Visualizer"])

# Example home route
@app.get("/")
def home():
    return {"message": "Welcome to GitXplain Backend API 🚀"}
