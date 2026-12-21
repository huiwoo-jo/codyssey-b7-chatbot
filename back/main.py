from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from .user.config import frontend_origin
from .user.db import Base, get_engine
# create_all이 테이블을 찾도록 ORM 모델을 먼저 불러옵니다.
from .user import models
from .database import models as database_models
from .user.router import auth_router, profile_router
from .user.security import InvalidTokenError, invalid_token


@asynccontextmanager
async def lifespan(_: FastAPI):
    # 시연용 초기화: 없는 테이블을 생성하며 기존 테이블의 구조 변경은 처리하지 않습니다.
    Base.metadata.create_all(get_engine())
    yield


app = FastAPI(title="여행지 추천 챗봇 API", lifespan=lifespan)
# 브라우저가 Bearer 헤더를 보낼 수 있도록 지정한 프론트 주소만 허용합니다.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin()],
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(auth_router)
app.include_router(profile_router)


@app.exception_handler(RequestValidationError)
def validation_error(_: Request, __: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=422,
        content={"code": "VALIDATION_ERROR", "message": "입력값을 확인해 주세요."},
    )


@app.exception_handler(InvalidTokenError)
def authentication_error(_: Request, __: InvalidTokenError) -> JSONResponse:
    return invalid_token()


@app.get("/api/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
