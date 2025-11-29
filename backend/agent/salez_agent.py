import os
from typing import List, Dict, Any
# from google.cloud import aiplatform
# import vertexai
# from vertexai.generative_models import GenerativeModel, ChatSession, Tool

from .tools import get_product, get_stock, get_price, lookup_promo, search_knowledge

# Mocking Vertex AI for development environment without credentials
class MockChatSession:
    def __init__(self):
        self.history = []

    async def send_message(self, message: str) -> str:
        # Simple rule-based mock for demonstration
        lower_msg = message.lower()
        response = ""
        
        if "stok" in lower_msg and "laptop" in lower_msg:
            stock = get_stock("laptop_x1")
            response = f"Stok Laptop X1 saat ini adalah {stock['stock']} unit."
        elif "harga" in lower_msg and "laptop" in lower_msg:
            price = get_price("laptop_x1")
            response = f"Harga Laptop X1 adalah Rp {price['price']:,}."
        elif "promo" in lower_msg:
            promo = lookup_promo("electronics")
            response = f"Promo saat ini: {promo}"
        elif "kebijakan" in lower_msg or "garansi" in lower_msg:
            rag_result = await search_knowledge(message)
            response = f"Berdasarkan dokumen perusahaan:\n{rag_result}"
        else:
            response = "Maaf, saya bisa membantu mengecek stok, harga, promo, atau informasi kebijakan perusahaan. Ada yang bisa saya bantu?"
            
        self.history.append({"role": "user", "parts": [message]})
        self.history.append({"role": "model", "parts": [response]})
        return response

class SalezAgent:
    def __init__(self):
        # In real implementation:
        # vertexai.init(project="your-project-id", location="asia-southeast1")
        # tools = [get_product, get_stock, get_price, lookup_promo, search_knowledge]
        # self.model = GenerativeModel("gemini-1.5-pro", tools=tools)
        # self.chat = self.model.start_chat()
        self.chat = MockChatSession()

    async def run(self, user_input: str) -> Dict[str, Any]:
        """
        Runs the agent with the user input.
        Returns the response and reasoning trace (if available).
        """
        # In real implementation, we would capture the function calling steps
        response = await self.chat.send_message(user_input)
        
        return {
            "response": response,
            "trace": [
                {"step": "Input", "details": user_input},
                {"step": "Reasoning", "details": "Analyzing intent..."},
                # Mock trace
                {"step": "Action", "details": "Called tool if needed (mocked)"},
                {"step": "Output", "details": response}
            ]
        }

agent_instance = SalezAgent()

async def get_agent_response(message: str):
    return await agent_instance.run(message)
