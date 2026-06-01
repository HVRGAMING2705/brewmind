import httpx
from app.workers.celery_app import celery_app
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.tasks.ingest_notion.run")
def run():
    logger.info("Running ingest_notion task")
    
    # Query Notion Knowledge Base database for "Not started" rows
    notion_url = f"https://api.notion.com/v1/databases/{settings.NOTION_DATABASE_ID}/query"
    headers = {
        "Authorization": f"Bearer {settings.NOTION_API_KEY}",
        "Content-Type": "application/json",
        "Notion-Version": "2022-06-28"
    }
    
    payload = {
        "filter": {
            "property": "Status",
            "status": {
                "equals": "Not started"
            }
        }
    }
    
    with httpx.Client() as client:
        response = client.post(notion_url, headers=headers, json=payload)
        if response.status_code != 200:
            logger.error(f"Failed to query Notion: {response.text}")
            return False
            
        results = response.json().get("results", [])
        
        for row in results:
            try:
                page_id = row["id"]
                props = row["properties"]
                
                # Extract URL
                source_url_prop = props.get("Source URL", {}).get("url")
                if not source_url_prop:
                    continue
                    
                # Update status to "In progress"
                client.patch(
                    f"https://api.notion.com/v1/pages/{page_id}",
                    headers=headers,
                    json={
                        "properties": {
                            "Status": {
                                "status": {
                                    "name": "In progress"
                                }
                            }
                        }
                    }
                )
                
                # Queue the scraping task
                celery_app.send_task(
                    "app.workers.tasks.scrape_pages.run",
                    kwargs={"url": source_url_prop, "question": f"Scraped from {source_url_prop}"}
                )
                logger.info(f"Queued scrape for {source_url_prop}")
                
            except Exception as e:
                logger.error(f"Error processing Notion row: {e}")
                
    return True
