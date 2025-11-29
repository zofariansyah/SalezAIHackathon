import os
import vertexai
from vertexai.generative_models import GenerativeModel, Tool, Part, Content
from vertexai.preview import rag
from typing import List, Dict, Any
from dotenv import load_dotenv

from .tools import get_product, get_stock, get_price, lookup_promo
from .rag import get_rag_corpus_resource

load_dotenv()

PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
LOCATION = "asia-southeast1"

class SalezAgent:
    def __init__(self):
        if not PROJECT_ID:
             print("WARNING: GOOGLE_CLOUD_PROJECT not set. Agent will fail.")
             return
        
        # Initialize Vertex AI here (not at module level)
        try:
            vertexai.init(project=PROJECT_ID, location=LOCATION)
        except Exception as e:
            print(f"WARNING: Failed to initialize Vertex AI: {e}")
            return

        
        # 1. Define Function Tools (Structured Data)
        self.function_tools = Tool.from_function_declarations([
            get_product, 
            get_stock, 
            get_price, 
            lookup_promo
        ])
        
        # 2. Define RAG Tool (Unstructured Data)
        # We try to get the existing corpus. If not found, RAG won't work until upload.
        self.rag_tool = None
        try:
            rag_corpus_name = get_rag_corpus_resource()
            if rag_corpus_name:
                print(f"Binding RAG Corpus: {rag_corpus_name}")
                self.rag_tool = Tool.from_retrieval(
                    retrieval=rag.Retrieval(
                        source=rag.VertexRagStore(
                            rag_resources=[rag.RagResource(rag_corpus=rag_corpus_name)],
                            similarity_top_k=3,
                            vector_distance_threshold=0.5,
                        ),
                    )
                )
            else:
                print("WARNING: No RAG Corpus found. RAG features disabled until a file is uploaded.")
        except Exception as e:
            print(f"WARNING: Failed to initialize RAG tool: {e}")

        tools_list = [self.function_tools]
        if self.rag_tool:
            tools_list.append(self.rag_tool)

        self.model = GenerativeModel(
            "gemini-1.5-pro-001",
            tools=tools_list,
            system_instruction="""You are Salez AI, a helpful sales assistant for a retail company. 
            You have access to tools to check product details, stock, prices, and promotions.
            You also have access to the company's knowledge base (SOPs, policies) via the Retrieval tool.
            
            Always answer in Bahasa Indonesia.
            If a user asks about a product, check its details first.
            If a user asks about stock or price, use the respective tools.
            If a user asks about policies (returns, warranty, etc), use the Retrieval tool (it happens automatically).
            """
        )
        self.chat = self.model.start_chat()

    async def run(self, user_input: str) -> Dict[str, Any]:
        """
        Runs the agent with the user input, handling function calls.
        """
        trace = [{"step": "Input", "details": user_input}]
        
        # Send initial message
        try:
            response = await self.chat.send_message_async(user_input)
        except Exception as e:
            return {"response": f"Error communicating with Gemini: {e}", "trace": trace}
        
        # Handle function calls loop
        while True:
            # Gemini might return text directly OR a function call
            if not response.candidates:
                 return {"response": "No response from model.", "trace": trace}

            part = response.candidates[0].content.parts[0]
            
            # Check if it's a function call
            if part.function_call:
                function_call = part.function_call
                function_name = function_call.name
                function_args = dict(function_call.args)
                
                trace.append({
                    "step": "Action", 
                    "details": f"Calling {function_name} with {function_args}"
                })
                
                # Execute tool
                tool_result = await self._execute_tool(function_name, function_args)
                
                trace.append({
                    "step": "Observation", 
                    "details": str(tool_result)
                })
                
                # Send result back to model
                response = await self.chat.send_message_async(
                    Part.from_function_response(
                        name=function_name,
                        response={"content": tool_result}
                    )
                )
            else:
                # It's a text response, we are done
                text_response = response.text
                trace.append({"step": "Output", "details": text_response})
                return {
                    "response": text_response,
                    "trace": trace
                }

    async def _execute_tool(self, name: str, args: Dict[str, Any]) -> Any:
        if name == "get_product":
            return get_product(**args)
        elif name == "get_stock":
            return get_stock(**args)
        elif name == "get_price":
            return get_price(**args)
        elif name == "lookup_promo":
            return lookup_promo(**args)
        # search_knowledge is no longer a manual tool, it's handled by RAG tool implicitly
        return "Error: Tool not found"

agent_instance = None

async def get_agent_response(message: str):
    global agent_instance
    if agent_instance is None:
        try:
            agent_instance = SalezAgent()
        except Exception as e:
            return {"response": f"System Error: Failed to initialize agent. {e}", "trace": []}

    # Re-initialize agent if corpus was just created (simple reload logic)
    if not agent_instance.rag_tool:
         # Check if corpus exists now
         try:
             if get_rag_corpus_resource():
                 print("Reloading agent to pick up new RAG corpus...")
                 agent_instance = SalezAgent()
         except:
             pass
             
    return await agent_instance.run(message)

