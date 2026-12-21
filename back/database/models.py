"""상담 기록과 추천 결과를 저장하는 공통 SQLAlchemy 모델."""

from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Integer,
    JSON,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from back.user.db import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class ChatSession(Base):
    __tablename__ = "chat_sessions"
    __table_args__ = (
        CheckConstraint(
            "status IN ('collecting', 'recommending', 'awaiting_selection', 'completed')",
            name="ck_chat_sessions_status",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    status: Mapped[str] = mapped_column(String(24), default="collecting")
    question_set_version: Mapped[str] = mapped_column(String(32), default="v1")
    current_question_index: Mapped[int] = mapped_column(SmallInteger, default=1)
    title: Mapped[str | None] = mapped_column(String(200))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=utc_now, onupdate=utc_now
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime)


class ChatAnswer(Base):
    __tablename__ = "chat_answers"
    __table_args__ = (
        UniqueConstraint("chat_session_id", "question_code", name="uq_chat_answer_question"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    chat_session_id: Mapped[int] = mapped_column(ForeignKey("chat_sessions.id"), index=True)
    question_code: Mapped[str] = mapped_column(String(64))
    answer_json: Mapped[dict[str, object]] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=utc_now, onupdate=utc_now
    )


class ChatMessage(Base):
    __tablename__ = "chat_messages"
    __table_args__ = (
        UniqueConstraint("chat_session_id", "sequence", name="uq_chat_message_sequence"),
        CheckConstraint("sequence >= 1", name="ck_chat_message_sequence"),
        CheckConstraint("role IN ('user', 'assistant')", name="ck_chat_message_role"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    chat_session_id: Mapped[int] = mapped_column(ForeignKey("chat_sessions.id"), index=True)
    sequence: Mapped[int] = mapped_column(Integer)
    role: Mapped[str] = mapped_column(String(16))
    message_type: Mapped[str] = mapped_column(String(32))
    content: Mapped[str | None] = mapped_column(Text)
    payload_json: Mapped[dict[str, object] | None] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class Region(Base):
    __tablename__ = "regions"

    id: Mapped[int] = mapped_column(primary_key=True)
    region_code: Mapped[str] = mapped_column(String(32), unique=True)
    name: Mapped[str] = mapped_column(String(100))
    province: Mapped[str] = mapped_column(String(100))
    level: Mapped[str] = mapped_column(String(24))
    parent_id: Mapped[int | None] = mapped_column(ForeignKey("regions.id"))
    image_url: Mapped[str | None] = mapped_column(String(500))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class RegionTag(Base):
    __tablename__ = "region_tags"

    region_id: Mapped[int] = mapped_column(ForeignKey("regions.id"), primary_key=True)
    tag_code: Mapped[str] = mapped_column(String(40), primary_key=True)
    weight: Mapped[int] = mapped_column(SmallInteger, default=0)


class CandidateScore(Base):
    __tablename__ = "candidate_scores"
    __table_args__ = (
        UniqueConstraint(
            "chat_session_id", "attempt_no", "region_id", name="uq_candidate_attempt_region"
        ),
        CheckConstraint("attempt_no >= 1", name="ck_candidate_attempt_no"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    chat_session_id: Mapped[int] = mapped_column(ForeignKey("chat_sessions.id"), index=True)
    region_id: Mapped[int] = mapped_column(ForeignKey("regions.id"))
    attempt_no: Mapped[int] = mapped_column(Integer)
    score: Mapped[int] = mapped_column(Integer)
    matched_json: Mapped[list[str]] = mapped_column(JSON)
    unmet_json: Mapped[list[str]] = mapped_column(JSON)
    scored_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class Recommendation(Base):
    __tablename__ = "recommendations"
    __table_args__ = (
        UniqueConstraint("chat_session_id", "display_rank", name="uq_recommendation_rank"),
        UniqueConstraint("chat_session_id", "region_id", name="uq_recommendation_region"),
        # 선택 테이블의 복합 FK가 같은 상담의 카드만 가리키게 한다.
        UniqueConstraint("chat_session_id", "id", name="uq_recommendation_session_id"),
        CheckConstraint("display_rank >= 1", name="ck_recommendation_rank"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    chat_session_id: Mapped[int] = mapped_column(ForeignKey("chat_sessions.id"), index=True)
    region_id: Mapped[int] = mapped_column(ForeignKey("regions.id"))
    display_rank: Mapped[int] = mapped_column(SmallInteger)
    score: Mapped[int] = mapped_column(Integer)
    is_fallback: Mapped[bool] = mapped_column(Boolean, default=False)
    # 카드 생성 당시의 이미지 주소를 보존해 나중에 열어도 같은 그림을 보여 줍니다.
    image_url: Mapped[str | None] = mapped_column(String(500))
    unmet_json: Mapped[list[str]] = mapped_column(JSON)
    reason: Mapped[str] = mapped_column(Text)
    taste_note: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class ChatSelection(Base):
    __tablename__ = "chat_selections"
    __table_args__ = (
        ForeignKeyConstraint(
            ["chat_session_id", "recommendation_id"],
            ["recommendations.chat_session_id", "recommendations.id"],
            name="fk_selection_recommendation_in_session",
        ),
    )

    chat_session_id: Mapped[int] = mapped_column(
        ForeignKey("chat_sessions.id"), primary_key=True
    )
    recommendation_id: Mapped[int] = mapped_column(Integer)
    final_card_json: Mapped[dict[str, object]] = mapped_column(JSON)
    selected_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)


class ErrorLog(Base):
    __tablename__ = "error_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    request_id: Mapped[str] = mapped_column(String(64), index=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    chat_session_id: Mapped[int | None] = mapped_column(ForeignKey("chat_sessions.id"))
    code: Mapped[str] = mapped_column(String(64))
    stage: Mapped[str] = mapped_column(String(40))
    detail: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)
