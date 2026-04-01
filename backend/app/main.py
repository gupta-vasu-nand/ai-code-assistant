from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import sys

from .core.config import settings
from .core.logger import get_logger
from .core.exception_handler import setup_exception_handlers
from .core.middleware import setup_middleware
from .api.routes import chat, ingest, health

# Initialize logger
logger = get_logger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events"""
    # Startup
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    logger.info(f"Debug mode: {settings.DEBUG}")
    logger.info(f"API prefix: {settings.API_PREFIX}")
    logger.info(f"Gemini Embedding Model: {settings.GEMINI_EMBEDDING_MODEL}")
    yield
    # Shutdown
    logger.info(f"Shutting down {settings.APP_NAME}")

# Create FastAPI app with lifespan
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
    lifespan=lifespan
)

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup global handlers
setup_exception_handlers(app)
setup_middleware(app)

# Include routers
app.include_router(chat.router, prefix=settings.API_PREFIX)
app.include_router(ingest.router, prefix=settings.API_PREFIX)
app.include_router(health.router, prefix=settings.API_PREFIX)

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs" if settings.DEBUG else None
    }

if __name__ == "__main__":
    import uvicorn
    
    # Disable auto-reload if it's causing issues
    use_reload = settings.DEBUG and False  # Temporarily disable auto-reload
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=use_reload,
        log_level=settings.LOG_LEVEL.lower()
    )