"""HTTP routes for the documents module."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlmodel import Session

from src.documents import controller
from src.documents.dtos import DocumentResponse
from src.documents.models import Document
from src.utils.db import get_session

router = APIRouter(prefix="/documents", tags=["documents"])


def _to_response(document: Document) -> DocumentResponse:
    uploaded_at = document.uploaded_at
    if uploaded_at.tzinfo is None:
        # SQLite drops timezone info; values are always written as UTC.
        uploaded_at = uploaded_at.replace(tzinfo=timezone.utc)

    return DocumentResponse(
        id=document.id,
        filename=document.filename,
        kind=document.kind,
        size_bytes=document.size_bytes,
        uploaded_at=uploaded_at,
    )


@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    session: Session = Depends(get_session),
) -> DocumentResponse:
    document = await controller.save_document(file, session)
    return _to_response(document)


@router.get("", response_model=list[DocumentResponse])
def get_documents(session: Session = Depends(get_session)) -> list[DocumentResponse]:
    return [_to_response(document) for document in controller.list_documents(session)]
