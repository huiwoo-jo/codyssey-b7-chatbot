import unicodedata
from typing import Literal

from pydantic import BaseModel, Field, field_validator


def normalize_username(value: str) -> str:
    # 같은 글자의 다른 유니코드 표현이 별도 닉네임으로 저장되지 않게 맞춥니다.
    username = unicodedata.normalize("NFC", value.strip())
    if not 2 <= len(username) <= 20 or not all(
        char.isalnum() or char == "_" for char in username
    ):
        raise ValueError("닉네임은 2~20자의 문자, 숫자, 밑줄만 사용할 수 있습니다.")
    return username


class RegisterRequest(BaseModel):
    username: str
    password: str = Field(min_length=8, max_length=128)

    @field_validator("username")
    @classmethod
    def validate_username(cls, value: str) -> str:
        return normalize_username(value)


class LoginRequest(BaseModel):
    username: str
    password: str = Field(max_length=128)

    @field_validator("username")
    @classmethod
    def validate_username(cls, value: str) -> str:
        return normalize_username(value)


class UserResponse(BaseModel):
    id: int
    username: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
