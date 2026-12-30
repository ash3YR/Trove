"""HTTP routes for the notes module."""

from fastapi import APIRouter

router = APIRouter(prefix="/notes", tags=["notes"])
