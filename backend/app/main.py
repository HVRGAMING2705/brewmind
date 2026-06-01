from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import chat, tickets, kb, admin

import logging
import os

app = FastAPI(
    title="BrewContent AI Support API",
    description="Backend API for enterprise AI support chatbot",
    version="1.0.0"
)

# Configure logging to write to a local file
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] [%(name)s] %(message)s',
    handlers=[
        logging.FileHandler(os.path.join(os.path.dirname(os.path.dirname(__file__)), "app.log")),
        logging.StreamHandler()
    ]
)

# Configure CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "https://salaried-outfield-twisted.ngrok-free.dev"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok", "service": "brewcontent-ai-backend"}

app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(tickets.router, prefix="/api/tickets", tags=["tickets"])
app.include_router(kb.router, prefix="/api/kb", tags=["kb"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
