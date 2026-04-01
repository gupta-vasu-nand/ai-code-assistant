import os
from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import Field, field_validator

class Settings(BaseSettings):
    """Application settings"""
    
    # API Configuration
    APP_NAME: str = "AI Code Assistant"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    API_PREFIX: str = "/api/v1"
    
    # Gemini Configuration
    GEMINI_API_KEY: str = "[ENCRYPTION_KEY]"
    GEMINI_MODEL: str = "gemini-2.5-flash"
    GEMINI_EMBEDDING_MODEL: str = "models/gemini-embedding-2-preview"
    
    # FAISS Configuration
    FAISS_INDEX_PATH: str = "app/data/processed/faiss_index"
    VECTOR_DIMENSION: int = 3072  # Default for gemini-embedding-2-preview
    TOP_K_RESULTS: int = 5
    
    # File Processing
    MAX_FILE_SIZE: int = 10485760
    SUPPORTED_EXTENSIONS: List[str] = [".py", ".js", ".ts", ".java", ".cpp", ".c", ".go", ".rs", ".rb", ".php"]
    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 200
    
    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FORMAT: str = "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s"
    LOG_FILE: str = "logs/app.log"
    ERROR_LOG_FILE: str = "logs/error.log"
    
    # LangGraph
    MAX_ITERATIONS: int = 3
    
    @field_validator("VECTOR_DIMENSION", mode="before")
    @classmethod
    def validate_vector_dimension(cls, v):
        """Validate vector dimension"""
        if v is None:
            return 3072  # Default for gemini-embedding-2-preview
        return v
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()