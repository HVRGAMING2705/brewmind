# BrewContent AI Support

Enterprise AI support chatbot platform, seamlessly embedded into the BrewContent application.

## 🚀 Running Locally on Windows

1. **Open PowerShell**
2. **Navigate to the project directory**:
   ```powershell
   cd C:\Users\VikranthReddyCloudan\Desktop\brewcontent-ai-support
   ```
3. **Set up Environment Variables**:
   Copy `.env.example` to `.env` and fill in your secrets.
   ```powershell
   Copy-Item .env.example .env
   ```
   **CRITICAL SECURITY WARNING:** Do not commit your `.env` file. Do not expose `SUPABASE_SERVICE_ROLE_KEY`, `NOTION_TOKEN`, or `DATABASE_URL` to the frontend.

4. **Stop any existing containers**:
   ```powershell
   docker compose down
   ```
5. **Build the Docker images**:
   ```powershell
   docker compose build
   ```
6. **Start the stack**:
   ```powershell
   docker compose up -d
   ```

## 🌐 Accessing the Services
- **Frontend UI**: [http://localhost:3000](http://localhost:3000)
- **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Backend Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

## 🧪 Testing the Chatbot
1. Ensure your Notion KB is synced (use `POST /api/kb/sync-notion` from the Swagger docs).
2. Open the frontend UI and interact with the widget.
3. Test a question like: *"How do I create a campaign?"*

## 🔧 Troubleshooting
- **Code Changes**: 
  - Frontend: `docker compose build frontend --no-cache`
  - Backend/Workers: `docker compose build backend worker scheduler`
- **Containers Down**: `docker compose up -d`
- **Check Status**: `docker compose ps`
- **View Logs**: `docker compose logs -f`
- **Port Conflict**: Stop old processes holding ports 3000, 8000, or 6379, or change them in `docker-compose.yml`.
- **Supabase / Notion Errors**: Ensure correct keys in `.env`.
- **SMTP Error**: Use a Google App Password, not your standard Gmail password.

## 🕸️ Safe Scraping Architecture
This system utilizes Playwright for scraping unresolved questions directly into a Notion Draft queue.
- Only scrapes domains allowed in `SCRAPE_BASE_URL`.
- Only allows paths matching `SCRAPE_ALLOWED_PATH_PREFIX`.
- Drafts are sent to a review queue, avoiding immediate deployment to production RAG, protecting against hallucinations or untrusted content.
