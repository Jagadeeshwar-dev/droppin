from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import delete, select
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_user
from app.database import get_db
from app.models import Product, User, WishlistItem
from app.schemas import WishlistResponse, WishlistSyncRequest
from app.serializers import serialize_product

router = APIRouter(prefix="/wishlist", tags=["Wishlist"])


def _build_wishlist_response(user_id: int, db: Session) -> WishlistResponse:
    stmt = (
        select(WishlistItem)
        .options(
            joinedload(WishlistItem.product).joinedload(Product.offers),
            joinedload(WishlistItem.product).joinedload(Product.category_rel),
        )
        .where(WishlistItem.user_id == user_id)
        .order_by(WishlistItem.created_at.desc())
    )
    rows = db.scalars(stmt).unique().all()
    products = [serialize_product(row.product) for row in rows if row.product is not None]
    product_ids = [p.id for p in products]
    return WishlistResponse(
        synced=True,
        count=len(product_ids),
        product_ids=product_ids,
        products=products,
        mode="api",
    )


@router.get("", response_model=WishlistResponse)
def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WishlistResponse:
    return _build_wishlist_response(current_user.id, db)


@router.post("/sync", response_model=WishlistResponse)
def sync_wishlist(
    payload: WishlistSyncRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WishlistResponse:
    requested = list(dict.fromkeys(pid.strip() for pid in payload.product_ids if pid.strip()))
    valid_ids = (
        set(db.scalars(select(Product.id).where(Product.id.in_(requested))).all())
        if requested
        else set()
    )

    existing_ids = set(
        db.scalars(select(WishlistItem.product_id).where(WishlistItem.user_id == current_user.id)).all()
    )

    to_remove = existing_ids - valid_ids
    if to_remove:
        db.execute(
            delete(WishlistItem).where(
                WishlistItem.user_id == current_user.id,
                WishlistItem.product_id.in_(to_remove),
            )
        )

    for pid in requested:
        if pid in valid_ids and pid not in existing_ids:
            db.add(WishlistItem(user_id=current_user.id, product_id=pid))

    db.commit()
    return _build_wishlist_response(current_user.id, db)


@router.post("/{product_id}", response_model=WishlistResponse, status_code=status.HTTP_201_CREATED)
def add_wishlist_item(
    product_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WishlistResponse:
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{product_id}' not found.",
        )

    existing = db.scalar(
        select(WishlistItem).where(
            WishlistItem.user_id == current_user.id,
            WishlistItem.product_id == product_id,
        )
    )
    if not existing:
        db.add(WishlistItem(user_id=current_user.id, product_id=product_id))
        db.commit()

    return _build_wishlist_response(current_user.id, db)


@router.delete("/{product_id}", response_model=WishlistResponse)
def remove_wishlist_item(
    product_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WishlistResponse:
    db.execute(
        delete(WishlistItem).where(
            WishlistItem.user_id == current_user.id,
            WishlistItem.product_id == product_id,
        )
    )
    db.commit()
    return _build_wishlist_response(current_user.id, db)
