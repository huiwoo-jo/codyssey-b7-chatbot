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
# 존재하지 않는 닉네임이어도 검증을 한 번 수행해, 사용자 존재 여부가 응답 시간 차이로 드러나지 않게 합니다.
_dummy_password_hash = password_hash.hash("dummy-password-for-timing-safety")


@auth_router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def signup(data: RegisterRequest, session: Session = Depends(get_session)) -> User | JSONResponse:
    # 표시용 닉네임은 보존하고 중복·로그인 비교에는 대소문자를 무시한 키를 사용합니다.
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
        # 동시 가입 요청이 사전 조회를 통과해도 DB의 UNIQUE 제약으로 중복을 막습니다.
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
    stored_hash = user.password_hash if user is not None else _dummy_password_hash
    password_ok = password_hash.verify(data.password, stored_hash)
    if user is None or not password_ok:
        return JSONResponse(
            status_code=401,
            content={"code": "INVALID_CREDENTIALS", "message": "닉네임 또는 비밀번호가 올바르지 않습니다."},
            headers={"WWW-Authenticate": "Bearer"},
        )

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=access_token_minutes())
    # 토큰의 고유 ID를 DB 세션과 연결해 로그아웃 시 이 토큰만 폐기합니다.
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
    # JWT 서명은 그대로여도 서버에서 세션을 폐기하면 즉시 재사용을 막을 수 있습니다.
    context.auth_session.revoked_at = datetime.now(timezone.utc).replace(tzinfo=None)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
