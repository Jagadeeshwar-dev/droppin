from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import CashbackRetailer, Deal
from app.schemas import CashbackRetailerOut, DealOut
from app.serializers import serialize_cashback_retailer, serialize_deal

router = APIRouter(tags=["Deals & Cashback"])


@router.get("/deals", response_model=list[DealOut])
def list_deals(
    category: str | None = Query(default=None, description="Filter deals by category slug"),
    db: Session = Depends(get_db),
) -> list[DealOut]:
    stmt = (
        select(Deal)
        .options(joinedload(Deal.category_rel))
        .order_by(Deal.sort_order, Deal.id)
    )
    if category and category != "all":
        stmt = stmt.where(Deal.category_id == category)

    deals = db.scalars(stmt).unique().all()
    return [serialize_deal(deal) for deal in deals]


@router.get("/cashback/retailers", response_model=list[CashbackRetailerOut])
def list_cashback_retailers(db: Session = Depends(get_db)) -> list[CashbackRetailerOut]:
    retailers = db.scalars(
        select(CashbackRetailer).order_by(CashbackRetailer.sort_order, CashbackRetailer.name)
    ).all()
    return [serialize_cashback_retailer(r) for r in retailers]
