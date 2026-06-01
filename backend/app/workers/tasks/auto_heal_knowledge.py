import logging
# pyrefly: ignore [missing-import]
import redis
from app.workers.celery_app import celery_app
from app.core.config import settings

logger = logging.getLogger(__name__)

# Basic Redis client
r = redis.from_url(settings.REDIS_URL)

@celery_app.task(name="app.workers.tasks.auto_heal_knowledge.run")
def run(question: str):
    logger.info(f"Auto-heal triggered for missing knowledge: {question}")
    
    cooldown_key = "auto_heal_cooldown"
    
    # Cooldown check to prevent scraping the entire site every time an unanswerable question is asked
    if r.exists(cooldown_key):
        logger.warning(f"Auto-heal skipped. Scraper ran recently and is on cooldown.")
        return False
        
    # Set cooldown for 1 hour (3600 seconds)
    r.setex(cooldown_key, 3600, "active")
    
    logger.info("Cooldown passed. Triggering live scrape to self-heal Knowledge Base.")
    
    # Trigger scraper with auto_approve flag
    celery_app.send_task(
        "app.workers.tasks.scrape_pages.run",
        kwargs={
            "url": settings.SCRAPE_BASE_URL,
            "question": question,
            "auto_approve": True
        }
    )
    
    return True
