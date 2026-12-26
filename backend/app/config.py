from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SECRET_KEY = "droppin-local-dev-secret-change-me-before-production"


class Settings(BaseSettings):
    app_name: str = "Droppin API"
    api_v1_prefix: str = "/api/v1"
    environment: str = "development"

    database_url: str = "postgresql+psycopg://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/droppin"

    secret_key: str = DEFAULT_SECRET_KEY
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174"
    )

    auto_create_tables: bool = True
    auto_seed_demo_data: bool = True

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [
            origin.strip().rstrip("/")
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]

    @property
    def has_placeholder_password(self) -> bool:
        return "YOUR_POSTGRES_PASSWORD" in self.database_url

    @property
    def using_default_secret_key(self) -> bool:
        return self.secret_key in {
            DEFAULT_SECRET_KEY,
            "droppin-local-dev-secret-change-me-before-production-2026",
            "change-this-to-a-long-random-secret-key-for-production",
        }

    @property
    def effective_database_url(self) -> str:
        """Normalize cloud PostgreSQL URLs for psycopg3, or fall back to local SQLite."""
        raw_url = self.database_url.strip()
        if self.has_placeholder_password or not raw_url:
            sqlite_path = (BACKEND_ROOT / "droppin.db").as_posix()
            return f"sqlite:///{sqlite_path}"
        if raw_url.startswith("postgres://"):
            return "postgresql+psycopg://" + raw_url[len("postgres://") :]
        if raw_url.startswith("postgresql://"):
            return "postgresql+psycopg://" + raw_url[len("postgresql://") :]
        return raw_url

    @property
    def active_database_engine(self) -> str:
        url = self.effective_database_url.lower()
        if url.startswith("postgresql") or url.startswith("postgres"):
            return "postgresql"
        if url.startswith("sqlite"):
            return "sqlite"
        return "database"


@lru_cache
def get_settings() -> Settings:
    return Settings()
