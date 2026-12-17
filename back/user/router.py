from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, Response, status
from fastapi.responses import JSONResponse
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .config import access_token_minutes
from .db import get_session
from .models import AuthSession, User
from .schemas import LoginRequest, RegisterRequest, TokenResponse, UserResponse
from .security import AuthContext, create_access_token, get_current_user, require_auth

auth_router = APIRouter(prefix="/api/auth", tags=["auth"])
profile_router = APIRouter(prefix="/api/users", tags=["users"])
password_hash = PasswordHash.recommended()


@auth_router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def signup(data: RegisterRequest, session: Session = Depends(get_session)) -> User | JSONResponse:
    username_key = data.username.casefold()
    if session.scalar(select(User.id).where(User.username_key == username_key)) is not None:
        return JSONResponse(
            status_code=409,
            content={"code": "USERNAME_TAKEN", "message": "이미 사용 중인 닉네임입니다."},
        )

    user = User(
        username=data.username,
        username_key=username_key,
        password_hash=password_hash.hash(data.password),
    )
    session.add(user)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        return JSONResponse(
            status_code=409,
            content={"code": "USERNAME_TAKEN", "message": "이미 사용 중인 닉네임입니다."},
        )
    session.refresh(user)
    return user


@auth_router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, session: Session = Depends(get_session)) -> TokenResponse | JSONResponse:
    user = session.scalar(select(User).where(User.username_key == data.username.casefold()))
    if user is None or not password_hash.verify(data.password, user.password_hash):
        return JSONResponse(
            status_code=401,
            content={"code": "INVALID_CREDENTIALS", "message": "닉네임 또는 비밀번호가 올바르지 않습니다."},
            headers={"WWW-Authenticate": "Bearer"},
        )

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=access_token_minutes())
    jti = str(uuid4())
    token = create_access_token(user.id, jti, expires_at)
    session.add(
        AuthSession(
            jti=jti,
            user_id=user.id,
            expires_at=expires_at.replace(tzinfo=None),
        )
    )
    session.commit()
    return TokenResponse(access_token=token)


@profile_router.get("/me", response_model=UserResponse)
def me(user: User = Depends(get_current_user)) -> User:
    return user


@auth_router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    context: AuthContext = Depends(require_auth),
    session: Session = Depends(get_session),
) -> Response:
    context.auth_session.revoked_at = datetime.now(timezone.utc).replace(tzinfo=None)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
