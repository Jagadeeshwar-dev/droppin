# Deploying Droppin Online (Beginner Guide)

Your entire **Droppin** project (React frontend + FastAPI backend + PostgreSQL support + Docker + Render + Vercel configs) is **100% deployment-ready**. You don't need to edit any code to put it online!

---

## Option 1: Easiest One-Click Cloud Deploy (Render Blueprint — Free Tier)

This deploys **all 3 parts automatically**:
1. **Managed PostgreSQL Database** (`droppin-db`)
2. **FastAPI Backend** (`droppin-backend`)
3. **React Website** (`droppin-frontend`)

### Step 1 — Push this folder to GitHub
Open PowerShell inside `c:\Users\JAGADEESH\OneDrive\Documents\Droppin` and run:
```powershell
git init
git add .
git commit -m "Initial Droppin full-stack app"
```
*(The root `.gitignore` automatically keeps your `.env`, `.env.local`, `droppin.db`, `node_modules/`, and `.venv/` private and out of GitHub.)*

Create a new empty repository on [github.com/new](https://github.com/new) named `droppin`, then run the two push commands GitHub shows you:
```powershell
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/droppin.git
git push -u origin main
```

### Step 2 — Deploy on Render
1. Go to [render.com](https://render.com) and sign in with GitHub.
2. Click **New + → Blueprint**.
3. Pick your `droppin` repository and click **Apply**.
4. Render automatically reads [render.yaml](render.yaml) and builds:
   - `droppin-db` (PostgreSQL)
   - `droppin-backend` (FastAPI with auto-generated `SECRET_KEY`)
   - `droppin-frontend` (React static site with SPA routing)

### Step 3 — Verify (Only if Render gives a slightly different URL name)
- Open **`droppin-backend` → Environment** and make sure `CORS_ORIGINS` matches your exact frontend URL (e.g. `https://droppin-frontend-xxxx.onrender.com`).
- Open **`droppin-frontend` → Environment** and make sure `VITE_API_BASE_URL` matches `https://<your-backend-url>/api/v1`, then click **Manual Deploy → Clear build cache & deploy** if you changed it.

Done! Open your live Render frontend URL on any phone or computer!

---

## Option 2: Frontend on Vercel + Backend on Render

1. Deploy `backend/` to Render (or Railway using `backend/Procfile` / `backend/Dockerfile`).
   - Set environment variables: `DATABASE_URL` (PostgreSQL URL), `SECRET_KEY` (random long string), `ENVIRONMENT=production`, `CORS_ORIGINS=https://your-app.vercel.app`.
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import your GitHub repo.
3. Set **Root Directory** to **`frontend`** (`frontend/vercel.json` is already configured!).
4. Add environment variables:
   - `VITE_API_BASE_URL` = `https://your-backend.onrender.com/api/v1`
   - `VITE_USE_DEMO_DATA` = `false`
5. Click **Deploy**. Copy your Vercel URL into `CORS_ORIGINS` on your backend!

*(Netlify & Cloudflare Pages are also ready out of the box via `frontend/public/_redirects`.)*

---

## Option 3: Self-Host Anywhere with Docker

If you install Docker Desktop or rent a VPS:
```bash
docker compose up --build -d
```
- Frontend: `http://localhost:3000`
- Backend API Docs: `http://localhost:8000/docs`
- PostgreSQL 17: `localhost:5432`

*(Remember to change `POSTGRES_PASSWORD` and `SECRET_KEY` inside `docker-compose.yml` before exposing publicly!)*

---

## Pre-Deployment Checklist (Already Completed For You)
- [x] Root `.gitignore` hides `.env`, `.env.local`, `*.db`, `node_modules/`, `.venv/`, `dist/`.
- [x] `backend/app/config.py` automatically converts `postgres://` and `postgresql://` URLs to `postgresql+psycopg://` for SQLAlchemy 2 + psycopg3.
- [x] Trailing slashes in `CORS_ORIGINS` are trimmed automatically.
- [x] `SECRET_KEY` security warning logs if a default placeholder is used in production.
- [x] `GET /health` liveness check added for Render/Docker/Railway.
- [x] `frontend/vercel.json`, `frontend/public/_redirects`, and `frontend/nginx.conf` handle SPA route refreshes (`/products/:id`, `/compare`, `/wishlist`, etc.) with zero 404s.
- [x] Cold-start friendly 35-second API timeout with clear error messaging.
- [x] Open Graph / Twitter metadata and `theme-color` added to `frontend/index.html`.
- [x] React `StrictMode` double wishlist/compare toast & API call bug fixed.
- [x] `start-droppin.bat` launches both servers locally in one double-click.
