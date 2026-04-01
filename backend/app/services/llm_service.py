import google.generativeai as genai
from typing import List, Dict, Any
import asyncio
from tenacity import retry, stop_after_attempt, wait_exponential

from ..core.config import settings
from ..core.exceptions import LLMException
from ..core.logger import get_logger

logger = get_logger(__name__)

class LLMService:
    """Service for LLM interactions using Gemini"""
    
    def __init__(self):
        """Initialize LLM service"""
        try:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            self.model = genai.GenerativeModel(settings.GEMINI_MODEL)
            logger.info(f"LLM service initialized with model: {settings.GEMINI_MODEL}")
        except Exception as e:
            logger.error(f"Failed to initialize LLM service: {str(e)}")
            raise LLMException(f"Failed to initialize LLM service: {str(e)}")
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=10)
    )
    async def generate_response(
        self,
        query: str,
        context: List[Dict[str, Any]],
        temperature: float = 0.7
    ) -> str:
        """Generate a response using the provided context"""
        try:
            logger.info(f"Generating response for query: {query[:100]}...")
            
            # Build prompt with context
            prompt = self._build_prompt(query, context)
            
            # Generate response
            response = await asyncio.to_thread(
                self.model.generate_content,
                prompt,
                generation_config={
                    "temperature": temperature,
                    "max_output_tokens": 2048,
                }
            )
            
            logger.info("Successfully generated response")
            return response.text
            
        except Exception as e:
            logger.error(f"Failed to generate LLM response: {str(e)}")
            raise LLMException(f"Failed to generate LLM response: {str(e)}")
    
    def _build_prompt(self, query: str, context: List[Dict[str, Any]]) -> str:
        """Build the prompt with context"""
        context_str = self._format_context(context)
        
        prompt = f"""You are an AI code assistant helping developers understand and work with their codebase.

Context from the codebase:
{context_str}

User Question: {query}

Instructions:
1. Answer based ONLY on the provided context
2. If you're not sure, say so clearly
3. Include relevant code snippets when helpful
4. Be concise but comprehensive
5. If suggesting changes, explain the reasoning

Answer:"""
        
        logger.debug(f"Built prompt with {len(context)} context items")
        return prompt
    
    def _format_context(self, context: List[Dict[str, Any]]) -> str:
        """Format context items into a readable string"""
        formatted_items = []
        
        for i, item in enumerate(context, 1):
            content = item.get('content', '')
            file_path = item.get('file_path', 'unknown')
            score = item.get('score', 0)
            
            formatted_items.append(
                f"[Context {i}] File: {file_path} (relevance: {score:.2f})\n"
                f"```\n{content}\n```\n"
            )
        
        return "\n".join(formatted_items)