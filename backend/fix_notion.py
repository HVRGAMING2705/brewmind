import httpx
import os
import json
from app.workers.celery_app import celery_app

page_id = "36ec3cb8-dd97-8153-a09b-fac7477e66b0"
key = os.environ.get('NOTION_API_KEY')
headers = {
    'Authorization': f'Bearer {key}',
    'Content-Type': 'application/json',
    'Notion-Version': '2022-06-28'
}

pricing_text = """
BrewContent AI Subscription Plans and Pricing Tiers:
1. Free Plan - $0/month (Per User)
   - Brew Creative Credits: 2 Images + 1 Video/day
   - Brew Text Credits: 30K Credits

2. Basic Plan - $29/month (Per User)
   - Brew Creative Credits: 65 Credits
   - Brew Text Credits: 140K Credits

3. Pro Plan - $59/month (Per User)
   - Brew Creative Credits: 172 Credits
   - Brew Text Credits: 200K Credits

4. Motion Plan - $199/month (Per User)
   - Brew Creative Credits: 600 Credits
   - Brew Text Credits: 140K Credits
"""

# Append block
block_payload = {
    "children": [
        {
            "object": "block",
            "type": "paragraph",
            "paragraph": {
                "rich_text": [{"type": "text", "text": {"content": pricing_text}}]
            }
        }
    ]
}

res1 = httpx.patch(f"https://api.notion.com/v1/blocks/{page_id}/children", headers=headers, json=block_payload)
print("Block append status:", res1.status_code)

# Update status
status_payload = {
    "properties": {
        "Status": {
            "status": {"name": "Done"}
        }
    }
}
res2 = httpx.patch(f"https://api.notion.com/v1/pages/{page_id}", headers=headers, json=status_payload)
print("Page update status:", res2.status_code)

# Trigger Celery Task
celery_app.send_task("app.workers.tasks.ingest_review_approved.run")
print("Queued ingest task!")
