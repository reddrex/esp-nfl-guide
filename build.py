#!/usr/bin/env python3
"""Genera las páginas HTML finales a partir de los fragmentos de src/.
Cada fragmento empieza con una línea: <!-- title: Título | Descripción -->"""
import pathlib, re
root = pathlib.Path(__file__).parent
fav = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 40'%3E"
       "%3Cellipse cx='32' cy='20' rx='30' ry='18' fill='%238a4b22'/%3E%3Cpath d='M14 20h36M24 16v8M32 16v8M40 16v8' "
       "stroke='white' stroke-width='3'/%3E%3C/svg%3E")
for src in sorted((root / 'src').glob('*.html')):
    text = src.read_text(encoding='utf-8')
    m = re.match(r'<!--\s*title:\s*(.*?)\s*\|\s*(.*?)\s*-->\s*', text)
    title, desc = m.group(1), m.group(2)
    body = text[m.end():]
    body = re.sub(r'<!--\s*include:\s*(\S+)\s*-->', lambda mm: (root/'src'/mm.group(1)).read_text(encoding='utf-8'), body)
    extra_head = ''
    if '<!-- leaflet -->' in body:
        extra_head = ('<link rel="stylesheet" href="assets/vendor/leaflet/leaflet.css">'
                      '<script src="assets/vendor/leaflet/leaflet.js"></script>')
    full_title = title if src.stem == 'index' else f'{title} · Guía NFL'
    html = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{full_title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="{fav}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
{extra_head}
<script src="data/teams-afc.js"></script>
<script src="data/teams-nfc.js"></script>
</head>
<body>
{body}
<script src="assets/app.js"></script>
</body>
</html>
'''
    # Los scripts de página (marcados con data-page) se ejecutan después de app.js
    html = html.replace('<script data-page>', '<!--PAGESCRIPT--><script>')
    if '<!--PAGESCRIPT-->' in html:
        # mover los scripts de página al final, tras app.js
        parts = re.findall(r'<!--PAGESCRIPT--><script>.*?</script>', html, flags=re.S)
        for p in parts:
            html = html.replace(p, '')
        html = html.replace('</body>', '\n'.join(p.replace('<!--PAGESCRIPT-->', '') for p in parts) + '\n</body>')
    (root / f'{src.stem}.html').write_text(html, encoding='utf-8')
    print('ok', src.stem)
