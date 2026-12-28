"""Essai du mode hors ligne (hors-ligne.js) dans un vrai navigateur : première copie, mémoire pleine, réseau lent, mise à jour coupée en route, fichier périmé, mise à jour entière, deux mises à jour en même temps, puis serveur coupé.
Usage : python3 outils/essais-hors-ligne.py [chromium|firefox|webkit]
Sort en erreur au premier défaut trouvé, après avoir tout essayé. SPDX-License-Identifier: MIT"""
import hashlib, http.server, json, os, pathlib, re, shutil, sys, tempfile, threading, time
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
lents, vus, defauts, bons = {}, [], [], 0
reste = None  # nombre de demandes encore servies avant que le réseau tombe ; None : il tient
pages = None  # nombre de demandes de la page encore servies ; les suivantes traînent, puis échouent


class Serveur(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a):
        super().__init__(*a, directory=str(SITE.parent))

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'max-age=600')  # comme GitHub Pages
        super().end_headers()

    def do_GET(self):
        global reste, pages
        chemin = self.path.split('?')[0].removeprefix('/ciel-de-narbonne/')
        vus.append(chemin)
        time.sleep(lents.get(chemin, 0))
        with verrou:
            if pages is not None and not chemin:
                pages -= 1
            rate = pages is not None and not chemin and pages < 0
            if reste is not None:
                reste -= 1
            coupe = reste is not None and reste < 0
        if rate:
            time.sleep(1.5)
        if coupe or rate:
            return self.connection.close()
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass


verrou = threading.Lock()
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


def scelle():  # ce que fait outils/politique.cjs après une retouche
    f = SITE / 'empreintes.json'
    f.write_text(json.dumps({k: hashlib.sha256((SITE / k).read_bytes()).hexdigest()[:16] for k in json.loads(f.read_text(encoding='utf-8'))}), encoding='utf-8')


def ajoute(f, t):
    (SITE / f).write_text((SITE / f).read_text(encoding='utf-8') + t, encoding='utf-8')
    scelle()


LIS = "async u=>{try{const r=await fetch(u);return r.ok&&(await r.arrayBuffer()).byteLength>0}catch{return false}}"
DANS = "async()=>{const r=await(await caches.open('ciel-1')).match('%s');return !!r&&(await r.text()).includes('%s')}"
# la page et son script sont de la même version
UNIE = "async()=>{const u=[...document.scripts].find(s=>s.src.includes('agenda.js')).src;return u.includes('77777')===(await(await fetch(u)).text()).includes('VERSION COUPÉE')}"
# dans la copie de la dernière version complète
GARDE = "async()=>{const v=await(await(await caches.open('ciel-1')).match('version-gardee')).text(),r=await(await caches.open('ciel-v-'+v)).match('%s');return !!r&&(await r.text()).includes('%s')}"

with sync_playwright() as p:
    nav = getattr(p, MOTEUR).launch()

    # première visite : une photo ouverte avant que le service hors ligne soit prêt, donc sans passer par lui, est gardée quand même
    lents['hors-ligne.js'] = 4
    c = nav.new_context()
    q = c.new_page()
    q.goto(ADRESSE)
    verifie('première visite : la photo arrive avant le service', q.evaluate(LIS, IMAGE1) and not q.evaluate('!!navigator.serviceWorker.controller'))
    verifie('première visite : la photo est gardée', attends(q, f"async()=>!!await(await caches.open('ciel-1')).match('{IMAGE1}')"))
    c.close()
    lents.clear()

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

    # la page change de version et un script nouveau lui devient indispensable, mais le réseau tombe en route : l'ancienne copie reste entière
    avant = {f: (SITE / f).read_text(encoding='utf-8') for f in ('index.html', 'agenda.js')}
    politique = re.compile(r'<meta http-equiv="Content-Security-Policy"[^>]*>')  # les empreintes des scripts ne valent plus pour cette page modifiée
    page = politique.sub('', avant['index.html']).replace('?v=' + v, '?v=77777').replace('<script defer src="textes.js', '<script defer src="nouveau.js?v=77777"></script><script defer src="textes.js')
    (SITE / 'index.html').write_text(page.replace('<script type="module">', '<script type="module">\nNOUVEAU;', 1), encoding='utf-8')
    (SITE / 'nouveau.js').write_text('const NOUVEAU = 1;\n', encoding='utf-8')
    ajoute('agenda.js', '\n// VERSION COUPÉE\n')
    # la page traîne, ses scripts non : l'ancienne page garde ses anciens scripts
    lents[''] = LENT
    q.goto(ADRESSE + '?essai=lent')
    verifie('page lente : ses scripts sont de la même version', q.evaluate(UNIE))
    reste = 0
    lents.clear()
    q.close()
    if MOTEUR == 'chromium':  # le téléphone est plein pendant la mise à jour
        q = c.new_page()
        s = c.new_cdp_session(q)
        s.send('Storage.overrideQuotaForOrigin', {'origin': ADRESSE.split('/ciel')[0], 'quotaSize': 1000})
        reste = None
        q.goto(ADRESSE + '?essai=plein')
        verifie('mémoire pleine : la nouvelle page s’affiche', attends(q, 'window.pret===true', 20) and q.evaluate("[...document.scripts].some(s=>s.src.includes('77777'))"))
        q.wait_for_timeout(1500)
        reste = 0
        s.send('Storage.overrideQuotaForOrigin', {'origin': ADRESSE.split('/ciel')[0]})
        q.goto(ADRESSE + '?hors-ligne=plein')
        verifie('mémoire pleine : l’ancienne copie s’ouvre encore hors ligne', attends(q, 'window.pret===true', 20) and q.evaluate(UNIE))
        q.close()
    for n in (1, 12, 30):
        q = c.new_page()
        reste = n
        try:
            q.goto(ADRESSE + f'?essai={n}', wait_until='commit')
        except Exception:  # réseau tombé avant la page
            pass
        q.wait_for_timeout(2500)
        reste = 0
        q.close()  # l'onglet se ferme aussi
        q = c.new_page()
        q.goto(ADRESSE + f'?hors-ligne={n}')
        verifie(f'mise à jour coupée après {n} demandes : la page s’ouvre hors ligne', attends(q, 'window.pret===true', 20))
        verifie(f'mise à jour coupée après {n} demandes : aucun mélange', q.evaluate(UNIE))
    verifie('les photos vues sont toujours là', q.evaluate(LIS, IMAGE2))
    reste = None
    q.on('pageerror', lambda e: verifie('erreur de la page', False, str(e)[:300]))
    for f, t in avant.items():
        (SITE / f).write_text(t, encoding='utf-8')
    scelle()
    (SITE / 'nouveau.js').unlink()

    # la page change de version : pas de mélange avec les anciens fichiers, ni maintenant, ni hors ligne
    (SITE / 'index.html').write_text((SITE / 'index.html').read_text(encoding='utf-8').replace('?v=' + v, '?v=99999'), encoding='utf-8')
    (SITE / 'index.html').write_text(politique.sub('', (SITE / 'index.html').read_text(encoding='utf-8')), encoding='utf-8')
    for f in ('espagnol.js', 'agenda.js'):
        ajoute(f, '\n// FICHIER NEUF\n')
    lents.clear()
    # d'abord un serveur en retard d'un fichier : son empreinte ne va pas, la copie attend
    neuf = (SITE / 'epoques.js').read_text(encoding='utf-8') + '\n// ÉPOQUES NEUVES\n'
    ajoute('epoques.js', '\n// ÉPOQUES NEUVES\n')
    (SITE / 'epoques.js').write_text(neuf.replace('ÉPOQUES NEUVES', 'ÉPOQUES PÉRIMÉES'), encoding='utf-8')
    q.goto(ADRESSE + '?essai=retard')
    verifie('serveur en retard : la page s’ouvre', attends(q, 'window.pret===true', 60))
    verifie('serveur en retard : le fichier est vérifié', attends(q, "async()=>!(await caches.keys()).includes('ciel-v-99999')") and 'epoques.js' in vus)
    q.wait_for_timeout(3000)
    verifie('serveur en retard : la copie d’avant reste la bonne', q.evaluate(DANS % ('version-gardee', v)))
    (SITE / 'epoques.js').write_text(neuf, encoding='utf-8')
    lents['agenda.js'] = LENT
    vus.clear()
    q.reload()
    verifie('après la mise à jour, la page s’ouvre', attends(q, 'window.pret===true', 60))
    verifie('réseau lent : jamais un fichier de l’ancienne version', q.evaluate("async()=>(await(await fetch('agenda.js?v=99999')).text()).includes('FICHIER NEUF')"))
    lents.clear()
    verifie('l’espagnol gardé suit la mise à jour', attends(q, GARDE % ('espagnol.js', 'FICHIER NEUF')))
    verifie('nouvelle copie complète', attends(q, DANS % ('version-gardee', '99999')))
    # icone-192.png : la seule que la page ne demande jamais elle-même, dans aucun des trois moteurs (Firefox demande l'icône d'Apple, WebKit le manifeste)
    verifie('ce qui a changé est téléchargé, le reste vient de la copie d’avant', 'epoques.js' in vus and 'icone-192.png' not in vus and q.evaluate(GARDE % ('epoques.js', 'ÉPOQUES NEUVES')), ' '.join(sorted(set(vus))))

    # le service change en même temps que la page : l'ancien et le nouveau font la même copie, et la vérification du second échoue.
    # La page est demandée trois fois sans faute : par l'onglet, par le nouveau service, puis par le premier qui a fini
    (SITE / 'index.html').write_text((SITE / 'index.html').read_text(encoding='utf-8').replace('?v=99999', '?v=88888'), encoding='utf-8')
    ajoute('hors-ligne.js', '\n// encore une version\n')
    lents['espagnol.js'], pages = 8, 3  # assez long pour que les deux copies se croisent
    q.goto(ADRESSE + '?essai=double')
    verifie('deux mises à jour en même temps : la copie est notée complète', attends(q, DANS % ('version-gardee', '88888')))
    q.wait_for_timeout(4000)
    verifie('deux mises à jour en même temps : la copie complète reste', q.evaluate(GARDE % ('espagnol.js', 'FICHIER NEUF')))
    lents.clear()

    pages = None
    # une mémoire abîmée après coup : toute lecture de la copie échoue, et la page s'ouvre quand même par le réseau
    sain = (SITE / 'hors-ligne.js').read_text(encoding='utf-8')
    (SITE / 'hors-ligne.js').write_text(sain + "\nself.addEventListener('message',()=>{caches.open=caches.match=()=>Promise.reject(new Error('mémoire abîmée'))})\n", encoding='utf-8')
    c2 = nav.new_context()
    o = c2.new_page()
    o.goto(ADRESSE)
    verifie('mémoire abîmée : le service est en place', attends(o, '!!navigator.serviceWorker.controller', 60))
    o.evaluate("navigator.serviceWorker.controller.postMessage('casse')")
    o.wait_for_timeout(300)
    verifie('mémoire abîmée : un fichier passe par le réseau', o.evaluate(LIS, 'agenda.js?v=88888') and o.evaluate(LIS, IMAGE1))
    o.goto(ADRESSE + '?essai=casse')
    verifie('mémoire abîmée : la page s’ouvre', attends(o, 'window.pret===true', 30))
    c2.close()
    (SITE / 'hors-ligne.js').write_text(sain, encoding='utf-8')

    # le navigateur entier est fermé pendant une mise à jour, puis rouvert sans réseau : la copie d'avant sert, et la mise à jour reprend au retour du réseau
    def passe(de, a):
        (SITE / 'index.html').write_text((SITE / 'index.html').read_text(encoding='utf-8').replace('?v=' + de, '?v=' + a), encoding='utf-8')
    profil = tempfile.mkdtemp()
    c3 = getattr(p, MOTEUR).launch_persistent_context(profil)
    o = c3.new_page()
    o.goto(ADRESSE)
    verifie('navigateur fermé : première copie', attends(o, DANS % ('version-gardee', '88888'), 60))
    passe('88888', '66666')
    ajoute('epoques.js', '\n// ÉPOQUES DE 66666\n')
    lents['epoques.js'] = 8
    vus.clear()
    o.goto(ADRESSE + '?essai=ferme')
    fin = time.monotonic() + 30
    while 'epoques.js' not in vus and time.monotonic() < fin:
        o.wait_for_timeout(100)
    verifie('navigateur fermé : la mise à jour est en cours', 'epoques.js' in vus)
    c3.close()
    reste = 0
    lents.clear()
    c3 = getattr(p, MOTEUR).launch_persistent_context(profil)
    o = c3.new_page()
    o.goto(ADRESSE + '?hors-ligne=ferme')
    verifie('navigateur rouvert hors ligne : la page d’avant s’ouvre', attends(o, 'window.pret===true', 30) and o.evaluate("[...document.scripts].some(s=>s.src.includes('v=88888'))"))
    verifie('navigateur rouvert hors ligne : la copie d’avant est toujours la bonne', o.evaluate(DANS % ('version-gardee', '88888')))
    reste = None
    o.goto(ADRESSE + '?essai=reprise')
    verifie('retour du réseau : la mise à jour reprend', attends(o, DANS % ('version-gardee', '66666'), 60) and o.evaluate(GARDE % ('epoques.js', 'ÉPOQUES DE 66666')))

    # deux onglets : l'un passe à une nouvelle version, l'autre garde la sienne, et les deux marchent sans réseau
    o.goto(ADRESSE + '?onglet=1')
    attends(o, 'window.pret===true')
    passe('66666', '55555')
    ajoute('epoques.js', '\n// ÉPOQUES DE 55555\n')
    o2 = c3.new_page()
    o2.goto(ADRESSE + '?onglet=2')
    verifie('deux onglets : le second reçoit la nouvelle version', attends(o2, DANS % ('version-gardee', '55555'), 60))
    reste = 0
    LIT = "async([v,t])=>{try{const x=await(await fetch('epoques.js?v='+v)).text();return x.includes('ÉPOQUES DE 66666')&&x.includes('ÉPOQUES DE 55555')===t}catch{return false}}"
    verifie('deux onglets, sans réseau : l’ancien garde ses fichiers', o.evaluate(LIT, ['66666', False]))
    verifie('deux onglets, sans réseau : le nouveau a les siens', o2.evaluate(LIT, ['55555', True]))
    o.goto(ADRESSE + '?onglet=1&encore')
    verifie('deux onglets, sans réseau : l’ancien se recharge dans la nouvelle version', attends(o, 'window.pret===true', 30) and o.evaluate("[...document.scripts].some(s=>s.src.includes('v=55555'))"))

    # les films ne sont pas gardés : sans réseau, la fiche s'ouvre et le dit
    o.goto(ADRESSE + '?voir=aurore-1780')
    attends(o, 'window.pret===true')
    o.locator('#card .tour button').nth(1).click()
    o.wait_for_selector('#corps video')
    o.evaluate("()=>{document.querySelector('#corps video').play().catch(()=>{})}")  # sans attendre : la promesse peut ne jamais finir
    verifie('film sans réseau : la fiche le dit', attends(o, "[...document.querySelectorAll('#corps .vue .aide')].some(x=>x.offsetParent&&x.textContent.length>20)", 15))
    c3.close()
    reste = None

    # une version ajoute un script indispensable : l'ancien service, qui ne le connaît pas, a pu finir la copie avant l'arrivée du nouveau
    profil = tempfile.mkdtemp()
    c4 = getattr(p, MOTEUR).launch_persistent_context(profil)
    a = c4.new_page()
    a.goto(ADRESSE)
    verifie('fichier ajouté : première copie', attends(a, DANS % ('version-gardee', '55555'), 60))
    passe('55555', '44444')
    index, sw = (SITE / 'index.html').read_text(encoding='utf-8'), (SITE / 'hors-ligne.js').read_text(encoding='utf-8')
    (SITE / 'index.html').write_text(index.replace('<script defer src="textes.js', '<script defer src="ajoute.js?v=44444"></script><script defer src="textes.js').replace('<script type="module">', '<script type="module">\nAJOUTE;', 1), encoding='utf-8')
    (SITE / 'ajoute.js').write_text('const AJOUTE = 1;\n', encoding='utf-8')
    (SITE / 'hors-ligne.js').write_text(sw.replace("'textes.js',", "'textes.js', 'ajoute.js',", 1), encoding='utf-8')
    (SITE / 'empreintes.json').write_text(json.dumps({**json.loads((SITE / 'empreintes.json').read_text(encoding='utf-8')), 'ajoute.js': ''}), encoding='utf-8')
    scelle()
    a.goto(ADRESSE + '?essai=ajout')
    verifie('fichier ajouté : la page s’ouvre', attends(a, 'window.pret===true', 60))
    verifie('fichier ajouté : l’ancien service finit sa copie', attends(a, DANS % ('version-gardee', '44444'), 60))
    a.wait_for_timeout(2000)
    # Chrome attend que le service se soit tu, une quarantaine de secondes, pour chercher le nouveau ; sous un outil d'essai il ne se tait jamais
    a.evaluate('async()=>{await(await navigator.serviceWorker.getRegistration()).update()}')
    verifie('fichier ajouté : il entre dans la copie', attends(a, GARDE % ('ajoute.js', 'AJOUTE'), 30))
    # navigateur fermé puis rouvert : piloté par Playwright, Chromium bloque toute page ouverte tant que le nouveau service attend derrière l'ancien ; seul, il ne le fait pas
    c4.close()
    reste = 0
    c4 = getattr(p, MOTEUR).launch_persistent_context(profil)
    a = c4.new_page()
    a.goto(ADRESSE + '?hors-ligne=ajout')
    verifie('fichier ajouté : la page s’ouvre sans réseau', attends(a, 'window.pret===true', 30) and a.evaluate("[...document.scripts].some(s=>s.src.includes('v=44444'))"))
    c4.close()
    reste = None

    serveur.shutdown()
    serveur.server_close()
    q.goto(ADRESSE + '?lang=es')
    verifie('hors ligne, la page s’ouvre', attends(q, 'window.pret===true', 60))
    verifie('hors ligne, en espagnol', q.evaluate('document.documentElement.lang') == 'es')
    copies = q.evaluate("async()=>(await caches.keys()).filter(n=>n.startsWith('ciel-')).sort().join(' ')")
    verifie('restent les photos, la version complète et celle d’avant', set(copies.split()) == {'ciel-1', 'ciel-v-99999', 'ciel-v-88888'}, copies)
    verifie('hors ligne, une image déjà vue', q.evaluate(LIS, IMAGE2))
    nav.close()

print(f'{MOTEUR} hors ligne : {bons} vérifications bonnes, {len(defauts)} défaut(s)')
sys.exit(bool(defauts))
