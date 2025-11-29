from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Salez AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Admin Router
from api.admin import router as admin_router
app.include_router(admin_router)

@app.get("/")
def health_check():
    return {"status": "ok", "service": "Salez AI Backend"}

from pydantic import BaseModel
from fastapi import UploadFile, File

class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    # Lazy import to avoid blocking at startup
    from agent.salez_agent import get_agent_response
    result = await get_agent_response(request.message)
    return result

@app.post("/chat/adk")
async def chat_adk_endpoint(request: ChatRequest):
    """Chat endpoint using Google ADK Agent"""
    from agent.salez_adk_agent import get_adk_agent_response
    result = await get_adk_agent_response(request.message)
    return result

@app.post("/knowledge/upload")
async def upload_knowledge_endpoint(file: UploadFile = File(...)):
    # Lazy import to avoid blocking at startup
    from agent.rag import upload_knowledge
    content = await file.read()
    result = await upload_knowledge(content, file.filename)
    return result

@app.get("/health")
def health_check_alt():
    return {"status": "ok", "service": "Salez AI Backend"}

# WebSocket endpoint
from fastapi import WebSocket
from api.websocket import websocket_chat_endpoint

@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket_chat_endpoint(websocket)


