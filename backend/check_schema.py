import os
import psycopg2

db_url = os.environ.get("DATABASE_URL")
if db_url:
    db_url = db_url.replace("hvr_@369", "hvr_%40369")
if not db_url:
    print("No DATABASE_URL found.")
    exit(1)

try:
    conn = psycopg2.connect(db_url)
    cur = conn.cursor()
    cur.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'support_tickets';")
    columns = cur.fetchall()
    print("support_tickets columns:")
    for col in columns:
        print(f"- {col[0]} ({col[1]})")
        
    cur.close()
    conn.close()
except Exception as e:
    print(f"DB Error: {e}")
