"""Scan text files for credential-shaped strings before a commit.

This is a guardrail, not a security guarantee. Review diffs as well.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKIP_DIRS = {".git", ".venv", "venv", "node_modules", ".expo", "dist", "__pycache__", ".pytest_cache"}
SKIP_SUFFIXES = {".png", ".jpg", ".jpeg", ".ico", ".ttf", ".otf", ".lock", ".db"}
EXACT_SKIPS = {".env.example"}

PATTERNS: dict[str, re.Pattern[str]] = {
    "OpenAI key": re.compile(r"\bsk-[A-Za-z0-9_-]{16,}\b"),
    "Google API key": re.compile(r"\bAIza[0-9A-Za-z_-]{30,}\b"),
    "Private key block": re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
    "Assigned key literal": re.compile(
        r"(?i)\b(api[_-]?key|secret[_-]?key|password)\s*[:=]\s*['\"][^'\"\s]{12,}['\"]"
    ),
}


def main() -> int:
    findings: list[str] = []
    for path in ROOT.rglob("*"):
        if not path.is_file() or any(part in SKIP_DIRS for part in path.parts):
            continue
        if path.name in EXACT_SKIPS or path.suffix.lower() in SKIP_SUFFIXES:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        for label, pattern in PATTERNS.items():
            for match in pattern.finditer(text):
                line = text.count("\n", 0, match.start()) + 1
                findings.append(f"{path.relative_to(ROOT)}:{line}: {label}")

    if findings:
        print("Potential secrets found:")
        print("\n".join(f"  - {item}" for item in findings))
        return 1
    print("No credential-shaped strings found.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
