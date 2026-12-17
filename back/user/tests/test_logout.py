import jwt
from sqlalchemy.orm import Session

from back.user.db import get_engine
from back.user.models import AuthSession

SECRET = "test-secret-key-with-at-least-32-characters"


def test_logout_revokes_the_current_token_immediately(client):
    client.post("/api/auth/signup", json={"username": "여행자", "password": "test-pass-123"})
    token = client.post(
        "/api/auth/login", json={"username": "여행자", "password": "test-pass-123"}
    ).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    assert client.get("/api/users/me", headers=headers).status_code == 200

    response = client.post("/api/auth/logout", headers=headers)
    assert response.status_code == 204
    assert response.content == b""
    assert client.get("/api/users/me", headers=headers).status_code == 401
    assert client.post("/api/auth/logout", headers=headers).status_code == 401

    jti = jwt.decode(token, SECRET, algorithms=["HS256"])["jti"]
    with Session(get_engine()) as session:
        assert session.get(AuthSession, jti).revoked_at is not None


def test_logout_only_revokes_its_own_session(client):
    client.post("/api/auth/signup", json={"username": "여행자", "password": "test-pass-123"})
    tokens = [
        client.post(
            "/api/auth/login", json={"username": "여행자", "password": "test-pass-123"}
        ).json()["access_token"]
        for _ in range(2)
    ]
    first = {"Authorization": f"Bearer {tokens[0]}"}
    second = {"Authorization": f"Bearer {tokens[1]}"}

    assert client.post("/api/auth/logout", headers=first).status_code == 204
    assert client.get("/api/users/me", headers=first).status_code == 401
    assert client.get("/api/users/me", headers=second).status_code == 200
