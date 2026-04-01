from typing import TypedDict, List, Dict, Any, Optional

class AgentState(TypedDict):
    """State for LangGraph workflow"""
    
    query: str
    context: List[Dict[str, Any]]
    response: Optional[str]
    validated: bool
    iteration: int
    error: Optional[str]