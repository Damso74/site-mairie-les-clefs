# -*- coding: utf-8 -*-
"""Lecture des exports CSV (Screaming Frog / outil SEO) et normalisation des colonnes."""

from __future__ import annotations

import csv
import re
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

# Colonnes attendues (français) -> clés internes
HEADER_ALIASES: dict[str, str] = {
    "adresse": "url",
    "url": "url",
    "type de contenu": "mime",
    "content-type": "mime",
    "mime": "mime",
    "code http": "status",
    "status code": "status",
    "statut": "status_text",
    "status": "status_text",
    "title 1": "title",
    "title": "title",
    "url de redirection": "redirect_url",
    "redirect url": "redirect_url",
}


def _norm_header(h: str) -> str:
    return re.sub(r"\s+", " ", (h or "").strip().lower())


def _detect_columns(fieldnames: list[str]) -> dict[int, str]:
    """Mappe index de colonne -> clé interne."""
    idx: dict[int, str] = {}
    for i, raw in enumerate(fieldnames):
        key = HEADER_ALIASES.get(_norm_header(raw))
        if key and key not in {v for v in idx.values()}:
            idx[i] = key
    # Fallbacks par position fréquente si manquant
    if "url" not in idx.values():
        idx[0] = "url"
    return idx


def read_csv_rows(path: Path) -> list[dict[str, Any]]:
    """Lit un CSV avec détection d'en-têtes et renvoie des dicts normalisés."""
    rows: list[dict[str, Any]] = []
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        try:
            header = next(reader)
        except StopIteration:
            return rows
        colmap = _detect_columns(header)
        for parts in reader:
            if not parts or all(not (c or "").strip() for c in parts):
                continue
            row: dict[str, Any] = {}
            for i, key in colmap.items():
                if i < len(parts):
                    row[key] = parts[i].strip()
            # Valeurs par défaut
            row.setdefault("url", "")
            row.setdefault("mime", "")
            row.setdefault("status_text", "")
            row.setdefault("title", "")
            row.setdefault("redirect_url", "")
            st = row.get("status", "")
            try:
                row["status"] = int(str(st).strip()) if str(st).strip() else -1
            except ValueError:
                row["status"] = -1
            rows.append(row)
    return rows


# Préfixes de pages HTML « métier » (chemins utiles à la migration)
USEFUL_HTML_PREFIXES: tuple[str, ...] = (
    "/page/",
    "/demarche/",
    "/nouvelle/",
    "/conseil/",
    "/elu/",
    "/agent/",
    "/commission/",
    "/association/",
    "/brochure/",
    "/agenda/",
)


def path_for(url: str) -> str:
    try:
        p = urlparse(url).path or "/"
    except Exception:
        return "/"
    return p.rstrip("/") or "/"


def is_useful_html_row(row: dict[str, Any]) -> bool:
    """Toutes les pages HTML en 200 (hors assets non-HTML). Les familles métier sont priorisées dans la matrice."""
    if row.get("status") != 200:
        return False
    mime = (row.get("mime") or "").lower()
    return mime.startswith("text/html")


def is_primary_content_html_row(row: dict[str, Any]) -> bool:
    """Sous-ensemble « pages métier » (chemins listés) — pour statistiques ou filtres."""
    if not is_useful_html_row(row):
        return False
    p = path_for(row.get("url", "")).lower() + "/"
    return any(p.startswith(pref) for pref in USEFUL_HTML_PREFIXES)


def is_pdf_row(row: dict[str, Any]) -> bool:
    if row.get("status") != 200:
        return False
    mime = (row.get("mime") or "").lower()
    u = (row.get("url") or "").lower()
    return mime == "application/pdf" or u.endswith(".pdf")


def is_image_row(row: dict[str, Any]) -> bool:
    if row.get("status") != 200:
        return False
    mime = (row.get("mime") or "").lower()
    u = (row.get("url") or "").lower()
    if mime.startswith("image/"):
        return True
    return any(u.endswith(ext) for ext in (".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif"))


def is_broken_row(row: dict[str, Any]) -> bool:
    return row.get("status") != 200


def merge_unique_by_url(*row_lists: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Fusionne plusieurs listes en dédupliquant par URL (dernière occurrence gagne)."""
    seen: dict[str, dict[str, Any]] = {}
    for lst in row_lists:
        for r in lst:
            u = (r.get("url") or "").strip()
            if u:
                seen[u] = r
    return list(seen.values())
