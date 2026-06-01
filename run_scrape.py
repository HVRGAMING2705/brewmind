import sys
import os
from dotenv import load_dotenv

# Setup path and env
sys.path.append(os.path.join(os.path.dirname(__file__), "backend"))
load_dotenv(".env")

# Import the unwrapped task function
from app.workers.tasks.scrape_pages import run

if __name__ == "__main__":
    print("Initiating Deep Scrape with auth_state.json...")
    run(
        url="https://app.brewcontent.ai/home",
        question="Initial Deep Sync (App)",
        auth_state_path="auth_state.json",
        auto_approve=True
    )
    print("App scraping completed!")
    
    print("Initiating Deep Scrape for main website...")
    run(
        url="https://brewcontent.ai",
        question="Initial Deep Sync (Website)",
        auth_state_path="auth_state.json",
        auto_approve=True
    )
    print("Scraping completed and pushed to Notion!")
