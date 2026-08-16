#!/usr/bin/env python3
"""Prefix root-absolute URLs for GitHub Pages project site."""
from pathlib import Path
import os
import re

BASE = os.environ.get("PAGES_BASE", "/irina-rybakova-demo").rstrip("/")
ROOT = Path(os.environ.get("PAGES_ROOT", "_site"))
EXTS = {".html", ".css", ".js", ".xml", ".txt", ".json"}


def rewrite(text: str) -> str:
    text = re.sub(
        r'(href|src|srcset|content|action)=(["\'])/',
        rf"\1=\2{BASE}/",
        text,
    )
    text = re.sub(r'url\((["\']?)/', rf"url(\1{BASE}/", text)
    text = text.replace(", /", f", {BASE}/")
    text = text.replace("<loc>/", f"<loc>{BASE}/")
    text = text.replace('"url": "/"', f'"url": "{BASE}/"')
    text = text.replace('"image": "/', f'"image": "{BASE}/')
    return text


def main() -> None:
    for path in ROOT.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in EXTS:
            continue
        original = path.read_text(encoding="utf-8")
        updated = rewrite(original)
        if updated != original:
            path.write_text(updated, encoding="utf-8")


if __name__ == "__main__":
    main()
