from dataclasses import dataclass
from datetime import datetime, timezone

import jwt
from fastapi import Depends
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .config import jwt_secret
from .db import get_session
from .models import AuthSession, User

bearer = HTTPBearer(auto_error=False)


@dataclass
class AuthContext:
    user: User
    auth_session: AuthSession


def create_access_token(user_id: int, jti: str, expires_at: datetime) -> str:
    return jwt.encode(
        {
            "sub": str(user_id),
            "jti": jti,
            "iat": datetime.now(timezone.utc),
            "exp": expires_at.replace(tzinfo=timezone.utc),
        },
        jwt_secret(),
        algorithm="HS256",
    )


def invalid_token() -> JSONResponse:
    return JSONResponse(
        status_code=401,
        content={"code": "INVALID_TOKEN", "message": "로그인이 필요합니다."},
        headers={"WWW-Authenticate": "Bearer"},
    )


def require_auth(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    session: Session = Depends(get_session),
) -> AuthContext:
    if credentials is None:
        raise InvalidTokenError
    try:
        claims = jwt.decode(
            credentials.credentials,
            jwt_secret(),
            algorithms=["HS256"],
            options={"require": ["sub", "jti", "iat", "exp"]},
        )
        user_id = int(claims["sub"])
        jti = claims["jti"]
        if user_id < 1 or not isinstance(jti, str):
            raise InvalidTokenError
    except (jwt.InvalidTokenError, ValueError, TypeError) as exc:
        raise InvalidTokenError from exc

    auth_session = session.get(AuthSession, jti)
    if (
        auth_session is None
        or auth_session.user_id != user_id
        or auth_session.revoked_at is not None
        or auth_session.expires_at <= datetime.now(timezone.utc).replace(tzinfo=None)
    ):
        raise InvalidTokenError

    user = session.get(User, user_id)
    if user is None:
        raise InvalidTokenError
    return AuthContext(user=user, auth_session=auth_session)


class InvalidTokenError(Exception):
    pass


def get_current_user(context: AuthContext = Depends(require_auth)) -> User:
    return context.user
