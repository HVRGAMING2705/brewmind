from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "brewcontent_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    imports=(
        "app.workers.tasks.ingest_notion",
        "app.workers.tasks.ingest_review_approved",
        "app.workers.tasks.embed_kb",
        "app.workers.tasks.draft_kb_from_unresolved",
        "app.workers.tasks.scrape_pages",
        "app.workers.tasks.sla_escalations",
        "app.workers.tasks.auto_heal_knowledge",
    )
)

celery_app.conf.beat_schedule = {
    "ingest-notion-approved-every-1-minute": {
        "task": "app.workers.tasks.ingest_review_approved.run",
        "schedule": 60.0,
    },
    "proactive-site-crawl-every-hour": {
        "task": "app.workers.tasks.scrape_pages.run",
        "schedule": 3600.0,  # Run exactly every 1 hour (3600 seconds)
        "kwargs": {
            "url": settings.SCRAPE_BASE_URL,
            "question": "Proactive Full Site Crawl",
            "auto_approve": True
        }
    }
}
