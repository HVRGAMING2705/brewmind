import asyncio
import websockets
import json

async def test_chat():
    uri = "ws://127.0.0.1:8001/api/chat/ws/test-session-123"
    async with websockets.connect(uri) as websocket:
        print("Connected to WebSocket.")
        
        # Test 1: Generic AI Request that should pivot
        message = {
            "type": "chat",
            "data": "Draft a LinkedIn post for me about the new AI features."
        }
        await websocket.send(json.dumps(message))
        
        print("Sent generic request. Waiting for response stream...")
        while True:
            try:
                response = await websocket.recv()
                data = json.loads(response)
                
                if data["type"] == "status":
                    print(f"[STATUS] {data['data']}")
                elif data["type"] == "chunk":
                    print(data["data"], end="", flush=True)
                elif data["type"] == "done":
                    print(f"\n[DONE] Meta: {data['data']}")
                    break
            except Exception as e:
                print(f"Error: {e}")
                break

asyncio.run(test_chat())
