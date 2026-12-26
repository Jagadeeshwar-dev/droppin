from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Category, Product
from app.schemas import CategoryOut, ProductOut
from app.serializers import serialize_category, serialize_product

router = APIRouter(tags=["Catalog"])


def _lowest_price(product: Product) -> int:
    return min((offer.price for offer in product.offers), default=product.mrp)


def _best_discount(product: Product) -> int:
    if not product.offers:
        return 0
    lowest_offer = min(product.offers, key=lambda o: o.price)
    return lowest_offer.discount_percent


def _best_cashback(product: Product) -> float:
    return max((offer.cashback_percent for offer in product.offers), default=0.0)


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)) -> list[CategoryOut]:
    categories = db.scalars(select(Category).order_by(Category.sort_order, Category.name)).all()
    return [serialize_category(cat) for cat in categories]


@router.get("/products", response_model=list[ProductOut])
def list_products(
    search: str | None = Query(default=None, description="Search by name, brand, or description"),
    category: str | None = Query(default=None, description="Filter by category slug"),
    sort: str | None = Query(
        default=None,
        description="Sort option: price-asc, price-desc, rating, discount, cashback",
    ),
    minCashback: float | None = Query(default=None, ge=0, description="Minimum cashback percent"),
    trending: bool | None = Query(default=None, description="Filter trending products only"),
    db: Session = Depends(get_db),
) -> list[ProductOut]:
    stmt = (
        select(Product)
        .options(joinedload(Product.offers), joinedload(Product.category_rel))
        .order_by(Product.featured_deal.desc(), Product.trending.desc(), Product.id.asc())
    )

    if category and category != "all":
        stmt = stmt.where(Product.category_id == category)

    if trending is not None:
        stmt = stmt.where(Product.trending == trending)

    if search and search.strip():
        pattern = f"%{search.strip()}%"
        stmt = stmt.join(Category, Product.category_id == Category.id).where(
            or_(
                Product.name.ilike(pattern),
                Product.brand.ilike(pattern),
                Product.description.ilike(pattern),
                Category.name.ilike(pattern),
            )
        )

    products = list(db.scalars(stmt).unique().all())

    if minCashback is not None and minCashback > 0:
        products = [p for p in products if _best_cashback(p) >= minCashback]

    if sort == "price-asc":
        products.sort(key=_lowest_price)
    elif sort == "price-desc":
        products.sort(key=_lowest_price, reverse=True)
    elif sort == "rating":
        products.sort(key=lambda p: p.rating, reverse=True)
    elif sort == "discount":
        products.sort(key=_best_discount, reverse=True)
    elif sort == "cashback":
        products.sort(key=_best_cashback, reverse=True)

    return [serialize_product(product) for product in products]


@router.get("/compare", response_model=list[ProductOut])
def compare_products(
    ids: str = Query(default="", description="Comma-separated product IDs (max 3)"),
    db: Session = Depends(get_db),
) -> list[ProductOut]:
    requested_ids = [item.strip() for item in ids.split(",") if item.strip()][:3]
    if not requested_ids:
        return []

    stmt = (
        select(Product)
        .options(joinedload(Product.offers), joinedload(Product.category_rel))
        .where(Product.id.in_(requested_ids))
    )
    found = {product.id: product for product in db.scalars(stmt).unique().all()}
    return [serialize_product(found[pid]) for pid in requested_ids if pid in found]


@router.get("/products/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)) -> ProductOut:
    stmt = (
        select(Product)
        .options(joinedload(Product.offers), joinedload(Product.category_rel))
        .where(Product.id == product_id)
    )
    product = db.scalars(stmt).unique().first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{product_id}' not found.",
        )
    return serialize_product(product)
