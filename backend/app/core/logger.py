import logging
import sys
from logging.handlers import RotatingFileHandler
from pathlib import Path
from typing import Optional
import atexit

class Logger:
    """Centralized logging configuration"""
    
    _instance: Optional['Logger'] = None
    _initialized = False
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        self._initialize()
        self._initialized = True
    
    def _initialize(self):
        """Initialize logging configuration"""
        from .config import settings
        
        # Configure root logger
        self.root_logger = logging.getLogger()
        self.root_logger.setLevel(getattr(logging, settings.LOG_LEVEL))
        
        # Remove existing handlers to avoid duplicates
        self.root_logger.handlers.clear()
        
        # Create formatters
        formatter = logging.Formatter(settings.LOG_FORMAT)
        
        # Console handler (always add)
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setFormatter(formatter)
        self.root_logger.addHandler(console_handler)
        
        # Only add file handlers if we can write to logs directory
        try:
            # Create logs directory if it doesn't exist
            log_dir = Path("logs")
            log_dir.mkdir(exist_ok=True)
            
            # File handler for all logs
            file_handler = RotatingFileHandler(
                settings.LOG_FILE,
                maxBytes=10_485_760,
                backupCount=5,
                encoding='utf-8',
                delay=True  # Delay file creation until first write
            )
            file_handler.setFormatter(formatter)
            self.root_logger.addHandler(file_handler)
            
            # Error file handler
            error_handler = RotatingFileHandler(
                settings.ERROR_LOG_FILE,
                maxBytes=10_485_760,
                backupCount=5,
                encoding='utf-8',
                delay=True
            )
            error_handler.setLevel(logging.ERROR)
            error_handler.setFormatter(formatter)
            self.root_logger.addHandler(error_handler)
            
        except Exception as e:
            # Don't crash if we can't create file handlers
            print(f"Warning: Could not create log file handlers: {e}", file=sys.stderr)
    
    def get_logger(self, name: str) -> logging.Logger:
        """Get a logger instance for a specific module"""
        logger = logging.getLogger(name)
        logger.propagate = True
        return logger

# Create a single instance
_logger_instance = Logger()

def get_logger(name: str) -> logging.Logger:
    """Helper function to get logger"""
    return _logger_instance.get_logger(name)