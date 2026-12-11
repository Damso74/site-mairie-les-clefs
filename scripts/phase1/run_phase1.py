# -*- coding: utf-8 -*-
"""Orchestration phase 1 : exports CSV -> inventaire, listes et matrice de migration."""

from __future__ import annotations

import csv
import sys
from collections import Counter
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent.parent
sys.path.insert(0, str(SCRIPT_DIR))

from build_migration_matrix import classify_row  # noqa: E402
from deduplicate_news import find_news_duplicate_groups, news_duplicate_lookup  # noqa: E402
from parse_exports import (  # noqa: E402
    is_broken_row,
    is_image_row,
    is_pdf_row,
    is_primary_content_html_row,
    is_useful_html_row,
    merge_unique_by_url,
    read_csv_rows,
)

LEGACY = REPO_ROOT / "legacy"
INPUTS = LEGACY / "inputs"
OUTPUTS = LEGACY / "outputs"
REPORTS = LEGACY / "reports"


def write_csv(path: Path, fieldnames: list[str], rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k, "") for k in fieldnames})


def main() -> None:
    main_rows = read_csv_rows(INPUTS / "interne_tous.csv")
    img_rows = read_csv_rows(INPUTS / "interne_images.csv")
    pdf_rows = read_csv_rows(INPUTS / "interne_pdf.csv")

    total_urls = len(main_rows)

    # Listes dérivées du principal
    useful_html = [r for r in main_rows if is_useful_html_row(r)]
    primary_html = [r for r in main_rows if is_primary_content_html_row(r)]
    broken_main = [r for r in main_rows if is_broken_row(r)]

    # PDF / images : union exports ciblés + principal (déduplication)
    pdf_merged = merge_unique_by_url(
        [r for r in main_rows if is_pdf_row(r)],
        [r for r in pdf_rows if is_pdf_row(r)],
    )
    img_merged = merge_unique_by_url(
        [r for r in main_rows if is_image_row(r)],
        [r for r in img_rows if is_image_row(r)],
    )

    write_csv(
        OUTPUTS / "html_urls.csv",
        ["url", "legacy_mime_type", "legacy_status_code", "legacy_status_text", "title"],
        [
            {
                "url": r.get("url"),
                "legacy_mime_type": r.get("mime"),
                "legacy_status_code": r.get("status"),
                "legacy_status_text": r.get("status_text"),
                "title": r.get("title"),
            }
            for r in useful_html
        ],
    )
    write_csv(
        OUTPUTS / "pdf_urls.csv",
        ["url", "legacy_mime_type", "legacy_status_code", "legacy_status_text", "title"],
        [
            {
                "url": r.get("url"),
                "legacy_mime_type": r.get("mime"),
                "legacy_status_code": r.get("status"),
                "legacy_status_text": r.get("status_text"),
                "title": r.get("title"),
            }
            for r in sorted(pdf_merged, key=lambda x: x.get("url") or "")
        ],
    )
    write_csv(
        OUTPUTS / "image_urls.csv",
        ["url", "legacy_mime_type", "legacy_status_code", "legacy_status_text", "title"],
        [
            {
                "url": r.get("url"),
                "legacy_mime_type": r.get("mime"),
                "legacy_status_code": r.get("status"),
                "legacy_status_text": r.get("status_text"),
                "title": r.get("title"),
            }
            for r in sorted(img_merged, key=lambda x: x.get("url") or "")
        ],
    )

    # Ressources cassées : statut != 200 (source principale)
    broken_rows = list(broken_main)
    write_csv(
        OUTPUTS / "broken_resources.csv",
        [
            "url",
            "legacy_mime_type",
            "legacy_status_code",
            "legacy_status_text",
            "redirect_url",
            "anomaly_flags",
            "title",
        ],
        _enrich_broken(broken_rows),
    )

    # Doublons actualités
    news_groups = find_news_duplicate_groups(main_rows)
    dup_lookup = news_duplicate_lookup(news_groups)
    write_csv(
        OUTPUTS / "news_duplicates.csv",
        [
            "duplicate_group_id",
            "canonical_url",
            "variant_urls",
            "variant_count",
            "normalization_key",
            "notes",
        ],
        news_groups,
    )

    # Matrice
    matrix_fields = [
        "legacy_url",
        "legacy_mime_type",
        "legacy_status_code",
        "content_family",
        "legacy_title_guess",
        "action",
        "target_collection",
        "target_subtype",
        "proposed_new_url",
        "download_html",
        "download_assets",
        "duplicate_group",
        "notes",
    ]
    matrix_rows: list[dict] = []
    for r in main_rows:
        url = (r.get("url") or "").strip()
        gid = dup_lookup.get(url, "")
        row_out = classify_row(r, gid)
        matrix_rows.append(row_out)
    write_csv(OUTPUTS / "migration_matrix.csv", matrix_fields, matrix_rows)

    # Manifestes téléchargement
    manifest_pdf = OUTPUTS / "manifest_pdfs.txt"
    manifest_img = OUTPUTS / "manifest_images.txt"
    manifest_html = OUTPUTS / "manifest_html_useful.txt"
    _write_lines(manifest_pdf, [r.get("url", "") for r in pdf_merged if r.get("status") == 200])
    _write_lines(manifest_img, [r.get("url", "") for r in img_merged if r.get("status") == 200])
    _write_lines(manifest_html, [r.get("url", "") for r in useful_html])

    # Rapports
    family_counts = Counter(m.get("content_family") for m in matrix_rows)
    action_counts = Counter(m.get("action") for m in matrix_rows)

    anomalies = _collect_anomalies(main_rows, broken_rows, pdf_merged, news_groups)

    _write_content_inventory(
        total_urls=len(main_rows),
        n_useful_html=len(useful_html),
        n_primary_html=len(primary_html),
        n_pdf=len(pdf_merged),
        n_img=len(img_merged),
        n_broken=len(broken_rows),
        n_dup_groups=len(news_groups),
        family_counts=family_counts,
        action_counts=action_counts,
        anomalies=anomalies,
    )
    _write_phase1_summary(
        n_matrix=len(matrix_rows),
        n_review=sum(1 for m in matrix_rows if m.get("action") == "review"),
        n_broken=len(broken_rows),
        n_dup_groups=len(news_groups),
        anomalies=anomalies,
    )
    _write_download_commands(manifest_pdf, manifest_img, manifest_html)

    print("Phase 1 terminée.")
    print(f"  URLs principales : {total_urls}")
    print(f"  HTML utiles (200, text/html) : {len(useful_html)} — dont chemins métier : {len(primary_html)}")
    print(f"  PDFs (200, union) : {len(pdf_merged)}")
    print(f"  Images (200, union) : {len(img_merged)}")
    print(f"  Cassés (!=200) : {len(broken_rows)}")
    print(f"  Groupes doublons news : {len(news_groups)}")


def _write_lines(path: Path, urls: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        for u in sorted(set(urls)):
            if u:
                f.write(u + "\n")


def _enrich_broken(rows: list[dict]) -> list[dict]:
    out = []
    for r in rows:
        flags = []
        url = (r.get("url") or "").strip()
        st = r.get("status")
        mime = (r.get("mime") or "").lower()
        if url.rstrip("/") in ("https://www.mairiedesclefs.fr", "https://mairiedesclefs.fr") and st == 302:
            flags.append("home_redirection_302")
        if st == 404:
            flags.append("http_404")
        if mime == "application/pdf" or url.lower().endswith(".pdf"):
            flags.append("pdf_broken")
        if "image/" in mime:
            flags.append("image_broken")
        if "mairiedesclefs.fr" in url and not url.startswith("https://www."):
            flags.append("host_sans_www")
        out.append(
            {
                "url": r.get("url"),
                "legacy_mime_type": r.get("mime"),
                "legacy_status_code": st,
                "legacy_status_text": r.get("status_text"),
                "redirect_url": r.get("redirect_url"),
                "anomaly_flags": "; ".join(flags),
                "title": r.get("title"),
            }
        )
    return out


def _collect_anomalies(
    main_rows: list[dict],
    broken_rows: list[dict],
    pdf_merged: list[dict],
    news_groups: list[dict],
) -> list[str]:
    notes: list[str] = []
    hosts = Counter()
    for r in main_rows:
        u = r.get("url") or ""
        if "mairiedesclefs.fr" in u:
            if u.startswith("https://www."):
                hosts["www"] += 1
            else:
                hosts["sans_www"] += 1
    if hosts["sans_www"] and hosts["www"]:
        notes.append(
            f"Mélange d’hôtes www / sans-www ({hosts['www']} vs {hosts['sans_www']} occurrences) — normaliser en phase 2."
        )

    pdf_broken = sum(1 for r in pdf_merged if r.get("status") != 200)
    if pdf_broken:
        notes.append(f"{pdf_broken} PDF(s) avec statut ≠ 200 dans l’union (si présents dans les exports).")

    if any(r.get("status") == 302 for r in main_rows if (r.get("url") or "").endswith("mairiedesclefs.fr/") or (r.get("url") or "").endswith("mairiedesclefs.fr")):
        notes.append("La racine `/` répond en 302 vers `/page/accueil` (comportement attendu, à gérer en redirection Next).")

    if not news_groups:
        notes.append("Aucun groupe de doublons /nouvelle/ détecté (variantes _/-) dans cet export.")

    n404 = sum(1 for r in broken_rows if r.get("status") == 404)
    if n404:
        notes.append(f"{n404} URL(s) en 404 à traiter (liens morts ou contenus retirés).")

    return notes


def _write_content_inventory(
    total_urls: int,
    n_useful_html: int,
    n_primary_html: int,
    n_pdf: int,
    n_img: int,
    n_broken: int,
    n_dup_groups: int,
    family_counts: Counter,
    action_counts: Counter,
    anomalies: list[str],
) -> None:
    REPORTS.mkdir(parents=True, exist_ok=True)
    lines = [
        "# Inventaire de contenu — phase 1",
        "",
        "Source principale : `legacy/inputs/interne_tous.csv` (crawl). Compléments : `interne_images.csv`, `interne_pdf.csv` pour l’union des médias.",
        "",
        "## Synthèse quantitative",
        "",
        f"- **Total d’URLs (export principal)** : {total_urls}",
        f"- **HTML utiles** (HTTP 200, `text/html`) : {n_useful_html}",
        f"- **dont pages à chemins métier prioritaires** (`USEFUL_HTML_PREFIXES` dans `parse_exports.py`) : {n_primary_html}",
        f"- **PDFs** (union, statut 200 dans l’export où présent) : {n_pdf}",
        f"- **Images** (union, statut 200) : {n_img}",
        f"- **Ressources cassées** (statut ≠ 200, export principal) : {n_broken}",
        f"- **Groupes d’actualités dupliquées** (/nouvelle/, ≥2 URLs / groupe) : {n_dup_groups}",
        "",
        "## Répartition par `content_family` (matrice)",
        "",
    ]
    for k, v in sorted(family_counts.items()):
        lines.append(f"- **{k}** : {v}")
    lines.extend(
        [
            "",
            "## Répartition par `action` (matrice)",
            "",
        ]
    )
    for k, v in sorted(action_counts.items()):
        lines.append(f"- **{k}** : {v}")
    lines.extend(["", "## Anomalies ou points notables", ""])
    if anomalies:
        for a in anomalies:
            lines.append(f"- {a}")
    else:
        lines.append("- Aucune anomalie majeure détectée automatiquement.")
    lines.extend(
        [
            "",
            "## Hypothèses",
            "",
            "- Les colonnes CSV françaises sont mappées automatiquement (`Adresse` → URL, etc.).",
            "- Les pages HTML hors familles métier sont incluses dans `html_urls.csv` ; la matrice peut les marquer `review` selon le chemin.",
            "- Les `proposed_new_url` sont des **placeholders** `/fr/...` pour la phase 2, pas l’URL finale du futur site.",
        ]
    )
    (REPORTS / "content-inventory.md").write_text("\n".join(lines), encoding="utf-8")


def _write_phase1_summary(
    n_matrix: int,
    n_review: int,
    n_broken: int,
    n_dup_groups: int,
    anomalies: list[str],
) -> None:
    lines = [
        "# Résumé phase 1",
        "",
        "## Prêt pour la phase 2",
        "",
        "- Fichiers CSV d’inventaire et `migration_matrix.csv` générés sous `legacy/outputs/`.",
        "- Manifestes texte pour wget : `manifest_pdfs.txt`, `manifest_images.txt`, `manifest_html_useful.txt`.",
        "- Liste des ressources cassées et des doublons d’actualités (si applicables).",
        "",
        "## À revoir manuellement",
        "",
        f"- **Lignes `action=review` dans la matrice** : ~{n_review} (ordre de grandeur — vérifier dans le CSV).",
        f"- **URLs non 200** : {n_broken} entrées à traiter (redirections, 404, contenus manquants).",
        f"- **Fusion d’actualités** : {n_dup_groups} groupe(s) listé(s) dans `news_duplicates.csv`.",
        "",
        "## Points de vigilance",
        "",
    ]
    for a in anomalies:
        lines.append(f"- {a}")
    lines.extend(
        [
            "- Cohérence **www** vs **apex** : homogénéiser les URLs avant import médias.",
            "- Vérifier les PDFs et images référencés uniquement hors export principal (peu probable) via crawls complémentaires si besoin.",
        ]
    )
    (REPORTS / "phase1-summary.md").write_text("\n".join(lines), encoding="utf-8")


def _write_download_commands(
    manifest_pdf: Path,
    manifest_img: Path,
    manifest_html: Path,
) -> None:
    def rel(p: Path) -> str:
        try:
            return p.relative_to(REPO_ROOT).as_posix()
        except ValueError:
            return p.as_posix()
    lines = [
        "# Commandes de téléchargement (wget)",
        "",
        "Exécuter depuis une console où `wget` est disponible (Git Bash, WSL, etc.). Adapter le dossier de destination.",
        "",
        "## Variables suggérées",
        "",
        "```bash",
        "export DEST=\"legacy/outputs/downloads\"",
        "mkdir -p \"$DEST/pdfs\" \"$DEST/images\" \"$DEST/html\"",
        "```",
        "",
        "## PDFs (manifeste)",
        "",
        "```bash",
        f"wget -x -nH --cut-dirs=0 -P \"$DEST/pdfs\" -i {rel(manifest_pdf)}",
        "```",
        "",
        "## Images (manifeste)",
        "",
        "```bash",
        f"wget -x -nH --cut-dirs=0 -P \"$DEST/images\" -i {rel(manifest_img)}",
        "```",
        "",
        "## HTML utiles (manifeste optionnel)",
        "",
        "```bash",
        f"wget -x -nH --cut-dirs=0 -P \"$DEST/html\" -i {rel(manifest_html)}",
        "```",
        "",
        "## Manifestes utilisés",
        "",
        f"- `{rel(manifest_pdf)}`",
        f"- `{rel(manifest_img)}`",
        f"- `{rel(manifest_html)}`",
        "",
        "## Notes",
        "",
        "- `-x` conserve la structure des chemins ; ajuster `--cut-dirs` selon le besoin.",
        "- Respecter la charge du serveur : ajouter `--wait=1` si nécessaire.",
        "- Les URLs sans `www` et avec `www` coexistent dans les manifestes : normaliser ensuite.",
    ]
    (REPORTS / "download-commands.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    main()
