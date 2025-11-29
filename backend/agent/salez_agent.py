import os
import vertexai
from vertexai.generative_models import GenerativeModel, Tool, Part, Content
from typing import List, Dict, Any
from dotenv import load_dotenv

from .tools import get_product, get_stock, get_price, lookup_promo, search_knowledge

load_dotenv()

PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
LOCATION = "asia-southeast1"

if PROJECT_ID:
    vertexai.init(project=PROJECT_ID, location=LOCATION)

class SalezAgent:
    def __init__(self):
        if not PROJECT_ID:
             print("WARNING: GOOGLE_CLOUD_PROJECT not set. Agent will fail.")
        
        # Define tools
        self.tools = Tool.from_function_declarations([
            get_product, 
            get_stock, 
            get_price, 
            lookup_promo, 
            search_knowledge
        ])
        
        self.model = GenerativeModel(
            "gemini-1.5-pro-001",
            tools=[self.tools],
            system_instruction="""You are Salez AI, a helpful sales assistant for a retail company. 
            You have access to tools to check product details, stock, prices, and promotions.
            You can also search the company's knowledge base (SOPs, policies) using search_knowledge.
            
            Always answer in Bahasa Indonesia.
            If a user asks about a product, check its details first.
            If a user asks about stock or price, use the respective tools.
            If a user asks about policies (returns, warranty, etc), use search_knowledge.
            """
        )
        self.chat = self.model.start_chat()

    async def run(self, user_input: str) -> Dict[str, Any]:
        """
        Runs the agent with the user input, handling function calls.
        """
        trace = [{"step": "Input", "details": user_input}]
        
        # Send initial message
        response = await self.chat.send_message_async(user_input)
        
        # Handle function calls loop
        while True:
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
        elif name == "search_knowledge":
            return await search_knowledge(**args)
        return "Error: Tool not found"

agent_instance = SalezAgent()

async def get_agent_response(message: str):
    return await agent_instance.run(message)
