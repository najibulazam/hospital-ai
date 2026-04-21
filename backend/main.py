import sys
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from database import Base, engine
from models.chat import ChatSession, Message

from routers.chat import router as chat_router

app = FastAPI(
    title="Hospital AI Backend",
    docs_url="/docs",
)


def _parse_allowed_origins() -> list[str]:
    default_origins = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ]
    raw = os.getenv("ALLOWED_ORIGINS", "").strip()
    if not raw:
        return default_origins

    parsed = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return parsed or default_origins


ALLOWED_ORIGINS = _parse_allowed_origins()
ALLOWED_ORIGIN_REGEX = os.getenv(
    "ALLOWED_ORIGIN_REGEX",
    r"https?://(localhost|127\.0\.0\.1)(:\d+)?$",
).strip()

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=ALLOWED_ORIGIN_REGEX or None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router, prefix="/api/chat")


@app.on_event("startup")
def on_startup() -> None:
    _ = (ChatSession, Message)
    Base.metadata.create_all(bind=engine)
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    print("🏥 Shastho Bondhu backend running on http://localhost:8000")
    print("📋 API docs at http://localhost:8000/docs")


@app.get("/health")
def health_check() -> dict[str, str]:
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
