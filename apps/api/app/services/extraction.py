from __future__ import annotations

import io
import os
import re
import shutil
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path

from docx import Document
from pypdf import PdfReader

from app.core.config import settings
from app.services import gemini


class ExtractionError(Exception):
    """Typed upload/extraction error with a user-safe message."""


ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt", ".png", ".jpg", ".jpeg", ".webp"}
IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
MIME_BY_EXTENSION = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".txt": "text/plain",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}


@dataclass(frozen=True)
class TextChunk:
    text: str
    start: int
    end: int


def _clean(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _safe_content_type(value: str | None) -> str:
    raw = (value or "application/octet-stream").split(";", 1)[0].strip().lower()
    return raw[:120] or "application/octet-stream"


def validate_upload(filename: str, content_type: str, data: bytes, max_bytes: int | None = None) -> tuple[str, str]:
    """Validate filename, extension, magic bytes and size before anything is stored."""
    max_bytes = max_bytes or settings.max_upload_mb * 1024 * 1024
    if not filename:
        raise ExtractionError("A filename is required")
    suspicious = any(ch in filename for ch in ("..", "/", "\\", "\x00")) or any(
        ord(ch) < 32 for ch in filename
    )
    if suspicious or Path(filename).name != filename:
        raise ExtractionError("Invalid filename")
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ExtractionError("Unsupported file type. Allowed: PDF, DOCX, TXT, PNG, JPG, WEBP")
    if len(data) == 0:
        raise ExtractionError("The file is empty")
    if len(data) > max_bytes:
        raise ExtractionError("FILE_TOO_LARGE")

    if ext == ".pdf" and not data[:5] == b"%PDF-":
        raise ExtractionError("File extension and content do not match (PDF magic bytes missing)")
    if ext == ".docx":
        if data[:4] != b"PK\x03\x04":
            raise ExtractionError("File extension and content do not match (DOCX is not a ZIP file)")
        if b"word/document.xml" not in data[:65536]:
            raise ExtractionError("File extension and content do not match (DOCX document part missing)")
    if ext == ".txt" and b"\x00" in data:
        raise ExtractionError("File extension and content do not match (binary data in TXT)")
    if ext == ".png" and data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ExtractionError("File extension and content do not match (PNG magic bytes missing)")
    if ext in {".jpg", ".jpeg"} and data[:3] != b"\xff\xd8\xff":
        raise ExtractionError("File extension and content do not match (JPEG magic bytes missing)")
    if ext == ".webp" and not (data[:4] == b"RIFF" and data[8:12] == b"WEBP"):
        raise ExtractionError("File extension and content do not match (WEBP magic bytes missing)")
    return ext, _safe_content_type(content_type)


def _tesseract_ocr(data: bytes, ext: str) -> str:
    if not shutil.which("tesseract"):
        raise ExtractionError("OCR_UNAVAILABLE")
    suffix = ext if ext.startswith(".") else ".png"
    fd, path = tempfile.mkstemp(suffix=suffix)
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(data)
        proc = subprocess.run(
            ["tesseract", path, "stdout", "-l", "eng"],
            capture_output=True,
            timeout=90,
            check=False,
        )
        text = _clean(proc.stdout.decode("utf-8", errors="replace"))
        if proc.returncode != 0 or not text:
            raise ExtractionError("OCR_UNAVAILABLE")
        return text
    finally:
        try:
            os.unlink(path)
        except OSError:
            pass


def _ocr(data: bytes, ext: str, mime_type: str) -> str:
    if gemini.configured():
        try:
            return gemini.ocr_bytes(data, mime_type)
        except gemini.GeminiError as exc:
            raise ExtractionError(f"OCR_FAILED: {exc}") from exc
    if ext in IMAGE_EXTENSIONS:
        return _tesseract_ocr(data, ext)
    raise ExtractionError("OCR_UNAVAILABLE")


def extract_text(filename: str, content_type: str, data: bytes, *, validated: bool = False) -> str:
    ext, mime = validate_upload(filename, content_type, data) if not validated else (
        Path(filename).suffix.lower(),
        _safe_content_type(content_type),
    )

    if ext == ".pdf":
        try:
            reader = PdfReader(io.BytesIO(data))
            text = _clean("\n".join(page.extract_text() or "" for page in reader.pages))
        except Exception as exc:
            raise ExtractionError(f"Could not read PDF: {exc}") from exc
        if not text:
            return _ocr(data, ext, mime)
        return text

    if ext == ".docx":
        try:
            doc = Document(io.BytesIO(data))
            parts = [p.text for p in doc.paragraphs if p.text and p.text.strip()]
            for table in doc.tables:
                for row in table.rows:
                    cells = [c.text.strip() for c in row.cells if c.text and c.text.strip()]
                    if cells:
                        parts.append(" | ".join(dict.fromkeys(cells)))
        except Exception as exc:
            raise ExtractionError(f"Could not read DOCX: {exc}") from exc
        text = _clean("\n".join(parts))
        if not text:
            raise ExtractionError("DOCX contains no extractable text")
        return text

    if ext == ".txt":
        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            text = data.decode("latin-1", errors="replace")
        text = _clean(text)
        if not text:
            raise ExtractionError("Text file is empty")
        return text

    if ext in IMAGE_EXTENSIONS:
        return _ocr(data, ext, mime)

    raise ExtractionError("Unsupported file type")


def chunk_spans(text: str, max_chars: int = 1200, overlap: int = 150) -> list[TextChunk]:
    """Split cleaned text into overlapping chunks with exact character spans."""
    cleaned = _clean(text)
    if not cleaned:
        return []
    overlap = max(0, min(overlap, max_chars // 2))
    base: list[TextChunk] = []
    pos = 0
    for para in re.split(r"\n{2,}", cleaned):
        start = cleaned.find(para, pos)
        if start < 0:
            start = pos
        end = start + len(para)
        pos = end
        if not para.strip():
            continue
        if len(para) > max_chars:
            s = start
            while s < end:
                e = min(end, s + max_chars)
                if e < end:
                    boundary = max(
                        cleaned.rfind(". ", s + max_chars // 2, e),
                        cleaned.rfind("\n", s + max_chars // 2, e),
                        cleaned.rfind(" ", s + max_chars // 2, e),
                    )
                    if boundary > s:
                        e = boundary + 1
                if cleaned[s:e].strip():
                    base.append(TextChunk(cleaned[s:e].strip(), s, e))
                next_s = max(s + 1, e - overlap)
                if next_s >= e:
                    next_s = e
                s = next_s
            continue
        if base:
            previous = base[-1]
            if previous.end - previous.start + 2 + len(para) <= max_chars:
                base[-1] = TextChunk(
                    f"{previous.text}\n\n{para}".strip(),
                    previous.start,
                    end,
                )
                continue
        base.append(TextChunk(para.strip(), start, end))

    out: list[TextChunk] = []
    for i, chunk in enumerate(base):
        start = chunk.start
        if i > 0:
            start = max(base[i - 1].start, chunk.start - overlap)
        text_value = cleaned[start : chunk.end].strip()
        if text_value:
            out.append(TextChunk(text_value, start, chunk.end))
    return out


def chunk_text(text: str, max_chars: int = 1200, overlap: int = 150) -> list[str]:
    return [chunk.text for chunk in chunk_spans(text, max_chars, overlap)]
