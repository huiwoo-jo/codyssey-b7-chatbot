from fastapi import FastAPI

app = FastAPI(title="여행지 추천 챗봇 사용자 API")


@app.get("/api/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
