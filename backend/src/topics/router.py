"""HTTP routes for the topics module."""

from fastapi import APIRouter

router = APIRouter(prefix="/topics", tags=["topics"])
