from collections.abc import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""


settings = get_settings()
active_db_url = settings.effective_database_url

# Only pass SQLite-specific connect_args when running against SQLite.
connect_args = {"check_same_thread": False} if active_db_url.startswith("sqlite") else {}

engine = create_engine(
    active_db_url,
    pool_pre_ping=True,
    connect_args=connect_args,
    future=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)


def check_db_connection() -> tuple[bool, str | None]:
    """Check whether the active database (PostgreSQL or local SQLite) is reachable."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        if settings.has_placeholder_password:
            return (
                True,
                "Connected to local SQLite database (backend/droppin.db). Add your PostgreSQL password in backend/.env anytime to switch to PostgreSQL 17.",
            )
        return True, f"Connected to {settings.active_database_engine}."
    except Exception as exc:  # pragma: no cover - depends on local DB state
        return False, str(exc).splitlines()[0]


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency that provides a database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
