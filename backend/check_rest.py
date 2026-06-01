import os
import requests

url = os.environ.get("SUPABASE_URL") + "/rest/v1/?apikey=" + os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

try:
    response = requests.get(url)
    data = response.json()
    props = data.get("definitions", {}).get("support_tickets", {}).get("properties", {})
    print("Columns in support_tickets:")
    for col in props.keys():
        print("-", col)
except Exception as e:
    print(e)
