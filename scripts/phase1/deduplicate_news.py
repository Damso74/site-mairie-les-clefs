# -*- coding: utf-8 -*-
"""Détection des doublons d'actualités (/nouvelle/) entre variantes _ et -."""

from __future__ import annotations

import re
from typing import Any
from urllib.parse import urlparse


def _segment_after_nouvelle(url: str) -> str | None:
    try:
        p = urlparse(url).path or ""
    except Exception:
        return None
    m = re.search(r"/nouvelle/([^/?#]+)/?", p, re.I)
    if not m:
        return None
    return m.group(1)


def _normalize_news_key(segment: str) -> str:
    """Remplace _ et - par des tirets uniques pour comparaison (cf. consigne)."""
    s = segment.strip()
    s = s.replace("_", "-")
    s = re.sub(r"-+", "-", s)
    return s.lower()


def _canonical_score(url: str, segment: str, status: int) -> tuple[int, int, int, str]:
    """Score plus haut = meilleure URL canonique. Préfère 200, www, tirets."""
    try:
        pr = urlparse(url)
        host = (pr.netloc or "").lower()
    except Exception:
        host = ""
    ok = 1 if status == 200 else 0
    www = 1 if host.startswith("www.") else 0
    hyphens = segment.count("-")
    underscores = segment.count("_")
    return (ok, www, hyphens - 2 * underscores, url)


def find_news_duplicate_groups(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    Groupe les URLs /nouvelle/ dont la clé normalisée coïncide (200 OK conseillé).
    Ne retourne que les groupes avec au moins 2 URLs.
    """
    buckets: dict[str, list[dict[str, Any]]] = {}
    for r in rows:
        url = (r.get("url") or "").strip()
        if not url:
            continue
        seg = _segment_after_nouvelle(url)
        if seg is None:
            continue
        key = _normalize_news_key(seg)
        buckets.setdefault(key, []).append(r)

    groups: list[dict[str, Any]] = []
    gid = 0
    for key, members in sorted(buckets.items()):
        if len(members) < 2:
            continue
        gid += 1
        urls = [m.get("url", "") for m in members]
        # Canonique : meilleur score parmi les segments
        best = max(
            members,
            key=lambda m: _canonical_score(
                m.get("url", ""),
                _segment_after_nouvelle(m.get("url", "")) or "",
                int(m.get("status") or -1),
            ),
        )
        canonical = best.get("url", "")
        groups.append(
            {
                "duplicate_group_id": f"news-dup-{gid:03d}",
                "normalization_key": key,
                "canonical_url": canonical,
                "variant_urls": "; ".join(sorted(urls)),
                "variant_count": len(urls),
                "notes": "Groupe détecté par normalisation _/- sur le segment /nouvelle/.",
            }
        )
    return groups


def news_duplicate_lookup(groups: list[dict[str, Any]]) -> dict[str, str]:
    """URL -> duplicate_group_id pour les variantes (toutes les URLs du groupe)."""
    lu: dict[str, str] = {}
    for g in groups:
        gid = g["duplicate_group_id"]
        for u in g["variant_urls"].split(";"):
            u = u.strip()
            if u:
                lu[u] = gid
    return lu
