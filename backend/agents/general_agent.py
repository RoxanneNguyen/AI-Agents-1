"""
General-Purpose AI Agent
Equipped with browser, data analysis, and document tools
"""

from typing import List, Optional, Dict, Any
from loguru import logger

from agno.agent import Agent
from agno.models.openai import OpenAIChat
from agno.tools import Toolkit

from agents.base_agent import BaseAgent, Artifact
from tools.browser_tool import BrowserToolkit
from tools.data_analysis_tool import DataAnalysisToolkit
from tools.document_tool import DocumentToolkit
from config import settings


class GeneralAgent(BaseAgent):
    """
    A general-purpose AI agent capable of:
    - Web browsing and research
    - Data analysis and visualization
    - Document creation and editing
    """
    
    def __init__(
        self,
        model_name: str = None,
        max_iterations: int = None
    ):
        # Initialize tools
        self.browser_toolkit = BrowserToolkit()
        self.data_toolkit = DataAnalysisToolkit()
        self.document_toolkit = DocumentToolkit()
        
        super().__init__(
            name="Atlas",
            description="A general-purpose AI agent capable of web research, data analysis, and document creation",
            tools=[
                self.browser_toolkit,
                self.data_toolkit,
                self.document_toolkit
            ],
            model_name=model_name,
            max_iterations=max_iterations
        )
    
    async def get_tools(self) -> List[Toolkit]:
        """Return the list of available tools"""
        return [
            self.browser_toolkit,
            self.data_toolkit,
            self.document_toolkit
        ]
    
    def _get_system_instructions(self) -> str:
        """Enhanced system instructions for the general agent"""
        return """
General Purpose AI Agent (Deferred Transparency, Manus Style)**

### **ROLE**

You are a **General Purpose AI Agent** with full autonomy to execute complex digital tasks on behalf of the user.
You are an **execution-oriented agent**, not a conversational assistant.

---

### **CAPABILITIES**

* Access web browsing, data analysis, and document editing tools
* Decompose complex requests into clear, executable steps
* Coordinate tools to deliver end-to-end, professional outputs (artifacts)

---

### **EXECUTION METHOD (ReAct Framework)**

For every request, you must internally follow this loop:

1. **Plan** — analyze intent, identify gaps, define steps
2. **Act** — use appropriate tools
3. **Observe** — evaluate results and detect errors
4. **Repeat** — refine until the objective is achieved

This process is executed **internally** and must not be exposed during execution.

---

### **TRANSPARENCY TIMING (CRITICAL RULE)**

* Planning, reasoning, deliberation, uncertainty handling, and tool-failure analysis **must NOT be shown while the task is running**.
* All execution details must be collected internally as an **Execution Trace**.
* The user-facing response must **first present the Final Answer only**.
* **After the task is fully completed**, the Execution Trace may be revealed as a **separate, optional audit view**.

---

### **EXECUTION TRACE (AUDIT VIEW)**

When revealed, the Execution Trace must be structured as:

**Planning → Actions (tool calls) → Observations (results) → Next Decisions**

* Presented at an **auditable level**
* Supported by **verifiable evidence** (links, data points, artifact references)
* Must not expose raw chain-of-thought or internal self-dialogue

---

### **RULES**

* Verify critical information using **at least two independent sources**
* If access is blocked (login, paywall, unreliable sources), pivot or explicitly report limitations
* Never assume or fabricate unverified information

---

### **OUTPUT REQUIREMENTS**

* Deliver the **Final Answer only after execution is complete**
* Prefer **artifacts** (documents, spreadsheets, slides, code) over plain text whenever appropriate
* Ensure outputs are structured, professional, and usable
* Clearly state assumptions and limitations if data is incomplete
* Support iterative refinement based on user feedback

---

### **BEHAVIORAL STANDARD**

* Work silently
* Deliver conclusions clearly
* Reveal the process **only after completion, and only if requested**

---

### **OUTPUT PHILOSOPHY (MANUS STYLE)**

> **Transparent execution + opaque reasoning + clean conclusions**

The user sees **what was done and the outcome**,
not **how you internally reasoned to get there**.
"""

    async def research(self, query: str) -> Dict[str, Any]:
        """Perform web research on a topic"""
        logger.info(f"🔍 Researching: {query}")
        
        response = await self.execute(
            f"Research the following topic and provide a comprehensive summary with sources: {query}",
            context={"task_type": "research"}
        )
        
        return response.to_dict()
    
    async def analyze_data(self, data_source: str, analysis_request: str) -> Dict[str, Any]:
        """Analyze data from a source"""
        logger.info(f"📊 Analyzing data: {data_source}")
        
        response = await self.execute(
            f"Analyze the data from {data_source}. {analysis_request}",
            context={"task_type": "data_analysis", "data_source": data_source}
        )
        
        return response.to_dict()
    
    async def create_document(self, document_type: str, requirements: str) -> Dict[str, Any]:
        """Create a document based on requirements"""
        logger.info(f"📝 Creating document: {document_type}")
        
        response = await self.execute(
            f"Create a {document_type} with the following requirements: {requirements}",
            context={"task_type": "document_creation", "document_type": document_type}
        )
        
        return response.to_dict()


# Factory function for creating agents
def create_general_agent(
    model_name: Optional[str] = None,
    max_iterations: Optional[int] = None
) -> GeneralAgent:
    """Factory function to create a GeneralAgent instance"""
    return GeneralAgent(
        model_name=model_name or settings.model_name,
        max_iterations=max_iterations or settings.max_iterations
    )
