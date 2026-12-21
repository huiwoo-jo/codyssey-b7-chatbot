import pytest
from fastapi.testclient import TestClient
from sqlalchemy import inspect
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from back.main import app
from back.database.models import ChatAnswer, ChatSelection, ChatSession, Recommendation, Region
from back.user.config import database_url
from back.user.db import get_engine
from back.user.models import User


@pytest.fixture
def engine(monkeypatch, tmp_path):
    db_file = tmp_path / "schema.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite+pysqlite:///{db_file.as_posix()}")
    database_url.cache_clear()
    get_engine.cache_clear()
    with TestClient(app):
        yield get_engine()
    get_engine().dispose()
    get_engine.cache_clear()
    database_url.cache_clear()


def test_app_creates_chat_tables(engine):
    names = set(inspect(engine).get_table_names())
    assert {
        "users",
        "auth_sessions",
        "chat_sessions",
        "chat_answers",
        "chat_messages",
        "regions",
        "region_tags",
        "candidate_scores",
        "recommendations",
        "chat_selections",
        "error_logs",
    } <= names


def test_answers_are_scoped_to_chat_and_selection_must_match_chat(engine):
    with Session(engine) as session:
        user = User(username="tester", username_key="tester", password_hash="dummy")
        session.add(user)
        session.flush()
        first = ChatSession(user_id=user.id)
        second = ChatSession(user_id=user.id)
        region = Region(region_code="region-1", name="통영시", province="경남", level="city")
        session.add_all([first, second, region])
        session.flush()
        session.add_all(
            [
                ChatAnswer(chat_session_id=first.id, question_code="activities", answer_json={"value": ["휴양"]}),
                ChatAnswer(chat_session_id=second.id, question_code="activities", answer_json={"value": ["미식"]}),
            ]
        )
        recommendation = Recommendation(
            chat_session_id=first.id,
            region_id=region.id,
            display_rank=1,
            score=72,
            unmet_json=[],
            reason="바다와 시장",
        )
        session.add(recommendation)
        session.commit()

        session.add(
            ChatSelection(
                chat_session_id=second.id,
                recommendation_id=recommendation.id,
                final_card_json={"region": "통영시"},
            )
        )
        with pytest.raises(IntegrityError):
            session.commit()
