from fastapi import APIRouter, HTTPException, Depends
from typing import Dict, Any

from ...models.request import IngestRequest, IngestResponse
from ...services.ingestion_service import IngestionService
from ...core.logger import get_logger
from ...core.exceptions import IngestionException

logger = get_logger(__name__)
router = APIRouter(prefix="/ingest", tags=["ingestion"])

# Dependency to get ingestion service
async def get_ingestion_service() -> IngestionService:
    return IngestionService()

@router.post("/", response_model=IngestResponse)
async def ingest_code(
    request: IngestRequest,
    ingestion_service: IngestionService = Depends(get_ingestion_service)
) -> IngestResponse:
    """
    Ingest code files or repository into the vector store
    """
    try:
        logger.info("Ingestion request received")
        
        if request.files:
            result = await ingestion_service.ingest_files(request.files)
        elif request.repo_path:
            result = await ingestion_service.ingest_repository(request.repo_path)
        else:
            raise HTTPException(status_code=400, detail="No source provided")
        
        response = IngestResponse(
            success=True,
            message=f"Successfully ingested {result['files_processed']} files",
            files_processed=result['files_processed'],
            chunks_created=result['chunks_created']
        )
        
        logger.info(f"Ingestion completed: {response}")
        return response
        
    except IngestionException as e:
        logger.error(f"Ingestion error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error in ingestion: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")