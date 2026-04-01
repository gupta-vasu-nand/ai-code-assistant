from typing import Dict, Any

from ...services.llm_service import LLMService
from ...core.logger import get_logger

logger = get_logger(__name__)

async def generate_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """Generate response using LLM"""
    try:
        logger.info(f"Generate node: Creating response for query: {state['query'][:100]}...")
        
        # Check if we have context
        if not state.get('context'):
            logger.warning("No context available for generation")
            state['response'] = "I don't have enough context to answer this question. Please make sure the codebase has been ingested."
            return state
        
        # Get LLM service
        llm_service = LLMService()
        
        # Generate response
        response = await llm_service.generate_response(
            query=state['query'],
            context=state['context']
        )
        
        state['response'] = response
        logger.info("Response generated successfully")
        
        return state
        
    except Exception as e:
        logger.error(f"Generate node failed: {str(e)}")
        state['error'] = str(e)
        return state