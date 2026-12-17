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
    # sub에는 바뀔 수 있는 닉네임 대신 내부 사용자 ID를 넣습니다.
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
    # 서명·만료·필수 claim을 먼저 확인합니다.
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

    # 서명이 유효해도 로그아웃했거나 DB에 없는 세션이면 접근을 거부합니다.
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
    # 챗봇 라우터도 이 의존성을 사용해 인증된 사용자의 닉네임을 가져올 수 있습니다.
    return context.user
