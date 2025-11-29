"""
Salez Agent using Google ADK (Agent Development Kit)
This implementation integrates with existing RAG and database.
"""
from google.adk.agents import Agent
from google.adk.models import Gemini
from typing import Dict, Any
import os

def get_product(name: str) -> dict:
    """Retrieves product details by name."""
    from .tools import get_product as get_product_impl
    result = get_product_impl(name)
    if "error" in result:
        return {"status": "error", "error_message": result["error"]}
    return {"status": "success", **result}

def get_stock(product_id: str) -> dict:
    """Retrieves stock level for a product."""
    from .tools import get_stock as get_stock_impl
    result = get_stock_impl(product_id)
    if "error" in result:
        return {"status": "error", "error_message": result["error"]}
    return {"status": "success", **result}

def get_price(product_id: str) -> dict:
    """Retrieves price for a product."""
    from .tools import get_price as get_price_impl
    result = get_price_impl(product_id)
    if "error" in result:
        return {"status": "error", "error_message": result["error"]}
    return {"status": "success", **result}

def lookup_promo(category: str) -> dict:
    """Looks up active promotions for a category."""
    from .tools import lookup_promo as lookup_promo_impl
    promo = lookup_promo_impl(category)
    return {"status": "success", "promo": promo}

def search_knowledge(query: str) -> dict:
    """Searches the company knowledge base (SOPs, policies, FAQs) using RAG."""
    try:
        # Use the existing RAG implementation
        from .rag import retrieve_documents
        import asyncio
        
        # Run async function in sync context
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        results = loop.run_until_complete(retrieve_documents(query))
        loop.close()
        
        if not results:
            return {
                "status": "success",
                "result": "Tidak ada informasi relevan ditemukan di knowledge base."
            }
        
        content = "\n\n".join([f"[{doc['source']}]: {doc['content']}" for doc in results])
        return {"status": "success", "result": content}
    except Exception as e:
        return {"status": "error", "error_message": f"RAG search failed: {str(e)}"}

# Ensure environment variables are set for Vertex AI
if not os.getenv("GOOGLE_CLOUD_PROJECT"):
    raise ValueError("GOOGLE_CLOUD_PROJECT environment variable is required")
if not os.getenv("GOOGLE_CLOUD_LOCATION"):
    raise ValueError("GOOGLE_CLOUD_LOCATION environment variable is required")

# Create ADK Agent with RAG integration
salez_adk_agent = Agent(
    name="salez_assistant",
    model=Gemini(model="gemini-2.5-flash"),
    description="AI Sales Assistant untuk retail yang bisa mengecek stok, harga, promo, dan menjawab pertanyaan tentang kebijakan perusahaan.",
    instruction="""You are Salez AI, a helpful sales assistant for a retail company in Indonesia.
    
    You have access to tools to:
    - Check product details (get_product)
    - Check stock levels (get_stock)
    - Check prices (get_price)
    - Look up promotions (lookup_promo)
    - Search company knowledge base for policies, SOPs, FAQs (search_knowledge)
    
    Always answer in Bahasa Indonesia.
    Be friendly and helpful.
    
    When user asks about:
    - Products → use get_product
    - Stock → use get_stock
    - Prices → use get_price
    - Promotions → use lookup_promo
    - Company policies, returns, warranty, SOPs → use search_knowledge
    """,
    tools=[get_product, get_stock, get_price, lookup_promo, search_knowledge],
)

async def get_adk_agent_response(message: str) -> Dict[str, Any]:
    """
    Get response from ADK agent using Runner.
    """
    try:
        from google.adk.runners import Runner
        from google.adk.sessions import InMemorySessionService
        from google import genai
        
        # Create session service and runner
        session_service = InMemorySessionService()
        runner = Runner(
            agent=salez_adk_agent,
            session_service=session_service
        )
        
        # Create user message
        user_message = genai.types.Content(
            role='user',
            parts=[genai.types.Part(text=message)]
        )
        
        # Run agent and collect response
        final_response = ""
        trace_steps = []
        
        async for event in runner.run_async(
            app_name="salez_assistant",
            session_id="default_session",
            new_content=user_message
        ):
            # Collect final response from agent output
            if hasattr(event, 'agent_output') and event.agent_output:
                if hasattr(event.agent_output, 'parts'):
                    for part in event.agent_output.parts:
                        if hasattr(part, 'text'):
                            final_response += part.text
            
            # Collect trace information
            if hasattr(event, 'event_type'):
                trace_steps.append({
                    "step": str(event.event_type),
                    "details": str(event)[:100]  # Truncate for brevity
                })
        
        return {
            "response": final_response if final_response else "Maaf, tidak ada respons dari agent.",
            "trace": trace_steps if trace_steps else [
                {"step": "ADK Agent", "details": "Using Google ADK Agent with RAG"}
            ]
        }
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"Error in get_adk_agent_response: {error_trace}")
        return {
            "response": f"Error: {str(e)}",
            "trace": [{"step": "Error", "details": str(e)}]
        }
