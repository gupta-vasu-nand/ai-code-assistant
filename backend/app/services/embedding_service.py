import asyncio
import google.generativeai as genai
from typing import List, Union
import numpy as np
from tenacity import retry, stop_after_attempt, wait_exponential

from ..core.config import settings
from ..core.exceptions import EmbeddingException
from ..core.logger import get_logger

logger = get_logger(__name__)

class EmbeddingService:
    """Service for generating embeddings using Gemini API"""
    
    def __init__(self):
        """Initialize embedding service"""
        try:
            # Check if API key is available
            if not settings.GEMINI_API_KEY:
                logger.error("GEMINI_API_KEY is not set in environment variables")
                raise EmbeddingException("GEMINI_API_KEY is not configured")
            
            genai.configure(api_key=settings.GEMINI_API_KEY)
            
            # Auto-detect available embedding models
            self.model = self._get_best_embedding_model()
            
            # Get embedding dimension by testing with a sample
            self.dimension = self._get_embedding_dimension()
            
            # Update settings if dimension doesn't match
            if settings.VECTOR_DIMENSION != self.dimension:
                logger.warning(f"Updating VECTOR_DIMENSION from {settings.VECTOR_DIMENSION} to {self.dimension}")
                # Note: We can't modify settings directly as it's frozen
                # We'll store it as an instance variable and update vector store later
            
            logger.info(f"Embedding service initialized with model: {self.model} (dimension: {self.dimension})")
            
        except Exception as e:
            logger.error(f"Failed to initialize embedding service: {str(e)}")
            raise EmbeddingException(f"Failed to initialize embedding service: {str(e)}")
    
    def _get_best_embedding_model(self) -> str:
        """Get the best available embedding model"""
        try:
            # List available models
            available_models = genai.list_models()
            embedding_models = []
            
            for model in available_models:
                if 'embedContent' in model.supported_generation_methods:
                    embedding_models.append(model.name)
                    logger.info(f"Found embedding model: {model.name}")
            
            if not embedding_models:
                raise EmbeddingException("No embedding models available")
            
            # Priority order for models
            priority_models = [
                "models/gemini-embedding-2-preview",
                "models/gemini-embedding-001",
                "models/embedding-001"
            ]
            
            # Try to find the best available model
            for priority_model in priority_models:
                if priority_model in embedding_models:
                    logger.info(f"Selected embedding model: {priority_model}")
                    return priority_model
            
            # Fallback to first available model
            selected_model = embedding_models[0]
            logger.info(f"Using first available embedding model: {selected_model}")
            return selected_model
            
        except Exception as e:
            logger.error(f"Failed to list models: {e}")
            # Fallback to a reasonable default
            return "models/gemini-embedding-001"
    
    def _get_embedding_dimension(self) -> int:
        """Get embedding dimension by testing with a sample text"""
        try:
            test_text = "test"
            result = genai.embed_content(
                model=self.model,
                content=test_text,
                task_type="retrieval_document"
            )
            embedding = result['embedding']
            dimension = len(embedding)
            logger.info(f"Detected embedding dimension: {dimension}")
            return dimension
        except Exception as e:
            logger.error(f"Failed to detect embedding dimension: {e}")
            raise EmbeddingException(f"Failed to detect embedding dimension: {e}")
    
    def get_dimension(self) -> int:
        """Get the embedding dimension"""
        return self.dimension
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=10)
    )
    async def embed_text(self, text: str) -> np.ndarray:
        """Generate embedding for a single text"""
        try:
            logger.debug(f"Generating embedding for text of length: {len(text)}")
            
            # Truncate text if too long (Gemini has limits)
            if len(text) > 2000:
                text = text[:2000]
                logger.debug(f"Truncated text to 2000 characters")
            
            result = genai.embed_content(
                model=self.model,
                content=text,
                task_type="retrieval_document"
            )
            embedding = np.array(result['embedding'], dtype=np.float32)
            
            # Ensure embedding is 1D
            if embedding.ndim > 1:
                embedding = embedding.flatten()
            
            logger.debug(f"Generated embedding with dimension: {len(embedding)}")
            return embedding
            
        except Exception as e:
            logger.error(f"Failed to generate embedding: {str(e)}")
            raise EmbeddingException(f"Failed to generate embedding: {str(e)}")
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=10)
    )
    async def embed_batch(self, texts: List[str]) -> List[np.ndarray]:
        """Generate embeddings for multiple texts in batch"""
        try:
            logger.info(f"Generating embeddings for {len(texts)} texts")
            
            # Process in batches to avoid rate limits
            batch_size = 10
            embeddings = []
            
            for i in range(0, len(texts), batch_size):
                batch = texts[i:i+batch_size]
                logger.debug(f"Processing batch {i//batch_size + 1} with {len(batch)} texts")
                
                # Truncate texts if too long
                truncated_batch = [t[:2000] if len(t) > 2000 else t for t in batch]
                
                results = genai.embed_content(
                    model=self.model,
                    content=truncated_batch,
                    task_type="retrieval_document"
                )
                
                batch_embeddings = [np.array(emb, dtype=np.float32) for emb in results['embedding']]
                embeddings.extend(batch_embeddings)
                
                # Small delay between batches to respect rate limits
                if i + batch_size < len(texts):
                    await asyncio.sleep(0.1)
            
            logger.info(f"Successfully generated {len(embeddings)} embeddings")
            return embeddings
            
        except Exception as e:
            logger.error(f"Failed to generate batch embeddings: {str(e)}")
            raise EmbeddingException(f"Failed to generate batch embeddings: {str(e)}")
    
    async def embed_query(self, query: str) -> np.ndarray:
        """Generate embedding for a search query"""
        try:
            logger.debug(f"Generating query embedding for: {query[:100]}...")
            
            # Truncate query if too long
            if len(query) > 2000:
                query = query[:2000]
                logger.debug(f"Truncated query to 2000 characters")
            
            result = genai.embed_content(
                model=self.model,
                content=query,
                task_type="retrieval_query"
            )
            embedding = np.array(result['embedding'], dtype=np.float32)
            
            # Ensure embedding is 1D
            if embedding.ndim > 1:
                embedding = embedding.flatten()
            
            logger.debug(f"Generated query embedding with dimension: {len(embedding)}")
            return embedding
            
        except Exception as e:
            logger.error(f"Failed to generate query embedding: {str(e)}")
            raise EmbeddingException(f"Failed to generate query embedding: {str(e)}")