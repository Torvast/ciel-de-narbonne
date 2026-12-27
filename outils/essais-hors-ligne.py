"""Essai du mode hors ligne (hors-ligne.js) dans un vrai navigateur : première copie, mémoire pleine, réseau lent, mise à jour, puis serveur coupé.
Usage : python3 outils/essais-hors-ligne.py [chromium|firefox|webkit]
Sort en erreur au premier défaut trouvé, après avoir tout essayé. SPDX-License-Identifier: MIT"""
import http.server, os, pathlib, re, shutil, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright

ICI = pathlib.Path(__file__).resolve().parent.parent
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
SITE = pathlib.Path(tempfile.mkdtemp()) / 'ciel-de-narbonne'  # une copie : l'essai modifie des fichiers
VOISIN = SITE.parent / 'puits-de-mimir'  # sur GitHub Pages, Le puits de Mímir vit à la même adresse
LENT = 6.5  # secondes, plus que la patience de hors-ligne.js
shutil.copytree(ICI, SITE, ignore=shutil.ignore_patterns('.git', 'outils', '*.webm', '*.mp4', '__pycache__'))
IMAGE1, IMAGE2 = [f'images/{x.name}' for x in sorted((SITE / 'images').glob('*.webp')) if x.name != 'carte-lune.webp'][:2]
VOISIN.mkdir()
(VOISIN / 'index.html').write_text('<!DOCTYPE html><title>puits</title><img src="eau.svg"><p>voisin</p>', encoding='utf-8')
(VOISIN / 'eau.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"/>', encoding='utf-8')
lents, defauts, bons = {}, [], 0


class Serveur(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a):
        super().__init__(*a, directory=str(SITE.parent))

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'max-age=600')  # comme GitHub Pages
        super().end_headers()

    def do_GET(self):
        time.sleep(lents.get(self.path.split('?')[0].removeprefix('/ciel-de-narbonne/'), 0))
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass


serveur = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Serveur)
serveur.daemon_threads = True
threading.Thread(target=serveur.serve_forever, daemon=True).start()
ADRESSE = f'http://localhost:{serveur.server_address[1]}/ciel-de-narbonne/'  # la page n'installe la copie que sur GitHub Pages et sur localhost


def verifie(nom, vrai, detail=''):
    global bons
    if vrai:
        bons += 1
    else:
        defauts.append(f'{nom} {detail}'.strip())
        print('DÉFAUT', nom, detail, flush=True)


def attends(q, expression, secondes=40):  # rend vrai dès que l'expression l'est
    fin = time.monotonic() + secondes
    while time.monotonic() < fin:
        try:
            if q.evaluate(expression):
                return True
        except Exception:  # la page change
            pass
        q.wait_for_timeout(200)
    return False


ajoute = lambda f, t: (SITE / f).write_text((SITE / f).read_text(encoding='utf-8') + t, encoding='utf-8')
LIS = "async u=>{try{const r=await fetch(u);return r.ok&&(await r.arrayBuffer()).byteLength>0}catch{return false}}"
DANS = "async()=>{const r=await(await caches.open('ciel-1')).match('%s');return !!r&&(await r.text()).includes('%s')}"

with sync_playwright() as p:
    nav = getattr(p, MOTEUR).launch()
    c = nav.new_context(timezone_id='Europe/Paris', locale='fr-FR')
    q = c.new_page()
    q.on('pageerror', lambda e: verifie('erreur de la page', False, str(e)[:300]))
    q.goto(ADRESSE)
    verifie('la page s’ouvre', attends(q, 'window.pret===true', 60))
    v = re.search(r'\?v=(\w+)', (SITE / 'index.html').read_text(encoding='utf-8'))[1]
    verifie('copie complète de la version ' + v, attends(q, DANS % ('version-gardee', v)))
    verifie('la copie sert la page', attends(q, '!!navigator.serviceWorker.controller'))

    # les copies d'un ancien nom partent, celles du puits, à la même adresse, restent
    q.evaluate("async()=>{await caches.open('ciel-0');await caches.open('puits-0')}")
    ajoute('hors-ligne.js', '\n// une nouvelle version\n')
    q.evaluate('async()=>{await(await navigator.serviceWorker.getRegistration()).update()}')
    verifie('ancienne copie enlevée', attends(q, "async()=>!(await caches.keys()).includes('ciel-0')"))
    verifie('copie du puits gardée', q.evaluate("async()=>(await caches.keys()).includes('puits-0')"))

    # le voisin, ouvert dans un onglet : rien de lui n'entre dans la copie du ciel
    o = c.new_page()
    o.goto(ADRESSE.replace('ciel-de-narbonne', 'puits-de-mimir'))
    o.wait_for_timeout(1500)
    verifie('le voisin s’ouvre sans passer par le ciel', o.inner_text('p') == 'voisin' and not o.evaluate('!!navigator.serviceWorker.controller'))
    intrus = q.evaluate("async()=>{const L=[];for(const n of await caches.keys())if(n.startsWith('ciel-'))for(const r of await(await caches.open(n)).keys())if(!new URL(r.url).pathname.startsWith('/ciel-de-narbonne/'))L.push(r.url);return L}")
    verifie('rien du voisin dans la copie', not intrus, str(intrus))
    o.close()

    if MOTEUR == 'chromium':  # le seul où l'on peut simuler une mémoire pleine
        s = c.new_cdp_session(q)
        s.send('Storage.overrideQuotaForOrigin', {'origin': ADRESSE.split('/ciel')[0], 'quotaSize': 1000})
        verifie('mémoire pleine : ce que le réseau donne s’affiche', q.evaluate(LIS, IMAGE1))
        s.send('Storage.overrideQuotaForOrigin', {'origin': ADRESSE.split('/ciel')[0]})

    lents[IMAGE2] = LENT
    verifie('réseau lent : un fichier jamais vu finit par arriver', q.evaluate(LIS, IMAGE2))
    verifie('réseau lent : il est gardé', attends(q, f"async()=>!!await(await caches.open('ciel-1')).match('{IMAGE2}')", 10))

    # la page change de version : pas de mélange avec les anciens fichiers, ni maintenant, ni hors ligne
    (SITE / 'index.html').write_text((SITE / 'index.html').read_text(encoding='utf-8').replace('?v=' + v, '?v=99999'), encoding='utf-8')
    politique = re.compile(r'<meta http-equiv="Content-Security-Policy"[^>]*>')  # les empreintes des scripts ne valent plus pour cette page modifiée
    (SITE / 'index.html').write_text(politique.sub('', (SITE / 'index.html').read_text(encoding='utf-8')), encoding='utf-8')
    for f in ('espagnol.js', 'agenda.js'):
        ajoute(f, '\n// FICHIER NEUF\n')
    lents.clear()
    lents['agenda.js'] = LENT
    q.reload()
    verifie('après la mise à jour, la page s’ouvre', attends(q, 'window.pret===true', 60))
    verifie('réseau lent : jamais un fichier de l’ancienne version', q.evaluate("async()=>(await(await fetch('agenda.js?v=99999')).text()).includes('FICHIER NEUF')"))
    lents.clear()
    verifie('l’espagnol gardé suit la mise à jour', attends(q, DANS % ('espagnol.js', 'FICHIER NEUF')))
    verifie('nouvelle copie complète', attends(q, DANS % ('version-gardee', '99999')))

    serveur.shutdown()
    serveur.server_close()
    q.goto(ADRESSE + '?lang=es')
    verifie('hors ligne, la page s’ouvre', attends(q, 'window.pret===true', 60))
    verifie('hors ligne, en espagnol', q.evaluate('document.documentElement.lang') == 'es')
    verifie('hors ligne, une image déjà vue', q.evaluate(LIS, IMAGE2))
    nav.close()

print(f'{MOTEUR} hors ligne : {bons} vérifications bonnes, {len(defauts)} défaut(s)')
sys.exit(bool(defauts))
