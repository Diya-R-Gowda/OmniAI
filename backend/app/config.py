"""
Configuration Settings for OmniAI
"""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings from environment variables"""
    
    # API Configuration
    API_HOST: str = "0.0.0.0"
    API_PORT: int = 8000
    DEBUG_MODE: bool = True
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    
    # AI Models
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: Optional[str] = None
    MODEL_NAME: str = "gpt-4-turbo-preview"
    MODEL_TEMPERATURE: float = 0.7
    
    # Database
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "omniAI"
    REDIS_URL: str = "redis://localhost:6379/0"
    POSTGRES_URI: Optional[str] = None
    
    # WhatsApp/Twilio
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_WHATSAPP_NUMBER: str = ""
    WEBHOOK_BASE_URL: str = "http://localhost:8000"
    
    # Web Scraping
    SCRAPER_API_KEY: Optional[str] = None
    BROWSERLESS_API_KEY: Optional[str] = None
    SERPAPI_KEY: Optional[str] = None
    
    # Payment
    STRIPE_SECRET_KEY: Optional[str] = None
    RAZORPAY_KEY_ID: Optional[str] = None
    RAZORPAY_KEY_SECRET: Optional[str] = None
    
    # Feature Flags
    ENABLE_VOICE_SHOPPING: bool = True
    ENABLE_VISUAL_SEARCH: bool = True
    ENABLE_REAL_SCRAPING: bool = False  # Set True when API keys available
    ENABLE_ANALYTICS: bool = True
    
    # Security
    SESSION_EXPIRE_MINUTES: int = 1440
    JWT_SECRET_KEY: str = "jwt-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    
    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 60
    RATE_LIMIT_PER_HOUR: int = 1000
    
    # Logging
    LOG_LEVEL: str = "INFO"
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignore extra fields in .env


settings = Settings()
