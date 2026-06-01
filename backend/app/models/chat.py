# pyrefly: ignore [missing-import]
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict, Any

class Message(BaseModel):
    role: str # 'user' or 'assistant'
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    session_id: str

class ChatResponse(BaseModel):
    content: str
    confidence_score: float
    requires_escalation: bool
    sources: List[Dict[str, Any]] = []

class SupportTicketRequest(BaseModel):
    session_id: str
    user_email: EmailStr
    question: str
    context: str

class SupportTicketResponse(BaseModel):
    ticket_id: str
    status: str
    message: str
