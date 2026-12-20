from __future__ import annotations

import time
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.config import settings
from app.core.rate_limit import ai_rate_limiter
from app.db.session import get_db
from app.models.entities import (
    Conversation,
    Message,
    Source,
    Space,
    Topic,
    User,
    utcnow,
)
from app.schemas.ai_dto import (
    AIStatusOut,
    ChatIn,
    ConversationDetailOut,
    ConversationIn,
    ConversationOut,
    ConversationUpdate,
    ExplainIn,
    MessageOut,
    QuizIn,
    QuizOut,
    QuizSchema,
    SummarizeIn,
    TextOut,
)
from app.services import gemini
from app.services.prompts import build_system_prompt
from app.services.retrieval import list_chunks, retrieve_chunks
from app.services.sse import format_event

router = APIRouter(prefix="/api", tags=["ai"])

_model_cache: dict[str, Any] = {"checked_at": 0.0, "resolved": None}


def enforce_ai_rate_limit(request: Request, user: User = Depends(get_current_user)) -> None:
    key = f"{user.id}:{request.url.path}"
    if not ai_rate_limiter.check(key, limit=30, window_seconds=60):
        raise HTTPException(status_code=429, detail="Too many AI requests. Please wait a moment.")


def _owned(db: Session, model: Any, obj_id: str, user_id: str, label: str) -> Any:
    row = db.get(model, obj_id)
    if row is None or getattr(row, "user_id", None) != user_id:
        raise HTTPException(status_code=404, detail=f"{label} not found")
    return row


def _scope(db: Session, user_id: str, space_id: str | None, topic_id: str | None) -> None:
    if space_id:
        _owned(db, Space, space_id, user_id, "Space")
    if topic_id:
        _owned(db, Topic, topic_id, user_id, "Topic")


def _ai_http(exc: Exception) -> HTTPException:
    if isinstance(exc, gemini.GeminiNotConfigured):
        return HTTPException(
            status_code=503,
            detail={"code": "not_configured", "message": "Add GEMINI_API_KEY to the backend to enable AI features."},
        )
    if isinstance(exc, gemini.GeminiRateLimited):
        return HTTPException(status_code=429, detail={"code": "rate_limited", "message": str(exc)})
    if isinstance(exc, gemini.GeminiInvalidKey):
        return HTTPException(status_code=401, detail={"code": "invalid_key", "message": str(exc)})
    if isinstance(exc, gemini.GeminiBadResponse):
        return HTTPException(status_code=502, detail={"code": "bad_response", "message": str(exc)})
    return HTTPException(status_code=502, detail={"code": "gemini_error", "message": str(exc)})


def _source_refs(sources: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return [
        {
            "id": row.get("id", ""),
            "source_id": row.get("source_id", ""),
            "chunk_index": row.get("chunk_index", 0),
            "text": row.get("text", ""),
            "filename": row.get("filename", "source"),
            "rank": float(row.get("rank", 0.0)),
        }
        for row in sources
    ]


def _conversation_out(db: Session, conversation: Conversation) -> ConversationOut:
    from sqlalchemy import func

    count = db.scalar(
        select(func.count(Message.id)).where(Message.conversation_id == conversation.id)
    )
    return ConversationOut.model_validate(
        {
            **conversation.__dict__,
            "message_count": int(count or 0),
        }
    )


@router.get("/ai/status", response_model=AIStatusOut)
def ai_status():
    model = settings.gemini_model or ""
    if not gemini.configured():
        return AIStatusOut(
            configured=False,
            model=model,
            model_verified=False,
            message="GEMINI_API_KEY is not configured. Chat shows a setup state until a backend key is added.",
        )
    now = time.monotonic()
    if _model_cache["resolved"] and now - _model_cache["checked_at"] < 300:
        resolved = _model_cache["resolved"]
    else:
        try:
            resolved = gemini.verify_model()
            _model_cache.update({"checked_at": now, "resolved": resolved})
        except Exception as exc:
            return AIStatusOut(
                configured=True,
                model=model,
                model_verified=False,
                message=str(exc),
            )
    return AIStatusOut(
        configured=True,
        model=model,
        model_verified=resolved == model,
        resolved_model=resolved,
        message="Gemini is configured.",
    )


@router.post("/conversations", response_model=ConversationOut)
def create_conversation(
    payload: ConversationIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    _scope(db, user.id, payload.space_id, payload.topic_id)
    conversation = Conversation(
        user_id=user.id,
        title=payload.title.strip()[:300],
        mode=payload.mode,
        space_id=payload.space_id,
        topic_id=payload.topic_id,
    )
    db.add(conversation)
    db.commit()
    db.refresh(conversation)
    return _conversation_out(db, conversation)


@router.get("/conversations", response_model=list[ConversationOut])
def list_conversations(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = list(
        db.scalars(
            select(Conversation)
            .where(Conversation.user_id == user.id)
            .order_by(Conversation.updated_at.desc())
        ).all()
    )
    return [_conversation_out(db, row) for row in rows]


@router.get("/conversations/{conversation_id}", response_model=ConversationDetailOut)
def get_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    conversation = _owned(db, Conversation, conversation_id, user.id, "Conversation")
    messages = list(
        db.scalars(
            select(Message)
            .where(Message.conversation_id == conversation.id)
            .order_by(Message.created_at, Message.id)
        ).all()
    )
    out = _conversation_out(db, conversation)
    return ConversationDetailOut(
        **out.model_dump(),
        messages=[MessageOut.model_validate(message) for message in messages],
    )


@router.patch("/conversations/{conversation_id}", response_model=ConversationOut)
def update_conversation(
    conversation_id: str,
    payload: ConversationUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    conversation = _owned(db, Conversation, conversation_id, user.id, "Conversation")
    _scope(db, user.id, payload.space_id, payload.topic_id)
    if payload.title is not None:
        conversation.title = payload.title.strip()[:300]
    if payload.mode is not None:
        conversation.mode = payload.mode
    if payload.space_id is not None:
        conversation.space_id = payload.space_id
    if payload.topic_id is not None:
        conversation.topic_id = payload.topic_id
    db.commit()
    db.refresh(conversation)
    return _conversation_out(db, conversation)


@router.delete("/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    conversation = _owned(db, Conversation, conversation_id, user.id, "Conversation")
    db.delete(conversation)
    db.commit()
    return {"ok": True}


@router.post("/chat")
def chat(
    payload: ChatIn,
    request: Request,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    _rate: None = Depends(enforce_ai_rate_limit),
):
    if not gemini.configured():
        raise _ai_http(gemini.GeminiNotConfigured("not configured"))
    _scope(db, user.id, payload.space_id, payload.topic_id)

    if payload.conversation_id:
        conversation = _owned(db, Conversation, payload.conversation_id, user.id, "Conversation")
        conversation.mode = payload.mode
        if payload.space_id:
            conversation.space_id = payload.space_id
        if payload.topic_id:
            conversation.topic_id = payload.topic_id
    else:
        conversation = Conversation(
            user_id=user.id,
            title=payload.message[:80] or "New conversation",
            mode=payload.mode,
            space_id=payload.space_id,
            topic_id=payload.topic_id,
        )
        db.add(conversation)
        db.flush()

    db.add(
        Message(
            conversation_id=conversation.id,
            user_id=user.id,
            role="user",
            content=payload.message,
            source_refs=[],
        )
    )
    conversation.updated_at = utcnow()
    db.commit()
    conversation_id = conversation.id
    user_id = user.id

    def generate():
        content_parts: list[str] = []
        try:
            sources = retrieve_chunks(
                db,
                user_id=user_id,
                query=payload.message,
                space_id=payload.space_id,
                topic_id=payload.topic_id,
                top_k=5,
            )
            refs = _source_refs(sources)
            yield format_event("meta", {"conversation_id": conversation_id, "sources": refs})

            system = build_system_prompt(payload.mode, sources)
            prompt = (
                "Learner question:\n"
                f"{payload.message}\n\n"
                "Answer using the teaching mode and citations described in the system instructions."
            )
            try:
                for delta in gemini.stream_text(prompt, system=system):
                    content_parts.append(delta)
                    yield format_event("chunk", {"text": delta})
            except gemini.GeminiError as exc:
                yield format_event(
                    "error",
                    {
                        "code": getattr(exc, "code", "gemini_error"),
                        "message": str(exc),
                    },
                )
                return

            content = "".join(content_parts).strip()
            if not content:
                yield format_event(
                    "error",
                    {"code": "empty_response", "message": "Gemini returned no text. Please retry."},
                )
                return

            assistant = Message(
                conversation_id=conversation_id,
                user_id=user_id,
                role="assistant",
                content=content,
                source_refs=refs,
            )
            db.add(assistant)
            conversation_row = db.get(Conversation, conversation_id)
            if conversation_row:
                conversation_row.updated_at = utcnow()
            db.commit()
            yield format_event(
                "done",
                {"message_id": assistant.id, "conversation_id": conversation_id, "content": content},
            )
        finally:
            # The request-scoped session is closed by FastAPI's get_db dependency.
            pass

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@router.post("/ai/quiz", response_model=QuizOut)
def generate_quiz(
    payload: QuizIn,
    request: Request,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    _rate: None = Depends(enforce_ai_rate_limit),
):
    if not gemini.configured():
        raise _ai_http(gemini.GeminiNotConfigured("not configured"))
    _scope(db, user.id, payload.space_id, payload.topic_id)
    sources = retrieve_chunks(
        db,
        user_id=user.id,
        query="key concepts definitions examples",
        space_id=payload.space_id,
        topic_id=payload.topic_id,
        top_k=8,
    )
    if not sources:
        sources = list_chunks(
            db,
            user_id=user.id,
            space_id=payload.space_id,
            topic_id=payload.topic_id,
            top_k=8,
        )
    if not sources:
        raise HTTPException(
            status_code=422,
            detail="No source material found. Upload and confirm a syllabus first.",
        )
    prompt = (
        f"Create {payload.count} {payload.difficulty} multiple-choice questions from <sources>. "
        "Each question must have 2-6 choices, one correct_answer that exactly matches a choice, "
        "and a short explanation. Return JSON only."
    )
    last_error: Exception | None = None
    for _ in range(2):
        try:
            result = gemini.generate_json(
                prompt,
                QuizSchema,
                system=build_system_prompt("exam", sources),
            )
            return QuizOut(questions=result.questions, source_refs=_source_refs(sources))
        except gemini.GeminiError as exc:
            last_error = exc
            if isinstance(exc, gemini.GeminiBadResponse):
                continue
            raise _ai_http(exc) from exc
    raise _ai_http(last_error or gemini.GeminiBadResponse("Could not generate a valid quiz"))


@router.post("/ai/explain", response_model=TextOut)
def explain(
    payload: ExplainIn,
    request: Request,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    _rate: None = Depends(enforce_ai_rate_limit),
):
    if not gemini.configured():
        raise _ai_http(gemini.GeminiNotConfigured("not configured"))
    _scope(db, user.id, payload.space_id, payload.topic_id)
    sources = retrieve_chunks(
        db,
        user_id=user.id,
        query=payload.question,
        space_id=payload.space_id,
        topic_id=payload.topic_id,
        top_k=5,
    )
    prompt = f"Explain this learner question: {payload.question}"
    try:
        text = gemini.generate_text(prompt, system=build_system_prompt(payload.mode, sources))
    except gemini.GeminiError as exc:
        raise _ai_http(exc) from exc
    return TextOut(text=text, source_refs=_source_refs(sources))


@router.post("/ai/summarize", response_model=TextOut)
def summarize(
    payload: SummarizeIn,
    request: Request,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
    _rate: None = Depends(enforce_ai_rate_limit),
):
    if not gemini.configured():
        raise _ai_http(gemini.GeminiNotConfigured("not configured"))
    _scope(db, user.id, payload.space_id, payload.topic_id)
    sources: list[dict[str, Any]] = []
    if payload.source_id:
        source = _owned(db, Source, payload.source_id, user.id, "Source")
        sources = [
            {
                "id": "source-text",
                "source_id": source.id,
                "chunk_index": 0,
                "text": source.extracted_text[:8000],
                "filename": source.filename,
                "rank": 1.0,
            }
        ]
    else:
        sources = retrieve_chunks(
            db,
            user_id=user.id,
            query="summary overview key concepts",
            space_id=payload.space_id,
            topic_id=payload.topic_id,
            top_k=8,
        )
        if not sources:
            sources = list_chunks(
                db,
                user_id=user.id,
                space_id=payload.space_id,
                topic_id=payload.topic_id,
                top_k=8,
            )
    if not sources:
        raise HTTPException(status_code=422, detail="No source material found to summarize.")
    prompt = (
        f"Summarize the source material in at most {payload.max_words} words. "
        "Preserve the most important definitions and structure."
    )
    try:
        text = gemini.generate_text(prompt, system=build_system_prompt("professor", sources))
    except gemini.GeminiError as exc:
        raise _ai_http(exc) from exc
    return TextOut(text=text, source_refs=_source_refs(sources))
