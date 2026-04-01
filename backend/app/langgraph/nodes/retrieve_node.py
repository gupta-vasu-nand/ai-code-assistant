from typing import Dict, Any
import numpy as np

from ...services.embedding_service import EmbeddingService
from ...services.vector_store import VectorStore
from ...core.logger import get_logger

logger = get_logger(__name__)

async def retrieve_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """Retrieve relevant context for the query"""
    try:
        logger.info(f"Retrieve node: Processing query: {state['query'][:100]}...")
        
        # Get services
        embedding_service = EmbeddingService()
        vector_store = VectorStore()
        
        # Generate query embedding
        query_embedding = await embedding_service.embed_query(state['query'])
        logger.debug("Query embedding generated")
        
        # Search for similar code chunks
        search_results = await vector_store.search(query_embedding)
        logger.info(f"Retrieved {len(search_results)} relevant chunks")
        
        # Format context
        context = []
        for metadata, score in search_results:
            context.append({
                'content': metadata.get('content', ''),
                'file_path': metadata.get('file_path', 'unknown'),
                'score': score,
                'language': metadata.get('language', 'unknown')
            })
        
        # Update state
        state['context'] = context
        state['iteration'] = state.get('iteration', 0) + 1
        
        logger.info(f"Retrieve node completed with {len(context)} context items")
        return state
        
    except Exception as e:
        logger.error(f"Retrieve node failed: {str(e)}")
        state['error'] = str(e)
        return state