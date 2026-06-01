import httpx
from app.core.config import settings
from datetime import datetime

class NotionService:
    def __init__(self):
        self.base_url = "https://api.notion.com/v1"
        self.headers = {
            "Authorization": f"Bearer {settings.NOTION_API_KEY}",
            "Content-Type": "application/json",
            "Notion-Version": "2022-06-28"
        }
        self.database_id = settings.NOTION_DATABASE_ID

    async def create_draft_page(self, title: str, content: str = "", source_url: str = "", auto_approve: bool = False) -> dict:
        """
        Creates a new draft page in the Notion Knowledge Base database for an unresolved question.
        If auto_approve is True, sets status to 'Done' instead of 'Not started'.
        """
        if len(content) > 2000:
            content = content[:1997] + "..."
            
        if not content:
            content = "Please write the answer to this question here..."

        status_name = "Done" if auto_approve else "Not started"

        payload = {
            "parent": {"database_id": self.database_id},
            "properties": {
                "KB Articles": {
                    "title": [{"text": {"content": title}}]
                },
                "Status": {
                    "status": {"name": status_name}
                },
                "Embedding Synced": {
                    "checkbox": False
                }
            },
            "children": [
                {
                    "object": "block",
                    "type": "paragraph",
                    "paragraph": {
                        "rich_text": [{"type": "text", "text": {"content": content}}]
                    }
                }
            ]
        }
        
        if source_url:
            payload["properties"]["Source URL"] = {"url": source_url}
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/pages",
                headers=self.headers,
                json=payload
            )
            if response.status_code != 200:
                print("Notion Error:", response.text)
            response.raise_for_status()
            return response.json()

    async def get_approved_unsynced_pages(self) -> list:
        """
        Fetches pages from Notion where Status == Done and Embedding Synced == False
        """
        payload = {
            "filter": {
                "and": [
                    {
                        "property": "Status",
                        "status": {
                            "equals": "Done"
                        }
                    },
                    {
                        "property": "Embedding Synced",
                        "checkbox": {
                            "equals": False
                        }
                    }
                ]
            }
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/databases/{self.database_id}/query",
                headers=self.headers,
                json=payload
            )
            if response.status_code != 200:
                print(f"Failed to query Notion: {response.text}")
                return []
            return response.json().get("results", [])

    async def mark_page_as_synced(self, page_id: str) -> bool:
        """
        Updates the Notion page to set Embedding Synced = True and updates Last Crawled date.
        """
        payload = {
            "properties": {
                "Embedding Synced": {
                    "checkbox": True
                },
                "Last Crawled": {
                    "date": {
                        "start": datetime.utcnow().isoformat()
                    }
                }
            }
        }
        async with httpx.AsyncClient() as client:
            response = await client.patch(
                f"{self.base_url}/pages/{page_id}",
                headers=self.headers,
                json=payload
            )
            return response.status_code == 200

    async def get_page_content(self, page_id: str) -> str:
        """
        Extracts the text content from the blocks of a Notion page.
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{self.base_url}/blocks/{page_id}/children",
                headers=self.headers
            )
            if response.status_code != 200:
                return ""
                
            blocks = response.json().get("results", [])
            content = ""
            for block in blocks:
                block_type = block.get("type")
                if block_type and block_type in block:
                    rich_texts = block[block_type].get("rich_text", [])
                    for rt in rich_texts:
                        content += rt.get("plain_text", "")
                    content += "\n"
            return content.strip()

notion_service = NotionService()
