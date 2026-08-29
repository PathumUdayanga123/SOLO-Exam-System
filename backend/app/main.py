import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes.routes import router as api_router

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SOLO Taxonomy Classification & XAI System API",
    description="Backend service for parsing exam papers and analyzing question cognitive levels.",
    version="1.0.0"
)

# CORS configuration to connect with Vite react dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to the frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the main router under /api
app.include_router(api_router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "project": "Automatic SOLO Taxonomy Classification and Explainable AI Analysis System",
        "role": "FastAPI REST Server",
        "docs_url": "/docs",
        "health_check": "/api/health"
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
