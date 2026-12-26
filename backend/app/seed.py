"""Idempotent database seeder for Droppin demonstration data.

Run manually with:
    python -m app.seed
"""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, check_db_connection, engine
from app.models import CashbackRetailer, Category, Deal, Product, RetailerOffer
from app.seed_data import CASHBACK_RETAILERS, CATEGORIES, DEALS, PRODUCTS


def seed_database(db: Session) -> dict[str, int]:
    """Insert or update demo categories, products, offers, deals, and cashback retailers."""
    counts = {"categories": 0, "products": 0, "offers": 0, "deals": 0, "cashback_retailers": 0}

    for idx, cat in enumerate(CATEGORIES):
        existing = db.get(Category, cat["id"])
        if not existing:
            db.add(
                Category(
                    id=cat["id"],
                    name=cat["name"],
                    icon=cat["icon"],
                    accent=cat["accent"],
                    sort_order=idx,
                )
            )
            counts["categories"] += 1

    db.flush()

    for prod in PRODUCTS:
        existing_prod = db.get(Product, prod["id"])
        if not existing_prod:
            existing_prod = Product(
                id=prod["id"],
                name=prod["name"],
                brand=prod["brand"],
                category_id=prod["category"],
                image=prod["image"],
                badge=prod.get("badge"),
                trending=prod.get("trending", False),
                featured_deal=prod.get("featuredDeal", False),
                rating=prod["rating"],
                review_count=prod["reviewCount"],
                mrp=prod["mrp"],
                description=prod["description"],
                highlights=prod.get("highlights", []),
                specs=prod.get("specs", {}),
                colors=prod.get("colors", []),
            )
            db.add(existing_prod)
            counts["products"] += 1
            db.flush()

        existing_slugs = set(
            db.scalars(
                select(RetailerOffer.retailer_slug).where(
                    RetailerOffer.product_id == prod["id"]
                )
            ).all()
        )
        for offer in prod["retailers"]:
            if offer["id"] not in existing_slugs:
                db.add(
                    RetailerOffer(
                        product_id=prod["id"],
                        retailer_slug=offer["id"],
                        name=offer["name"],
                        price=offer["price"],
                        discount_percent=offer["discountPercent"],
                        cashback_percent=offer["cashbackPercent"],
                        shipping=offer["shipping"],
                        delivery=offer["delivery"],
                        in_stock=offer.get("inStock", True),
                        coupon_code=offer.get("couponCode"),
                    )
                )
                counts["offers"] += 1

    for idx, deal in enumerate(DEALS):
        if not db.get(Deal, deal["id"]):
            db.add(
                Deal(
                    id=deal["id"],
                    retailer=deal["retailer"],
                    badge=deal["badge"],
                    discount_text=deal["discountText"],
                    title=deal["title"],
                    description=deal["description"],
                    category_id=deal["category"],
                    code=deal["code"],
                    valid_until=deal["validUntil"],
                    sort_order=idx,
                )
            )
            counts["deals"] += 1

    for idx, retailer in enumerate(CASHBACK_RETAILERS):
        if not db.get(CashbackRetailer, retailer["id"]):
            db.add(
                CashbackRetailer(
                    id=retailer["id"],
                    name=retailer["name"],
                    base_rate=retailer["baseRate"],
                    max_rate=retailer["maxRate"],
                    payout_days=retailer["payoutDays"],
                    sort_order=idx,
                )
            )
            counts["cashback_retailers"] += 1

    db.commit()
    return counts


def main() -> None:
    connected, error = check_db_connection()
    if not connected:
        print(f"[Droppin Seed] Database not reachable: {error}")
        raise SystemExit(1)

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        counts = seed_database(db)
    print(f"[Droppin Seed] Complete! Newly added rows: {counts}")


if __name__ == "__main__":
    main()
