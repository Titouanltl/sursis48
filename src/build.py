"""Assemble les pages du site SURSIS // 48 (v4)."""
import pathlib, re, hashlib
R = pathlib.Path(__file__).resolve().parent.parent
SRC = R / 'src'
ICONS = {
 'billet':'<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M10 7v2M10 11v2M10 15v2"/>',
 'bracelet':'<path d="M4 9h16a3 3 0 0 1 0 6H4a3 3 0 0 1 0-6z"/><path d="M8 12h4"/>',
 'bombe':'<path d="M8 9h6v11H8z"/><path d="M9 9V6h4v3M11 6V4M17 5l2-1M17 8h2M17 11l2 1"/>',
 'neon':'<path d="M5 17a7 7 0 0 1 14 0M4 20h16M12 4v2M5.5 7.5l1.4 1.4M18.5 7.5l-1.4 1.4"/>',
 'techno':'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z"/>',
 'bar':'<path d="M6 4h12l-1.5 16h-9z"/><path d="M7 9h10"/>',
 'gamelle':'<path d="M4 10h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM3 10h18M9 7h6"/>',
 'uv':'<path d="M9 3h6v5l-2 3v10h-2V11L9 8z"/><path d="M18 5l2-1M18 8h2"/>',
 'compteur':'<circle cx="12" cy="13" r="7"/><path d="M12 13V9M10 3h4M18 6l1-1"/>',
 'etage':'<path d="M4 20h4v-4h4v-4h4V8h4"/>',
 'sticker':'<path d="M5 4h14v9l-6 7H5z"/><path d="M13 20v-5a2 2 0 0 1 2-2h4"/>',
 'tshirt':'<path d="M8 4 3 7l2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
 'brush':'<path d="m18 3 3 3-9 9-3-3z"/><path d="M9 12c-3 0-5 2-5 5 0 2-1 3-2 3 4 1 9 0 9-5"/>',
 'photo':'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 'lieu':'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 'condamne':'<path d="M6 11h12v9H6z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 'mail':'<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>',
 'insta':'<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
 'eau':'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',

 'horloge':'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 'fleche':'<path d="M5 12h14M13 6l6 6-6 6"/>',
 'wc':'<path d="M7 4v16M17 4v16M4 9h6M14 9h6"/>',
 'secours':'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
 'acces':'<circle cx="12" cy="5" r="2"/><path d="M12 8v6M8 10h8M10 21l2-7 2 7"/>',
 'train':'<rect x="6" y="3" width="12" height="13" rx="3"/><path d="M6 10h12M9 20l-2 2M15 20l2 2M9 13h.01M15 13h.01"/>',
 'velo':'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h5l3 8M10 8l2 8"/>',
 'oreille':'<path d="M8 10a4 4 0 1 1 8 0c0 3-3 3-3 6a3 3 0 0 1-6 0"/>',
 'coeur':'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
 'calendrier':'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 'plus':'<path d="M12 5v14M5 12h14"/>',
 'check':'<path d="m5 12 5 5 9-10"/>',
}

def ico(n): return f'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>'

NAV = [('index', 'Accueil', ''), ('programme', 'Programme', 'techno'), ('batiment', 'Le bâtiment', 'etage'), ('experiences', 'Expériences', 'brush'), ('billetterie', 'Billetterie', 'billet'), ('boutique', 'Boutique', 'tshirt'), ('infos', 'Infos', 'lieu')]

def head(title, desc, extra=''):
    return f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0E0E0E">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<link rel="preload" href="fonts/unbounded.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">
<link rel="stylesheet" href="css/pages.css">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SURSIS // 48">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="img/p/hero-batiment.webp">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">{extra}
</head>'''

HEADER = '''<div id="bar"></div>
<header class="hd" id="hd"><div class="annc" id="annc"><div class="wrap"><span class="annc-t"><b class="annc-k">Billets</b>Tarif 2 en cours · 64 % des billets vendus</span><a href="billetterie.html">Prendre mon billet →</a><button type="button" class="annc-x" id="anncX" aria-label="Masquer l’annonce">✕</button></div></div><div class="wrap nav">
<a class="brand" href="index.html" aria-label="SURSIS // 48, accueil"><img src="img/logo/logo-__LOGO__.webp" alt="SURSIS // 48" width="55" height="46"></a>
<ul class="menu" id="menu">''' + ''.join(f'<li><a href="{p}.html" data-p="{p}">{ico(ic)}<span class="lbl" data-label="{n}">{n}</span></a></li>' for p, n, ic in NAV[1:]) + '''</ul>
<div class="acts"><button class="pill" id="openPlan" type="button"><svg class="pi" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg><span class="lg">Mon programme</span><span class="sm-only" aria-hidden="true">Prog.</span> <i id="planCount">0</i></button><button class="pill cart" id="openCart" type="button" aria-label="Mon panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><i data-cartn>0</i></button><button class="pill acc" id="openAcc" type="button" aria-label="Mon compte"><span class="av" id="accAv" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4"/></svg></span><span class="lg" id="accLbl">Connexion</span></button><a class="btn sm hide-m" href="billetterie.html">Billets <span class="ar">→</span></a><button class="burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span></button></div>
</div></header>
<main id="main">'''

FOOTER = '''</main>
<footer class="ft"><div class="glow"></div><div class="wrap">
<div class="ft-top">
<div><p class="eyebrow">Newsletter</p><p class="h3">Adresse à venir. Reçois-la en premier.</p>
<form class="news"><label class="sr" for="nl">Email</label><input class="inp" id="nl" type="email" required placeholder="ton@email.fr"><button class="btn">OK</button></form>
<p class="note">En t’inscrivant, tu acceptes notre <a class="tlink" href="confidentialite.html">politique de confidentialité</a>. Désinscription en un clic.</p></div>
<div><h4>Le festival</h4><ul><li><a href="programme.html">Programme</a></li><li><a href="batiment.html">Le bâtiment</a></li><li><a href="experiences.html">Expériences</a></li><li><a href="billetterie.html">Billetterie</a></li><li><a href="boutique.html">Boutique</a></li></ul></div>
<div><h4>Pratique</h4><ul><li><a href="infos.html#acces">Accès</a></li><li><a href="infos.html#horaires">Horaires</a></li><li><a href="infos.html#securite">Sécurité</a></li><li><a href="infos.html#faq">FAQ</a></li></ul></div>
<div><h4>Suivre</h4><ul><li><a href="experiences.html#mur">Le mur #sursis48</a></li><li><a href="presse.html">Espace presse</a></li><li><a href="infos.html#contact">Nous contacter</a></li><li><a href="compte.html">Mon compte</a></li><li><a href="panier.html">Mon panier</a></li></ul></div>
</div>
<p class="giant" aria-hidden="true">__GIANT__</p>
<div class="contact"><span>__INSTA__@sursis.48</span><span>__MAIL__contact@sursis48.fr</span><span>__LIEU__Nantes · adresse à venir</span></div>
<div class="ft-bot"><span>SURSIS // 48 — projet étudiant MyDigitalSchool Nantes, site fictif</span><nav class="legal" aria-label="Informations légales"><a href="confidentialite.html">Confidentialité</a><a href="confidentialite.html#accessibilite-numerique">Accessibilité</a><a href="admin.html">Espace organisateur</a><a href="confidentialite.html#mentions">Mentions légales</a><button type="button" data-cookies>Gérer mes cookies</button></nav></div>
</div></footer>

<div id="toast" role="status"></div>
<div class="veil" id="veil"></div>
<aside class="drawer" id="plan" aria-label="Mon programme"><div class="dh"><h3>Mon programme</h3><button class="x" data-close aria-label="Fermer">✕</button></div><div class="db" id="planBody"></div></aside>
<aside class="drawer" id="accd" aria-label="Mon compte"><div class="dh"><h3 id="accT">Mon compte</h3><button class="x" data-close aria-label="Fermer">✕</button></div><div class="db" id="accBody"></div></aside>
<aside class="drawer" id="cartd" aria-label="Mon panier"><div class="dh"><h3>Mon panier</h3><button class="x" data-close aria-label="Fermer">✕</button></div><div class="db" id="cartBody"></div></aside>
<aside class="drawer" id="tixd" aria-label="Mes billets et commandes"><div class="dh"><h3>Billets et commandes</h3><button class="x" data-close aria-label="Fermer">✕</button></div><div class="db" id="tixBody"></div></aside>
<a class="fab" id="fab" href="billetterie.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M10 7v2M10 11v2M10 15v2"/></svg>Billets</a>
<div class="ck" id="ck" role="dialog" aria-modal="false" aria-labelledby="ckT" hidden>
<p class="ck-t" id="ckT">Cookies et vie privée</p>
<p class="ck-d">On utilise seulement le stockage de ton navigateur pour faire marcher le site : ton programme, tes billets, ton compte. Pas de pub, pas de traceur sans ton accord.</p>
<div class="ck-opts" id="ckOpts" hidden>
<label class="chk"><input type="checkbox" checked disabled><span></span><b>Essentiels</b> · toujours actifs</label>
<label class="chk"><input type="checkbox" id="ckStats"><span></span><b>Mesure d’audience</b> · anonyme</label>
<label class="chk"><input type="checkbox" id="ckSocial"><span></span><b>Réseaux sociaux</b> · vidéos et posts intégrés</label>
</div>
<div class="ck-b"><button type="button" class="btn sm" id="ckAll">Tout accepter</button><button type="button" class="btn ghost sm" id="ckNo">Refuser</button><button type="button" class="ck-l" id="ckMore">Personnaliser</button></div>
<a class="ck-l" href="confidentialite.html">Politique de confidentialité</a>
</div>
<div class="curtain" id="curtain" aria-hidden="true"><img src="img/logo/logo-lime.webp" alt=""></div>
<script src="js/config.js"></script>
<script src="js/backend.js"></script>
<script src="js/data.js"></script>
<script src="js/qrcode.js"></script>
<script src="js/site.js"></script>'''
GIANT = ''.join('<span class="sp"> </span>' if c == ' ' else f'<span style="--i:{i}">{c}</span>' for i, c in enumerate('SURSIS // 48'))
FOOTER = FOOTER.replace('__GIANT__', GIANT).replace('__INSTA__', ico('insta')).replace('__MAIL__', ico('mail')).replace('__LIEU__', ico('lieu'))

PAGES = {
 'index': ('SURSIS // 48 — L’art avant la poussière', '48 heures de techno et d’art urbain dans un bâtiment condamné à Nantes, avant sa démolition.', ''),
 'programme': ('Programme — SURSIS // 48', 'Les artistes qui jouent et ceux qui peignent, et les horaires des 48 heures.', ''),
 'batiment': ('Le bâtiment — SURSIS // 48', 'Plan 3D interactif du bâtiment : scènes, ateliers, bars, services et sécurité.', '\n<link rel="stylesheet" href="css/plan3d.css">'),
 'experiences': ('Expériences — SURSIS // 48', 'Visites UV, ateliers, battle de graff et mur des signatures.', ''),
 'billetterie': ('Billetterie — SURSIS // 48', 'Laissez-Passer 48 h, pass 24 h et pass nuit, créneaux d’arrivée et extras.', ''),
 'confidentialite': ('Confidentialité — SURSIS // 48', 'Politique de confidentialité, cookies et mentions légales de SURSIS // 48.', ''),
 'presse': ('Espace presse — SURSIS // 48', 'Communiqué, chiffres clés, visuels et contact presse du festival SURSIS // 48.', ''),
 'admin': ('Espace organisateur — SURSIS // 48', 'Tableau de bord des ventes, réservations, votes et messages.', '\n<meta name="robots" content="noindex">'),
 'boutique': ('Boutique — SURSIS // 48', 'Merch officiel : T-shirts, hoodies, affiches sérigraphiées, reliques du bâtiment. Livraison ou retrait sur place.', ''),
 'panier': ('Mon panier — SURSIS // 48', 'Ton panier, la livraison et le paiement de ta commande SURSIS // 48.', '\n<meta name="robots" content="noindex">'),
 'compte': ('Mon compte — SURSIS // 48', 'Tes commandes, tes billets, ton programme et tes paramètres.', '\n<meta name="robots" content="noindex">'),
 '404': ('Page démolie — SURSIS // 48', 'Cette page n’existe plus.', '\n<meta name="robots" content="noindex">'),
 'billet': ('Mon Laissez-Passer — SURSIS // 48', 'Ton billet SURSIS // 48 : QR code, créneau d’arrivée, téléchargement et agenda.', '\n<meta name="robots" content="noindex">'),
 'commande': ('Suivi de commande — SURSIS // 48', 'Le suivi de ta commande de la boutique SURSIS // 48.', '\n<meta name="robots" content="noindex">'),
 'desinscription': ('Désinscription — SURSIS // 48', 'Se désinscrire des emails SURSIS // 48.', '\n<meta name="robots" content="noindex">'),
 'infos': ('Infos pratiques — SURSIS // 48', 'Accès, horaires, sécurité, accessibilité, bar, food et FAQ.', ''),
}
import json
meta = json.load(open(SRC / 'logo-meta.json'))
origin = {'aile_g': '94% 96%', 'aile_d': '6% 96%'}
LAYERS = ''.join(f'<img class="el" id="{k}" alt="" src="img/logo/{k}.webp" style="left:{meta[k]["x"]}px;top:{meta[k]["y"]}px;width:{meta[k]["w"]}px;height:{meta[k]["h"]}px;transform-origin:{origin.get(k,"50% 100%")};opacity:0">' for k in ['aile_g','aile_d','l1','l2','l3','l4','l5','l6'])
for p, (title, desc, extra) in PAGES.items():
    f = SRC / f'{p}.html'
    if not f.exists(): continue
    body = f.read_text().replace('__LAYERS__', LAYERS)
    body = re.sub(r'\{\{i:(\w+)\}\}', lambda m: ico(m.group(1)), body)
    js = ''.join(f'<script src="js/{n}"></script>' for n in ([f'{p}.js'] if (R / 'js' / f'{p}.js').exists() else []))
    if p == 'batiment': js = '<script src="js/plan3d.js"></script>' + js
    if p == 'index': extra_ld = '''<script type="application/ld+json">{"@context":"https://schema.org","@type":"Festival","name":"SURSIS // 48","description":"48 heures de techno et de street art dans un immeuble condamné, avant sa démolition.","startDate":"2027-06-18T18:00:00+02:00","endDate":"2027-06-20T18:00:00+02:00","eventStatus":"https://schema.org/EventScheduled","eventAttendanceMode":"https://schema.org/OfflineEventAttendanceMode","location":{"@type":"Place","name":"Adresse à venir","address":{"@type":"PostalAddress","addressLocality":"Nantes","addressCountry":"FR"}},"image":["img/p/hero-batiment.webp"],"offers":[{"@type":"Offer","name":"Laissez-Passer 48 h","price":"59","priceCurrency":"EUR","url":"billetterie.html"},{"@type":"Offer","name":"Pass 24 h","price":"35","priceCurrency":"EUR"},{"@type":"Offer","name":"Pass Nuit","price":"25","priceCurrency":"EUR"}],"typicalAgeRange":"18-"}</script>'''
    else: extra_ld = ''
    js = extra_ld + js
    logo = {'presse': 'violet', 'admin': 'blanc', 'index': 'violet', 'programme': 'lime', 'batiment': 'violet', 'experiences': 'rose', 'billetterie': 'lime', 'infos': 'blanc', 'confidentialite': 'blanc', 'boutique': 'rose', 'panier': 'rose', 'compte': 'violet', '404': 'violet', 'billet': 'violet', 'commande': 'rose', 'desinscription': 'blanc'}[p]
    hdr = HEADER.replace('__LOGO__', logo)
    if p == '404': extra = extra + '\n<script>document.write(\'<base href="\' + (location.pathname.split("/")[1] === "sursis48" ? "/sursis48/" : "/") + \'">\')</script>'
    html = head(title, desc, extra) + f'\n<body data-page="{p}">\n' + hdr + '\n' + body + '\n' + FOOTER + '\n' + js + '\n</body>\n</html>\n'
    html = re.sub(r'(href|src)="((?:css|js)/[\w.-]+\.(?:css|js))"', lambda m: f'{m.group(1)}="{m.group(2)}?v={hashlib.md5((R / m.group(2)).read_bytes()).hexdigest()[:8]}"' if (R / m.group(2)).exists() else m.group(0), html)
    (R / f'{p}.html').write_text(html)
    print(p, len(html))
