from langgraph.graph import StateGraph, END
from typing import Dict, Any

from .state import AgentState
from .nodes.retrieve_node import retrieve_node
from .nodes.generate_node import generate_node
from .nodes.validate_node import validate_node
from ..core.logger import get_logger

logger = get_logger(__name__)

class AgentGraph:
    """LangGraph workflow for code assistant"""
    
    def __init__(self):
        """Initialize the graph"""
        self.graph = StateGraph(AgentState)
        self._build_graph()
    
    def _build_graph(self):
        """Build the graph structure"""
        # Add nodes
        self.graph.add_node("retrieve", retrieve_node)
        self.graph.add_node("generate", generate_node)
        self.graph.add_node("validate", validate_node)
        
        # Add edges
        self.graph.set_entry_point("retrieve")
        self.graph.add_edge("retrieve", "generate")
        self.graph.add_edge("generate", "validate")
        self.graph.add_edge("validate", END)
    
    async def run(self, query: str) -> Dict[str, Any]:
        """Run the agent workflow"""
        logger.info(f"Starting LangGraph workflow for query: {query[:100]}...")
        
        # Initialize state
        initial_state = {
            "query": query,
            "context": [],
            "response": None,
            "validated": False,
            "iteration": 0,
            "error": None
        }
        
        try:
            # Compile and run
            app = self.graph.compile()
            
            # Run the workflow
            final_state = await app.ainvoke(initial_state)
            
            if final_state.get('error'):
                logger.error(f"Workflow completed with error: {final_state['error']}")
            else:
                logger.info("Workflow completed successfully")
            
            return final_state
            
        except Exception as e:
            logger.error(f"LangGraph workflow failed: {str(e)}")
            raise