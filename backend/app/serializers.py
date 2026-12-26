from app.models import CashbackRetailer, Category, Deal, Product
from app.schemas import (
    CashbackRetailerOut,
    CategoryOut,
    ColorOptionOut,
    DealOut,
    ProductOut,
    RetailerOfferOut,
)


def serialize_category(cat: Category) -> CategoryOut:
    return CategoryOut(
        id=cat.id,
        name=cat.name,
        icon=cat.icon,
        accent=cat.accent,
    )


def serialize_product(product: Product) -> ProductOut:
    sorted_offers = sorted(product.offers, key=lambda offer: offer.price)
    return ProductOut(
        id=product.id,
        name=product.name,
        brand=product.brand,
        category=product.category_id,
        categoryLabel=product.category_rel.name if product.category_rel else product.category_id,
        image=product.image,
        badge=product.badge,
        trending=product.trending,
        featuredDeal=product.featured_deal,
        rating=product.rating,
        reviewCount=product.review_count,
        mrp=product.mrp,
        description=product.description,
        highlights=list(product.highlights or []),
        specs=dict(product.specs or {}),
        colors=[ColorOptionOut(**c) for c in (product.colors or [])],
        retailers=[
            RetailerOfferOut(
                id=offer.retailer_slug,
                name=offer.name,
                price=offer.price,
                discountPercent=offer.discount_percent,
                cashbackPercent=offer.cashback_percent,
                shipping=offer.shipping,
                delivery=offer.delivery,
                inStock=offer.in_stock,
                couponCode=offer.coupon_code,
            )
            for offer in sorted_offers
        ],
    )


def serialize_deal(deal: Deal) -> DealOut:
    return DealOut(
        id=deal.id,
        retailer=deal.retailer,
        badge=deal.badge,
        discountText=deal.discount_text,
        title=deal.title,
        description=deal.description,
        category=deal.category_id,
        categoryLabel=deal.category_rel.name if deal.category_rel else deal.category_id,
        code=deal.code,
        validUntil=deal.valid_until,
    )


def serialize_cashback_retailer(retailer: CashbackRetailer) -> CashbackRetailerOut:
    return CashbackRetailerOut(
        id=retailer.id,
        name=retailer.name,
        baseRate=retailer.base_rate,
        maxRate=retailer.max_rate,
        payoutDays=retailer.payout_days,
    )
