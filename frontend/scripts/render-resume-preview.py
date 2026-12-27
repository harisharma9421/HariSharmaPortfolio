#!/usr/bin/env python3
"""Regenerates crisp responsive WebP previews from public/Hari_Sharma_Resume.pdf."""

from pathlib import Path
import fitz
from PIL import Image

FRONTEND_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = FRONTEND_DIR / "public" / "Hari_Sharma_Resume.pdf"
OUT_DIR = FRONTEND_DIR / "public" / "images"

doc = fitz.open(str(PDF_PATH))
try:
    for old in OUT_DIR.glob("resume-page-*.webp"):
        old.unlink()
    for i, page in enumerate(doc):
        pix = page.get_pixmap(matrix=fitz.Matrix(2.6, 2.6), alpha=False)
        dst = OUT_DIR / f"resume-page-{i + 1}.webp"
        Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(
            dst, quality=92, method=6
        )
        print(f"Saved {dst.name} ({pix.width}x{pix.height})")
finally:
    doc.close()
