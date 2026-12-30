"""Business logic for the documents module (upload + filesystem storage + SQLite)."""

import re
import shutil
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlmodel import Session, select

from src.documents.models import Document
from src.utils.constant import ALLOWED_EXTENSIONS
from src.utils.settings import settings

CHUNK_SIZE = 1024 * 1024  # 1 MB
TEMP_DIR_NAME = ".tmp"


def sanitize_filename(filename: str) -> str:
    """Reduce an uploaded filename to a safe basename."""
    name = Path(filename or "").name.strip()
    if not name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File has no name.")

    # Keep letters, digits, spaces, dots, dashes, underscores, parentheses.
    cleaned = re.sub(r"[^\w\s.\-()]", "_", name).strip(" .")
    if not cleaned:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file name.")
    return cleaned


def prepare_storage() -> None:
    """Create the upload folders and clear temp files left over from a crash."""
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    temp_dir = settings.upload_dir / TEMP_DIR_NAME
    shutil.rmtree(temp_dir, ignore_errors=True)
    temp_dir.mkdir(parents=True, exist_ok=True)


def document_dir(doc_id: str) -> Path:
    return settings.upload_dir / doc_id


async def save_document(file: UploadFile, session: Session) -> Document:
    """Stream an upload to disk, then record it in SQLite. Cleans up if either step fails."""
    filename = sanitize_filename(file.filename or "")
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        allowed = ", ".join(sorted(ALLOWED_EXTENSIONS))
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type '{extension or 'unknown'}'. Allowed: {allowed}.",
        )

    doc_id = uuid.uuid4().hex
    temp_path = settings.upload_dir / TEMP_DIR_NAME / f"{doc_id}.part"
    folder = document_dir(doc_id)
    max_bytes = settings.max_upload_mb * 1024 * 1024
    size_bytes = 0
    folder_created = False

    try:
        # 1. Stream to a temp file so a failed upload never leaves a half-written document.
        with temp_path.open("wb") as out:
            while chunk := await file.read(CHUNK_SIZE):
                size_bytes += len(chunk)
                if size_bytes > max_bytes:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail=f"File exceeds the {settings.max_upload_mb} MB limit.",
                    )
                out.write(chunk)

        if size_bytes == 0:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="File is empty.")

        # 2. Move the finished file into its own folder: data/uploads/{doc_id}/{filename}.
        folder.mkdir(parents=True, exist_ok=False)
        folder_created = True
        file_path = folder / filename
        if not file_path.resolve().is_relative_to(folder.resolve()):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file name.")
        temp_path.replace(file_path)

        # 3. Record the document in SQLite.
        document = Document(
            id=doc_id,
            filename=filename,
            kind=extension.lstrip("."),
            size_bytes=size_bytes,
            uploaded_at=datetime.now(timezone.utc),
        )
        session.add(document)
        session.commit()
        return document
    except Exception:
        session.rollback()
        temp_path.unlink(missing_ok=True)
        if folder_created:
            shutil.rmtree(folder, ignore_errors=True)
        raise
    finally:
        await file.close()


def list_documents(session: Session) -> list[Document]:
    """Return all stored documents, newest first."""
    statement = select(Document).order_by(Document.uploaded_at.desc())
    return list(session.exec(statement).all())
