# Droppin Backend (Python FastAPI + PostgreSQL)

This is the REST API backend for **Droppin — Compare Smarter. Save Bigger.**

> **Demonstration Notice:** Seeded product prices, retailer listings, discounts, coupons, and cashback rates are sample data for learning and preview—not live offers.

---

## Project Structure

```text
backend/
├── .env                  # Your local PostgreSQL password & settings (gitignored)
├── .env.example          # Safe template file
├── requirements.txt      # Python packages
├── setup_db.py           # One-step script: creates `droppin` DB, tables, and seeds data
├── app/
│   ├── main.py           # FastAPI app, CORS, lifespan startup
│   ├── config.py         # Settings loaded from .env
│   ├── database.py       # SQLAlchemy PostgreSQL engine & session helper
│   ├── models.py         # 7 PostgreSQL tables
│   ├── schemas.py        # Request / response JSON validation
│   ├── serializers.py    # Converts DB rows to frontend JSON format
│   ├── auth.py           # bcrypt password hashing & JWT tokens
│   ├── seed_data.py      # Initial sample catalog data
│   ├── seed.py           # Idempotent seeder (`python -m app.seed`)
│   └── routers/
│       ├── health.py     # GET /api/v1/health
│       ├── products.py   # /categories, /products, /products/{id}, /compare
│       ├── deals.py      # /deals, /cashback/retailers
│       ├── auth.py       # /auth/register, /auth/login, /auth/me
│       └── wishlist.py   # /wishlist, /wishlist/sync, /wishlist/{product_id}
└── tests/
    └── test_api.py       # Automated pytest suite
```

---

## Beginner Setup Guide (Windows PowerShell)

### 1. Open terminal inside `backend/`
```powershell
cd "c:\Users\JAGADEESH\OneDrive\Documents\Droppin\backend"
```

### 2. Activate the Python virtual environment (already created for you!)
```powershell
.\.venv\Scripts\Activate.ps1
```
*(If PowerShell blocks script activation, you can run commands directly with `.\.venv\Scripts\python.exe` and `.\.venv\Scripts\uvicorn.exe`.)*

### 3. Enter your PostgreSQL password in `backend/.env`
Open `backend/.env` and replace `YOUR_POSTGRES_PASSWORD` with the password you set when installing **PostgreSQL 17**:
```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_ACTUAL_PASSWORD@localhost:5432/droppin
```

### 4. Create the database, tables, and seed sample data
```powershell
.\.venv\Scripts\python.exe setup_db.py
```

### 5. Start the FastAPI server
```powershell
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
Open **http://localhost:8000/docs** in your browser to test every endpoint visually!

---

## Connecting the React Frontend to This Backend

1. Open `frontend/.env.example`, copy it to `frontend/.env.local`, and set:
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_USE_DEMO_DATA=false
   ```
2. Restart the frontend dev server (`npm.cmd run dev`).

---

## API Endpoints

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/v1/health` | No | Server + PostgreSQL connection status |
| `GET` | `/api/v1/categories` | No | All 6 categories |
| `GET` | `/api/v1/products` | No | Catalog (`?search=&category=&sort=&minCashback=&trending=`) |
| `GET` | `/api/v1/products/{id}` | No | Single product & retailer offers |
| `GET` | `/api/v1/compare?ids=a,b,c` | No | Compare up to 3 products side by side |
| `GET` | `/api/v1/deals` | No | Deals & coupon codes (`?category=`) |
| `GET` | `/api/v1/cashback/retailers` | No | Store cashback rates |
| `POST` | `/api/v1/auth/register` | No | Create account in PostgreSQL + return JWT |
| `POST` | `/api/v1/auth/login` | No | Verify password + return JWT |
| `GET` | `/api/v1/auth/me` | JWT | Current logged-in user |
| `GET` | `/api/v1/wishlist` | JWT | Fetch saved wishlist from PostgreSQL |
| `POST` | `/api/v1/wishlist/{product_id}` | JWT | Add product to wishlist |
| `DELETE` | `/api/v1/wishlist/{product_id}` | JWT | Remove product from wishlist |
| `POST` | `/api/v1/wishlist/sync` | JWT | Sync browser wishlist IDs to PostgreSQL |

---

## Running Automated Tests
```powershell
.\.venv\Scripts\pytest.exe -v
```
