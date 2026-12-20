from __future__ import annotations

import re
from typing import Any

from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.models.entities import Source, SourceChunk


def list_chunks(
    db: Session,
    *,
    user_id: str,
    space_id: str | None = None,
    subject_id: str | None = None,
    topic_id: str | None = None,
    top_k: int = 8,
) -> list[dict[str, Any]]:
    """Return the user's chunks in scope, used when a broad prompt needs context."""
    query = (
        select(SourceChunk, Source.filename)
        .join(Source, Source.id == SourceChunk.source_id)
        .where(SourceChunk.user_id == user_id)
        .order_by(SourceChunk.chunk_index)
        .limit(top_k)
    )
    if space_id:
        query = query.where(Source.space_id == space_id)
    rows = db.execute(query).all()
    out: list[dict[str, Any]] = []
    for chunk, filename in rows:
        meta = chunk.meta or {}
        if subject_id and meta.get("subject_id") != subject_id:
            continue
        if topic_id and meta.get("topic_id") != topic_id:
            continue
        out.append(
            {
                "id": chunk.id,
                "source_id": chunk.source_id,
                "chunk_index": chunk.chunk_index,
                "text": chunk.text,
                "meta": meta,
                "filename": filename,
                "rank": 1.0,
            }
        )
    return out


def _fallback_rank(text_value: str, tokens: list[str]) -> float:
    lowered = text_value.lower()
    if not tokens:
        return 0.0
    hits = sum(1 for token in set(tokens) if token in lowered)
    return hits / len(set(tokens))


def retrieve_chunks(
    db: Session,
    *,
    user_id: str,
    query: str,
    space_id: str | None = None,
    subject_id: str | None = None,
    topic_id: str | None = None,
    top_k: int = 5,
) -> list[dict[str, Any]]:
    """Rank the user's own chunks. Uses Postgres FTS, with a test-safe fallback."""
    if db.bind is not None and db.bind.dialect.name == "postgresql":
        sql = text(
            """
            SELECT sc.id, sc.source_id, sc.chunk_index, sc.text, sc.meta,
                   s.filename,
                   ts_rank(sc.search_vector, websearch_to_tsquery('english', :q)) AS rank
            FROM source_chunks sc
            JOIN sources s ON s.id = sc.source_id
            WHERE sc.user_id = :uid
              AND sc.search_vector @@ websearch_to_tsquery('english', :q)
              AND (CAST(:space_id AS VARCHAR) IS NULL OR s.space_id = CAST(:space_id AS VARCHAR))
              AND (CAST(:subject_id AS VARCHAR) IS NULL OR sc.meta->>'subject_id' = CAST(:subject_id AS VARCHAR))
              AND (CAST(:topic_id AS VARCHAR) IS NULL OR sc.meta->>'topic_id' = CAST(:topic_id AS VARCHAR))
            ORDER BY rank DESC, sc.chunk_index ASC
            LIMIT :top_k
            """
        )
        rows = db.execute(
            sql,
            {
                "q": query,
                "uid": user_id,
                "space_id": space_id,
                "subject_id": subject_id,
                "topic_id": topic_id,
                "top_k": top_k,
            },
        ).mappings()
        return [dict(row) for row in rows]

    rows = db.execute(
        select(SourceChunk, Source.filename)
        .join(Source, Source.id == SourceChunk.source_id)
        .where(SourceChunk.user_id == user_id)
        .order_by(SourceChunk.chunk_index)
    ).all()
    tokens = [token for token in re.findall(r"\w+", query.lower()) if len(token) > 1]
    scored: list[dict[str, Any]] = []
    for chunk, filename in rows:
        meta = chunk.meta or {}
        if space_id and meta.get("space_id") != space_id:
            continue
        if subject_id and meta.get("subject_id") != subject_id:
            continue
        if topic_id and meta.get("topic_id") != topic_id:
            continue
        rank = _fallback_rank(chunk.text, tokens)
        if rank <= 0:
            continue
        scored.append(
            {
                "id": chunk.id,
                "source_id": chunk.source_id,
                "chunk_index": chunk.chunk_index,
                "text": chunk.text,
                "meta": meta,
                "filename": filename,
                "rank": rank,
            }
        )
    scored.sort(key=lambda row: (-row["rank"], row["chunk_index"]))
    return scored[:top_k]
