import os
from pathlib import Path
from typing import List, Dict, Any
import aiofiles
import fnmatch

from ..core.config import settings
from ..core.exceptions import IngestionException
from ..core.logger import get_logger

logger = get_logger(__name__)

class FileLoader:
    """Load files from disk or repository"""
    
    @staticmethod
    async def load_files(file_paths: List[str]) -> List[Dict[str, Any]]:
        """Load specific files"""
        files = []
        
        for file_path in file_paths:
            try:
                path = Path(file_path)
                if not path.exists():
                    logger.warning(f"File not found: {file_path}")
                    continue
                
                if not FileLoader._should_process_file(path):
                    logger.debug(f"Skipping file: {file_path}")
                    continue
                
                content = await FileLoader._read_file(path)
                files.append({
                    'path': path,
                    'content': content,
                    'size': len(content)
                })
                logger.info(f"Loaded file: {file_path}")
                
            except Exception as e:
                logger.error(f"Failed to load file {file_path}: {str(e)}")
                raise IngestionException(f"Failed to load file {file_path}: {str(e)}")
        
        return files
    
    @staticmethod
    async def load_repository(repo_path: str) -> List[Dict[str, Any]]:
        """Load all files from a repository"""
        files = []
        path = Path(repo_path)
        
        if not path.exists():
            raise IngestionException(f"Repository path not found: {repo_path}")
        
        try:
            # Walk through directory
            for root, dirs, filenames in os.walk(path):
                # Skip hidden directories and common exclusions
                dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ['node_modules', '__pycache__', 'dist', 'build']]
                
                for filename in filenames:
                    file_path = Path(root) / filename
                    
                    if FileLoader._should_process_file(file_path):
                        content = await FileLoader._read_file(file_path)
                        files.append({
                            'path': file_path,
                            'content': content,
                            'size': len(content)
                        })
            
            logger.info(f"Loaded {len(files)} files from repository: {repo_path}")
            return files
            
        except Exception as e:
            logger.error(f"Failed to load repository {repo_path}: {str(e)}")
            raise IngestionException(f"Failed to load repository {repo_path}: {str(e)}")
    
    @staticmethod
    def _should_process_file(file_path: Path) -> bool:
        """Check if file should be processed based on extension and size"""
        # Check extension
        ext = file_path.suffix.lower()
        if ext not in settings.SUPPORTED_EXTENSIONS:
            return False
        
        # Check size
        try:
            size = file_path.stat().st_size
            if size > settings.MAX_FILE_SIZE:
                logger.warning(f"File too large: {file_path} ({size} bytes)")
                return False
        except OSError:
            return False
        
        return True
    
    @staticmethod
    async def _read_file(file_path: Path) -> str:
        """Read file content asynchronously"""
        try:
            async with aiofiles.open(file_path, 'r', encoding='utf-8') as f:
                return await f.read()
        except UnicodeDecodeError:
            # Try with different encoding
            async with aiofiles.open(file_path, 'r', encoding='latin-1') as f:
                return await f.read()
        except Exception as e:
            logger.error(f"Failed to read file {file_path}: {str(e)}")
            raise