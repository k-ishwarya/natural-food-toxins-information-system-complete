import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database.session import Base, engine, SessionLocal
from .routes import foods, toxins, chat, auth, admin
from .seed import seed_if_empty


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Creates tables on first run (SQLite by default; point DATABASE_URL at
    # Postgres for production) and loads demo data if the DB is empty.
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Natural Food Toxins Information System API",
    version="1.0.0",
    lifespan=lifespan,
)

origins_env = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
origins = [o.strip() for o in origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(foods.router, prefix="/api/foods", tags=["foods"])
app.include_router(toxins.router, prefix="/api/toxins", tags=["toxins"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])


@app.get("/")
def root():
    return {"name": "Natural Food Toxins Information System", "status": "ok"}
