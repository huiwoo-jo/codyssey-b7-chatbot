from collections.abc import Generator
from functools import lru_cache

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import DeclarativeBase, Session

from .config import database_url


class Base(DeclarativeBase):
    pass


@lru_cache
def get_engine() -> Engine:
    url = database_url()
    connect_args = {"check_same_thread": False} if url.startswith("sqlite:") else {}
    return create_engine(url, pool_pre_ping=True, connect_args=connect_args)


def get_session() -> Generator[Session]:
    with Session(get_engine()) as session:
        yield session
