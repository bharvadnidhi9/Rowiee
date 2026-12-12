"""Document text extraction and a transparent heuristic outline parser."""

from __future__ import annotations

import io
import re

from docx import Document
from pypdf import PdfReader

from app.ai.schemas import ChapterSpec, CurriculumSpec, UnitSpec

MAX_FILE_BYTES = 5 * 1024 * 1024
ALLOWED = {"txt", "md", "pdf", "docx"}


class UnsupportedDocument(Exception):
    pass


def extract_text(filename: str, content_type: str, data: bytes) -> str:
    """Extract plain text from an uploaded syllabus file."""
    if len(data) > MAX_FILE_BYTES:
        raise UnsupportedDocument("File exceeds the 5 MB limit")
    suffix = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if suffix not in ALLOWED:
        raise UnsupportedDocument("Only PDF, DOCX, TXT and MD files are supported")

    if suffix in {"txt", "md"}:
        return data.decode("utf-8", errors="replace")
    if suffix == "pdf":
        reader = PdfReader(io.BytesIO(data))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    document = Document(io.BytesIO(data))
    return "\n".join(paragraph.text for paragraph in document.paragraphs)


def parse_outline(text: str) -> CurriculumSpec:
    """Heuristic parser: headings containing Unit/Chapter/Topic, else flat topics.

    This is deliberately simple and auditable; the user reviews the result
    before approval. No AI is involved in this path.
    """
    units: list[UnitSpec] = []
    current_unit: UnitSpec | None = None
    current_chapter: ChapterSpec | None = None

    for raw_line in text.splitlines():
        line = raw_line.strip(" \t•-#")
        if not line or len(line) > 200:
            continue
        lowered = line.lower()
        if "unit" in lowered and len(line.split()) <= 8:
            current_unit = UnitSpec(title=line, chapters=[])
            units.append(current_unit)
            current_chapter = None
        elif "chapter" in lowered and len(line.split()) <= 10:
            if current_unit is None:
                current_unit = UnitSpec(title="Course", chapters=[])
                units.append(current_unit)
            current_chapter = ChapterSpec(title=line, topics=[])
            current_unit.chapters.append(current_chapter)
        elif lowered.startswith("topic "):
            if current_unit is None:
                current_unit = UnitSpec(title="Course", chapters=[])
                units.append(current_unit)
            if current_chapter is None:
                current_chapter = ChapterSpec(title="Topics", topics=[])
                current_unit.chapters.append(current_chapter)
            current_chapter.topics.append(line[6:].strip())
        else:
            if current_unit is None:
                current_unit = UnitSpec(title="Course", chapters=[])
                units.append(current_unit)
            if current_chapter is None:
                current_chapter = ChapterSpec(title="Topics", topics=[])
                current_unit.chapters.append(current_chapter)
            current_chapter.topics.append(line)

    return CurriculumSpec(units=units)
