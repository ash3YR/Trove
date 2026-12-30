"""SQLite database engine, session dependency, and table creation."""

from collections.abc import Generator

from sqlmodel import Session, SQLModel, create_engine

from src.utils.settings import settings

engine = create_engine(
    f"sqlite:///{settings.db_path.as_posix()}",
    connect_args={"check_same_thread": False},
)


def init_db() -> None:
    """Create the data folder and any missing tables."""
    settings.db_path.parent.mkdir(parents=True, exist_ok=True)

    # Import models so SQLModel registers their tables before create_all runs.
    from src.documents import models  # noqa: F401

    SQLModel.metadata.create_all(engine)


def get_session() -> Generator[Session, None, None]:
    """FastAPI dependency: one database session per request."""
    with Session(engine) as session:
        yield session
