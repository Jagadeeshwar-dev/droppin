"""Automated end-to-end API tests for Droppin FastAPI backend.

Uses an isolated temporary SQLite database so tests run cleanly without
modifying PostgreSQL data or needing credentials.
"""

import os
import tempfile
from pathlib import Path

# Configure test database BEFORE importing the FastAPI app
_tmp_db = Path(tempfile.gettempdir()) / "droppin_pytest.db"
if _tmp_db.exists():
    _tmp_db.unlink()

os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db.as_posix()}"
os.environ["SECRET_KEY"] = "pytest-secret-key-at-least-32-chars-long"
os.environ["AUTO_CREATE_TABLES"] = "true"
os.environ["AUTO_SEED_DEMO_DATA"] = "true"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client
    if _tmp_db.exists():
        try:
            _tmp_db.unlink()
        except PermissionError:
            pass


def test_root_and_health(client):
    r_root = client.get("/")
    assert r_root.status_code == 200
    assert r_root.json()["docs"] == "/docs"

    r_health = client.get("/api/v1/health")
    assert r_health.status_code == 200
    body = r_health.json()
    assert body["status"] == "ok"
    assert body["database_connected"] is True


def test_categories_and_products(client):
    cats = client.get("/api/v1/categories")
    assert cats.status_code == 200
    assert len(cats.json()) == 6

    prods = client.get("/api/v1/products")
    assert prods.status_code == 200
    items = prods.json()
    assert len(items) == 12
    assert items[0]["retailers"][0]["price"] <= items[0]["retailers"][-1]["price"]

    # Category filter
    laptops = client.get("/api/v1/products?category=laptops").json()
    assert len(laptops) == 2
    assert all(p["category"] == "laptops" for p in laptops)

    # Search filter
    titanium = client.get("/api/v1/products?search=Titanium").json()
    assert any(p["id"] == "aether-pro-16" for p in titanium)

    # Min cashback filter
    high_cb = client.get("/api/v1/products?minCashback=8").json()
    assert len(high_cb) >= 2
    assert all(max(r["cashbackPercent"] for r in p["retailers"]) >= 8 for p in high_cb)

    # Sort price ascending
    sorted_asc = client.get("/api/v1/products?sort=price-asc").json()
    prices = [min(r["price"] for r in p["retailers"]) for p in sorted_asc]
    assert prices == sorted(prices)

    # Single product detail + 404
    detail = client.get("/api/v1/products/aether-pro-16")
    assert detail.status_code == 200
    assert detail.json()["brand"] == "AetherTech"
    assert client.get("/api/v1/products/nonexistent").status_code == 404

    # Compare endpoint
    compared = client.get("/api/v1/compare?ids=aether-pro-16,novax-ultra-5g").json()
    assert [p["id"] for p in compared] == ["aether-pro-16", "novax-ultra-5g"]


def test_deals_and_cashback_retailers(client):
    deals = client.get("/api/v1/deals")
    assert deals.status_code == 200
    assert len(deals.json()) == 6

    fashion_deals = client.get("/api/v1/deals?category=fashion").json()
    assert len(fashion_deals) == 2

    retailers = client.get("/api/v1/cashback/retailers")
    assert retailers.status_code == 200
    assert len(retailers.json()) == 7


def test_auth_and_wishlist_flow(client):
    # Unauthenticated wishlist access fails
    assert client.get("/api/v1/wishlist").status_code == 401

    # Register
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "fullName": "Alex Shopper",
            "email": "alex@example.com",
            "password": "StrongPassword123!",
        },
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    assert reg.json()["user"]["name"] == "Alex Shopper"

    # Duplicate register fails with 409
    dup = client.post(
        "/api/v1/auth/register",
        json={
            "fullName": "Alex Again",
            "email": "alex@example.com",
            "password": "StrongPassword123!",
        },
    )
    assert dup.status_code == 409

    # Wrong password fails with 401
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "alex@example.com", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401

    # Valid login works
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "alex@example.com", "password": "StrongPassword123!"},
    )
    assert login.status_code == 200
    headers = {"Authorization": f"Bearer {token}"}

    # /auth/me works
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "alex@example.com"

    # Add wishlist item
    added = client.post("/api/v1/wishlist/aether-pro-16", headers=headers)
    assert added.status_code == 201
    assert added.json()["product_ids"] == ["aether-pro-16"]

    # Sync wishlist (ignores invalid IDs)
    synced = client.post(
        "/api/v1/wishlist/sync",
        headers=headers,
        json={"product_ids": ["pulse-anc-studio", "stride-cloud-sneaker", "fake-id"]},
    )
    assert synced.status_code == 200
    assert set(synced.json()["product_ids"]) == {"pulse-anc-studio", "stride-cloud-sneaker"}

    # Remove item
    removed = client.delete("/api/v1/wishlist/pulse-anc-studio", headers=headers)
    assert removed.status_code == 200
    assert removed.json()["product_ids"] == ["stride-cloud-sneaker"]


def test_production_config_normalization():
    from app.config import Settings

    s_heroku = Settings(
        database_url="postgres://user:pass@host:5432/droppin",
        cors_origins="https://droppin.vercel.app/, http://localhost:5173/ ",
    )
    assert s_heroku.effective_database_url == "postgresql+psycopg://user:pass@host:5432/droppin"
    assert s_heroku.active_database_engine == "postgresql"
    assert s_heroku.cors_origin_list == [
        "https://droppin.vercel.app",
        "http://localhost:5173",
    ]

    s_render = Settings(database_url="postgresql://user:pass@host:5432/droppin")
    assert s_render.effective_database_url == "postgresql+psycopg://user:pass@host:5432/droppin"

    s_default = Settings(database_url="postgresql+psycopg://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/droppin")
    assert s_default.active_database_engine == "sqlite"
