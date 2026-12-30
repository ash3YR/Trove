"""Trove backend entry point."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.chat.router import router as chat_router
from src.documents import controller as documents_controller
from src.documents.router import router as documents_router
from src.notes.router import router as notes_router
from src.search.router import router as search_router
from src.topics.router import router as topics_router
from src.utils.db import init_db
from src.utils.settings import settings


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # Runs once on startup: create SQLite tables/folders, clear stale temp files.
    init_db()
    documents_controller.prepare_storage()
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for module_router in (documents_router, search_router, chat_router, topics_router, notes_router):
    app.include_router(module_router, prefix=settings.api_prefix)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": settings.app_name}
