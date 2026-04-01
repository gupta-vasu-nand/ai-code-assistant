import faiss
import numpy as np
import pickle
from pathlib import Path
from typing import List, Dict, Any, Tuple, Optional
import json
from datetime import datetime

from ..core.config import settings
from ..core.exceptions import VectorDBException
from ..core.logger import get_logger

logger = get_logger(__name__)

class VectorStore:
    """FAISS-based vector store for code embeddings"""
    
    def __init__(self, dimension: int = None):
        """Initialize vector store"""
        self.index_path = Path(settings.FAISS_INDEX_PATH)
        self.index_path.parent.mkdir(parents=True, exist_ok=True)
        
        # Use provided dimension or from settings
        self.dimension = dimension if dimension is not None else settings.VECTOR_DIMENSION
        self.index = None
        self.metadata = []
        
        self._load_or_create_index()
    
    def update_dimension(self, new_dimension: int):
        """Update index dimension if needed"""
        if self.dimension != new_dimension:
            logger.info(f"Updating vector dimension from {self.dimension} to {new_dimension}")
            self.dimension = new_dimension
            # Recreate index with new dimension
            self.index = faiss.IndexFlatL2(self.dimension)
            self.metadata = []
            logger.info(f"Recreated index with dimension {self.dimension}")
    
    def _load_or_create_index(self):
        """Load existing index or create new one"""
        try:
            if self.index_path.exists():
                logger.info(f"Loading existing index from {self.index_path}")
                self.index = faiss.read_index(str(self.index_path))
                
                # Load metadata
                metadata_path = self.index_path.with_suffix('.meta')
                if metadata_path.exists():
                    with open(metadata_path, 'rb') as f:
                        self.metadata = pickle.load(f)
                    logger.info(f"Loaded {len(self.metadata)} metadata entries")
                else:
                    logger.warning("No metadata file found, creating empty list")
                    self.metadata = []
            else:
                logger.info(f"Creating new FAISS index with dimension {self.dimension}")
                self.index = faiss.IndexFlatL2(self.dimension)
                self.metadata = []
                
        except Exception as e:
            logger.error(f"Failed to load/create index: {str(e)}")
            raise VectorDBException(f"Failed to load/create index: {str(e)}")
    
    async def add_embeddings(
        self,
        embeddings: List[np.ndarray],
        metadata: List[Dict[str, Any]]
    ) -> int:
        """Add embeddings to the index"""
        try:
            if not embeddings:
                logger.warning("No embeddings to add")
                return 0
            
            logger.info(f"Adding {len(embeddings)} embeddings to index")
            
            # Get actual dimension from first embedding
            actual_dim = len(embeddings[0])
            
            # Check if we need to update index dimension
            if self.dimension != actual_dim:
                logger.warning(f"Dimension mismatch: index={self.dimension}, embedding={actual_dim}")
                self.update_dimension(actual_dim)
            
            # Convert embeddings to float32 and ensure correct shape
            embeddings_array = []
            for emb in embeddings:
                # Ensure it's a 1D array
                if emb.ndim > 1:
                    emb = emb.flatten()
                
                # Convert to float32
                emb = emb.astype('float32')
                
                # Check dimension
                if len(emb) != self.dimension:
                    logger.error(f"Dimension mismatch: expected {self.dimension}, got {len(emb)}")
                    # Pad or truncate if needed
                    if len(emb) < self.dimension:
                        emb = np.pad(emb, (0, self.dimension - len(emb)))
                    else:
                        emb = emb[:self.dimension]
                
                embeddings_array.append(emb)
            
            # Stack into 2D array
            embeddings_matrix = np.vstack(embeddings_array).astype('float32')
            logger.debug(f"Embeddings matrix shape: {embeddings_matrix.shape}")
            
            # Add to index
            self.index.add(embeddings_matrix)
            
            # Store metadata
            for i, meta in enumerate(metadata):
                meta['id'] = len(self.metadata) + i
                meta['added_at'] = datetime.utcnow().isoformat()
                self.metadata.append(meta)
            
            logger.info(f"Successfully added {len(embeddings)} embeddings. Total: {self.index.ntotal}")
            return self.index.ntotal
            
        except Exception as e:
            logger.error(f"Failed to add embeddings: {str(e)}", exc_info=True)
            raise VectorDBException(f"Failed to add embeddings: {str(e)}")
    
    async def search(
        self,
        query_embedding: np.ndarray,
        k: int = None
    ) -> List[Tuple[Dict[str, Any], float]]:
        """Search for similar embeddings"""
        try:
            if k is None:
                k = settings.TOP_K_RESULTS
            
            if self.index.ntotal == 0:
                logger.warning("Index is empty, returning empty results")
                return []
            
            logger.info(f"Searching for top {k} similar embeddings")
            
            # Ensure query embedding is correct shape and type
            if query_embedding.ndim > 1:
                query_embedding = query_embedding.flatten()
            
            query_embedding = query_embedding.astype('float32').reshape(1, -1)
            
            # Check dimension
            if query_embedding.shape[1] != self.dimension:
                logger.error(f"Query dimension mismatch: expected {self.dimension}, got {query_embedding.shape[1]}")
                # Adjust if needed
                if query_embedding.shape[1] < self.dimension:
                    query_embedding = np.pad(query_embedding, ((0, 0), (0, self.dimension - query_embedding.shape[1])))
                else:
                    query_embedding = query_embedding[:, :self.dimension]
            
            # Search
            distances, indices = self.index.search(query_embedding, min(k, self.index.ntotal))
            
            # Prepare results
            results = []
            for idx, distance in zip(indices[0], distances[0]):
                if idx != -1 and idx < len(self.metadata):
                    metadata = self.metadata[idx].copy()
                    # Convert L2 distance to similarity score (inverse)
                    similarity = 1 / (1 + distance)
                    results.append((metadata, similarity))
            
            logger.info(f"Found {len(results)} results")
            return results
            
        except Exception as e:
            logger.error(f"Failed to search embeddings: {str(e)}", exc_info=True)
            raise VectorDBException(f"Failed to search embeddings: {str(e)}")
    
    async def save(self):
        """Save index and metadata to disk"""
        try:
            logger.info("Saving index to disk")
            
            # Save FAISS index
            faiss.write_index(self.index, str(self.index_path))
            
            # Save metadata
            metadata_path = self.index_path.with_suffix('.meta')
            with open(metadata_path, 'wb') as f:
                pickle.dump(self.metadata, f)
            
            logger.info(f"Saved index with {self.index.ntotal} vectors")
            
        except Exception as e:
            logger.error(f"Failed to save index: {str(e)}")
            raise VectorDBException(f"Failed to save index: {str(e)}")
    
    async def clear(self):
        """Clear the index"""
        try:
            logger.info("Clearing index")
            self.index = faiss.IndexFlatL2(self.dimension)
            self.metadata = []
            await self.save()
            logger.info("Index cleared successfully")
            
        except Exception as e:
            logger.error(f"Failed to clear index: {str(e)}")
            raise VectorDBException(f"Failed to clear index: {str(e)}")
    
    def get_stats(self) -> Dict[str, Any]:
        """Get index statistics"""
        return {
            "total_vectors": self.index.ntotal if self.index else 0,
            "dimension": self.dimension,
            "is_trained": self.index.is_trained if self.index else False,
            "metadata_count": len(self.metadata)
        }