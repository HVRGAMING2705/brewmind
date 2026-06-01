# pyrefly: ignore [missing-import]
from fastapi import APIRouter, BackgroundTasks, HTTPException
from app.models.chat import SupportTicketRequest, SupportTicketResponse
from app.workers.tasks.sla_escalations import send_escalation_email
from app.workers.tasks.scrape_pages import run as scrape_and_draft_kb
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/escalate", response_model=SupportTicketResponse)
async def escalate_ticket(ticket: SupportTicketRequest):
    """
    Triggered when the chatbot confidence is low and user wants to raise a ticket.
    """
    logger.info(f"Received escalation request for session {ticket.session_id}")
    
    # Dispatch email sending to Celery worker
    send_escalation_email.delay(
        ticket.user_email,
        ticket.question,
        ticket.context
    )
    
    # Trigger an auto-scrape if they provided a URL in context (simple heuristic for demo)
    if "http" in ticket.context:
        urls = [word for word in ticket.context.split() if "http" in word]
        if urls:
            scrape_and_draft_kb.delay(urls[0], ticket.question)
    
    return SupportTicketResponse(
        ticket_id="TKT-AUTO-GEN",
        status="open",
        message="Support ticket raised successfully. We will reach out shortly."
    )
