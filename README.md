# Natural Food Toxins Information System

A full-stack educational app for exploring naturally occurring food toxins: which foods
carry them, their potential effects, and how to reduce risk. Includes a public site, a
RAG-lite AI assistant, and an admin review workflow for imported data.

## Architecture

- **Frontend**: React 19 + Vite + React Router + Axios + Tailwind CSS + Lucide icons
- **Backend**: FastAPI + SQLAlchemy 2 + Pydantic v2 + JWT auth (python-jose + passlib/bcrypt)
- **Database**: SQLite by default (zero setup) — swap in PostgreSQL/Supabase via `DATABASE_URL`
- **AI**: Optional Gemini API call, grounded in the approved knowledge base (RAG-lite). Without a key, the assistant still answers from the database directly.
- **Data ingestion**: Manual admin CRUD (via API/docs), CSV/Excel bulk import
- **Approval workflow**: imported records are created as `PENDING_REVIEW`; an admin must approve them before they appear on the public site

```text
React/Vite UI  --REST-->  FastAPI backend  --SQLAlchemy-->  SQLite / PostgreSQL
                                |
                                +--> Gemini API (optional, server-side only)
```

## Project structure

```text
frontend/     React/Vite app (wired to the API — no more mock data)
backend/      FastAPI app: models, schemas, routes, auth, seed data
database/     Reference PostgreSQL schema (for production deployments)
docs/         Architecture notes
```

## Requirements

- Python 3.10+ (backend uses `X | None` type hints)
- Node.js 18+ (frontend/Vite)

## Quickstart

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # defaults to SQLite, no edits needed to try it
uvicorn app.main:app --reload
```

The first run creates `foodtox.db` (SQLite) and seeds it with 5 demo foods, 5 toxins, and
one admin account:

- **Admin login**: `admin@foodtox.com` / `Admin@123`

API docs (Swagger UI, useful for manually creating/editing records): `http://127.0.0.1:8000/docs`

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env             # points at http://127.0.0.1:8000/api by default
npm run dev
```

Open `http://localhost:5173`. Register a normal account, or log in as the demo admin to
reach `/admin`.

## Environment variables

**backend/.env**
| Variable | Default | Notes |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./foodtox.db` | Set to a `postgresql+psycopg://...` URL for production |
| `JWT_SECRET` | dev placeholder | Change this before deploying |
| `GEMINI_API_KEY` | empty | Optional — enables LLM-generated answers in `/api/chat` |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed origins |

**frontend/.env**
| Variable | Default |
|---|---|
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000/api` |

Never put a Gemini API key in frontend code — it's used server-side only, in `backend/app/routes/chat.py`.

## How the pieces fit together

- `GET /api/foods`, `GET /api/toxins` — public, return only `APPROVED` records
- `POST /api/auth/register` / `login` / `GET /api/auth/me` — JWT-based auth
- `GET /api/admin/*` — requires an `ADMIN` role JWT (checked server-side, not just hidden in the UI)
- `POST /api/admin/import` — CSV/Excel upload; creates `food`/`toxin` rows as `PENDING_REVIEW`
- `POST /api/admin/pending/{type}/{id}/approve|reject` — admin review actions
- `POST /api/chat` — retrieves matching approved foods/toxins, then (if `GEMINI_API_KEY` is set) asks Gemini to answer using only that context

## Data workflow

```text
Manual (via API/docs)  or  CSV/Excel import
              |
              v
        PENDING_REVIEW
              |
         Admin review
          /        \
      APPROVE     REJECT
         |
         v
    APPROVED DATA
         |
  Public site + AI assistant
```

## Safety

This is an educational food-safety information system, not a diagnostic or treatment
tool. The chatbot is instructed to answer only from approved context and to say so when
it doesn't have enough information, rather than inventing toxic doses or medical advice.

Demo data is intentionally small — for real use, populate the system from authoritative
food-safety/public-health sources and review every record before publishing it.

## What was fixed from the original skeleton

- API routes returned raw SQLAlchemy objects with no response schemas — this crashes FastAPI's JSON encoder. Added `FoodOut`/`ToxinOut`/`UserOut` Pydantic response models.
- The frontend never called the backend at all — every page read from a static `data.js` array. All pages now fetch from the FastAPI API, with loading/error/empty states.
- `/api/admin/*` had no authentication — anyone could hit it. Added JWT-based `require_admin` dependency.
- `CORSMiddleware` combined `allow_origins=["*"]` with `allow_credentials=True`, which browsers reject. Now uses an explicit origin list from `CORS_ORIGINS`.
- No way to run the project without provisioning PostgreSQL first. SQLite is now the zero-config default; Postgres remains supported via `DATABASE_URL`.
- No demo/admin data existed until someone imported a CSV by hand. Startup now seeds demo foods, toxins, categories, and an admin account automatically.
