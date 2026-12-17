import pytest
from fastapi.testclient import TestClient

from user.config import database_url
from user.db import get_engine
from user.main import app


@pytest.fixture
def client(tmp_path, monkeypatch):
    db_file = tmp_path / "auth.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{db_file.as_posix()}")
    database_url.cache_clear()
    get_engine.cache_clear()
    with TestClient(app) as test_client:
        yield test_client
    get_engine().dispose()
    get_engine.cache_clear()
    database_url.cache_clear()
