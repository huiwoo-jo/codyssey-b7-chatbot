from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from .user.config import frontend_origin
from .user.db import Base, get_engine
from .user import models  # Register ORM tables before create_all.
from .user.router import auth_router, profile_router
from .user.security import InvalidTokenError, invalid_token


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(get_engine())
    yield


app = FastAPI(title="여행지 추천 챗봇 API", lifespan=lifespan)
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
