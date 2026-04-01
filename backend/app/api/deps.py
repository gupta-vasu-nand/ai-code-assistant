from typing import AsyncGenerator
from fastapi import Request
from ..services.rag_pipeline import RAGPipeline
from ..services.ingestion_service import IngestionService
from ..core.logger import get_logger

logger = get_logger(__name__)

async def get_request_id(request: Request) -> str:
    """Get request ID from middleware"""
    return getattr(request.state, 'request_id', 'unknown')

async def get_rag_pipeline() -> RAGPipeline:
    """Get RAG pipeline instance"""
    return RAGPipeline()

async def get_ingestion_service() -> IngestionService:
    """Get ingestion service instance"""
    return IngestionService()