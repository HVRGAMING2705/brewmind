import os
from supabase import create_client, Client

url = os.environ.get("SUPABASE_URL", "https://qzrixkujqiihxvbxthkh.supabase.co")
key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6cml4a3VqcWlpaHh2Ynh0aGtoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODY1NTc0NiwiZXhwIjoyMDk0MjMxNzQ2fQ.TpGhQ-EsaTYPI5RruMcXgU_sFmCF6hjC6qztBl8XdMY")

supabase = create_client(url, key)

tickets = [
    {"ticket_ref": "TKT-A1B2C3D4", "name": "John Doe", "email": "john.doe@example.com", "issue_summary": "Billing Setup", "original_question": "How do I set up billing?", "status": "open"},
    {"ticket_ref": "TKT-E5F6G7H8", "name": "Jane Smith", "email": "jane.smith@example.com", "issue_summary": "Brand Kit", "original_question": "What is a Brand Kit?", "status": "auto_solved"},
    {"ticket_ref": "TKT-I9J0K1L2", "name": "Alice Cooper", "email": "alice@startup.io", "issue_summary": "Team Members", "original_question": "Can I invite team members?", "status": "manual_solved"},
    {"ticket_ref": "TKT-M3N4O5P6", "name": "Bob Dylan", "email": "bob@enterprise.com", "issue_summary": "500 Error", "original_question": "I am getting a 500 error when uploading video.", "status": "open"},
]

try:
    result = supabase.table('support_tickets').insert(tickets).execute()
    print(f"Inserted {len(result.data)} mock tickets.")
except Exception as e:
    print(f"Error: {e}")
