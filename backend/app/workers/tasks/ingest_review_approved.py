import logging
from app.workers.celery_app import celery_app
from app.services.notion_service import notion_service
import asyncio
from app.db.supabase import supabase_client

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.tasks.ingest_review_approved.run")
def run():
    logger.info("Running ingest_review_approved task to pull from Notion")
    
    try:
        pages = asyncio.run(notion_service.get_approved_unsynced_pages())
        if not pages:
            logger.info("No approved, unsynced pages found in Notion.")
            return True
            
        for page in pages:
            page_id = page["id"]
            props = page.get("properties", {})
            
            # Extract Title
            title = "Untitled"
            title_prop = props.get("KB Articles", {}).get("title", [])
            if title_prop:
                title = title_prop[0].get("plain_text", title)
                
            # Extract URL
            source_url = props.get("Source URL", {}).get("url")
            
            # Fetch content
            content = asyncio.run(notion_service.get_page_content(page_id))
            
            if not content:
                logger.warning(f"Skipping page {page_id} because content is empty.")
                continue
                
            if "Please write the answer to this question" in content or title.startswith("Unresolved: ") or title.startswith("Draft for: "):
                logger.warning(f"Skipping page {page_id} because it is a placeholder or draft.")
                # Optional: Revert status in Notion back to 'Not started' here if we wanted
                continue
            # Check if it already exists by title
            existing = supabase_client.table("kb_chunks").select("id").eq("title", title).execute()
            
            if existing.data:
                # Update
                article_id = existing.data[0]["id"]
                logger.info(f"Updating {title} in Supabase")
                supabase_client.table("kb_chunks").update({
                    "content": content,
                    "url": source_url
                }).eq("id", article_id).execute()
            else:
                # Insert
                logger.info(f"Inserting {title} into Supabase")
                response = supabase_client.table("kb_chunks").insert({
                    "title": title,
                    "content": content,
                    "url": source_url
                }).execute()
                article_id = response.data[0]["id"]
            
            # Queue the embedding generation task
            celery_app.send_task(
                "app.workers.tasks.embed_kb.run",
                kwargs={
                    "article_id": article_id,
                    "notion_page_id": page_id,
                    "content": content,
                    "title": title
                }
            )
            logger.info(f"Queued embedding task for {title}")
            
        return True
    except Exception as e:
        logger.error(f"Error in ingest_review_approved task: {e}")
        return False
