# -*- coding: utf-8 -*-
"""Règles de mapping legacy -> cible Payload (phase 1, valeurs par défaut)."""

from __future__ import annotations

import re
from typing import Any
from urllib.parse import urlparse

from parse_exports import is_image_row, is_pdf_row, path_for


def _mime_family(mime: str) -> str:
    m = (mime or "").lower()
    if m.startswith("text/html"):
        return "html"
    if m == "application/pdf" or "pdf" in m:
        return "pdf"
    if m.startswith("image/"):
        return "image"
    if "javascript" in m or m.endswith("json"):
        return "js"
    if "css" in m or m == "text/css":
        return "css"
    return "other"


def _guess_title(title: str, url: str) -> str:
    t = (title or "").strip()
    if t:
        return t
    try:
        seg = (urlparse(url).path or "").rstrip("/").split("/")[-1]
        return seg or url
    except Exception:
        return url


def _proposed_url(
    target_collection: str,
    target_subtype: str,
    path: str,
) -> str:
    """Placeholder cohérent pour la phase 2 (pas le front réel)."""
    base = "/fr"
    p = path.lower().rstrip("/") or ""
    if target_collection == "homePage":
        return f"{base}"
    if target_collection == "siteSettings" and target_subtype == "contact":
        return f"{base}/contact"
    if target_collection == "news":
        if "/nouvelle/" in p:
            slug = p.split("/nouvelle/")[-1].split("/")[0]
            return f"{base}/actualites/{slug}"
        return f"{base}/actualites"
    if target_collection == "events":
        return f"{base}/agenda"
    if target_collection == "procedures":
        slug = p.split("/demarche/")[-1].split("/")[0] if "/demarche/" in p else "demarche"
        return f"{base}/demarches/{slug}"
    if target_collection == "electedOfficials":
        if "/elu/" in p:
            slug = p.split("/elu/")[-1].split("/")[0]
            return f"{base}/elus/{slug}"
        return f"{base}/elus"
    if target_collection == "municipalStaff":
        if "/agent/" in p:
            slug = p.split("/agent/")[-1].split("/")[0]
            return f"{base}/agents/{slug}"
        return f"{base}/agents"
    if target_collection == "commissions":
        if "/commission/" in p:
            slug = p.split("/commission/")[-1].split("/")[0]
            return f"{base}/commissions/{slug}"
        return f"{base}/commissions"
    if target_collection == "associations":
        if "/association/" in p:
            slug = p.split("/association/")[-1].split("/")[0]
            return f"{base}/associations/{slug}"
        return f"{base}/associations"
    if target_collection == "documents":
        return f"{base}/documents{path.replace('/page', '', 1) if path.startswith('/page') else ''}" or f"{base}/documents"
    if target_collection == "pages":
        if "/page/" in p:
            slug = p.split("/page/")[-1].split("/")[0]
            return f"{base}/pages/{slug}"
        return f"{base}/pages"
    if target_collection == "media":
        return f"{base}/media"
    if target_collection == "redirects":
        return f"{base}/redirects"
    return f"{base}/a-revoir"


def classify_row(
    row: dict[str, Any],
    duplicate_group: str,
) -> dict[str, Any]:
    url = (row.get("url") or "").strip()
    mime = row.get("mime") or ""
    status = row.get("status")
    title = row.get("title") or ""
    path = path_for(url)
    pl = path.lower()
    mime_l = mime.lower()
    title_guess = _guess_title(title, url)

    notes: list[str] = []
    if "mairiedesclefs.fr" in url and not url.startswith("https://www."):
        notes.append("Host sans www (cohérence à trancher).")

    # Défauts
    out: dict[str, Any] = {
        "legacy_url": url,
        "legacy_mime_type": mime,
        "legacy_status_code": status,
        "content_family": "technical",
        "legacy_title_guess": title_guess,
        "action": "review",
        "target_collection": "none",
        "target_subtype": "",
        "proposed_new_url": "",
        "download_html": "no",
        "download_assets": "no",
        "duplicate_group": duplicate_group or "",
        "notes": "",
    }

    if status != 200:
        out["content_family"] = "asset" if is_image_row({**row, "status": 200}) or is_pdf_row({**row, "status": 200}) else "technical"
        out["action"] = "review"
        out["target_collection"] = "redirects"
        out["notes"] = "; ".join(notes + [f"HTTP {status} — vérifier redirection ou contenu manquant."])
        return out

    # Assets techniques (suppression migration contenu)
    if (
        "javascript" in mime_l
        or mime_l == "text/css"
        or pl.startswith("/js/")
        or "/js/" in pl
        or pl.startswith("/css/")
        or "/css/" in pl
        or pl.startswith("/css2/")
    ):
        out["content_family"] = "technical"
        out["action"] = "remove"
        out["target_collection"] = "none"
        out["notes"] = "JS/CSS ou brique thème legacy — ne pas migrer tel quel."
        return out

    # PDF
    if is_pdf_row(row):
        out["content_family"] = "document"
        out["action"] = "keep"
        out["target_collection"] = "documents"
        st = "document"
        if "/urba/" in pl or "urbanisme" in pl:
            st = "urbanisme"
        elif "arret" in pl or "arrete" in pl:
            st = "arrete_maire"
        elif "conseil" in pl or "delib" in pl:
            st = "conseil_municipal"
        elif "/brochure" in pl or "clefs-info" in pl:
            st = "brochure"
        out["target_subtype"] = st
        out["proposed_new_url"] = _proposed_url("documents", st, path)
        out["download_assets"] = "yes"
        if "/source/documents/" in pl:
            out["notes"] = "Document public sous /source/documents/ — rattachement métier à valider."
        return out

    # Images
    if is_image_row(row):
        out["content_family"] = "asset"
        out["action"] = "keep"
        out["target_collection"] = "media"
        out["target_subtype"] = "image"
        out["proposed_new_url"] = _proposed_url("media", "image", path)
        out["download_assets"] = "yes"
        return out

    # HTML
    if mime_l.startswith("text/html"):
        out["download_html"] = "yes"

        # Règles explicites /page/*
        if pl.startswith("/page/accueil"):
            out["content_family"] = "page"
            out["action"] = "rewrite"
            out["target_collection"] = "homePage"
            out["target_subtype"] = "accueil"
            out["proposed_new_url"] = _proposed_url("homePage", "", path)
            return out
        if pl.startswith("/page/horaires-contact"):
            out["content_family"] = "page"
            out["action"] = "merge"
            out["target_collection"] = "siteSettings"
            out["target_subtype"] = "contact"
            out["proposed_new_url"] = _proposed_url("siteSettings", "contact", path)
            return out
        if pl.startswith("/page/histoire"):
            out["content_family"] = "page"
            out["action"] = "keep"
            out["target_collection"] = "pages"
            out["target_subtype"] = "histoire"
            out["proposed_new_url"] = _proposed_url("pages", "histoire", path)
            return out
        if pl.startswith("/page/blason-des-clefs"):
            out["content_family"] = "page"
            out["action"] = "keep"
            out["target_collection"] = "pages"
            out["target_subtype"] = "blason"
            out["proposed_new_url"] = _proposed_url("pages", "blason", path)
            return out
        if pl.startswith("/page/en-images"):
            out["content_family"] = "page"
            out["action"] = "rewrite"
            out["target_collection"] = "pages"
            out["target_subtype"] = "galerie"
            out["proposed_new_url"] = _proposed_url("pages", "galerie", path)
            return out
        if pl.startswith("/page/actualites"):
            out["content_family"] = "news"
            out["action"] = "merge"
            out["target_collection"] = "news"
            out["target_subtype"] = "listing"
            out["proposed_new_url"] = _proposed_url("news", "", path)
            return out
        if pl.startswith("/page/nouvelles"):
            out["content_family"] = "news"
            out["action"] = "merge"
            out["target_collection"] = "news"
            out["target_subtype"] = "listing"
            out["proposed_new_url"] = _proposed_url("news", "", path)
            return out
        if pl.startswith("/page/agenda"):
            out["content_family"] = "agenda"
            out["action"] = "merge"
            out["target_collection"] = "events"
            out["target_subtype"] = "agenda"
            out["proposed_new_url"] = _proposed_url("events", "", path)
            return out
        if pl.startswith("/page/brochures-journaux"):
            out["content_family"] = "brochure"
            out["action"] = "merge"
            out["target_collection"] = "documents"
            out["target_subtype"] = "brochure"
            out["proposed_new_url"] = _proposed_url("documents", "brochure", path)
            return out
        if re.match(r"^/page/urbanisme-", pl):
            out["content_family"] = "document"
            out["action"] = "merge"
            out["target_collection"] = "documents"
            out["target_subtype"] = "urbanisme"
            out["proposed_new_url"] = _proposed_url("documents", "urbanisme", path)
            return out
        if re.match(r"^/page/arretes-maire", pl):
            out["content_family"] = "document"
            out["action"] = "merge"
            out["target_collection"] = "documents"
            out["target_subtype"] = "arrete_maire"
            out["proposed_new_url"] = _proposed_url("documents", "arrete_maire", path)
            return out
        if pl.startswith("/page/conseils-et-deliberations"):
            out["content_family"] = "council"
            out["action"] = "merge"
            out["target_collection"] = "documents"
            out["target_subtype"] = "conseil_municipal"
            out["proposed_new_url"] = _proposed_url("documents", "conseil_municipal", path)
            return out
        if pl.startswith("/page/elus"):
            out["content_family"] = "elected_official"
            out["action"] = "merge"
            out["target_collection"] = "electedOfficials"
            out["target_subtype"] = "listing"
            out["proposed_new_url"] = _proposed_url("electedOfficials", "", path)
            return out
        if pl.startswith("/page/agents-municipaux"):
            out["content_family"] = "staff"
            out["action"] = "merge"
            out["target_collection"] = "municipalStaff"
            out["target_subtype"] = "listing"
            out["proposed_new_url"] = _proposed_url("municipalStaff", "", path)
            return out
        if pl.startswith("/page/commissions-thematiques"):
            out["content_family"] = "commission"
            out["action"] = "merge"
            out["target_collection"] = "commissions"
            out["target_subtype"] = "listing"
            out["proposed_new_url"] = _proposed_url("commissions", "", path)
            return out
        if pl.startswith("/page/associations"):
            out["content_family"] = "association"
            out["action"] = "merge"
            out["target_collection"] = "associations"
            out["target_subtype"] = "listing"
            out["proposed_new_url"] = _proposed_url("associations", "", path)
            return out

        if pl.startswith("/demarche/"):
            out["content_family"] = "procedure"
            out["action"] = "keep"
            out["target_collection"] = "procedures"
            out["target_subtype"] = pl.split("/demarche/")[-1].split("/")[0]
            out["proposed_new_url"] = _proposed_url("procedures", out["target_subtype"], path)
            return out
        if pl.startswith("/nouvelle/"):
            out["content_family"] = "news"
            out["action"] = "keep"
            out["target_collection"] = "news"
            out["target_subtype"] = "actualite"
            out["proposed_new_url"] = _proposed_url("news", "", path)
            if duplicate_group:
                out["notes"] = f"Groupe doublon: {duplicate_group} — fusionner vers URL canonique en phase 2."
            return out
        if pl.startswith("/conseil/"):
            out["content_family"] = "council"
            out["action"] = "keep"
            out["target_collection"] = "documents"
            out["target_subtype"] = "conseil_municipal"
            out["proposed_new_url"] = _proposed_url("documents", "conseil_municipal", path)
            return out
        if pl.startswith("/elu/"):
            out["content_family"] = "elected_official"
            out["action"] = "keep"
            out["target_collection"] = "electedOfficials"
            out["target_subtype"] = pl.split("/elu/")[-1].split("/")[0]
            out["proposed_new_url"] = _proposed_url("electedOfficials", out["target_subtype"], path)
            return out
        if pl.startswith("/agent/"):
            out["content_family"] = "staff"
            out["action"] = "keep"
            out["target_collection"] = "municipalStaff"
            out["target_subtype"] = pl.split("/agent/")[-1].split("/")[0]
            out["proposed_new_url"] = _proposed_url("municipalStaff", out["target_subtype"], path)
            return out
        if pl.startswith("/commission/"):
            out["content_family"] = "commission"
            out["action"] = "keep"
            out["target_collection"] = "commissions"
            out["target_subtype"] = pl.split("/commission/")[-1].split("/")[0]
            out["proposed_new_url"] = _proposed_url("commissions", out["target_subtype"], path)
            return out
        if pl.startswith("/association/"):
            out["content_family"] = "association"
            out["action"] = "keep"
            out["target_collection"] = "associations"
            out["target_subtype"] = pl.split("/association/")[-1].split("/")[0]
            out["proposed_new_url"] = _proposed_url("associations", out["target_subtype"], path)
            return out
        if pl.startswith("/brochure/"):
            out["content_family"] = "brochure"
            out["action"] = "keep"
            out["target_collection"] = "documents"
            out["target_subtype"] = "brochure"
            out["proposed_new_url"] = _proposed_url("documents", "brochure", path)
            return out
        if pl.startswith("/agenda/"):
            out["content_family"] = "agenda"
            out["action"] = "merge"
            out["target_collection"] = "events"
            out["target_subtype"] = "agenda"
            out["proposed_new_url"] = _proposed_url("events", "", path)
            return out
        if pl.startswith("/page/"):
            out["content_family"] = "page"
            out["action"] = "keep"
            out["target_collection"] = "pages"
            out["target_subtype"] = pl.split("/page/")[-1].split("/")[0]
            out["proposed_new_url"] = _proposed_url("pages", out["target_subtype"], path)
            out["notes"] = "Page générique — revue éditoriale."
            return out

        out["content_family"] = "page"
        out["action"] = "review"
        out["target_collection"] = "pages"
        out["target_subtype"] = "unknown"
        out["notes"] = "HTML non classé par chemin — revue manuelle."
        return out

    # Autres types (fonts, etc.)
    mf = _mime_family(mime_l)
    if mf in ("js", "css"):
        out["content_family"] = "technical"
        out["action"] = "remove"
        out["target_collection"] = "none"
        return out

    out["content_family"] = "asset"
    out["action"] = "review"
    out["target_collection"] = "media"
    out["notes"] = "Type MIME non couvert — inventaire à compléter."
    return out
