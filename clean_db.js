const SUPABASE_URL = "https://qzrixkujqiihxvbxthkh.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6cml4a3VqcWlpaHh2Ynh0aGtoIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODY1NTc0NiwiZXhwIjoyMDk0MjMxNzQ2fQ.TpGhQ-EsaTYPI5RruMcXgU_sFmCF6hjC6qztBl8XdMY";

async function run() {
  try {
    // Check if there are any articles
    const res = await fetch(`${SUPABASE_URL}/rest/v1/kb_articles?select=title,content`, {
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    const data = await res.json();
    console.log("Current articles:", data);

    // Delete all articles (this cascades to chunks)
    const delRes = await fetch(`${SUPABASE_URL}/rest/v1/kb_articles`, {
      method: 'DELETE',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }
    });
    console.log("Delete status:", delRes.status);
  } catch (err) {
    console.error(err);
  }
}

run();
