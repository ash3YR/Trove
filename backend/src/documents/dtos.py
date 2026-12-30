"""Pydantic request/response DTOs for the documents module."""

from datetime import datetime

from pydantic import BaseModel


class DocumentResponse(BaseModel):
    id: str
    filename: str
    kind: str
    size_bytes: int
    uploaded_at: datetime
