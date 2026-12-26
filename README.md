# Droppin — Compare Smarter. Save Bigger.

**Droppin** is a modern, responsive price comparison, deals, and cashback discovery frontend built with **React**, **Vite**, **React Router DOM**, and **Lucide React**.

> **Demonstration Notice:** All products, prices, retailer listings, discounts, coupon codes, and cashback percentages currently shown in the app are **sample demonstration data** created for learning and preview purposes—not live offers.

---

## Quick Start (One Click on Windows)

Double-click **[start-droppin.bat](start-droppin.bat)** — it starts the FastAPI backend (`http://127.0.0.1:8000`), starts the React frontend (`http://127.0.0.1:5173`), and opens Droppin in your browser automatically.

Ready to put Droppin online? Follow **[DEPLOY.md](DEPLOY.md)** (supports Render Blueprint, Vercel + Render, Netlify, Railway, and Docker Compose).

---

## Project Structure

```text
Droppin/
├── README.md
├── backend/                         # Python FastAPI + PostgreSQL REST API
│   ├── .env                         # Local DB password & settings (gitignored)
│   ├── .env.example                 # Template configuration
│   ├── requirements.txt             # Python dependencies
│   ├── setup_db.py                  # One-step DB creator + table builder + seeder
│   ├── README.md                    # Beginner backend guide
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS & startup hooks
│   │   ├── config.py                # Pydantic settings loader
│   │   ├── database.py              # SQLAlchemy PostgreSQL connection
│   │   ├── models.py                # 7 PostgreSQL ORM tables
│   │   ├── schemas.py               # Request/response validation schemas
│   │   ├── serializers.py           # ORM-to-JSON helpers
│   │   ├── auth.py                  # bcrypt hashing & JWT verification
│   │   ├── seed_data.py             # Sample catalog seed records
│   │   ├── seed.py                  # Idempotent seeder script
│   │   └── routers/                 # health, products, deals, auth, wishlist
│   └── tests/
│       └── test_api.py              # Automated pytest suite
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   └── images/
    │       ├── droppin-mark.svg
    │       └── products/            # Studio product images (local, fast-loading)
    └── src/
        ├── main.jsx                 # App entry point
        ├── App.jsx                  # Route definitions & layout shell
        ├── assets/                  # SVG fallback placeholder helper
        ├── components/              # Reusable UI (Navbar, Footer, ProductCard, etc.)
        ├── context/                 # AppContext (Wishlist, Compare, Toast, Demo auth)
        ├── data/                    # Sample catalog across 6 categories
        ├── pages/                   # 10 full pages including 404
        ├── services/                # Centralized API service (FastAPI-ready)
        └── styles/                  # CSS variables & global responsive styles
```

---

## Features Built

1. **Homepage** — Hero banner with quick search, popular categories, trending products, best deals, cashback promotion, and how Droppin works.
2. **Products Page** — Full catalog across 6 categories (`Smartphones`, `Laptops`, `Headphones`, `Smartwatches`, `Home Appliances`, `Fashion`) with search, category filter pills, cashback filter, and sorting.
3. **Product Details Page** — Product showcase, color swatches, description, specifications, retailer price comparison table highlighting the lowest price, and related items.
4. **Price Comparison Page** — Side-by-side comparison across up to 3 products + retailer-by-retailer price breakdown clearly marking the lowest price and net price after demo cashback.
5. **Deals Page** — Curated sample discounts with category filters and one-click copyable demo coupon codes.
6. **Cashback Page** — Interactive cashback calculator (purchase amount, category, retailer, membership tier) plus sample retailer rate table.
7. **Wishlist Page** — Add/remove saved items with **LocalStorage** persistence across page refreshes.
8. **Login & Registration Pages** — Clean forms with full frontend validation, password visibility toggle, and password strength indicator.
9. **Responsive Navbar, Footer & Floating Compare Bar** — Works smoothly on desktop, tablet, and mobile screens.

---

## How to Run Locally (Beginner Guide)

1. Open a terminal inside the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install all required packages (only needed once):
   ```bash
   npm install
   ```
   *(On Windows PowerShell, if `npm` shows a script policy warning, run `npm.cmd install` instead.)*
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the URL shown in your terminal (usually **http://localhost:5173**) in your web browser.

To create a production build:
```bash
npm run build
```

---

## Connecting Frontend to FastAPI + PostgreSQL

The **Python FastAPI + PostgreSQL** backend is built inside `Droppin/backend/`! See [backend/README.md](backend/README.md) for the complete beginner guide.

Quick steps:
1. Open `backend/.env` and replace `YOUR_POSTGRES_PASSWORD` with your PostgreSQL 17 password.
2. Run the database setup helper once:
   ```powershell
   cd backend
   .\.venv\Scripts\python.exe setup_db.py
   ```
3. Start the FastAPI server:
   ```powershell
   .\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
   ```
4. Copy `frontend/.env.example` to `frontend/.env.local` and set:
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_USE_DEMO_DATA=false
   ```
5. Restart the frontend (`npm.cmd run dev`) — all pages, login/registration (JWT + bcrypt), and wishlist sync will now use PostgreSQL!
