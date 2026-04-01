from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class SourceReference(BaseModel):
    """Source code reference"""
    
    file_path: str
    line_numbers: Optional[str] = None
    content: str
    relevance_score: float

class ChatResponse(BaseModel):
    """Response model for chat endpoint"""
    
    success: bool
    answer: str
    sources: List[SourceReference] = Field(default_factory=list)
    conversation_id: Optional[str] = None
    processing_time_ms: float
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class HealthResponse(BaseModel):
    """Health check response"""
    
    status: str
    version: str
    services: Dict[str, bool]
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ErrorResponse(BaseModel):
    """Error response model"""
    
    success: bool = False
    error: str
    details: Optional[Any] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    path: Optional[str] = None