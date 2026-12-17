from datetime import datetime, timezone

import jwt

from .config import jwt_secret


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
