import logging
from app.workers.celery_app import celery_app
from app.services.notion_service import notion_service
from app.services.ollama_service import generate_embedding
from app.db.supabase import supabase_client
import asyncio

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.tasks.embed_kb.run")
def run(article_id: int, notion_page_id: str, content: str, title: str):
    logger.info(f"Running embed_kb task for {title}")
    
    try:
        # Generate embedding
        embedding = asyncio.run(generate_embedding(content))
        if not embedding:
            logger.error(f"Failed to generate embedding for {title}")
            return False
            
        # Ensure embedding is 384 dims
        if len(embedding) > 384:
            padded_embedding = embedding[:384]
        else:
            padded_embedding = embedding + [0.0] * (384 - len(embedding))
        
        # Update Supabase kb_chunks
        supabase_client.table("kb_chunks").update({
            "embedding": padded_embedding
        }).eq("id", article_id).execute()
        
        logger.info(f"Successfully saved embedding for {title} in Supabase")
        
        # Mark as synced in Notion
        success = asyncio.run(notion_service.mark_page_as_synced(notion_page_id))
        if success:
            logger.info(f"Marked {title} as Embedding Synced in Notion")
        else:
            logger.warning(f"Failed to mark {title} as synced in Notion")
            
        return True
    except Exception as e:
        logger.error(f"Error in embed_kb task: {e}")
        return False
