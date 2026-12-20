from __future__ import annotations

import json
from typing import Any


def format_event(event: str, data: dict[str, Any]) -> str:
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return f"event: {event}\ndata: {payload}\n\n"


def parse_event(raw: str) -> dict[str, Any]:
    """Parse one SSE frame. Used by tests and mirrored by the web client parser."""
    event = "message"
    data_lines: list[str] = []
    for line in raw.replace("\r\n", "\n").split("\n"):
        if line.startswith("event:"):
            event = line[6:].strip()
        elif line.startswith("data:"):
            data_lines.append(line[5:].lstrip())
    body = "\n".join(data_lines)
    if not body:
        return {"event": event, "data": {}}
    return {"event": event, "data": json.loads(body)}
