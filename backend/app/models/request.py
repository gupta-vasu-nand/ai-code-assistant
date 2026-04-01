from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime

class ChatRequest(BaseModel):
    """Request model for chat endpoint"""
    
    query: str = Field(..., min_length=1, max_length=5000, description="User query about the codebase")
    conversation_id: Optional[str] = Field(None, description="Optional conversation ID for tracking")
    
    @validator('query')
    def validate_query(cls, v):
        if not v.strip():
            raise ValueError("Query cannot be empty or whitespace only")
        return v.strip()

class IngestRequest(BaseModel):
    """Request model for code ingestion"""
    
    files: Optional[List[str]] = Field(None, description="List of file paths to ingest")
    repo_path: Optional[str] = Field(None, description="Path to repository to ingest")
    
    @validator('files', 'repo_path')
    def validate_source(cls, v, values, **kwargs):
        # Check if at least one source is provided
        if not v and not values.get('repo_path'):
            raise ValueError("Either 'files' or 'repo_path' must be provided")
        return v

class IngestResponse(BaseModel):
    """Response model for ingestion"""
    
    success: bool
    message: str
    files_processed: int
    chunks_created: int
    timestamp: datetime = Field(default_factory=datetime.utcnow)