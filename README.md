# Ирина Рыбакова — демо сайта

Демо личного сайта дизайнера интерьера.

**Открыть:** https://simka1999999-sudo.github.io/irina-rybakova-demo/

Индексация закрыта (`noindex`, `robots.txt` Disallow). Это превью, не прод.

Портфолио собирается из `site/data/portfolio.json` (под будущую админку):

```bash
python3 scripts/render-portfolio.py
python3 -m http.server 8788 --bind 127.0.0.1 --directory site/public
```

Затем http://127.0.0.1:8788/
