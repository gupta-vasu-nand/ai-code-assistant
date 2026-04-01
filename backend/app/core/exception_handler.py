from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from typing import Union
import traceback
from datetime import datetime

from .exceptions import AppException, ValidationException
from .logger import get_logger

logger = get_logger(__name__)

def setup_exception_handlers(app: FastAPI) -> None:
    """Setup global exception handlers for the application"""
    
    @app.exception_handler(AppException)
    async def app_exception_handler(request: Request, exc: AppException):
        """Handle custom application exceptions"""
        logger.error(
            f"AppException: {exc.message}",
            extra={
                "status_code": exc.status_code,
                "details": exc.details,
                "path": request.url.path,
                "method": request.method
            }
        )
        
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "error": exc.message,
                "details": exc.details,
                "timestamp": datetime.utcnow().isoformat(),
                "path": request.url.path
            }
        )
    
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        """Handle unhandled exceptions"""
        logger.error(
            f"Unhandled exception: {str(exc)}",
            extra={
                "error_type": type(exc).__name__,
                "path": request.url.path,
                "method": request.method,
                "traceback": traceback.format_exc()
            }
        )
        
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": "Internal server error",
                "details": str(exc) if app.debug else None,
                "timestamp": datetime.utcnow().isoformat(),
                "path": request.url.path
            }
        )
    
    @app.exception_handler(ValidationException)
    async def validation_exception_handler(request: Request, exc: ValidationException):
        """Handle validation exceptions"""
        logger.warning(
            f"Validation error: {exc.message}",
            extra={
                "details": exc.details,
                "path": request.url.path,
                "method": request.method
            }
        )
        
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": exc.message,
                "details": exc.details,
                "timestamp": datetime.utcnow().isoformat(),
                "path": request.url.path
            }
        )