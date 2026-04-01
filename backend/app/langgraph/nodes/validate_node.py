from typing import Dict, Any
from ...core.logger import get_logger

logger = get_logger(__name__)

async def validate_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """Validate the generated response"""
    try:
        logger.info("Validate node: Checking response quality")
        
        # Simple validation checks
        response = state.get('response', '')
        
        # Check if response is empty
        if not response or len(response.strip()) < 10:
            logger.warning("Response too short or empty")
            state['validated'] = False
            return state
        
        # Check for error indicators
        error_indicators = ['error', 'failed', 'exception', 'not available']
        if any(indicator in response.lower() for indicator in error_indicators):
            logger.warning("Response contains error indicators")
            # Don't invalidate, but log it
        
        state['validated'] = True
        logger.info("Response validation passed")
        
        return state
        
    except Exception as e:
        logger.error(f"Validate node failed: {str(e)}")
        state['error'] = str(e)
        state['validated'] = False
        return state