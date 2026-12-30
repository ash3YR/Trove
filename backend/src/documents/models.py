"""Database model for uploaded documents."""

from datetime import datetime

from sqlmodel import Field, SQLModel


class Document(SQLModel, table=True):
    __tablename__ = "documents"

    id: str = Field(primary_key=True)
    filename: str
    kind: str
    size_bytes: int
    uploaded_at: datetime
