from app.workers.celery_app import celery_app
from app.services.notion_service import notion_service
from app.core.config import settings
from playwright.sync_api import sync_playwright
import logging
import asyncio
from urllib.parse import urlparse, urljoin
import json

logger = logging.getLogger(__name__)

@celery_app.task(name="app.workers.tasks.scrape_pages.run")
def run(url: str, question: str, session_data: dict = None, auth_state_path: str = "/app/auth_state.json", auto_approve: bool = False):
    """
    1. Uses Playwright to deeply scrape semantic content from a SPA/React app securely.
    2. Enqueues and visits multiple pages within the same domain.
    3. Writes a Draft page to Notion Review Queue for each page found.
    """
    logger.info(f"Starting deep scraping task for {url}")
    
    max_pages = 20
    visited = set()
    queue = [url]
    
    netloc_parts = urlparse(url).netloc.split('.')
    root_domain = ".".join(netloc_parts[-2:]) if len(netloc_parts) >= 2 else urlparse(url).netloc
    
    scraped_data = []
    
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            try:
                context = browser.new_context(storage_state=auth_state_path)
                logger.info(f"Loaded auth state from {auth_state_path}")
            except Exception as e:
                logger.error(f"Failed to load auth state: {e}. Falling back to default context.")
                context = browser.new_context()
            
            page = context.new_page()
            
            while queue and len(visited) < max_pages:
                current_url = queue.pop(0)
                
                if current_url in visited:
                    continue
                    
                visited.add(current_url)
                logger.info(f"Scraping {current_url}")
                
                try:
                    page.goto(current_url, wait_until="networkidle", timeout=15000)
                except Exception as e:
                    logger.error(f"Failed to navigate to {current_url}: {e}")
                    continue
                
                if "/login" in page.url:
                    logger.error("Scraping failed: Session expired or invalid on redirect to login.")
                    break
                    
                # Extract content
                main_element = page.locator("main")
                try:
                    if main_element.count() > 0:
                        content = main_element.first.inner_text()
                    else:
                        content = page.locator("body").inner_text()
                except Exception as ex:
                    logger.warning(f"Failed to extract content on {current_url}: {ex}")
                    content = ""
                    
                if content:
                    logger.info(f"Collected content for {current_url}")
                    scraped_data.append({
                        "url": current_url,
                        "content": content
                    })
                
                # Extract and enqueue links
                try:
                    links = page.locator("a").element_handles()
                    for link in links:
                        href = link.get_attribute("href")
                        if href:
                            absolute_url = urljoin(current_url, href)
                            parsed_url = urlparse(absolute_url)
                            
                            # Only enqueue links on the same domain and strip fragments
                            clean_url = f"{parsed_url.scheme}://{parsed_url.netloc}{parsed_url.path}"
                            if (parsed_url.netloc == root_domain or parsed_url.netloc.endswith("." + root_domain)) and clean_url not in visited and clean_url not in queue:
                                queue.append(clean_url)
                except Exception as ex:
                    logger.warning(f"Failed to extract links on {current_url}: {ex}")
                            
            browser.close()
            
    except Exception as e:
        logger.error(f"Error in deep scraping task: {e}")
        
    finally:
        # ALWAYS write collected pages to Notion, even if the spider crashes halfway
        if scraped_data:
            logger.info(f"Writing {len(scraped_data)} collected pages to Notion...")
            for data in scraped_data:
                try:
                    if not auto_approve:
                        asyncio.run(notion_service.create_draft_page(
                            title=f"Scraped: {data['url']}",
                            content=f"Raw text extracted from {data['url']}:\n\n{data['content']}",
                            source_url=data['url']
                        ))
                    else:
                        asyncio.run(notion_service.create_approved_page(
                            title=f"Auto-Resolved for: {data['url']}",
                            content=f"Automatically ingested data from {data['url']}:\n\n{data['content']}",
                            source_url=data['url']
                        ))
                except Exception as e:
                    logger.error(f"Failed to save {data['url']} to Notion: {e}")
            
    return True
