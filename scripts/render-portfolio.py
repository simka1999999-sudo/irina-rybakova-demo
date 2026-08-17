#!/usr/bin/env python3
"""Build public portfolio HTML from site/data/portfolio.json.

Админка позже будет писать JSON и фото, затем вызывать этот скрипт.
Страницы в site/public/portfolio/ руками не править.
"""
from __future__ import annotations

import json
import re
import sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "site" / "data" / "portfolio.json"
PUBLIC = ROOT / "site" / "public"
IMG_ROOT = PUBLIC / "img" / "portfolio"
OUT_DIR = PUBLIC / "portfolio"
SITEMAP = PUBLIC / "sitemap.xml"

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
YEAR = 2026


def fail(message: str) -> None:
    print(f"render-portfolio: {message}", file=sys.stderr)
    raise SystemExit(1)


def load_projects() -> list[dict]:
    payload = json.loads(DATA.read_text(encoding="utf-8"))
    projects = payload.get("projects")
    if not isinstance(projects, list):
        fail("portfolio.json: нужен массив projects")

    seen: set[str] = set()
    published: list[dict] = []
    for index, project in enumerate(projects):
        if not isinstance(project, dict):
            fail(f"projects[{index}] не объект")
        slug = str(project.get("slug") or "").strip()
        title = str(project.get("title") or "").strip()
        if not slug or not SLUG_RE.match(slug):
            fail(f"projects[{index}]: некорректный slug {slug!r}")
        if slug in seen:
            fail(f"дублируется slug {slug}")
        seen.add(slug)
        if not title:
            fail(f"{slug}: пустой title")
        if project.get("published") is False:
            continue
        cover = str(project.get("cover") or "").strip()
        if not cover:
            fail(f"{slug}: нет cover")
        cover_path = IMG_ROOT / slug / cover
        if not cover_path.is_file():
            fail(f"{slug}: нет файла обложки {cover_path.relative_to(ROOT)}")
        gallery = project.get("gallery") or []
        if not isinstance(gallery, list):
            fail(f"{slug}: gallery должен быть массивом")
        for item in gallery:
            file_name = str(item.get("file") or "").strip()
            if not file_name:
                fail(f"{slug}: кадр без file")
            path = IMG_ROOT / slug / file_name
            if not path.is_file():
                fail(f"{slug}: нет файла галереи {path.relative_to(ROOT)}")
        published.append(project)
    return published


def img_url(slug: str, file_name: str) -> str:
    return f"/img/portfolio/{slug}/{file_name}"


def header(current: str) -> str:
    def item(href: str, label: str) -> str:
        if href == current:
            return f'<li><a href="{href}" aria-current="page">{label}</a></li>'
        return f'<li><a href="{href}">{label}</a></li>'

    return f"""  <a class="skip" href="#content">К содержанию</a>
  <header class="site-header">
    <a class="logo" href="/" aria-label="Ирина Рыбакова — на главную">
      <img src="/img/brand/logo-ru.svg" width="56" height="56" alt="Ирина Рыбакова — дизайн" />
    </a>
    <button class="nav-toggle" type="button" aria-label="Меню" aria-expanded="false"><span></span></button>
    <nav class="site-nav" aria-label="Основное меню">
      <ul>
        {item("/", "Главная")}
        {item("/portfolio/", "Портфолио")}
        {item("/uslugi/", "Услуги")}
        {item("/contacts/", "Контакты")}
      </ul>
    </nav>
  </header>"""


def footer() -> str:
    return f"""  <footer class="site-footer">
    <p>© {YEAR} Ирина Рыбакова</p>
  </footer>
  <script src="/js/site.js" defer></script>"""


def render_index(projects: list[dict]) -> str:
    cards = []
    for project in projects:
        slug = project["slug"]
        href = f"/portfolio/{slug}/"
        src = img_url(slug, project["cover"])
        alt = escape(str(project.get("coverAlt") or project["title"]), quote=True)
        title = escape(project["title"])
        width = int(project.get("coverWidth") or 1200)
        height = int(project.get("coverHeight") or 1500)
        cards.append(
            f"""      <a class="project-card" href="{href}">
        <img
          class="thumb"
          src="{src}"
          alt="{alt}"
          width="{width}"
          height="{height}"
        />
        <span class="title">{title}</span>
      </a>"""
        )
    og_image = "/img/brand/og.jpg"
    if projects:
        first = projects[0]
        og_image = img_url(first["slug"], first["cover"])
    body = "\n".join(cards)
    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Портфолио — Ирина Рыбакова, дизайн интерьера</title>
  <meta name="description" content="Портфолио дизайнера интерьера Ирины Рыбаковой: квартиры в ЖК, дом в Татарстане, Гостиничный проезд и номер Будапешт." />
  <meta name="robots" content="noindex, nofollow" />
  <link rel="canonical" href="/portfolio/" />
  <link rel="icon" type="image/png" href="/img/brand/logo-ru.png" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="ru_RU" />
  <meta property="og:title" content="Портфолио — Ирина Рыбакова" />
  <meta property="og:description" content="Квартиры, дом в Татарстане, Гостиничный проезд и номер Будапешт." />
  <meta property="og:image" content="{og_image}" />
  <link rel="stylesheet" href="/fonts/fonts.css" />
  <link rel="stylesheet" href="/css/site.css" />
</head>
<body>
{header("/portfolio/")}

  <main id="content" class="portfolio-page">
    <h1 class="skip">Портфолио</h1>
    <div class="portfolio-grid">
{body}
    </div>
  </main>

{footer()}
</body>
</html>
"""


def render_project(project: dict) -> str:
    slug = project["slug"]
    title = project["title"]
    title_html = escape(title)
    seo_title_raw = str(project.get("seoTitle") or f"{title} — дизайн интерьера")
    seo_desc_raw = str(project.get("seoDescription") or f"Дизайн-проект: {title}. Ирина Рыбакова.")
    og_title_raw = str(project.get("ogTitle") or f"{title} — дизайн интерьера")
    og_desc_raw = str(project.get("ogDescription") or seo_desc_raw)
    seo_title = escape(seo_title_raw, quote=True)
    seo_desc = escape(seo_desc_raw, quote=True)
    og_title = escape(og_title_raw, quote=True)
    og_desc = escape(og_desc_raw, quote=True)
    og_file = str(project.get("ogImage") or project.get("schemaImage") or project["cover"])
    schema_file = str(project.get("schemaImage") or og_file)
    og_path = img_url(slug, og_file)
    schema_path = img_url(slug, schema_file)
    schema_pretty = json.dumps(
        {
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            "name": title,
            "creator": {"@type": "Person", "name": "Ирина Рыбакова"},
            "image": schema_path,
        },
        ensure_ascii=False,
        indent=2,
    )
    gallery_html = []
    for item in project.get("gallery") or []:
        file_name = item["file"]
        src = img_url(slug, file_name)
        alt = escape(str(item.get("alt") or title), quote=True)
        width = int(item.get("width") or 1600)
        height = int(item.get("height") or 1200)
        wide = ' class="wide"' if item.get("wide") else ""
        if item.get("skipBefore"):
            gallery_html.append('        <span class="gallery-skip" aria-hidden="true"></span>')
        gallery_html.append(
            f"""        <a{wide} href="{src}">
          <img src="{src}" alt="{alt}" width="{width}" height="{height}" />
        </a>"""
        )
    gallery_body = "\n".join(gallery_html)
    return f"""<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{seo_title}</title>
  <meta name="description" content="{seo_desc}" />
  <meta name="robots" content="noindex, nofollow" />
  <link rel="canonical" href="/portfolio/{slug}/" />
  <link rel="icon" type="image/png" href="/img/brand/logo-ru.png" />
  <meta property="og:type" content="article" />
  <meta property="og:locale" content="ru_RU" />
  <meta property="og:title" content="{og_title}" />
  <meta property="og:description" content="{og_desc}" />
  <meta property="og:image" content="{og_path}" />
  <link rel="stylesheet" href="/fonts/fonts.css" />
  <link rel="stylesheet" href="/css/site.css" />
  <script type="application/ld+json">
{schema_pretty}
  </script>
</head>
<body>
{header("/portfolio/")}

  <main id="content" class="project-page">
    <div class="wrap">
      <h1>{title_html}</h1>
      <div class="gallery" data-gallery>
{gallery_body}
      </div>
    </div>
  </main>

  <div class="lightbox" data-lightbox>
    <button class="lightbox-close" type="button" aria-label="Закрыть">×</button>
    <img alt="" />
  </div>

{footer()}
</body>
</html>
"""


def write_sitemap(projects: list[dict]) -> None:
    urls = ["/", "/portfolio/"]
    urls.extend(f"/portfolio/{project['slug']}/" for project in projects)
    urls.extend(["/uslugi/", "/contacts/"])
    body = "\n".join(f"  <url><loc>{url}</loc></url>" for url in urls)
    SITEMAP.write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{body}\n"
        "</urlset>\n",
        encoding="utf-8",
    )


def prune_unpublished(published_slugs: set[str]) -> None:
    if not OUT_DIR.is_dir():
        return
    for child in OUT_DIR.iterdir():
        if not child.is_dir():
            continue
        if child.name in published_slugs:
            continue
        index = child / "index.html"
        if index.is_file():
            index.unlink()
        try:
            next(child.iterdir())
        except StopIteration:
            child.rmdir()


def main() -> None:
    if not DATA.is_file():
        fail(f"нет файла {DATA.relative_to(ROOT)}")
    projects = load_projects()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "index.html").write_text(render_index(projects), encoding="utf-8")
    for project in projects:
        folder = OUT_DIR / project["slug"]
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "index.html").write_text(render_project(project), encoding="utf-8")
    prune_unpublished({project["slug"] for project in projects})
    write_sitemap(projects)
    print(f"render-portfolio: {len(projects)} проектов")


if __name__ == "__main__":
    main()
