from sqlalchemy import select
from sqlalchemy.orm import Session
from pwdlib import PasswordHash

from back.user.db import get_engine
from back.user.models import User


def test_signup_stores_a_hashed_password_and_korean_username(client):
    response = client.post(
        "/api/auth/signup", json={"username": "  여행자_1  ", "password": "test-pass-123"}
    )
    assert response.status_code == 201
    assert response.json() == {"id": 1, "username": "여행자_1"}

    with Session(get_engine()) as session:
        user = session.scalar(select(User).where(User.id == 1))
        assert user is not None
        assert user.password_hash != "test-pass-123"
        assert PasswordHash.recommended().verify("test-pass-123", user.password_hash)
        assert user.username_key == "여행자_1"


def test_signup_rejects_duplicate_username_case_insensitively(client):
    payload = {"username": "Traveler", "password": "test-pass-123"}
    assert client.post("/api/auth/signup", json=payload).status_code == 201

    response = client.post(
        "/api/auth/signup", json={"username": "traveler", "password": "other-pass-123"}
    )
    assert response.status_code == 409
    assert response.json()["code"] == "USERNAME_TAKEN"


def test_signup_validates_username_and_password(client):
    response = client.post(
        "/api/auth/signup", json={"username": "bad name", "password": "short"}
    )
    assert response.status_code == 422
    assert response.json() == {
        "code": "VALIDATION_ERROR",
        "message": "입력값을 확인해 주세요.",
    }
