#!/usr/bin/env python3
"""
Reusable certificate scanner & thumbnail generator for The Developer's Grimoire.

Usage:
    npm run certificates:sync
    python scripts/sync-certificates.py

Scans F:/portfolio/frontend/Certifications (without modifying originals),
generates optimized WebP thumbnails (max 960px wide) into public/certifications/thumbnails/,
copies originals to public/certifications/ (skipping identical files),
extracts verifiable PDF metadata/text, flags duplicates and items needing manual review,
and writes src/data/certificates.json.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import sys
from pathlib import Path
from typing import Any

try:
    from PIL import Image
    import fitz  # PyMuPDF
except ImportError:
    print("ERROR: PyMuPDF (fitz) is required. Install with: pip install pymupdf pillow", file=sys.stderr)
    sys.exit(1)

SCRIPT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = SCRIPT_DIR.parent
SOURCE_DIR = FRONTEND_DIR / "Certifications"
PUBLIC_CERT_DIR = FRONTEND_DIR / "public" / "certifications"
THUMB_DIR = PUBLIC_CERT_DIR / "thumbnails"
MANIFEST_PATH = FRONTEND_DIR / "src" / "data" / "certificates.json"

SUPPORTED_EXTS = {".pdf", ".png", ".jpg", ".jpeg", ".webp"}

# Verified overrides loaded from existing manual review file if present (never invents data).
OVERRIDES_PATH = FRONTEND_DIR / "src" / "data" / "certificate-overrides.json"


def slugify(value: str) -> str:
    value = value.lower()
    value = re.sub(r"[^a-z0-9]+", "-", value).strip("-")
    return value or "certificate"


def sha256_short(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()[:12]


def render_thumbnail(src: Path, dst: Path, max_width: int = 960) -> tuple[int, int, str]:
    doc = fitz.open(str(src))
    try:
        page = doc[0]
        rect = page.rect
        scale = min(max_width / max(rect.width, 1.0), 2.0)
        if rect.width <= max_width and src.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}:
            scale = 1.0
        pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
        dst.parent.mkdir(parents=True, exist_ok=True)
        Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(dst, quality=88, method=6)
        orientation = "portrait" if rect.height > rect.width * 1.05 else "landscape"
        return pix.width, pix.height, orientation
    finally:
        doc.close()


def extract_pdf_text(src: Path) -> str:
    if src.suffix.lower() != ".pdf":
        return ""
    doc = fitz.open(str(src))
    try:
        return " ".join(doc[0].get_text().split())
    finally:
        doc.close()


def extract_verify_url(text: str) -> str | None:
    m = re.search(r"https?://[^\s)\]>]+", text)
    if m:
        return m.group(0).rstrip(".,;")
    return None


def main() -> None:
    if not SOURCE_DIR.exists():
        print(f"ERROR: Source directory not found: {SOURCE_DIR}", file=sys.stderr)
        sys.exit(1)

    PUBLIC_CERT_DIR.mkdir(parents=True, exist_ok=True)
    THUMB_DIR.mkdir(parents=True, exist_ok=True)

    overrides: dict[str, Any] = {}
    if OVERRIDES_PATH.exists():
        with open(OVERRIDES_PATH, "r", encoding="utf-8") as f:
            overrides = json.load(f)

    seen_hashes: dict[str, str] = {}
    entries: list[dict[str, Any]] = []
    manual_review: list[str] = []
    duplicates: list[dict[str, str]] = []

    files = sorted(
        [p for p in SOURCE_DIR.iterdir() if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS],
        key=lambda p: p.name.lower(),
    )

    for src in files:
        digest = sha256_short(src)
        file_id = slugify(src.stem)
        is_duplicate_of = seen_hashes.get(digest)
        if is_duplicate_of:
            duplicates.append({"file": src.name, "duplicateOf": is_duplicate_of})
        else:
            seen_hashes[digest] = src.name

        # Copy original intact to public/certifications/
        public_orig = PUBLIC_CERT_DIR / src.name
        if not public_orig.exists() or public_orig.stat().st_size != src.stat().st_size:
            shutil.copy2(src, public_orig)

        # Render optimized thumbnail
        thumb_name = f"{file_id}.webp"
        thumb_path = THUMB_DIR / thumb_name
        width, height, orientation = render_thumbnail(src, thumb_path)

        text = extract_pdf_text(src)
        verify_url = extract_verify_url(text)

        ov = overrides.get(src.name, {})
        title = ov.get("title") or src.stem.replace("_", " ").replace("-", " ").strip()
        issuer = ov.get("issuer")
        issue_date = ov.get("issueDate")
        category = ov.get("category") or "Professional Development"
        description = ov.get("description") or (text[:220] if text else None)
        credential_id = ov.get("credentialId")
        verification_url = ov.get("verificationUrl") or verify_url
        skills = ov.get("skills") or []
        featured = bool(ov.get("featured", False))
        frame_variant = ov.get("frameVariant") or "gold"
        needs_review = bool(ov.get("needsManualReview", not issuer or not issue_date))
        duplicate_note = ov.get("duplicateNote") or (
            f"Identical file hash to {is_duplicate_of}" if is_duplicate_of else None
        )

        if needs_review:
            manual_review.append(src.name)

        entries.append(
            {
                "id": file_id,
                "sourceFilename": src.name,
                "title": title,
                "issuer": issuer,
                "issueDate": issue_date,
                "category": category,
                "description": description,
                "credentialId": credential_id,
                "thumbnail": f"/certifications/thumbnails/{thumb_name}",
                "originalFile": f"/certifications/{src.name}",
                "fileType": src.suffix.lower().lstrip("."),
                "fileSizeBytes": src.stat().st_size,
                "width": width,
                "height": height,
                "orientation": orientation,
                "verificationUrl": verification_url,
                "skills": skills,
                "featured": featured,
                "frameVariant": frame_variant,
                "needsManualReview": needs_review,
                "duplicateNote": duplicate_note,
                "sha256Short": digest,
            }
        )

    manifest = {
        "generatedFrom": "Certifications/",
        "totalDetected": len(files),
        "totalImported": len(entries),
        "duplicates": duplicates,
        "manualReviewRequired": manual_review,
        "certificates": entries,
    }

    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    print(f"Detected: {len(files)} | Imported: {len(entries)} | Thumbnails written to {THUMB_DIR}")
    if duplicates:
        print(f"Exact hash duplicates: {duplicates}")
    if manual_review:
        print(f"Needs manual review ({len(manual_review)}): {', '.join(manual_review)}")


if __name__ == "__main__":
    main()
