from app.workers.celery_app import celery_app
from app.db.supabase import supabase_client
import logging
from app.core.config import settings
import smtplib
from email.message import EmailMessage

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.tasks.sla_escalations.run")
def run():
    logger.info("Running sla_escalations task")
    # Identify tickets breaching SLA and escalate
    return True

@celery_app.task(name="app.workers.tasks.sla_escalations.send_escalation_email")
def send_escalation_email(user_email: str, question: str, context: str):
    logger.info(f"Sending L2 escalation email to support for user {user_email}")
    
    try:
        import uuid
        ticket_ref = f"TKT-{str(uuid.uuid4())[:8].upper()}"
        
        from app.utils.email_templates import get_ticket_email_html
        html_content = get_ticket_email_html(ticket_ref=ticket_ref, question=question)

        msg = EmailMessage()
        msg.set_content(f"Hello,\n\nWe have received your support request. Our team will look into this and get back to you shortly.\n\nYour Question:\n{question}\n\nThank you,\nBrewContent Support")
        msg.add_alternative(html_content, subtype='html')
        msg['Subject'] = f"Support Ticket Received: {ticket_ref}"
        msg['From'] = settings.SMTP_FROM
        msg['To'] = user_email

        # Note: Need correct env variables to actually send
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.send_message(msg)
            
        # Log to Supabase
        supabase_client.table('support_tickets').insert({
            "ticket_ref": ticket_ref,
            "name": "User",
            "email": user_email,
            "issue_summary": question[:100],
            "original_question": question,
            "status": "open"
        }).execute()
        return True
    except Exception as e:
        logger.error(f"Failed to process L2 escalation: {e}")
        return False
