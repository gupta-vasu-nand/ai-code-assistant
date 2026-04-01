from typing import Dict, Any
import time

from ..langgraph.graph import AgentGraph
from ..core.logger import get_logger
from ..core.exceptions import LLMException

logger = get_logger(__name__)

class RAGPipeline:
    """RAG pipeline orchestrating retrieval and generation"""
    
    def __init__(self):
        """Initialize RAG pipeline"""
        self.agent_graph = AgentGraph()
        logger.info("RAG pipeline initialized")
    
    async def process_query(self, query: str) -> Dict[str, Any]:
        """Process a user query through the RAG pipeline"""
        start_time = time.time()
        
        try:
            logger.info(f"Processing query: {query[:100]}...")
            
            # Run LangGraph workflow
            result = await self.agent_graph.run(query)
            
            # Calculate processing time
            processing_time = (time.time() - start_time) * 1000
            
            # Check for errors
            if result.get('error'):
                logger.error(f"Pipeline error: {result['error']}")
                raise LLMException(f"Pipeline error: {result['error']}")
            
            # Format response
            response = {
                'success': True,
                'answer': result.get('response', 'No response generated'),
                'sources': [
                    {
                        'file_path': ctx.get('file_path', 'unknown'),
                        'content': ctx.get('content', '')[:200],  # Truncate for response
                        'relevance_score': ctx.get('score', 0)
                    }
                    for ctx in result.get('context', [])[:3]  # Top 3 sources
                ],
                'processing_time_ms': processing_time
            }
            
            logger.info(f"Query processed in {processing_time:.2f}ms")
            return response
            
        except Exception as e:
            logger.error(f"RAG pipeline failed: {str(e)}")
            raise