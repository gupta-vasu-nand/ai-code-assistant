from typing import List, Dict, Any
from pathlib import Path
import asyncio

from .embedding_service import EmbeddingService
from .vector_store import VectorStore
from .code_parser import CodeParser
from ..utils.file_loader import FileLoader
from ..utils.chunking import CodeChunker
from ..core.logger import get_logger
from ..core.exceptions import IngestionException

logger = get_logger(__name__)

class IngestionService:
    """Service for ingesting code into the vector store"""
    
    def __init__(self):
        """Initialize ingestion service"""
        self.embedding_service = EmbeddingService()
        self.vector_store = VectorStore()
        self.code_parser = CodeParser()
        self.chunker = CodeChunker()
        self.file_loader = FileLoader()
        logger.info("Ingestion service initialized")
    
    async def ingest_files(self, file_paths: List[str]) -> Dict[str, Any]:
        """Ingest specific files"""
        try:
            logger.info(f"Starting ingestion of {len(file_paths)} files")
            
            # Load files
            files = await self.file_loader.load_files(file_paths)
            logger.info(f"Loaded {len(files)} files")
            
            # Process files
            return await self._process_files(files)
            
        except Exception as e:
            logger.error(f"File ingestion failed: {str(e)}")
            raise IngestionException(f"File ingestion failed: {str(e)}")
    
    async def ingest_repository(self, repo_path: str) -> Dict[str, Any]:
        """Ingest entire repository"""
        try:
            logger.info(f"Starting ingestion of repository: {repo_path}")
            
            # Load repository
            files = await self.file_loader.load_repository(repo_path)
            logger.info(f"Loaded {len(files)} files from repository")
            
            # Process files
            return await self._process_files(files)
            
        except Exception as e:
            logger.error(f"Repository ingestion failed: {str(e)}")
            raise IngestionException(f"Repository ingestion failed: {str(e)}")
    
    async def _process_files(self, files: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Process loaded files into embeddings"""
        try:
            all_chunks = []
            files_processed = 0
            
            # Parse and chunk each file
            for file_data in files:
                try:
                    # Parse code
                    parsed = await self.code_parser.parse_file(
                        file_data['path'],
                        file_data['content']
                    )
                    
                    # Create chunks
                    chunks = await self.chunker.chunk_code(
                        file_data['content'],
                        parsed
                    )
                    
                    all_chunks.extend(chunks)
                    files_processed += 1
                    
                    logger.debug(f"Processed {file_data['path']}: {len(chunks)} chunks")
                    
                except Exception as e:
                    logger.error(f"Failed to process {file_data['path']}: {str(e)}")
                    continue
            
            if not all_chunks:
                raise IngestionException("No chunks were created from the provided files")
            
            # Generate embeddings for all chunks
            logger.info(f"Generating embeddings for {len(all_chunks)} chunks")
            chunk_contents = [chunk['content'] for chunk in all_chunks]
            embeddings = await self.embedding_service.embed_batch(chunk_contents)
            
            # Update vector store dimension if needed
            embedding_dim = len(embeddings[0])
            if embedding_dim != self.vector_store.dimension:
                logger.info(f"Updating vector store dimension from {self.vector_store.dimension} to {embedding_dim}")
                self.vector_store.update_dimension(embedding_dim)
            
            # Prepare metadata
            metadata = []
            for chunk in all_chunks:
                metadata.append({
                    'file_path': str(chunk.get('file_path', 'unknown')),
                    'language': chunk.get('language', 'unknown'),
                    'content': chunk['content'],
                    'start_line': chunk.get('start_line', 0),
                    'end_line': chunk.get('end_line', 0),
                    'timestamp': chunk.get('added_at', None)
                })
            
            # Add to vector store
            total_vectors = await self.vector_store.add_embeddings(embeddings, metadata)
            
            # Save index
            await self.vector_store.save()
            
            result = {
                'success': True,
                'files_processed': files_processed,
                'chunks_created': len(all_chunks),
                'vectors_added': total_vectors
            }
            
            logger.info(f"Ingestion completed: {result}")
            return result
            
        except Exception as e:
            logger.error(f"File processing failed: {str(e)}")
            raise   
            """Process loaded files into embeddings"""
            try:
                all_chunks = []
                files_processed = 0
                
                # Parse and chunk each file
                for file_data in files:
                    try:
                        # Parse code
                        parsed = await self.code_parser.parse_file(
                            file_data['path'],
                            file_data['content']
                        )
                        
                        # Create chunks
                        chunks = await self.chunker.chunk_code(
                            file_data['content'],
                            parsed
                        )
                        
                        all_chunks.extend(chunks)
                        files_processed += 1
                        
                        logger.debug(f"Processed {file_data['path']}: {len(chunks)} chunks")
                        
                    except Exception as e:
                        logger.error(f"Failed to process {file_data['path']}: {str(e)}")
                        continue
                
                if not all_chunks:
                    raise IngestionException("No chunks were created from the provided files")
                
                # Generate embeddings for all chunks
                logger.info(f"Generating embeddings for {len(all_chunks)} chunks")
                chunk_contents = [chunk['content'] for chunk in all_chunks]
                embeddings = await self.embedding_service.embed_batch(chunk_contents)
                
                # Prepare metadata
                metadata = []
                for chunk in all_chunks:
                    metadata.append({
                        'file_path': str(chunk.get('file_path', 'unknown')),
                        'language': chunk.get('language', 'unknown'),
                        'content': chunk['content'],
                        'start_line': chunk.get('start_line', 0),
                        'end_line': chunk.get('end_line', 0),
                        'timestamp': chunk.get('added_at', None)
                    })
                
                # Add to vector store
                total_vectors = await self.vector_store.add_embeddings(embeddings, metadata)
                
                # Save index
                await self.vector_store.save()
                
                result = {
                    'success': True,
                    'files_processed': files_processed,
                    'chunks_created': len(all_chunks),
                    'vectors_added': total_vectors
                }
                
                logger.info(f"Ingestion completed: {result}")
                return result
                
            except Exception as e:
                logger.error(f"File processing failed: {str(e)}")
                raise