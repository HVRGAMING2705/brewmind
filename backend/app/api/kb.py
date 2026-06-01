from fastapi import APIRouter, HTTPException, Body
from typing import Dict, Any
from app.core.config import settings
from app.workers.celery_app import celery_app
from urllib.parse import urlparse
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/scrape-secure")
async def scrape_secure(
    url_path: str = Body(...),
    session_data: Dict[str, Any] = Body(...)
):
    """
    Secure endpoint for admin/dev to trigger authenticated scraping.
    """
    # 1. URL Whitelisting Validation
    if not url_path.startswith(settings.SCRAPE_ALLOWED_PATH_PREFIX):
        raise HTTPException(status_code=400, detail="URL path not allowed")
        
    full_url = f"{settings.SCRAPE_BASE_URL.rstrip('/')}/{url_path.lstrip('/')}"
    parsed_base = urlparse(settings.SCRAPE_BASE_URL)
    parsed_target = urlparse(full_url)
    
    if parsed_base.netloc != parsed_target.netloc:
        raise HTTPException(status_code=400, detail="Cross-origin scraping not allowed")
        
    # Trigger Celery Task and wait for it to finish
    logger.info(f"Triggering secure scrape for {full_url}")
    
    # We pass the url and the stringified session_data (or dict) to the task
    task = celery_app.send_task(
        "app.workers.tasks.scrape_pages.run",
        kwargs={
            "url": full_url,
            "question": f"Secure Scrape: {url_path}",
            "session_data": session_data
        }
    )
    
    try:
        # Wait for the background task to complete so the frontend can show a loading screen
        result = task.get(timeout=120)
        return {"status": "success", "message": "Scrape task finished.", "result": result}
    except Exception as e:
        logger.error(f"Scrape task failed or timed out: {e}")
        raise HTTPException(status_code=500, detail="Scraping task failed or timed out.")

@router.get("/articles")
async def get_kb_articles():
    """Fetch distinct indexed URLs from the knowledge base."""
    from app.db.supabase import supabase_client
    try:
        # Supabase doesn't easily support DISTINCT on specific columns without RPC in simple select.
        # So we fetch a subset and deduplicate in memory.
        response = supabase_client.table('kb_chunks').select('url').limit(100).execute()
        
        unique_urls = set()
        articles = []
        for row in response.data:
            url = row['url']
            if url not in unique_urls:
                unique_urls.add(url)
                # Generate a human-readable title from the URL path
                path = urlparse(url).path
                title = path.strip("/").split("/")[-1].replace("-", " ").title()
                if not title:
                    title = "Home Dashboard"
                articles.append({"title": title, "url": url})
                
                if len(articles) >= 5: # Only return top 5
                    break
                    
        return articles
    except Exception as e:
        logger.error(f"Failed to fetch KB articles: {e}")
        return []
