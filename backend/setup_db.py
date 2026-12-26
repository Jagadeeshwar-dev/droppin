"""Beginner-friendly PostgreSQL database setup helper for Droppin.

What this script does:
1. Reads DATABASE_URL from `backend/.env` (or prompts if placeholder password is still set).
2. Connects to PostgreSQL's default `postgres` database.
3. Creates the `droppin` database if it does not exist yet.
4. Creates all Droppin tables (users, categories, products, retailer_offers, deals,
   cashback_retailers, wishlist_items).
5. Seeds the demonstration catalog, deals, and cashback retailers.

Run with:
    python setup_db.py
"""

from urllib.parse import urlparse
import psycopg

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.seed import seed_database


def main() -> None:
    settings = get_settings()
    if settings.has_placeholder_password:
        print(
            "\n[!] Please open backend/.env first and replace YOUR_POSTGRES_PASSWORD\n"
            "    with the password you created when installing PostgreSQL 17.\n"
        )
        raise SystemExit(1)

    parsed = urlparse(settings.database_url.replace("postgresql+psycopg://", "postgresql://"))
    db_name = (parsed.path or "/droppin").lstrip("/") or "droppin"
    user = parsed.username or "postgres"
    password = parsed.password or ""
    host = parsed.hostname or "localhost"
    port = parsed.port or 5432

    print(f"1) Connecting to PostgreSQL server at {host}:{port} as '{user}'...")
    with psycopg.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        dbname="postgres",
        autocommit=True,
    ) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
            if cur.fetchone():
                print(f"   Database '{db_name}' already exists.")
            else:
                # Safe identifier quoting via psycopg.sql
                from psycopg import sql

                cur.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name)))
                print(f"   Created database '{db_name}'!")

    print("2) Creating tables...")
    Base.metadata.create_all(bind=engine)

    print("3) Seeding sample catalog data...")
    with SessionLocal() as db:
        counts = seed_database(db)
    print(f"   Done! Newly added rows: {counts}")
    print("\nYour PostgreSQL database is ready. Now run:")
    print("   uvicorn app.main:app --reload --port 8000\n")


if __name__ == "__main__":
    main()
