from collections.abc import AsyncGenerator
import logging
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from ai_client import build_messages_from_history, chat_completion
from database import get_db
from models.chat import ChatSession, Message
from security import (
    CREATE_SESSION_RATE_LIMITER,
    MESSAGE_RATE_LIMITER,
    enforce_rate_limit,
    issue_session_token,
    verify_session_token,
)
from schemas.chat import (
    ChatRequest,
    ChatResponse,
    ChatSessionCreate,
    ChatSessionResponse,
    MessageCreate,
    MessageResponse,
)

# Test with: curl -X POST http://localhost:8000/api/chat/message \
#   -H "Content-Type: application/json" \
#   -d '{"message": "আমার মাথা ব্যথা হচ্ছে", "language": "bn"}'

router = APIRouter(tags=["chat"])
logger = logging.getLogger(__name__)


def _serialize_message(message: Message) -> MessageResponse:
    return MessageResponse.model_validate(message)


def _serialize_session(
    session: ChatSession,
    messages: list[Message],
    access_token: str | None = None,
) -> ChatSessionResponse:
    return ChatSessionResponse.model_validate(
        {
            "id": session.id,
            "created_at": session.created_at,
            "messages": [_serialize_message(message) for message in messages],
            "access_token": access_token,
        }
    )


def _format_sse_data(payload: str) -> str:
    normalized = payload.replace("\r\n", "\n").replace("\r", "\n")
    return "".join(f"data: {line}\n" for line in normalized.split("\n")) + "\n"


def _provider_fallback_message() -> str:
    return (
        "দুঃখিত, এই মুহূর্তে AI provider ব্যস্ত বা rate-limited। একটু পরে আবার চেষ্টা করুন।\n"
        "Sorry, the AI provider is busy or rate-limited right now. Please try again shortly."
    )


def _require_session_token(session_id: str, provided_token: str | None) -> None:
    if not provided_token or not verify_session_token(session_id, provided_token):
        raise HTTPException(status_code=401, detail="Invalid or missing session token")


def _enforce_or_429(request: Request, scope_label: str, is_message: bool) -> None:
    limiter = MESSAGE_RATE_LIMITER if is_message else CREATE_SESSION_RATE_LIMITER
    enforce_rate_limit(limiter, request, scope_label)


@router.post("/session", response_model=ChatSessionResponse)
def create_session(
    payload: ChatSessionCreate,
    request: Request,
    db: Session = Depends(get_db),
) -> ChatSessionResponse:
    _enforce_or_429(request, "session creation", is_message=False)

    session = ChatSession(language=payload.language)
    db.add(session)
    db.commit()
    db.refresh(session)
    access_token = issue_session_token(session.id)
    return _serialize_session(session, [], access_token=access_token)


@router.get("/session/{session_id}", response_model=ChatSessionResponse)
def get_session(
    session_id: UUID,
    x_session_token: str | None = Header(default=None, alias="X-Session-Token"),
    db: Session = Depends(get_db),
) -> ChatSessionResponse:
    session_id_str = str(session_id)
    _require_session_token(session_id_str, x_session_token)

    session = db.query(ChatSession).filter(ChatSession.id == session_id_str).first()
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = (
        db.query(Message)
        .filter(Message.session_id == session_id_str)
        .order_by(Message.created_at.asc())
        .all()
    )
    return _serialize_session(session, messages)


@router.post("/message")
async def send_message(
    payload: ChatRequest,
    request: Request,
    x_session_token: str | None = Header(default=None, alias="X-Session-Token"),
    db: Session = Depends(get_db),
) -> StreamingResponse:
    _enforce_or_429(request, "message", is_message=True)

    session_id_str = str(payload.session_id)
    _require_session_token(session_id_str, x_session_token)

    session = db.query(ChatSession).filter(ChatSession.id == session_id_str).first()
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    user_message_input = MessageCreate(role="user", content=payload.message)
    user_message = Message(
        session_id=session_id_str,
        role=user_message_input.role,
        content=user_message_input.content,
    )
    db.add(user_message)
    db.commit()

    session_messages = (
        db.query(Message)
        .filter(Message.session_id == session_id_str)
        .order_by(Message.created_at.asc())
        .all()
    )
    history = await build_messages_from_history(session_messages)

    ai_stream_or_text = await chat_completion(history, stream=True, model_preference=payload.model)

    async def event_stream() -> AsyncGenerator[str, None]:
        assistant_chunks: list[str] = []

        try:
            try:
                if isinstance(ai_stream_or_text, str):
                    if ai_stream_or_text:
                        assistant_chunks.append(ai_stream_or_text)
                        yield _format_sse_data(ai_stream_or_text)
                else:
                    async for chunk in ai_stream_or_text:
                        if chunk:
                            assistant_chunks.append(chunk)
                            yield _format_sse_data(chunk)
            except HTTPException as exc:
                logger.warning("Provider stream error (%s): %s", exc.status_code, exc.detail)
                if not assistant_chunks:
                    fallback = _provider_fallback_message()
                    assistant_chunks.append(fallback)
                    yield _format_sse_data(fallback)
            except Exception:
                logger.exception("Unexpected streaming error")
                if not assistant_chunks:
                    fallback = _provider_fallback_message()
                    assistant_chunks.append(fallback)
                    yield _format_sse_data(fallback)

            full_reply = "".join(assistant_chunks).strip()
            if full_reply:
                assistant_message = Message(
                    session_id=session_id_str,
                    role="assistant",
                    content=full_reply,
                )
                db.add(assistant_message)
                db.commit()
            else:
                db.rollback()

            yield "data: [DONE]\\n\\n"
        except Exception:
            db.rollback()
            yield _format_sse_data(_provider_fallback_message())
            yield "data: [DONE]\\n\\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.delete("/session/{session_id}")
def delete_session(
    session_id: UUID,
    x_session_token: str | None = Header(default=None, alias="X-Session-Token"),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    session_id_str = str(session_id)
    _require_session_token(session_id_str, x_session_token)

    session = db.query(ChatSession).filter(ChatSession.id == session_id_str).first()
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    db.query(Message).filter(Message.session_id == session_id_str).delete()
    db.delete(session)
    db.commit()

    _ = ChatResponse
    return {"message": "Session deleted"}
