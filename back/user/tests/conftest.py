import pytest
from fastapi.testclient import TestClient

from back.user.config import database_url
from back.user.db import get_engine
from back.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    db_file = tmp_path / "auth.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{db_file.as_posix()}")
    monkeypatch.setenv("JWT_SECRET_KEY", "test-secret-key-with-at-least-32-characters")
    monkeypatch.setenv("ACCESS_TOKEN_MINUTES", "60")
    database_url.cache_clear()
    get_engine.cache_clear()
    with TestClient(app) as test_client:
        yield test_client
    get_engine().dispose()
    get_engine.cache_clear()
    database_url.cache_clear()
