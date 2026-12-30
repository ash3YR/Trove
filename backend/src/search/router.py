"""HTTP routes for the search module."""

from fastapi import APIRouter

router = APIRouter(prefix="/search", tags=["search"])
