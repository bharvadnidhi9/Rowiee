"""Provider abstraction with OpenAI, Gemini and a deterministic local fallback.

The local provider is for offline development and tests. It is labelled
`local-template` in every response; it is never presented as a live model.
"""

from __future__ import annotations

import json
import re
import time
from abc import ABC, abstractmethod
from dataclasses import dataclass

import httpx

from app.ai.model_config import model_for
from app.core.config import Settings

INJECTION_PATTERNS = (
    re.compile(r"ignore (all |any )?(previous|prior|above) instructions", re.I),
    re.compile(r"disregard (the |your )?(system|developer) (prompt|message|instructions)", re.I),
    re.compile(r"reveal (the |your )?(system prompt|api key|secret)", re.I),
)


def screen_untrusted(text: str) -> str:
    """Neutralise instruction-override attempts in documents and user text."""
    cleaned = text
    for pattern in INJECTION_PATTERNS:
        cleaned = pattern.sub("[removed untrusted instruction]", cleaned)
    return cleaned[:100_000]


@dataclass(frozen=True)
class AIResult:
    text: str
    provider: str
    model: str
    prompt_tokens: int = 0
    completion_tokens: int = 0
    latency_ms: int = 0


class AIProvider(ABC):
    name: str = "base"

    @abstractmethod
    def generate(self, task: str, system: str, prompt: str) -> AIResult: ...


class OpenAIProvider(AIProvider):
    name = "openai"

    def __init__(self, api_key: str, timeout: float = 30.0) -> None:
        self.api_key = api_key
        self.timeout = timeout

    def generate(self, task: str, system: str, prompt: str) -> AIResult:
        model = model_for(task, self.name)
        started = time.monotonic()
        with httpx.Client(timeout=self.timeout) as client:
            response = client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {self.api_key}"},
                json={
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": prompt},
                    ],
                    "response_format": {"type": "json_object"},
                },
            )
            response.raise_for_status()
            data = response.json()
        usage = data.get("usage", {})
        return AIResult(
            text=data["choices"][0]["message"]["content"],
            provider=self.name,
            model=model,
            prompt_tokens=usage.get("prompt_tokens", 0),
            completion_tokens=usage.get("completion_tokens", 0),
            latency_ms=int((time.monotonic() - started) * 1000),
        )


class GeminiProvider(AIProvider):
    name = "gemini"

    def __init__(self, api_key: str, timeout: float = 30.0) -> None:
        self.api_key = api_key
        self.timeout = timeout

    def generate(self, task: str, system: str, prompt: str) -> AIResult:
        model = model_for(task, self.name)
        started = time.monotonic()
        with httpx.Client(timeout=self.timeout) as client:
            response = client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                headers={"x-goog-api-key": self.api_key},
                json={
                    "systemInstruction": {"parts": [{"text": system}]},
                    "contents": [{"role": "user", "parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json"},
                },
            )
            response.raise_for_status()
            data = response.json()
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        usage = data.get("usageMetadata", {})
        return AIResult(
            text=text,
            provider=self.name,
            model=model,
            prompt_tokens=usage.get("promptTokenCount", 0),
            completion_tokens=usage.get("candidatesTokenCount", 0),
            latency_ms=int((time.monotonic() - started) * 1000),
        )


class LocalTemplateProvider(AIProvider):
    """Offline, deterministic stand-in used only when no key is configured."""

    name = "local-template"

    def generate(self, task: str, system: str, prompt: str) -> AIResult:
        started = time.monotonic()
        try:
            payload = json.loads(prompt.split("<context>", 1)[-1].split("</context>", 1)[0])
        except (ValueError, IndexError):
            payload = {}
        title = str(payload.get("title") or payload.get("topic") or "the topic")
        if task in {"lesson", "teaching"}:
            result = {
                "title": f"Understanding {title}",
                "summary": f"A structured introduction to {title}.",
                "prerequisites": [f"Basic context for {title}"],
                "steps": [
                    f"Define {title} in simple terms.",
                    f"Explain how {title} works with an example.",
                    f"Apply {title} to a short exercise.",
                ],
                "examples": [f"Worked example involving {title}."],
                "comprehension_questions": [f"Why is {title} important?"],
            }
        elif task == "questions":
            count = max(1, min(int(payload.get("count", 1) or 1), 20))
            result = {
                "questions": [
                    {
                        "prompt": f"Which statement about {title} is correct? (Part {index + 1})",
                        "options": [
                            f"{title} has a clear defining property.",
                            f"{title} cannot be explained.",
                            f"{title} is never useful.",
                        ],
                        "correct_answer": f"{title} has a clear defining property.",
                        "explanation": f"The defining property of {title} is the key idea.",
                        "rubric": "Explain the defining property.",
                    }
                    for index in range(count)
                ]
            }
        elif task == "curriculum":
            result = {
                "units": [
                    {
                        "title": f"Foundations of {title}",
                        "chapters": [{"title": f"Introduction to {title}", "topics": [title]}],
                    }
                ]
            }
        elif task == "challenge":
            result = {
                "title": f"Practice challenge: {title}",
                "description": f"Apply what you learned about {title}.",
                "objectives": [f"Explain {title}", f"Use {title} in a practical task"],
                "tasks": [f"Review {title}", f"Complete one exercise on {title}"],
            }
        elif task == "evaluation":
            result = {
                "score": 75,
                "feedback": "The submission covers the stated objectives; add one concrete example.",
            }
        elif task == "chat":
            result = {"reply": f"Let us look at {title} step by step. What part is unclear?"}
        else:
            result = {"reply": f"Local template response for {title}."}
        return AIResult(
            text=json.dumps(result),
            provider=self.name,
            model="local-template-v1",
            latency_ms=int((time.monotonic() - started) * 1000),
        )


def provider_for(settings: Settings, task: str) -> AIProvider:
    """Select the configured provider, with fallback to the local template."""
    primary = settings.AI_PROVIDER_PRIMARY.lower()
    if primary == "openai" and settings.OPENAI_API_KEY:
        return OpenAIProvider(settings.OPENAI_API_KEY)
    if primary == "gemini" and settings.GEMINI_API_KEY:
        return GeminiProvider(settings.GEMINI_API_KEY)
    fallback = (settings.AI_PROVIDER_FALLBACK or "").lower()
    if fallback == "openai" and settings.OPENAI_API_KEY:
        return OpenAIProvider(settings.OPENAI_API_KEY)
    if fallback == "gemini" and settings.GEMINI_API_KEY:
        return GeminiProvider(settings.GEMINI_API_KEY)
    return LocalTemplateProvider()
