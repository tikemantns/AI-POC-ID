from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Import routers
from app.routers import apartment_router
from app.tools import browser_tool


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup/shutdown"""
    # Startup
    print("🚀 AI Service starting up...")
    print(f"📝 GEMINI_API_KEY configured: {'✅' if os.getenv('GEMINI_API_KEY') else '❌'}")
    yield
    # Shutdown
    print("🛑 AI Service shutting down...")
    await browser_tool.close()


app = FastAPI(
    title="RKID AI Design Service",
    description="AI-powered design recommendations using Google Gemini",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {
        "service": "RKID AI Design Service",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    gemini_configured = bool(os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_API_KEY") != "stub")
    return {
        "status": "healthy",
        "gemini_configured": gemini_configured
    }


# Include routers
app.include_router(apartment_router.router, prefix="/api", tags=["apartments"])
