import jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from back.user.db import get_engine
from back.user.models import AuthSession


def test_login_returns_jwt_and_creates_active_session(client):
    signup = client.post(
        "/api/auth/signup", json={"username": "Traveler", "password": "test-pass-123"}
    )
    user_id = signup.json()["id"]

    response = client.post(
        "/api/auth/login", json={"username": "traveler", "password": "test-pass-123"}
    )
    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    claims = jwt.decode(
        response.json()["access_token"],
        "test-secret-key-with-at-least-32-characters",
        algorithms=["HS256"],
    )
    assert claims["sub"] == str(user_id)
    assert claims["jti"]
    assert claims["exp"] > claims["iat"]
    assert "password" not in claims

    with Session(get_engine()) as session:
        auth_session = session.scalar(
            select(AuthSession).where(AuthSession.jti == claims["jti"])
        )
        assert auth_session is not None
        assert auth_session.user_id == user_id
        assert auth_session.revoked_at is None


def test_login_rejects_wrong_password_and_unknown_user(client):
    client.post("/api/auth/signup", json={"username": "Traveler", "password": "test-pass-123"})
    for username, password in [
        ("Traveler", "wrong-pass"),
        ("Someone", "test-pass-123"),
    ]:
        response = client.post(
            "/api/auth/login", json={"username": username, "password": password}
        )
        assert response.status_code == 401
        assert response.json()["code"] == "INVALID_CREDENTIALS"
        assert response.headers["www-authenticate"] == "Bearer"
