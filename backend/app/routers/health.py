from fastapi import APIRouter

from app.config import get_settings
from app.database import check_db_connection
from app.schemas import HealthOut

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthOut)
def health_check() -> HealthOut:
    """Verify the FastAPI server and PostgreSQL database status."""
    settings = get_settings()
    connected, message = check_db_connection()
    return HealthOut(
        status="ok",
        app=settings.app_name,
        environment=settings.environment,
        database_connected=connected,
        database_engine=settings.active_database_engine,
        database_message=message or "Connected to database.",
        demo_data_notice=(
            "Catalog prices, discounts, coupons, and cashback rates are demonstration data."
        ),
    )
