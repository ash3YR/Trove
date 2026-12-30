"""HTTP routes for the chat module."""

from fastapi import APIRouter

router = APIRouter(prefix="/chat", tags=["chat"])
