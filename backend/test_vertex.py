
import asyncio
from google import genai

async def test_vertex():
    print("Initializing Vertex AI Client...")
    try:
        client = genai.Client(
            vertexai=True,
            project="testgcpai",
            location="us-central1"
        )
        print("Client initialized.")
        
        print("Generating content with gemini-1.5-flash-001...")
        response = await client.aio.models.generate_content(
            model="gemini-1.5-flash-001",
            contents="Hello, are you working?"
        )
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_vertex())
