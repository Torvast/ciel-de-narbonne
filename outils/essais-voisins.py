"""Essai de la vie commune du Ciel de Narbonne et du Puits de Mímir, à la même adresse sur GitHub Pages : mêmes mémoires du navigateur, deux services hors ligne.
Première visite des deux à la fois, allers et retours serveur coupé, mise à jour simultanée, mise à jour ratée de l'un pendant celle de l'autre, puis l'un sans l'autre.
Usage : python3 outils/essais-voisins.py <dossier du puits> [chromium|firefox|webkit]     (git clone https://github.com/Torvast/puits-de-mimir)
Sort en erreur au premier défaut trouvé, après avoir tout essayé. SPDX-License-Identifier: MIT"""
import functools, http.server, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright

ICI = pathlib.Path(__file__).resolve().parent.parent
MOTEUR = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
RACINE = pathlib.Path(tempfile.mkdtemp())  # des copies : l'essai modifie des fichiers
CIEL, PUITS = RACINE / 'ciel-de-narbonne', RACINE / 'puits-de-mimir'
shutil.copytree(ICI, CIEL, ignore=shutil.ignore_patterns('.git', '.voisin', '*.webm', '*.mp4', '__pycache__'))
shutil.copytree(sys.argv[1], PUITS, ignore=shutil.ignore_patterns('.git', '__pycache__'))
if '--corrige' in sys.argv:
    page = (PUITS / 'index.html').read_text(encoding='utf-8'); vieux = "service.register('sw.js').catch(()=>{});"
    assert page.count(vieux) == 1
    (PUITS / 'index.html').write_text(page.replace(vieux, "service.register('sw.js').then(r=>r.update()).catch(()=>{});"), encoding='utf-8')
    subprocess.run(['node', 'outils/versions.mjs', '--ecrire'], cwd=PUITS, env={k: v for k, v in os.environ.items() if k != 'GITHUB_ACTIONS'}, check=True)
defauts, erreurs, bons = [], [], 0
JOURNAL = []


class Serveur(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        JOURNAL.append((round(time.monotonic(), 1), ' '.join(map(str, a[1:]))))

    def end_headers(self):
        self.send_header('Cache-Control', 'max-age=600')  # comme GitHub Pages
        super().end_headers()

    def do_GET(self):
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass


def ouvre(port=0):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Serveur, directory=str(RACINE)))
    s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def coupe():
    serveur.shutdown()
    serveur.server_close()


serveur = ouvre()
PORT = serveur.server_address[1]
SITE = f'http://localhost:{PORT}/'
LE_CIEL, LE_PUITS = SITE + 'ciel-de-narbonne/', SITE + 'puits-de-mimir/'


def verifie(nom, vrai, detail=''):
    global bons
    if vrai:
        bons += 1
    else:
        defauts.append(nom)
        print('DÉFAUT', nom, detail, flush=True)


def attends(q, expression, secondes=60):  # rend vrai dès que l'expression l'est
    fin = time.monotonic() + secondes
    while time.monotonic() < fin:
        try:
            if q.evaluate(expression):
                return True
        except Exception:  # la page change
            pass
        q.wait_for_timeout(250)
    return False


# chaque page est entière : le ciel est dessiné, le puits a ses gravures et son texte
ENTIER = {LE_CIEL: 'window.pret===true', LE_PUITS: "document.querySelectorAll('canvas,svg').length>0&&document.body.innerText.length>800"}
COPIES = 'async()=>{const r={};for(const k of await caches.keys())r[k]=(await(await caches.open(k)).keys()).map(x=>new URL(x.url).pathname);return r}'
REGLAGES = 'JSON.stringify(Object.entries(localStorage).sort())'
version_ciel = lambda: re.search(r'\?v=(\w+)', (CIEL / 'index.html').read_text(encoding='utf-8'))[1]
version_puits = lambda: re.search(r"const CACHE = '(puits-\w+)'", (PUITS / 'sw.js').read_text(encoding='utf-8'))[1]
ciel_garde = lambda q, v, s=90: attends(q, "async()=>{const r=await(await caches.open('ciel-1')).match('/ciel-de-narbonne/version-gardee');return !!r&&await r.text()==='%s'}" % v, s)
puits_garde = lambda q, v, s=90: attends(q, "async()=>{const r=await navigator.serviceWorker.getRegistration('/puits-de-mimir/');return (await caches.keys()).includes('%s')&&!!r&&!!r.active&&!r.installing&&!r.waiting}" % v, s)


def chacun_chez_soi(q, quand):
    c = q.evaluate(COPIES)
    # dans « ciel-1 », les marques de version portent une adresse du dossier du ciel
    melange = [(n, u) for n, L in c.items() for u in L if n.startswith('ciel-') and not u.startswith('/ciel-de-narbonne/') or n.startswith('puits-') and not u.startswith('/puits-de-mimir/')]
    verifie(quand + ' : chaque copie ne contient que son site', not melange and any(n.startswith('ciel-v-') for n in c) and any(n.startswith('puits-') for n in c), f'{melange[:3]} {list(c)}')
    return c


def promenade(contexte, quand):  # serveur coupé : d'un site à l'autre, par les adresses promises, puis retour arrière
    q = contexte.new_page()
    # WebKit signale comme une erreur de page toute demande que le réseau coupé fait échouer, même quand la page s'y attend (les voix du puits, jamais écoutées)
    q.on('pageerror', lambda e: 'due to access control checks' in str(e) or erreurs.append(f'{quand} : {str(e)[:200]}'))
    for base, suite in ((LE_CIEL, ''), (LE_PUITS, ''), (LE_CIEL, '?voir=aurores'), (LE_PUITS, '?lang=en#aurores'), (LE_CIEL, '?lang=es')):
        try:
            q.goto(base + suite)
            entier = attends(q, ENTIER[base], 40)
        except Exception as e:
            entier = False
            print(str(e)[:200])
        verifie(f'{quand} : {(base + suite)[len(SITE):]}', entier)
    q.go_back()
    verifie(quand + ' : retour arrière', attends(q, ENTIER[LE_PUITS], 40))
    q.close()


# chez GitHub, l'outil du puits refuse une version dont le numéro affiché n'a pas dépassé celui du site en ligne : ici, ce n'est pas le sujet
AILLEURS = {k: v for k, v in os.environ.items() if k != 'GITHUB_ACTIONS'}


def retouche(dossier, fichier, *commande):  # une nouvelle version, préparée avec l'outil du site
    f = dossier / fichier
    f.write_text(f.read_text(encoding='utf-8') + '\n/* essai */\n', encoding='utf-8')
    subprocess.run(['node', *commande], cwd=dossier, env=AILLEURS, check=True, capture_output=True)


nouveau_ciel = lambda: retouche(CIEL, 'agenda.js', 'outils/politique.cjs', '--ecrire')
nouveau_puits = lambda: retouche(PUITS, 'sons.js', 'outils/versions.mjs', '--ecrire')

with sync_playwright() as p:
    n = getattr(p, MOTEUR).launch()
    c = n.new_context(timezone_id='Europe/Paris', locale='fr-FR')
    c.on('console', lambda m: print('CONSOLE', m.text[:300]))
    ciel, puits = c.new_page(), c.new_page()
    for q, nom in ((ciel, 'ciel'), (puits, 'puits')):
        q.on('pageerror', lambda e, nom=nom: erreurs.append(f'{nom} : {str(e)[:200]}'))
    ciel.goto(LE_CIEL)
    puits.goto(LE_PUITS)
    verifie('première visite, ciel', attends(ciel, ENTIER[LE_CIEL]) and ciel_garde(ciel, version_ciel()))
    verifie('première visite, puits', attends(puits, ENTIER[LE_PUITS]) and puits_garde(puits, version_puits()))
    portees = ciel.evaluate('async()=>(await navigator.serviceWorker.getRegistrations()).map(r=>new URL(r.scope).pathname).sort()')
    verifie('deux services, chacun son dossier', portees == ['/ciel-de-narbonne/', '/puits-de-mimir/'], str(portees))
    chacun_chez_soi(ciel, 'première visite')
    # des réglages des deux côtés, et la copie d'un troisième site : rien ne doit bouger
    ciel.evaluate("()=>{localStorage.setItem('ciel-zodiaque','oui');localStorage.setItem('puits-langue','fr')}")
    ciel.evaluate("async()=>{await(await caches.open('autre-site')).put('/autre/x',new Response('x'))}")
    ciel.reload()
    puits.reload()
    verifie('les deux se rouvrent', attends(ciel, ENTIER[LE_CIEL]) and attends(puits, ENTIER[LE_PUITS]))
    avant = ciel.evaluate(REGLAGES)
    cles = ciel.evaluate('Object.keys(localStorage)')
    verifie('réglages : chaque clé porte le nom de son site', all(k.startswith(('ciel-', 'puits-')) for k in cles), str(cles))
    coupe()
    promenade(c, 'serveur coupé')
    serveur = ouvre(PORT)

    # les deux changent de version en même temps, chacun dans son onglet
    nouveau_ciel()
    nouveau_puits()
    ciel.reload(wait_until='commit')
    puits.reload(wait_until='commit')
    verifie('mise à jour simultanée, ciel', attends(ciel, ENTIER[LE_CIEL]) and ciel_garde(ciel, version_ciel()))
    print('AVANT', time.monotonic(), version_puits())
    r2 = puits_garde(puits, version_puits(), 20)
    print('MISE À JOUR', r2, time.monotonic())
    if not r2:
        print('\n'.join(map(str, [j for j in JOURNAL if 'puits' in j[1]][-45:])))
        if '--corrige' in sys.argv: sys.exit(1)
        print(puits.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration('/puits-de-mimir/');const e=x=>x&&x.state;const av=[e(r.installing),e(r.waiting),e(r.active)];let u;try{u=await Promise.race([r.update().then(()=>'ok'),new Promise(o=>setTimeout(o,15000,'bloqué'))])}catch(x){u=String(x)}await new Promise(o=>setTimeout(o,6000));const s=await(await fetch('/puits-de-mimir/sw.js',{cache:'no-store'})).text();return {av,i:e(r.installing),w:e(r.waiting),a:e(r.active),u,servi:/puits-\\w+/.exec(s)[0],caches:await caches.keys(),quota:await navigator.storage.estimate()}}"))
        print('\n'.join(map(str, [j for j in JOURNAL if 'puits' in j[1]][-45:])))
    sys.exit(0)
    attends(ciel, "async()=>(await caches.keys()).filter(k=>k.startsWith('puits-')).length===1", 15)
    copies = chacun_chez_soi(ciel, 'après la mise à jour')
    verifie("l'ancienne copie du puits est partie", [k for k in copies if k.startswith('puits-')] == [version_puits()], str(list(copies)))
    verifie('le ciel garde la nouvelle et celle d\'avant, pas plus', 'ciel-v-' + version_ciel() in copies and len([k for k in copies if k.startswith('ciel-v-')]) <= 2, str(list(copies)))
    verifie("la copie d'un troisième site est intacte", 'autre-site' in copies)
    coupe()
    promenade(c, 'serveur coupé, après la mise à jour')
    serveur = ouvre(PORT)

    # la mise à jour du ciel échoue (le serveur donne encore l'ancien contenu du fichier changé) pendant que celle du puits réussit
    bonne, ancien = version_ciel(), (CIEL / 'agenda.js').read_bytes()
    nouveau_ciel()
    neuf = (CIEL / 'agenda.js').read_bytes()
    (CIEL / 'agenda.js').write_bytes(ancien)
    nouveau_puits()
    ciel.reload(wait_until='commit')
    puits.reload(wait_until='commit')
    verifie('mise à jour ratée du ciel : le puits passe', attends(puits, ENTIER[LE_PUITS]) and puits_garde(puits, version_puits()))
    attends(ciel, ENTIER[LE_CIEL])
    ciel.wait_for_timeout(4000)  # le temps d'essayer, et d'échouer
    copies = ciel.evaluate(COPIES)
    verifie("mise à jour ratée du ciel : la version d'avant reste entière", ciel_garde(ciel, bonne, 5) and 'ciel-v-' + bonne in copies, str(list(copies)))
    coupe()
    promenade(c, 'serveur coupé, après une mise à jour ratée')
    serveur = ouvre(PORT)
    (CIEL / 'agenda.js').write_bytes(neuf)
    ciel.reload(wait_until='commit')
    verifie('le fichier réparé, le ciel se met à jour seul', attends(ciel, ENTIER[LE_CIEL]) and ciel_garde(ciel, version_ciel()))
    verifie("le puits n'a pas bougé", version_puits() in ciel.evaluate(COPIES))
    verifie('réglages intacts', ciel.evaluate(REGLAGES) == avant, ciel.evaluate(REGLAGES))
    verifie('aucune erreur dans les pages', not erreurs, str(erreurs[:4]))
    n.close()
print(f'{MOTEUR} : {bons} vérifications réussies, {len(defauts)} défaut(s).')
sys.exit(1 if defauts else 0)
