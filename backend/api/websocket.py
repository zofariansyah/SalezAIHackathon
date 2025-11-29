from fastapi import WebSocket, WebSocketDisconnect
import json
from typing import Dict, Any
import os
from dotenv import load_dotenv

# Load environment variables before importing agent
load_dotenv()

async def websocket_chat_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time chat with ADK agent.
    Streams responses as they're generated.
    """
    await websocket.accept()
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            message_data = json.loads(data)
            user_message = message_data.get("message", "")
            
            if not user_message:
                continue
            
            # Import here to avoid circular imports
            from agent.salez_adk_agent import salez_adk_agent
            from google.adk.runners import Runner
            from google.adk.sessions import InMemorySessionService
            from google import genai
            
            # Send acknowledgment
            await websocket.send_json({
                "type": "status",
                "status": "processing"
            })
            
            try:
                # Create session service and runner
                session_service = InMemorySessionService()
                runner = Runner(
                    app_name="agents",  # Match the implied app name from path
                    agent=salez_adk_agent,
                    session_service=session_service
                )
                
                # Create session explicitly
                session_id = f"ws_{id(websocket)}"
                await runner.session_service.create_session(
                    session_id=session_id,
                    app_name="agents",
                    user_id="user"
                )
                
                # Create user message
                from google import genai
                user_content = genai.types.Content(
                    role='user',
                    parts=[genai.types.Part(text=user_message)]
                )
                
                # Stream agent response
                current_response = ""
                
                async for event in runner.run_async(
                    user_id="user",
                    session_id=session_id,
                    new_message=user_content
                ):
                    # Send event type for debugging
                    event_type = type(event).__name__
                    await websocket.send_json({
                        "type": "trace",
                        "event_type": event_type
                    })
                    
                    # Check for text content in the event
                    if hasattr(event, 'content') and event.content:
                        if hasattr(event.content, 'parts'):
                            for part in event.content.parts:
                                if hasattr(part, 'text') and part.text:
                                    # Send incremental text
                                    current_response += part.text
                                    await websocket.send_json({
                                        "type": "chunk",
                                        "content": part.text,
                                        "full_content": current_response
                                    })
                
                # Send completion signal
                await websocket.send_json({
                    "type": "complete",
                    "full_content": current_response if current_response else "Maaf, tidak ada respons."
                })
                
            except Exception as e:
                import traceback
                error_trace = traceback.format_exc()
                print(f"Error in WebSocket chat: {error_trace}")
                
                await websocket.send_json({
                    "type": "error",
                    "error": str(e)
                })
    
    except WebSocketDisconnect:
        print("WebSocket disconnected")
    except Exception as e:
        print(f"WebSocket error: {e}")
        try:
            await websocket.close()
        except:
            pass
