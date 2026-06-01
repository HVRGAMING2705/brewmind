# pyrefly: ignore [missing-import]
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    SUPABASE_URL: str
    SUPABASE_KEY: str
    
    NOTION_API_KEY: str
    NOTION_DATABASE_ID: str
    
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    REDIS_URL: str = "redis://localhost:6379/0"
    
    LLM_MODEL: str = "phi3:mini"
    EMBEDDING_MODEL: str = "nomic-embed-text"
    RERANKER_MODEL: str = "cross-encoder/ms-marco-MiniLM-L-6-v2"
    
    SUPPORT_EMAIL: str = "support@brewcontent.com"
    
    SCRAPE_BASE_URL: str = "http://localhost:3000"
    SCRAPE_ALLOWED_PATH_PREFIX: str = "/"
    
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = ""
    SUPPORT_L2_EMAIL: str = ""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

settings = Settings()
