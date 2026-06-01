from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.orchestrator.pipeline import process_chat_query
import json
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.websocket("/ws/{session_id}")
async def websocket_chat(websocket: WebSocket, session_id: str):
    await websocket.accept()
    
    # We could load chat history from DB here based on session_id
    history = []
    
    try:
        while True:
            # Receive message from frontend
            data = await websocket.receive_text()
            payload = json.loads(data)
            
            user_message = payload.get("message")
            if not user_message:
                continue
                
            history.append({"role": "user", "content": user_message})
            
            # Process query through orchestrator
            full_response = ""
            async for chunk_str in process_chat_query(history, session_id):
                await websocket.send_text(chunk_str)
                
                # Try to accumulate the final text to save to history
                try:
                    chunk_json = json.loads(chunk_str.strip())
                    if chunk_json["type"] == "chunk":
                        full_response += chunk_json["data"]
                except:
                    pass
            
            # Save to history
            history.append({"role": "assistant", "content": full_response})
            
            # Note: In a real app, save history to Supabase here
            
    except WebSocketDisconnect:
        logger.info(f"Client disconnected: {session_id}")
    except Exception as e:
        logger.error(f"Error in websocket chat: {e}")
        await websocket.send_text(json.dumps({"type": "error", "data": "Internal server error"}))
