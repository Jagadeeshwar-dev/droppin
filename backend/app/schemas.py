from pydantic import BaseModel, ConfigDict, EmailStr, Field


class HealthOut(BaseModel):
    status: str
    app: str
    environment: str
    database_connected: bool
    database_engine: str
    database_message: str | None = None
    demo_data_notice: str


class CategoryOut(BaseModel):
    id: str
    name: str
    icon: str
    accent: str


class ColorOptionOut(BaseModel):
    name: str
    hex: str


class RetailerOfferOut(BaseModel):
    id: str
    name: str
    price: int
    discountPercent: int
    cashbackPercent: float
    shipping: str
    delivery: str
    inStock: bool
    couponCode: str | None = None


class ProductOut(BaseModel):
    id: str
    name: str
    brand: str
    category: str
    categoryLabel: str
    image: str
    badge: str | None = None
    trending: bool
    featuredDeal: bool
    rating: float
    reviewCount: int
    mrp: int
    description: str
    highlights: list[str]
    specs: dict[str, str]
    colors: list[ColorOptionOut]
    retailers: list[RetailerOfferOut]


class DealOut(BaseModel):
    id: str
    retailer: str
    badge: str
    discountText: str
    title: str
    description: str
    category: str
    categoryLabel: str
    code: str
    validUntil: str


class CashbackRetailerOut(BaseModel):
    id: str
    name: str
    baseRate: float
    maxRate: float
    payoutDays: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr


class RegisterRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    fullName: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class AuthResponse(BaseModel):
    mode: str = "api"
    message: str
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class WishlistSyncRequest(BaseModel):
    product_ids: list[str] = Field(default_factory=list)


class WishlistResponse(BaseModel):
    synced: bool = True
    count: int
    product_ids: list[str]
    products: list[ProductOut]
    mode: str = "api"
