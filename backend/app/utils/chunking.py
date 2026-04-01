from typing import List, Dict, Any
import re
from ..core.config import settings
from ..core.logger import get_logger

logger = get_logger(__name__)

class CodeChunker:
    """Split code into semantic chunks for embedding"""
    
    @staticmethod
    async def chunk_code(content: str, metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Chunk code into manageable pieces"""
        try:
            language = metadata.get('language', 'unknown')
            
            if language == 'python':
                chunks = await CodeChunker._chunk_python(content, metadata)
            elif language in ['javascript', 'typescript']:
                chunks = await CodeChunker._chunk_javascript(content, metadata)
            elif language == 'java':
                chunks = await CodeChunker._chunk_java(content, metadata)
            else:
                chunks = await CodeChunker._chunk_generic(content, metadata)
            
            logger.debug(f"Created {len(chunks)} chunks for {metadata.get('file_path')}")
            return chunks
            
        except Exception as e:
            logger.error(f"Failed to chunk code: {str(e)}")
            raise
    
    @staticmethod
    async def _chunk_python(content: str, metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Chunk Python code by functions and classes"""
        chunks = []
        current_chunk = []
        current_line = 1
        lines = content.split('\n')
        
        # Split by empty lines and functions/classes
        i = 0
        while i < len(lines):
            line = lines[i]
            current_chunk.append(line)
            
            # Check if we should create a chunk
            if len('\n'.join(current_chunk)) >= settings.CHUNK_SIZE:
                chunk_content = '\n'.join(current_chunk)
                chunks.append({
                    'content': chunk_content,
                    'start_line': current_line,
                    'end_line': current_line + len(current_chunk) - 1,
                    **metadata
                })
                current_chunk = []
                current_line = i + 2
            
            i += 1
        
        # Add remaining content
        if current_chunk:
            chunks.append({
                'content': '\n'.join(current_chunk),
                'start_line': current_line,
                'end_line': current_line + len(current_chunk) - 1,
                **metadata
            })
        
        return chunks
    
    @staticmethod
    async def _chunk_javascript(content: str, metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Chunk JavaScript code"""
        return await CodeChunker._chunk_generic(content, metadata)
    
    @staticmethod
    async def _chunk_java(content: str, metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Chunk Java code"""
        return await CodeChunker._chunk_generic(content, metadata)
    
    @staticmethod
    async def _chunk_generic(content: str, metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generic chunking by size with overlap"""
        chunks = []
        lines = content.split('\n')
        current_chunk = []
        current_line = 1
        
        for i, line in enumerate(lines):
            current_chunk.append(line)
            
            if len('\n'.join(current_chunk)) >= settings.CHUNK_SIZE:
                chunk_content = '\n'.join(current_chunk)
                chunks.append({
                    'content': chunk_content,
                    'start_line': current_line,
                    'end_line': current_line + len(current_chunk) - 1,
                    **metadata
                })
                
                # Keep overlap
                overlap_lines = settings.CHUNK_OVERLAP // 50  # Rough estimate
                current_chunk = current_chunk[-overlap_lines:] if overlap_lines > 0 else []
                current_line = i + 2 - overlap_lines
        
        # Add remaining content
        if current_chunk:
            chunks.append({
                'content': '\n'.join(current_chunk),
                'start_line': current_line,
                'end_line': current_line + len(current_chunk) - 1,
                **metadata
            })
        
        return chunks