import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))


@lru_cache
def database_url() -> str:
    value = os.getenv("DATABASE_URL", "").strip()
    if not value:
        raise RuntimeError("DATABASE_URL 환경 변수를 설정해 주세요.")
    return value


def jwt_secret() -> str:
    value = os.getenv("JWT_SECRET_KEY", "")
    if len(value) < 32:
        raise RuntimeError("JWT_SECRET_KEY는 32자 이상으로 설정해 주세요.")
    return value


def access_token_minutes() -> int:
    value = int(os.getenv("ACCESS_TOKEN_MINUTES") or "60")
    if value < 1:
        raise RuntimeError("ACCESS_TOKEN_MINUTES는 1 이상이어야 합니다.")
    return value


def frontend_origin() -> str:
    return (os.getenv("FRONTEND_ORIGIN") or "http://localhost:3000").rstrip("/")
