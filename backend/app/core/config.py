from pydantic_settings import BaseSettings, SettingsConfigDict
class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://fintwin:fintwin@localhost:5432/fintwin"
    allow_sqlite_fallback: bool = False
    api_prefix: str = "/api/v1"
    cors_origins: str = "http://localhost:5173"
    auth_mode: str = "development"
    dev_user_id: str = "local-user"
    jwt_secret: str = "CHANGE-ME-TO-A-LONG-RANDOM-SECRET-BEFORE-PRODUCTION"
    access_token_minutes: int = 30
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
settings = Settings()
