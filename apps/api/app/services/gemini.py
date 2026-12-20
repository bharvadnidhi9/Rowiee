"""Gemini provider used by the backend.

The API key is read only from backend environment settings. Every failure is
converted into a typed exception so callers can return a clear user-facing
error instead of a canned answer.
"""
from __future__ import annotations

import json
import re
from typing import Any, Iterator

from google import genai
from google.genai import types
from pydantic import BaseModel, ValidationError

from app.core.config import settings


class GeminiError(Exception):
    """Base class for all Gemini failures."""


class GeminiNotConfigured(GeminiError):
    code = "not_configured"


class GeminiBadResponse(GeminiError):
    code = "bad_response"


class GeminiRequestFailed(GeminiError):
    code = "gemini_error"
    status_hint = 502


class GeminiRateLimited(GeminiRequestFailed):
    code = "rate_limited"
    status_hint = 429


class GeminiInvalidKey(GeminiRequestFailed):
    code = "invalid_key"
    status_hint = 401


class GeminiServerError(GeminiRequestFailed):
    code = "gemini_server_error"
    status_hint = 502


def _safe_message(exc: Exception) -> str:
    message = str(exc)
    key = (settings.gemini_api_key or "").strip()
    if key and key in message:
        message = message.replace(key, "[redacted]")
    return message[:500]


def _map_request_error(exc: Exception) -> GeminiRequestFailed:
    message = _safe_message(exc).lower()
    if "429" in message or "rate" in message or "quota" in message:
        return GeminiRateLimited(f"Gemini rate limit reached: {_safe_message(exc)}")
    if "api key" in message or "api_key" in message or "401" in message or "403" in message:
        return GeminiInvalidKey(f"Gemini rejected the API key: {_safe_message(exc)}")
    if any(code in message for code in ("500", "502", "503", "504", "unavailable")):
        return GeminiServerError(f"Gemini service error: {_safe_message(exc)}")
    return GeminiRequestFailed(f"Gemini request failed: {_safe_message(exc)}")


def configured() -> bool:
    return bool((settings.gemini_api_key or "").strip())


def _client() -> genai.Client:
    if not configured():
        raise GeminiNotConfigured("GEMINI_API_KEY is not configured")
    return genai.Client(api_key=settings.gemini_api_key)


def verify_model() -> str:
    """Return a usable model name, preferring the configured env value."""
    client = _client()
    try:
        names = [m.name.rsplit("/", 1)[-1] for m in client.models.list()]
    except Exception as exc:  # network/permission failures are typed above
        raise _map_request_error(exc) from exc
    configured_model = (settings.gemini_model or "").strip()
    if configured_model and configured_model in names:
        return configured_model
    # Prefer a flash model when the configured name is unavailable.
    for name in names:
        if "flash" in name.lower():
            return name
    if names:
        return names[0]
    raise GeminiRequestFailed("Gemini returned an empty model list")


def _extract_json(text: str) -> dict[str, Any]:
    if not text:
        raise GeminiBadResponse("Gemini returned an empty response")
    cleaned = text.strip()
    fenced = re.search(r"```(?:json)?\s*(.*?)\s*```", cleaned, re.S | re.I)
    if fenced:
        cleaned = fenced.group(1).strip()
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        if start >= 0:
            depth = 0
            for i in range(start, len(cleaned)):
                if cleaned[i] == "{":
                    depth += 1
                elif cleaned[i] == "}":
                    depth -= 1
                    if depth == 0:
                        try:
                            parsed = json.loads(cleaned[start : i + 1])
                            break
                        except json.JSONDecodeError as exc:
                            raise GeminiBadResponse("Gemini returned malformed JSON") from exc
            else:
                raise GeminiBadResponse("Gemini returned malformed JSON")
        else:
            raise GeminiBadResponse("Gemini returned malformed JSON")
    if not isinstance(parsed, dict):
        raise GeminiBadResponse("Gemini JSON must be an object")
    return parsed


def generate_json(
    prompt: str,
    schema: type[BaseModel],
    *,
    system: str | None = None,
    temperature: float = 0.2,
) -> BaseModel:
    """Generate a Pydantic-validated JSON object from Gemini."""
    config: dict[str, Any] = {
        "response_mime_type": "application/json",
        "response_schema": schema.model_json_schema(),
        "temperature": temperature,
    }
    if system:
        config["system_instruction"] = system
    try:
        response = _client().models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(**config),
        )
    except Exception as exc:
        raise _map_request_error(exc) from exc
    data = _extract_json(getattr(response, "text", "") or "")
    try:
        return schema.model_validate(data)
    except ValidationError as exc:
        raise GeminiBadResponse(f"Gemini JSON failed validation: {exc}") from exc


def generate_text(
    prompt: str,
    *,
    system: str | None = None,
    temperature: float = 0.4,
) -> str:
    config: dict[str, Any] = {"temperature": temperature}
    if system:
        config["system_instruction"] = system
    try:
        response = _client().models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(**config),
        )
    except Exception as exc:
        raise _map_request_error(exc) from exc
    text = getattr(response, "text", "") or ""
    if not text.strip():
        raise GeminiBadResponse("Gemini returned an empty response")
    return text


def stream_text(
    prompt: str,
    *,
    system: str | None = None,
    temperature: float = 0.4,
) -> Iterator[str]:
    config: dict[str, Any] = {"temperature": temperature}
    if system:
        config["system_instruction"] = system
    try:
        stream = _client().models.generate_content_stream(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(**config),
        )
        for chunk in stream:
            text = getattr(chunk, "text", "") or ""
            if text:
                yield text
    except GeminiError:
        raise
    except Exception as exc:
        raise _map_request_error(exc) from exc


def ocr_bytes(data: bytes, mime_type: str) -> str:
    """Use Gemini vision to extract text from an image or scanned PDF."""
    try:
        part = types.Part.from_bytes(data=data, mime_type=mime_type)
        response = _client().models.generate_content(
            model=settings.gemini_model,
            contents=[
                part,
                types.Part.from_text(
                    text=(
                        "Transcribe all text in this document exactly. "
                        "Preserve headings, numbering and line breaks. "
                        "Return only the transcribed text."
                    )
                ),
            ],
            config=types.GenerateContentConfig(temperature=0),
        )
    except Exception as exc:
        raise _map_request_error(exc) from exc
    text = getattr(response, "text", "") or ""
    if not text.strip():
        raise GeminiBadResponse("Gemini OCR returned no text")
    return text.strip()
