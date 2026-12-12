"""Task-to-model policy. Model IDs are configurable because providers change them."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class TaskModel:
    complexity: str
    openai_model: str
    gemini_model: str


TASK_MODELS: dict[str, TaskModel] = {
    "teaching": TaskModel("reasoning", "gpt-4o-mini", "gemini-2.0-flash"),
    "curriculum": TaskModel("reasoning", "gpt-4o-mini", "gemini-2.0-flash"),
    "questions": TaskModel("fast", "gpt-4o-mini", "gemini-2.0-flash"),
    "evaluation": TaskModel("reasoning", "gpt-4o-mini", "gemini-2.0-flash"),
    "challenge": TaskModel("reasoning", "gpt-4o-mini", "gemini-2.0-flash"),
}


def model_for(task: str, provider: str) -> str:
    policy = TASK_MODELS.get(task, TASK_MODELS["teaching"])
    return policy.openai_model if provider == "openai" else policy.gemini_model
