from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .db import get_session
from .models import User
from .schemas import RegisterRequest, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])
password_hash = PasswordHash.recommended()


@router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def signup(data: RegisterRequest, session: Session = Depends(get_session)) -> User:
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
