from fastapi import APIRouter
from typing import Dict, Any

from ...models.response import HealthResponse
from ...core.config import settings
from ...services.vector_store import VectorStore
from ...core.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/health", tags=["health"])

@router.get("/", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """
    Health check endpoint
    """
    try:
        # Check vector store health
        vector_store = VectorStore()
        stats = vector_store.get_stats()
        
        services_status = {
            "vector_store": stats['total_vectors'] > 0,
            "llm": True,  # We'll check on demand
            "embedding": True  # We'll check on demand
        }
        
        logger.info("Health check passed")
        
        return HealthResponse(
            status="healthy",
            version=settings.APP_VERSION,
            services=services_status
        )
        
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return HealthResponse(
            status="unhealthy",
            version=settings.APP_VERSION,
            services={
                "vector_store": False,
                "llm": False,
                "embedding": False
            }
        )