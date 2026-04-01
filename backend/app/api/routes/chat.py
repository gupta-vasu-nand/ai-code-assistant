from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any
import time

from ...models.request import ChatRequest
from ...models.response import ChatResponse, SourceReference
from ...services.rag_pipeline import RAGPipeline
from ...core.logger import get_logger
from ...core.exceptions import LLMException

logger = get_logger(__name__)
router = APIRouter(prefix="/chat", tags=["chat"])

# Dependency to get RAG pipeline
async def get_rag_pipeline() -> RAGPipeline:
    return RAGPipeline()

@router.post("/", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    rag_pipeline: RAGPipeline = Depends(get_rag_pipeline)
) -> ChatResponse:
    """
    Process a chat query about the codebase
    """
    start_time = time.time()
    
    try:
        logger.info(f"Chat request received: {request.query[:100]}...")
        
        # Process through RAG pipeline
        result = await rag_pipeline.process_query(request.query)
        
        # Create response
        response = ChatResponse(
            success=True,
            answer=result['answer'],
            sources=[
                SourceReference(
                    file_path=source['file_path'],
                    content=source['content'],
                    relevance_score=source['relevance_score']
                )
                for source in result.get('sources', [])
            ],
            conversation_id=request.conversation_id,
            processing_time_ms=result.get('processing_time_ms', 0)
        )
        
        logger.info(f"Chat response sent in {response.processing_time_ms:.2f}ms")
        return response
        
    except LLMException as e:
        logger.error(f"LLM error in chat: {str(e)}")
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error in chat: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")