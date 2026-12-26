import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, SessionLocal, check_db_connection, engine
from app.routers import auth, deals, health, products, wishlist
from app.seed import seed_database

logger = logging.getLogger("droppin")
settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if settings.environment.lower() == "production" and settings.using_default_secret_key:
        logger.warning(
            "SECURITY WARNING: SECRET_KEY is still a default placeholder! Set a strong random "
            "SECRET_KEY environment variable in production."
        )

    connected, message = check_db_connection()
    if connected:
        if settings.auto_create_tables:
            Base.metadata.create_all(bind=engine)
        if settings.auto_seed_demo_data:
            with SessionLocal() as db:
                counts = seed_database(db)
            logger.info(
                "Database ready (%s). %s Newly seeded rows: %s",
                settings.active_database_engine,
                message or "",
                counts,
            )
    else:
        logger.warning(
            "PostgreSQL is not connected yet (%s). The API server will still run so /docs and "
            "/api/v1/health are accessible. Update backend/.env and restart after setting your password.",
            message,
        )
    yield


app = FastAPI(
    title=settings.app_name,
    description=(
        "REST API backend for Droppin (Compare Smarter. Save Bigger.). "
        "Powered by Python FastAPI + PostgreSQL. Note: initial seeded prices, deals, "
        "and cashback rates are demonstration data."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

prefix = settings.api_v1_prefix
app.include_router(health.router, prefix=prefix)
app.include_router(products.router, prefix=prefix)
app.include_router(deals.router, prefix=prefix)
app.include_router(auth.router, prefix=prefix)
app.include_router(wishlist.router, prefix=prefix)


@app.get("/health")
def root_health() -> dict[str, str]:
    """Lightweight liveness check for container & PaaS platforms."""
    return {"status": "ok"}


@app.get("/")
def root() -> dict[str, str]:
    return {
        "app": settings.app_name,
        "docs": "/docs",
        "health": f"{prefix}/health",
        "message": "Welcome to the Droppin API! Visit /docs to explore all endpoints interactively.",
    }
