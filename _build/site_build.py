"""Genera le pagine italiane del sito: home, Prodotti, Ricerca, Azienda, Contatti.

Ogni pagina ha il suo contenuto in _build/site/<nome>.html (solo il corpo).
Le prime righe del file sono commenti con titolo, descrizione e opzioni, ad esempio:
    <!-- title: Prodotti -->
    <!-- description: ... -->
    <!-- photo: 1 -->        (la pagina si apre con una foto scura: menu chiaro anche nel tema chiaro)
    <!-- splash: 1 -->       (mostra il logo alla prima visita)
Menu, testata e piè di pagina sono qui sotto, uguali per tutte le pagine.
"""
import os
import re

BASE = "https://neuragrowtech.com"
VER = "23"

PAGES = [  # (file sorgente, percorso pubblico, voce di menu)
    ("home", "/", None),
    ("prodotti", "/prodotti/", "Prodotti"),
    ("ricerca", "/ricerca/", "Ricerca"),
    ("azienda", "/azienda/", "Azienda"),
    ("supporto", "/supporto/", "Supporto"),
    ("contatti", "/contatti/", "Contatti"),
    ("esplora", "/esplora/", None),
]

HEAD = """<!doctype html>
<html lang="it" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<script data-cfasync="false">(function(){{var t;try{{t=localStorage.getItem("ngt-theme")}}catch(e){{}}if(t!=="light"&&t!=="dark")t=window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t;document.documentElement.classList.add("js");}})();</script>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
{alts}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Neura GrowTech">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{base}/img/pilota/wide.jpg">
<meta property="og:locale" content="it_IT">
<meta name="theme-color" content="#07081A">
<link rel="icon" href="/img/logo/favicon.svg?v=2" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/logo/apple-touch-icon.png">
<link rel="preload" href="/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/ngt.css?v={ver}">
</head>
<body class="{bodycls}">
<a class="skip" href="#main">Vai al contenuto</a>
{splash}<header class="nav" id="nav"><div class="wrap">
  <a class="logo" href="/" aria-label="Neura GrowTech, torna alla home"><img class="l" src="/img/logo/neura-growtech-lockup-light.svg?v=3" alt="Neura GrowTech" width="243" height="113"><img class="c" src="/img/logo/neura-growtech-lockup.svg?v=3" alt="" width="243" height="113"></a>
  <nav aria-label="Principale"><ul>{menu}</ul></nav>
  <div class="r">
    <button class="tt" id="tt" type="button" aria-label="Tema chiaro o scuro"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/><g class="sun"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g></svg></button>
    <span class="lang"><a href="{path}" aria-current="page" lang="it">IT</a> · <a href="/en/" lang="en" hreflang="en">EN</a> · <a href="/es/" lang="es" hreflang="es">ES</a></span>
    <button class="mb" id="mb" type="button" aria-label="Menu" aria-controls="mnav" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
  </div>
</div></header>
<nav class="mnav" id="mnav" aria-label="Menu">{mmenu}<div class="lang2"><a href="{path}" lang="it">IT</a><a href="/en/" lang="en">EN</a><a href="/es/" lang="es">ES</a></div></nav>
<main id="main">
"""

FOOT = """</main>
<footer><div class="wrap">
  <span>© 2026 Neura GrowTech · Progetto imprenditoriale in fase di costituzione, nato dalla ricerca del DISTAL, Università di Bologna</span>
  <nav aria-label="Piè di pagina"><a href="/prodotti/">Prodotti</a><a href="/ricerca/">Ricerca</a><a href="/azienda/">Azienda</a><a href="/supporto/">Supporto</a><a href="/contatti/">Contatti</a><a class="li" href="https://www.linkedin.com/company/neura-growtech/" target="_blank" rel="noopener" aria-label="Neura GrowTech su LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75V21h-4z"/></svg></a></nav>
</div></footer>
<script data-cfasync="false" src="/js/ngt.js?v={ver}"></script>{extra}
</body>
</html>
"""

SPLASH = '<div class="splash" id="splash" aria-hidden="true"><img src="/img/logo/neura-growtech-lockup-light.svg?v=3" alt=""></div>\n'


def meta(src, key, default=""):
    m = re.search(r"<!--\s*%s:\s*(.*?)\s*-->" % key, src)
    return m.group(1) if m else default


def add_crumbs(html, path, label):
    """percorso di navigazione (Home > pagina) con dati strutturati per i motori di ricerca"""
    import json
    ld = json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
        {"@type": "ListItem", "position": 2, "name": label, "item": BASE + path}]}, ensure_ascii=False)
    nav = ('<nav class="crumbs" aria-label="Percorso"><ol><li><a href="/">Home</a></li>'
           '<li aria-current="page">%s</li></ol></nav>' % label)
    if '<header class="ph1"><div class="wrap">' in html:
        html = html.replace('<header class="ph1"><div class="wrap">', '<header class="ph1"><div class="wrap">' + nav, 1)
    else:
        html = html.replace('<section class="ex"', '<div class="crumbs-ex">' + nav + '</div>\n<section class="ex"', 1)
    return html.replace("</head>", '<script type="application/ld+json">%s</script>\n</head>' % ld, 1)


def build(root):
    out = []
    for name, path, label in PAGES:
        src = open(os.path.join(root, "_build", "site", name + ".html"), encoding="utf-8").read()
        body = re.sub(r"^(\s*<!--.*?-->\s*)+", "", src, flags=re.S)
        title = meta(src, "title")
        cur = ' aria-current="page"'
        menu = "".join(
            '<li><a href="%s"%s>%s</a></li>' % (p, cur if p == path else "", l) for _, p, l in PAGES if l)
        mmenu = "".join(f'<a href="{p}">{l}</a>' for _, p, l in PAGES if l)
        alts = ""
        if path == "/":
            alts = "\n".join(f'<link rel="alternate" hreflang="{c}" href="{BASE}{u}">' for c, u in
                             [("it", "/"), ("en", "/en/"), ("es", "/es/"), ("x-default", "/")])
        html = HEAD.format(title=title, desc=meta(src, "description"), url=BASE + path, alts=alts, base=BASE, ver=VER,
                           bodycls="photo" if meta(src, "photo") else "", splash=SPLASH if meta(src, "splash") else "",
                           menu=menu, mmenu=mmenu, path=path) + body.strip() + "\n" + FOOT.format(ver=VER, extra=('\n<script type="module" src="%s?v=%s"></script>' % (meta(src, "script"), VER)) if meta(src, "script") else "")
        if path != "/":
            html = add_crumbs(html, path, label or "Serra virtuale")
        dest = os.path.join(root, path.strip("/"), "index.html")
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, "w", encoding="utf-8").write(html)
        out.append(path)
        print("scritto", dest[len(root) + 1:])
    return out


if __name__ == "__main__":
    build(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
