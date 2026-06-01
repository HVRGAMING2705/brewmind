import asyncio
from app.workers.celery_app import celery_app
from app.services.notion_service import notion_service
import asyncio
import logging

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.tasks.draft_kb_from_unresolved.run")
def run(topic: str, examples: list):
    logger.info(f"Running draft_kb_from_unresolved task for topic: {topic}")
    
    # Identify unresolved questions and create a draft in Notion Review Queue
    try:
        # We use asyncio.run because Celery tasks are synchronous but notion_service is async
        result = asyncio.run(notion_service.create_draft_page(
            title=f"Auto-Draft: {topic}",
            content=f"Users are frequently asking about: {topic}.\n\nContext: {', '.join(examples)}\n\nPlease fill out this article.",
            source_url="user-chat"
        ))
        logger.info(f"Successfully drafted Notion page: {result.get('id')}")
        return True
    except Exception as e:
        logger.error(f"Failed to draft unresolved question: {e}")
        return False
