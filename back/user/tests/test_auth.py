from datetime import datetime, timedelta, timezone

import jwt

SECRET = "test-secret-key-with-at-least-32-characters"


def signup_and_login(client):
    user = client.post(
        "/api/auth/signup", json={"username": "여행자", "password": "test-pass-123"}
    ).json()
    token = client.post(
        "/api/auth/login", json={"username": "여행자", "password": "test-pass-123"}
    ).json()["access_token"]
    return user, token


def test_me_returns_the_authenticated_user(client):
    user, token = signup_and_login(client)
    response = client.get("/api/users/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json() == user


def test_me_rejects_missing_tampered_and_unknown_session_tokens(client):
    _, token = signup_and_login(client)
    assert client.get("/api/users/me").status_code == 401
    assert client.get(
        "/api/users/me", headers={"Authorization": f"Bearer {token}invalid"}
    ).json()["code"] == "INVALID_TOKEN"

    claims = jwt.decode(token, SECRET, algorithms=["HS256"])
    claims["jti"] = "unknown-session"
    forged = jwt.encode(claims, SECRET, algorithm="HS256")
    assert client.get(
        "/api/users/me", headers={"Authorization": f"Bearer {forged}"}
    ).status_code == 401


def test_me_rejects_expired_token(client):
    _, token = signup_and_login(client)
    claims = jwt.decode(token, SECRET, algorithms=["HS256"])
    claims["exp"] = datetime.now(timezone.utc) - timedelta(seconds=1)
    expired = jwt.encode(claims, SECRET, algorithm="HS256")
    response = client.get("/api/users/me", headers={"Authorization": f"Bearer {expired}"})
    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"
