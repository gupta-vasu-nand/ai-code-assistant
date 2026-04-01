from typing import Any, Optional

class AppException(Exception):
    """Base exception for application"""
    
    def __init__(
        self,
        message: str = "An error occurred",
        status_code: int = 500,
        details: Optional[Any] = None
    ):
        self.message = message
        self.status_code = status_code
        self.details = details
        super().__init__(self.message)

class ValidationException(AppException):
    """Exception for validation errors"""
    
    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(message, status_code=400, details=details)

class LLMException(AppException):
    """Exception for LLM-related errors"""
    
    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(message, status_code=503, details=details)

class VectorDBException(AppException):
    """Exception for vector database errors"""
    
    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(message, status_code=500, details=details)

class EmbeddingException(AppException):
    """Exception for embedding generation errors"""
    
    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(message, status_code=500, details=details)

class IngestionException(AppException):
    """Exception for code ingestion errors"""
    
    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(message, status_code=400, details=details)

class ConfigurationException(AppException):
    """Exception for configuration errors"""
    
    def __init__(self, message: str, details: Optional[Any] = None):
        super().__init__(message, status_code=500, details=details)