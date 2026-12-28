"""Banc d'essai : ouvre la page dans un vrai navigateur et vérifie qu'elle tient debout.
Usage : python3 outils/essais.py [chromium|firefox|webkit]   (pip install playwright, puis playwright install)
Sort en erreur au premier défaut trouvé, après avoir tout essayé. SPDX-License-Identifier: MIT"""
import datetime, functools, http.server, json, os, pathlib, random, re, sys, threading, time
from playwright.sync_api import sync_playwright

ICI = pathlib.Path(__file__).resolve().parent.parent
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
GESTES = int(os.environ.get('GESTES', '400'))
GRAINE = int(os.environ.get('GRAINE', time.time()))
defauts, bons = [], 0


class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


serveur = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(ICI)))
threading.Thread(target=serveur.serve_forever, daemon=True).start()
ADRESSE = f'http://127.0.0.1:{serveur.server_address[1]}/'


def verifie(nom, vrai, detail=''):
    global bons
    if vrai:
        bons += 1
    else:
        defauts.append(f'{nom} {detail}'.strip())
        print('DÉFAUT', nom, detail, flush=True)


# celle de Playwright passe par « eval », que la politique de sécurité de la page interdit, comme il se doit
def attends(q, expression, arg=None, timeout=30000):
    fin = time.monotonic() + timeout / 1000
    while True:
        try:
            if q.evaluate(expression, arg):
                return
        except Exception as e:  # la page change d'adresse : on attend la suivante
            if 'context' not in str(e) and 'navigat' not in str(e):
                raise
        if time.monotonic() > fin:
            raise TimeoutError(f'{expression[:120]} : toujours faux après {timeout} ms')
        q.wait_for_timeout(50)


with sync_playwright() as p:
    options = {'args': ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']} if MOTEUR == 'chromium' else {}
    nav = getattr(p, MOTEUR).launch(**options)
    print(MOTEUR, nav.version, 'graine', GRAINE, flush=True)

    # Firefox 155 : toucher deux fois un film qui charge, avec ses boutons à lui, laisse ce message dans la console. Défaut du navigateur, absent de Firefox 162
    # (reproduit le 27/12/2026) : le message n'est donc excusé que dans la version 155. La page ne lance jamais un film elle-même, ce qui est vérifié ici :
    # il ne peut pas venir d'elle. Un film vraiment absent ou illisible a un autre message, qui reste une erreur, et la fiche le dit
    verifie('la page ne lance aucun film', not any(re.search(r'\.play\s*\??\.?\(', f.read_text('utf-8')) for f in [ICI / 'index.html', *ICI.glob('*.js')]))
    FILM_COUPE = lambda m: MOTEUR == 'firefox' and nav.version.startswith('155.') and 'The fetching process for the media resource was aborted' in m
    def ouvre(suite='', largeur=390, hauteur=800, avant=None):
        c = nav.new_context(viewport={'width': largeur, 'height': hauteur}, service_workers='block', timezone_id='Europe/Paris', accept_downloads=True)
        q = c.new_page()
        q.on('pageerror', lambda e: None if FILM_COUPE(str(e)) else verifie('erreur de la page', False, f'{suite} {e} {(e.stack or "")[:300]}'))
        q.on('console', lambda m: verifie('politique de sécurité', False, m.text[:300]) if re.search('Content.Security.Policy', m.text) else None)
        q.on('request', lambda r: verifie('adresse extérieure', False, r.url) if not r.url.startswith((ADRESSE, 'data:', 'blob:')) else None)
        q.on('response', lambda r: verifie('fichier absent', False, r.url) if r.status >= 400 else None)
        if avant:
            avant(q)
        q.goto(ADRESSE + suite)
        attends(q, 'window.pret===true', timeout=60000)
        q.wait_for_timeout(1500)
        return c, q

    clic = lambda q, s: q.evaluate('s=>document.querySelector(s).click()', s)

    # la politique de sécurité : aucun autre site ne peut être appelé, aucun script glissé dans la page ne s'exécute
    c = nav.new_context(service_workers='block')
    q = c.new_page()
    demandes = []
    q.on('request', lambda r: demandes.append(r.url.split('?')[0][len(ADRESSE):]))
    q.goto(ADRESSE)
    attends(q, 'window.pret===true', timeout=60000)
    q.wait_for_timeout(1500)
    doubles = sorted({u for u in demandes if demandes.count(u) > 1})
    verifie('chaque fichier n’est demandé qu’une fois', 'etoiles.json' in demandes and not doubles, str(doubles))
    partis = []
    q.on('requestfinished', lambda r: partis.append(r.url) if 'localhost' in r.url else None)
    verifie('un autre site est refusé', q.evaluate(f"fetch('http://localhost:{serveur.server_address[1]}/lieux.js',{{mode:'no-cors'}}).then(()=>false,()=>true)") and not partis, str(partis))
    verifie('un script glissé dans la page ne s’exécute pas', q.evaluate('''()=>{const s=document.createElement('script');s.textContent='window.intrus=1';document.body.append(s);
        const d=document.createElement('div');d.innerHTML='<img src="absent.png" onerror="window.intrus=2">';document.body.append(d);return new Promise(r=>setTimeout(()=>r(!window.intrus),1500))}'''))
    c.close()

    # même chose pour les styles : ceux de la page passent, un style glissé dans un texte est refusé. Page à part : le refus s'écrit dans la console, que « ouvre » surveille
    c = nav.new_context(service_workers='block')
    q = c.new_page()
    q.goto(ADRESSE)
    attends(q, 'window.pret===true', timeout=60000)
    verifie('un style glissé dans la page est refusé', q.evaluate('''()=>{const d=document.createElement('div');d.innerHTML='<i style="position:fixed">a</i><style>#card{opacity:.123}</style>';document.body.append(d);
        const r=getComputedStyle(d.firstChild).position==='static'&&getComputedStyle(document.querySelector('#card')).opacity==='1';d.remove();return r}'''))
    c.close()

    # le ciel décrit en mots, et parcouru au clavier : la description suit la vue, Entrée choisit l'astre du centre, une croix le montre
    for l, mots in (('fr', ('Tu regardes', 'Dans le ciel : ', 'Au centre : ', 'Sirius')), ('en', ('The view points', 'In the sky: ', 'At the centre: ', 'Sirius')), ('es', ('Estás mirando', 'En el cielo: ', 'En el centro: ', 'Sirio'))):
        c, q = ouvre(f'?lang={l}#narbonne-2027-02-14-2200')
        t = q.inner_text('#vue')
        verifie('le ciel est décrit', t.startswith(mots[0]) and mots[1] in t and mots[3] in t and t.count(';') >= 4, l + ' ' + t[:200])
        verifie('la description est liée au ciel', q.evaluate("document.getElementById('sky').getAttribute('aria-describedby')==='vue'&&document.getElementById('vue').getBoundingClientRect().width<=1"), l)
        q.evaluate("n=>{const c=document.getElementById('cherche');c.value=n;c.oninput();document.querySelector('#trouve button').click()}", mots[3])
        q.wait_for_timeout(1500)
        q.focus('#sky')
        q.keyboard.press('ArrowUp')
        q.keyboard.press('+')
        q.wait_for_timeout(1200)
        q.keyboard.press('ArrowDown')
        q.wait_for_timeout(1200)
        verifie('l’astre du centre est annoncé', mots[2] + mots[3] in q.inner_text('#dit'), l + ' ' + q.inner_text('#dit'))
        avant = q.inner_text('#dit')
        q.click('#dirs button[data-a="180"]')
        q.wait_for_timeout(1500)
        dit = q.inner_text('#dit')
        verifie('un bouton de direction dit où l’on regarde, sans parler du clavier', dit != avant and dit.startswith(mots[0]) and dit.split('.')[0] in q.inner_text('#vue') and not re.search('Entrée|Enter|Intro', dit), l + ' ' + dit)
        q.evaluate("document.querySelector('#trouve button').click()")
        q.wait_for_timeout(1500)
        q.focus('#sky')
        q.keyboard.press('ArrowUp')
        q.keyboard.press('ArrowDown')
        q.wait_for_timeout(1200)
        q.keyboard.press('Enter')
        q.wait_for_timeout(500)
        verifie('Entrée choisit l’astre du centre', q.inner_text('#card').startswith(mots[3] + '.'), l + ' ' + q.inner_text('#card')[:80])
        CROIX = "(()=>{const c=document.getElementById('sky'),d=c.width/c.clientWidth,p=c.getContext('2d').getImageData(Math.round((c.clientWidth/2-10)*d),Math.round(c.clientHeight/2*d)-1,1,3).data;return[0,4,8].some(i=>p[i]>150&&p[i+1]>150)})()"
        for _ in range(12):
            q.keyboard.press('ArrowUp')
        q.wait_for_timeout(500)
        verifie('la croix du clavier', q.evaluate(CROIX), l)
        q.focus('#play')
        q.wait_for_timeout(500)
        verifie('la croix s’efface', not q.evaluate(CROIX), l)
        c.close()

    # la finesse du ciel sur un écran à deux pixels par point : réduite si les images traînent pendant un mouvement, entière au repos, et jamais réduite sans raison
    c = nav.new_context(viewport={'width': 360, 'height': 740}, device_scale_factor=2, service_workers='block', timezone_id='Europe/Paris')
    q = c.new_page()
    q.goto(ADRESSE + '#narbonne-2027-02-14-2200')
    attends(q, 'window.pret===true&&performance.now()>6500', timeout=60000)
    FINESSE = "(()=>{const c=document.getElementById('sky'),o=document.getElementById('orb');return c.width===o.width?c.width/c.clientWidth:-1})()"
    verifie('ciel net au départ', q.evaluate(FINESSE) == 2, str(q.evaluate(FINESSE)))
    q.evaluate("()=>{const f=()=>{const t=performance.now();while(performance.now()-t<90);window.freine=requestAnimationFrame(f)};f();document.getElementById('play').click()}")
    q.wait_for_timeout(5000)
    verifie('ciel allégé quand les images traînent', q.evaluate(FINESSE) == 1, str(q.evaluate(FINESSE)))
    q.evaluate("()=>{cancelAnimationFrame(window.freine);document.getElementById('play').click()}")
    q.wait_for_timeout(1500)
    verifie('ciel de nouveau net au repos', q.evaluate(FINESSE) == 2, str(q.evaluate(FINESSE)))
    c.close()

    # 1. les trois langues : accueil, menu, événements, agenda
    for l in ('fr', 'en', 'es'):
        c, q = ouvre('?lang=' + l)
        attends(q, "document.querySelector('#card b')?.nextSibling.data.length>40", timeout=20000)
        verifie('la soirée en une phrase', any(q.inner_text('#card').startswith(x) for x in ('Ce soir', 'Tonight', 'Esta noche', 'Nuit du', 'Night of', 'Noche del')), l)
        verifie('langue', q.evaluate('document.documentElement.lang') == l, l)
        verifie('titre', len(q.inner_text('#title')) > 5, l)
        clic(q, '#more')
        q.wait_for_timeout(3000)
        verifie('menu', q.locator('.l').count() > 12, l)
        # les événements : rangés par rubriques fermées, le prochain restant visible, un « + » pour déplier, un bouton d'agenda partout
        verifie('rubriques fermées', q.locator('#best .rub').count() >= 4 and q.locator('#dlg .rub[open]').count() == 0 and q.locator('#best .l:visible').count() == 0, l)
        verifie('prochain rendez-vous visible', q.locator('#proch .l:visible').count() == 1 and q.locator('#proch .cal:visible').count() == 1, l)
        verifie('agenda à chaque événement', q.evaluate("[...document.querySelectorAll('#best .l')].every(b=>b.parentNode.querySelector('.cal'))"), l)
        q.locator('#best .rub summary').first.click()
        verifie('rubrique dépliée', q.locator('#best .rub').first.locator('.l:visible').count() >= 1 and q.evaluate("getComputedStyle(document.querySelector('#best summary'),'::before').content") == '"−"' and q.evaluate("document.querySelector('#best summary').getBoundingClientRect().height") >= 44, l)
        q.locator('#best .rub summary').first.click()
        verifie('rubrique repliée', q.locator('#best .l:visible').count() == 0, l)
        q.evaluate("document.querySelector('.cal').click()")
        with q.expect_download() as d:
            clic(q, '#agc a[download]')
        t = pathlib.Path(d.value.path()).read_bytes()
        verifie('fichier d\'agenda', t.startswith(b'BEGIN:VCALENDAR\r\n') and t.endswith(b'END:VCALENDAR\r\n') and max(map(len, t.split(b'\r\n'))) <= 75 and re.search(rb'DTSTART:\d{8}T\d{6}Z', t), l)
        verifie('lien Google', 'action=TEMPLATE' in q.evaluate("document.querySelector('#agc a').href"), l)
        clic(q, '#agclose')
        clic(q, '#photo')
        for forme, (large, haut) in enumerate(((1080, 1920), (1080, 1350), (1080, 1080), (1600, 900))):
            q.locator('#corps [role=group] button').nth(forme).click()
            attends(q, f"(i=>i.naturalWidth==={large}&&i.naturalHeight==={haut})(document.querySelector('.apercu img'))", timeout=20000)
        with q.expect_download(timeout=20000) as d:
            q.locator('#corps .acts').nth(1).locator('button:visible').first.click() if MOTEUR == 'chromium' else q.locator('#corps .acts').nth(1).locator('button:visible').nth(-2).click()
        verifie('image à partager', pathlib.Path(d.value.path()).read_bytes()[:3] == b'\xff\xd8\xff', l)
        clic(q, '#hclose')
        clic(q, '#fus')
        q.wait_for_timeout(1500)
        verifie('événements', q.locator('dialog[open]').count() == 1, l)
        verifie('événements par rubriques', q.locator('#corps .rub').count() >= 5 and q.locator('#corps .rub[open]').count() == 0 and q.locator('#corps > .tirs > li:visible').count() == 1 and len(q.inner_text('#corps')) < 2500, l)
        # les photos, les fusées et l'éphéméride
        verifie('fusées', q.evaluate("[...document.querySelectorAll('#corps .liste .l')].length>=FUSEES.length"), l)
        q.goto(ADRESSE + '?lang=' + l + '&voir=jour#narbonne-2026-12-24-2100')
        q.wait_for_selector('#corps figure img')
        verifie('ce jour-là', q.locator('#corps h2').count() == 3 and q.evaluate("(async()=>{const i=document.querySelector('#corps img');await i.decode();return i.naturalWidth})()") > 300, l)
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), str(q.evaluate('[...(window.manques||[])]'))[:300])
        c.close()

    # les nuages : couvert, dégagé, prévision trop vieille ; les vraies prévisions changent, celles-ci non
    base = json.loads((ICI / 'nuages.json').read_text('utf-8'))
    verifie('nuages : un lieu, une prévision', set(base['villes']) == set(re.findall(r"^    \['([a-z0-9-]+)'", (ICI / 'lieux.js').read_text('utf-8'), re.M)))
    for l, part, age, attendu in (('fr', 100, 6, 'Ciel couvert'), ('en', 0, 6, 'Clear sky'), ('es', 100, 40, 'Con cielo despejado')):
        t = datetime.datetime.now(datetime.timezone.utc).replace(hour=10, minute=0, second=0, microsecond=0)  # le matin : « ce soir » est la nuit qui vient
        faux = json.dumps({'passe': f'{t - datetime.timedelta(hours=age):%Y-%m-%dT%H:%MZ}', 'debut': f'{t:%Y-%m-%dT%H:%MZ}', 'pas': 3, 'villes': {v: [part] * 20 for v in base['villes']}})
        c, q = ouvre('?lang=' + l, avant=lambda q: (q.clock.install(time=t), q.route('**/nuages.json*', lambda r: r.fulfill(body=faux, content_type='application/json'))))
        q.wait_for_timeout(3500)
        verifie('nuages dans la phrase', attendu in q.inner_text('#card'), l + ' ' + q.inner_text('#card')[-90:])
        verifie('ce soir, le matin', f'{t.day}' in q.inner_text('#night') and q.inner_text('#card').startswith(('Ce soir', 'Tonight', 'Esta noche')), l + ' ' + q.inner_text('#night'))
        vu = q.locator('#nuages').is_visible()
        verifie('bouton des nuages', vu == (age < 36), l)
        if vu:
            clic(q, '#nuages')
            verifie('nuages heure par heure', q.locator('.nuages li').count() >= 4 and 'NOAA' in q.inner_text('#corps'), l)
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' nuages')
        c.close()

    # la semaine, les aurores, la comète, les rapprochements et les comptes à rebours : horloge et données fixes
    t = datetime.datetime(2027, 1, 14, 10, tzinfo=datetime.timezone.utc)
    iso = lambda d: f'{d:%Y-%m-%dT%H:%MZ}'
    semaine = [100] * 12 + [0] * 8 + [80] * 18  # couvert ce soir, dégagé le lendemain
    fauxN = json.dumps({'passe': iso(t - datetime.timedelta(hours=4)), 'debut': iso(t), 'pas': 3, 'nombre': 20, 'pas2': 6, 'villes': {v: semaine for v in base['villes']}})
    fauxA = lambda kp, age: json.dumps({'source': 'NOAA SWPC', 'releve': iso(t - datetime.timedelta(hours=age)), 'pas': 3, 'kp': [[iso(t + datetime.timedelta(hours=3 * k - 1)), kp] for k in range(24)]})
    for l, lieu, kp, age, possible, demain in (('fr', 'narbonne', 4, 0, False, 'Mieux vaut'), ('en', 'tromso', 4, 0, True, 'Better wait'), ('es', 'paris', 8.7, 35, True, 'Mejor esperar'),
                                                ('fr', 'tromso', 8, 37, False, 'Mieux vaut')):  # la dernière : forte, mais prévue il y a plus d'un jour et demi
        def prepare(q):
            q.clock.install(time=t)
            q.route('**/nuages.json*', lambda r: r.fulfill(body=fauxN, content_type='application/json'))
            q.route('**/aurores.json*', lambda r: r.fulfill(body=fauxA(kp, age), content_type='application/json'))
        c, q = ouvre('?lang=' + l, avant=prepare)
        if lieu != 'narbonne':  # la ville déjà choisie
            q.evaluate("v=>{const s=document.querySelector('#place');s.value=v;s.dispatchEvent(new Event('change'))}", lieu)
        q.wait_for_timeout(3500)
        phrase = q.inner_text('#card')
        verifie('une meilleure nuit que ce soir', demain in phrase, l + ' ' + phrase[-120:])
        verifie('aurore dans la phrase', ('auror' in phrase) == possible, l + ' ' + phrase[-200:])
        verifie('bouton des aurores', q.locator('#aurores').is_visible() == possible, l)
        clic(q, '#nuages')
        verifie('les sept soirées', q.locator('#corps .liste button').count() >= 6 and q.locator('#corps .mieux').count() == 1, l)
        q.keyboard.press('Escape')
        if possible:
            clic(q, '#aurores')
            verifie('aurores heure par heure', q.locator('.aur li').count() >= 3 and 'NOAA' in q.inner_text('#corps'), l)
            # une ville de la prévision mène à son ciel, à l'heure la plus favorable, puis on revient chez soi
            chez, V = q.inner_text('#title'), q.locator('#corps .lieux button')
            verifie('aurores : des villes à toucher', V.count() >= 1, l)
            ville = V.first.inner_text()
            V.first.click()
            q.wait_for_timeout(1200)
            verifie('aurores : le ciel de la ville', ville in q.inner_text('#title') and not q.locator('#hist').is_visible() and bool(re.search('auror', q.inner_text('#card'), re.I)), l + ' ' + ville + ' ' + q.inner_text('#title'))
            q.locator('#card .duo2 button').last.click()
            q.wait_for_timeout(1200)
            verifie('aurores : retour de la ville', q.inner_text('#title') == chez, l + ' ' + chez + ' ' + q.inner_text('#title'))
        clic(q, '#fus')
        q.wait_for_timeout(1500)
        e = q.text_content('#corps')
        verifie('le ciel à venir', 'Encke' in e and '2027' in e and bool(re.search(r'\d\s?%', e)) and '°' in e, l + ' ' + e[:300])
        verifie('compte à rebours', q.locator('#corps .reb').count() >= 3 and all(x.strip() for x in q.locator('#corps .reb').all_text_contents()), l)
        q.evaluate("[...document.querySelectorAll('#corps li')].find(e=>/Encke/.test(e.textContent)).querySelector('button').click()")
        q.wait_for_timeout(1500)
        verifie('la comète se montre', 'Encke' in q.inner_text('#card'), l + ' ' + q.inner_text('#card')[:120])
        for k in range(12):  # chaque nuit à ne pas manquer s'ouvre, étoiles et comète comprises
            clic(q, '#more')
            attends(q, "document.querySelectorAll('#best .l').length>3", timeout=20000)
            q.evaluate("k=>{const L=document.querySelectorAll('#best .l');L[k%L.length].click()}", k)
            q.wait_for_timeout(250)
            q.keyboard.press('Escape')
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' ciel à venir')
        c.close()
    # une très forte tempête sous le seuil de Narbonne : la page le dit, sans promettre ; pas pour une tempête moyenne, ni sous les tropiques
    for l, lieu, kp, dit in (('fr', 'narbonne', 8.3, 'une tempête peut dépasser'), ('en', 'narbonne', 8, 'a storm can exceed'), ('es', 'narbonne', 7.7, 'puede superar'), ('fr', 'narbonne', 7.3, ''), ('fr', 'dakar', 8.3, '')):
        def orage(q):
            q.clock.install(time=t)
            q.route('**/aurores.json*', lambda r: r.fulfill(body=fauxA(kp, 0), content_type='application/json'))
        c, q = ouvre('?voir=aurores&lang=' + l + '#' + lieu + '-2027-01-14-2200', 320, 640, avant=orage)
        q.wait_for_selector('#corps .rub', timeout=20000)
        g = q.locator('#corps .guet').all_text_contents()
        verifie('aurores : la tempête à guetter', (len(g) == 1 and dit in g[0]) if dit else not g, f'{l} {lieu} {kp} {g}')
        c.close()
    # la page des aurores : hier, aujourd'hui, demain ; elle s'ouvre aussi sans prévision, et n'annonce aucune date
    for l, panne in (('fr', False), ('en', True), ('es', False)):
        c, q = ouvre('?voir=aurores&lang=' + l, 320, 640, avant=lambda q: q.route('**/aurores.json*', lambda r: r.abort()) if panne else None)
        q.wait_for_selector('#corps .rub', timeout=20000)
        n = q.evaluate('LUEURS.histoires.length')
        verifie('aurores : la page', n >= 10 and q.locator('#corps .rub').count() == n + 9 and q.locator('#corps .rub[open]').count() == 0 and (not panne or q.locator('.aur li').count() == 0), l)
        verifie('aurores : sources partout', q.locator('#corps .rub > .sources').count() == n + 9 and q.evaluate("[...document.querySelectorAll('#corps .sources a')].every(a=>a.href.startsWith('https://')&&a.rel.includes('noopener'))"), l)
        verifie('aurores : aucune image avant de déplier', q.evaluate("performance.getEntriesByType('resource').filter(r=>/images\\/(film-)?aurore-/.test(r.name)).length") == 0, l)
        q.evaluate("document.querySelectorAll('#corps .rub').forEach(d=>d.open=true)")
        q.wait_for_timeout(1500)
        verifie('aurores : images', q.evaluate("(async()=>{const L=[...document.querySelectorAll('#corps figure img')];await Promise.all(L.map(i=>(i.loading='eager',i.decode())));return L.length>=9&&L.every(i=>i.naturalWidth===+i.getAttribute('width')&&i.naturalHeight===+i.getAttribute('height')&&i.alt.length>20)})()"), l)
        verifie('aurores : films', q.evaluate("[...document.querySelectorAll('#corps video')].length===6&&[...document.querySelectorAll('#corps video')].every(v=>v.muted&&v.preload==='none'&&v.poster.includes('film-aurore-'))"), l)
        verifie('aurores : vers le puits', q.locator('#corps a[href="https://torvast.github.io/puits-de-mimir/' + ('' if l == 'fr' else '?lang=' + l) + '#aurores"]').count() == 1, l)
        verifie('aurores : tient en largeur', q.evaluate("document.getElementById('hist').scrollWidth<=document.getElementById('hist').clientWidth"), l)
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' aurores')
        c.close()
    # une grande aurore dans le ciel : à son endroit et à son heure, dite « évocation », avec ses photos et un retour
    for l, evoque, films in (('fr', 'évocation', 1), ('en', 'evocation', 1), ('es', 'evocación', 1)):
        c, q = ouvre('?voir=aurores&lang=' + l + '#narbonne', 320, 640)
        q.wait_for_selector('#corps .rub', timeout=20000)
        nb = q.evaluate('LUEURS.histoires.length')
        verifie('aurores : un bouton par histoire', q.locator('#corps .rub .acts .fort').count() == nb and q.evaluate("LUEURS.histoires.every(h=>h.ciel&&h.ciel.fr&&h.ciel.en&&(typeof h.ciel.lieu!=='string'||LIEUX.flat().some(x=>x[0]===h.ciel.lieu)))"), l)
        i = q.evaluate("LUEURS.histoires.findIndex(h=>h.id==='1780')")
        q.locator('#corps .rub:has(.acts .fort)').nth(i).locator('summary').first.click()
        q.locator('#corps .acts .fort').nth(i).click()
        q.wait_for_timeout(1200)
        verifie('aurore de 1780 dans le ciel', not q.locator('#hist').is_visible() and '1780' in q.inner_text('#clock') and bool(re.search('(8|20).{1,3}43', q.inner_text('#clock'))) and evoque in q.inner_text('#card'), l + ' ' + q.inner_text('#clock') + ' ' + q.inner_text('#card')[:200])
        verifie('aurore : le ciel garde sa place sur un petit écran', q.evaluate("document.getElementById('sky').clientHeight") >= 160, l)
        # le voile est vraiment dessiné : du vert ou du rouge, là où le ciel est bleu nuit
        verifie('aurore de 1780 : le voile', q.evaluate("(()=>{const c=document.getElementById('sky'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=16)if(d[i+1]>d[i+2]+12||d[i]>d[i+2]+25&&d[i]>d[i+1]+35)n++;return n/(d.length/16)})()") > .02, l)
        # un seul bouton « Aurore » : une flèche de chaque côté, sa fiche au milieu, tout sur une ligne et sous le doigt
        tour = q.evaluate("[...document.querySelectorAll('#card .tour button')].map(b=>{const r=b.getBoundingClientRect();return[r.width,r.height,r.top,r.left,r.right,b.ariaLabel||b.textContent]})")
        verifie('aurore : flèches larges et nommées', len(tour) == 3 and all(b[0] >= 44 and b[1] >= 44 and b[2] == tour[0][2] and b[3] >= 0 and b[4] <= 320 and len(b[5]) > 8 for b in tour), l + str(tour))
        q.locator('#card .tour button').nth(1).click()
        q.wait_for_selector('#corps .sources', timeout=8000)
        # « Fermer » garde sa largeur, même à côté d'un très long titre
        verifie('le mot « Fermer » tient dans son bouton', q.evaluate("(()=>{const t=document.getElementById('ht'),v=t.textContent;t.textContent='Aurore boréale '.repeat(6);const b=document.getElementById('hclose'),r=document.createRange();r.selectNodeContents(b);const m=r.getBoundingClientRect(),c=b.getBoundingClientRect();t.textContent=v;return Math.min(m.left-c.left,c.right-m.right)})()") >= 8, l)
        verifie('aurore de 1780 : film et sources', q.locator('#corps video').count() == films and q.locator('#corps .sources').count() == 1 and q.evaluate("document.getElementById('hist').scrollWidth<=document.getElementById('hist').clientWidth"), l)
        q.keyboard.press('Escape')
        q.locator('#card .tour button').last.focus()
        q.keyboard.press('Enter')
        q.wait_for_timeout(1200)
        verifie('aurore suivante', '1859' in q.inner_text('#clock') and 'York' in q.inner_text('#title'), l + ' ' + q.inner_text('#clock'))
        verifie('aurore suivante : le clavier reste sur la flèche', q.evaluate("document.activeElement.dataset.va") == '1', l)
        q.locator('#card .tour button').first.click()
        q.wait_for_timeout(1200)
        verifie('aurore précédente', '1780' in q.inner_text('#clock'), l + ' ' + q.inner_text('#clock'))
        q.locator('#card .duo2 button').last.click()
        q.wait_for_timeout(1200)
        verifie('aurore : retour chez soi', bool(re.search('Narbonn?[ea]', q.inner_text('#title'))) and '1859' not in q.inner_text('#clock') and evoque not in q.inner_text('#card'), l + ' ' + q.inner_text('#title') + q.inner_text('#clock'))
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' aurore dans le ciel')
        c.close()
    # un film introuvable, ou abîmé, le dit au lieu de rester noir
    for nom, rep in (('introuvable', {'status': 404}), ('abîmé', {'status': 200, 'content_type': 'video/webm', 'body': b'rien de lisible' * 40})):
        c = nav.new_context(viewport={'width': 390, 'height': 800}, service_workers='block', timezone_id='Europe/Paris')
        q = c.new_page()
        q.route(re.compile(r'\.(webm|mp4)(\?|$)'), lambda r, _, rep=rep: r.fulfill(**rep))
        q.goto(ADRESSE + '?voir=aurore-1780')
        attends(q, 'window.pret===true')
        q.locator('#card .tour button').nth(1).click()
        q.wait_for_selector('#corps video')
        q.evaluate("()=>{document.querySelector('#corps video').play().catch(()=>{})}")
        attends(q, "[...document.querySelectorAll('#corps .vue .aide')].some(x=>x.offsetParent)", timeout=8000)
        verifie(f'film {nom} : la fiche le dit', q.locator('#corps .vue .aide').count() == 1, str(q.locator('#corps .vue').first.inner_text()))
        c.close()
    # chaque aurore s'ouvre par son lien, un lieu hors de la liste compris, et le voile s'en va quand on change de nuit
    c, q = ouvre('?voir=aurore-1872')
    q.wait_for_timeout(1500)
    verifie('aurore de Bombay par son lien', 'Bombay' in q.inner_text('#title') and '1872' in q.inner_text('#clock') and not q.locator('#well').is_visible(), q.inner_text('#title'))
    q.locator('#next').click()
    q.wait_for_timeout(1200)
    verifie('aurore : une seule nuit', 'évocation' not in q.inner_text('#card'), q.inner_text('#card')[:200])
    c.close()
    # les aurores des planètes : le bouton de la carte du ciel mène à leur partie de la fiche, avec ses images, ses films et ses sources
    for l, mot in (('fr', 'Ses aurores'), ('en', 'Its auroras'), ('es', 'Sus auroras')):
        for b in ('Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune') if l == 'fr' else ('Mars', 'Venus'):
            c, q = ouvre('?voir=' + b + '&lang=' + l, 320, 640)
            attends(q, "document.querySelectorAll('#card .duo2 button').length>1")
            q.locator('#card .duo2 button', has_text=mot).click()
            q.wait_for_selector('#ses', timeout=8000)
            q.wait_for_timeout(400)
            verifie('aurores des planètes : la partie est en vue', mot in q.inner_text('#ses') and q.evaluate("(()=>{const h=document.getElementById('hist').getBoundingClientRect(),s=document.getElementById('ses').getBoundingClientRect();return s.top>=h.top-2&&s.top<h.top+h.height/2&&document.activeElement.id==='ses'})()"), l + ' ' + b)
            verifie('aurores des planètes : images et films', q.evaluate("(async b=>{const p=LUEURS.planetes.find(x=>x.id===b),s=document.getElementById('ses');for(const f of[...(p.films||[]),...(p.photos||[])]){const e=[...document.querySelectorAll('#corps img,#corps video')].find(x=>(x.poster||x.src).includes('/'+f[0]+'.webp'));if(!e||!(s.compareDocumentPosition(e)&4))return false;const i=new Image();i.src='images/'+f[0]+'.webp';await i.decode();if(i.naturalWidth!==f[1]||i.naturalHeight!==f[2])return false}return true})('" + b + "')"), l + ' ' + b)
            verifie('aurores des planètes : sources', q.locator('#corps .sources').count() == 2 and q.evaluate("SOURCES.PAGES['aurore-" + b + "'].length") >= 2 and q.evaluate("document.getElementById('hist').scrollWidth<=document.getElementById('hist').clientWidth") and not q.evaluate('[...(window.manques||[])]'), l + ' ' + b)
            c.close()
    c, q = ouvre('?voir=Encke')
    verifie('lien direct vers la comète', 'Encke' in q.inner_text('body'))
    c.close()

    # les sondes lointaines : positions du JPL, compteurs en direct, fiche, ciel, et rien hors des dates calculées
    JPL = [('Voyager 1', '2020-01-01', (-29.05539129728806, -142.4398490629171, 30.86710589247494)), ('Voyager 2', '2035-01-01', (47.38119836312744, -69.01847560228629, -149.1267508497771)), ('Pioneer 10', '2050-01-01', (30.24192450217353, 175.7656004572576, 87.46022908059771)), ('Pioneer 11', '2035-01-01', (36.28351266033157, -131.4630883541244, -21.63813603463892)), ('New Horizons', '2030-01-01', (24.65402678765467, -66.89555479154917, -26.14039449916141)), ('Roadster', '2025-01-01', (1.467439215, -1.84954823, -.7994506082))]
    noel = datetime.datetime(2026, 12, 25, 1, tzinfo=datetime.timezone.utc)
    for l, titre, parle, bonjour in (('fr', 'Sondes lointaines', 'Elle parle encore', 'disait bonjour'), ('en', 'Distant probes', 'It is still talking', 'said hello'), ('es', 'Sondas lejanas', 'Sigue hablando', 'saludáramos')):
        c, q = ouvre('?lang=' + l + '&voir=sondes', avant=lambda q: q.clock.install(time=noel))
        q.wait_for_selector('#corps .compteur')
        if l == 'fr':
            for id, jour, p in JPL:
                e = q.evaluate("([id,j,p])=>{const o=voyageurs.ou(Astronomy,id,new Date(j+'T00:00:00Z')),D=Math.hypot(...p);return[Math.abs(o.d/D-1),Math.hypot(...o.v.map((x,i)=>x-p[i]/D))]}", [id, jour, p])
                verifie('position d’après le JPL', e[0] < 1e-4 and e[1] < 2e-4, f'{id} {e}')
        verifie('panneau des sondes', q.inner_text('#ht') == titre and q.locator('#corps .compteur').count() == 6 and q.inner_text('#corps').count(parle) == 3 and q.locator('#corps svg circle').count() == 8, l)
        lu = lambda: int(re.sub(r'\D', '', q.locator('#corps .compteur').first.inner_text()))
        a = lu(); q.clock.run_for(5000); b = lu()
        verifie('compteur en direct', 25.9e9 < a < 26e9 and 20 < b - a < 100, f'{l} {a} {b}')
        q.locator('#corps .acts button').nth(1).click()
        verifie('fiche de Voyager 1', bonjour in q.inner_text('#corps') and q.locator('#corps .sources').count() == 1 and q.locator('#corps .tourne').count() == 1, l)
        verifie('panneau dans l’écran', q.evaluate("document.getElementById('hist').scrollWidth<=document.getElementById('hist').clientWidth+1"), l)
        attends(q, "[...document.querySelectorAll('#corps figure img')].every(i=>i.complete&&i.naturalWidth)", timeout=20000)
        verifie('films prêts, rien de chargé d’avance', q.evaluate("[...document.querySelectorAll('#corps video')].map(v=>v.readyState+v.preload+v.muted+v.playsInline).join()") == ','.join(['0nonetruetrue'] * 3), l)
        if l == 'fr':
            q.evaluate("document.querySelector('#corps video').play()")
            attends(q, "document.querySelector('#corps video').videoWidth===640", timeout=20000)
            verifie('le film joue', q.evaluate("!document.querySelector('#corps video').paused"))
            M = q.evaluate("voyageurs.LISTE.flatMap(id=>[...RECITS[id].photos.map(p=>[p[0],p[1],p[2],p[3],p[4],p[5],'webp']),...(RECITS[id].films||[]).flatMap(p=>['webp','webm','mp4'].map(x=>[p[0],p[1],p[2],p[3],p[4],p[5],x]))])")
            licences = (ICI / 'LICENCES-TIERCES.md').read_text('utf-8')
            for nom, _, _, credit, page, cle, x in M:
                ligne = next((k for k in licences.split('\n') if k.startswith(f'| `{nom}.')), '')
                verifie('média de sonde présent, crédité, sous licence libre', (ICI / f'images/{nom}.{x}').exists() and credit in ligne and page in ligne and cle in ('nasa', 'nasaFilm', 'cc0', 'usgs'), f'{nom}.{x} {ligne}')
        q.goto(q.url.split('?')[0] + '?lang=' + l + '&voir=sondes')
        q.wait_for_selector('#corps .compteur')
        q.locator('#corps .acts button').nth(9).click()
        titre = {'fr': 'Pluton et Charon de près', 'en': 'Pluto and Charon up close', 'es': 'Plutón y Caronte de cerca'}[l]
        verifie('Pluton et Charon à faire tourner', titre in q.inner_text('#corps') and q.locator('#corps .sources').count() == 1, l)
        lune = q.get_by_role('button', name='Caronte' if l == 'es' else 'Charon', exact=True)
        q.evaluate("[...document.querySelectorAll('#corps .vue.tourne')].at(-2).scrollIntoView()")  # sans 3D, la vue et ses boutons se retirent en arrivant à l'écran
        q.wait_for_timeout(1500)
        if lune.count():
            lune.click()
            verifie('passage de Pluton à Charon', lune.get_attribute('aria-pressed') == 'true', l)
        couple = {'fr': ('un couple', 'Plus près de Pluton'), 'en': ('a couple', 'Closer to Pluto'), 'es': ('una pareja', 'Más cerca de Plutón')}[l]
        q.locator('#corps h3', has_text=couple[0]).evaluate('e=>e.scrollIntoView()')
        q.wait_for_timeout(1500)
        pres = q.get_by_role('button', name=couple[1], exact=True)
        if pres.count():
            verifie('le couple a ses trois noms', q.locator('#corps .etiq:visible').count() == 3, l)
            pres.click()
            verifie('plus près de Pluton', pres.get_attribute('aria-pressed') == 'true', l)
        m = q.evaluate("RECITS['New Horizons']&&MODELES['New Horizons'].vues.at(-1)")
        bary = m['a'] * m['m2'] / (m['m1'] + m['m2']) - m['r1']  # hauteur du point commun au-dessus du sol de Pluton
        verifie('le point commun est dans le vide', 900 < bary < 1000, str(bary))
        for carte in ('pluton', 'charon'):
            dim = q.evaluate("n=>new Promise(f=>{const i=new Image;i.onload=()=>f([i.width,i.height]);i.onerror=()=>f([0,0]);i.src='images/carte-'+n+'.webp'})", carte)
            verifie('carte à enrouler sur le globe', dim[0] == 2 * dim[1] and dim[0] in (1024, 2048) and f'| `carte-{carte}.webp` |' in (ICI / 'LICENCES-TIERCES.md').read_text('utf-8'), f'{carte} {dim}')
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' sondes')
        c.close()
    for s, mot in (('?lang=fr&voir=Voyager%202#narbonne-2026-12-25-0100', 'La Réunion'), ('?lang=fr&voir=Roadster#narbonne-2040-01-10-2200', 'La voiture'), ('?lang=fr&voir=Pioneer%2010#narbonne-1950-01-10-2200', 'milliards de kilomètres')):
        c, q = ouvre(s, avant=lambda q: q.clock.install(time=noel))
        q.wait_for_timeout(1500)
        verifie('la sonde se montre', mot in q.inner_text('#card') and 'lumière' in q.inner_text('#card'), s + ' ' + q.inner_text('#card')[:160])
        c.close()

    # la neige des fêtes : posée sur les rebords, jamais dans le ciel ; elle s'épaissit un peu, et s'efface quand on le demande
    POSEE = 'neige.posee()'
    # blanc : des pixels peints ; ailleurs : des pixels peints loin de tout rebord (en pixels de la page)
    BLANC = """(()=>{const c=document.getElementById('poudre'),D=c.width/c.clientWidth,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,B=['fus','well'].map(i=>document.getElementById(i)).filter(b=>b.offsetWidth);let blanc=0,ailleurs=0;
      for(let i=3;i<d.length;i+=4)if(d[i]){blanc++;const p=(i-3)/4,x=p%c.width/D,y=Math.floor(p/c.width)/D;if(y<c.clientHeight-10&&!B.some(b=>x>=b.offsetLeft-1&&x<=b.offsetLeft+b.offsetWidth+1&&y>b.offsetTop-8&&y<b.offsetTop+16))ailleurs++}return{blanc,ailleurs}})()"""
    for l, mot in (('fr', 'Neige'), ('en', 'Snow'), ('es', 'Nieve')):
        c, q = ouvre('?lang=' + l + '#narbonne-2026-12-24-2200', avant=lambda q: q.clock.install(time=datetime.datetime(2026, 12, 24, 21, tzinfo=datetime.timezone.utc)))
        q.clock.run_for(500)
        q.wait_for_timeout(300)
        p1, b1 = q.evaluate(POSEE), q.evaluate(BLANC)
        verifie('neige sur les rebords', .3 < p1 < .6 and b1['blanc'] > 300, f'{l} {p1} {b1}')
        verifie('pas de neige dans le ciel', b1['ailleurs'] == 0, f'{l} {b1}')
        q.clock.run_for(90000)
        q.wait_for_timeout(300)
        p2, b2 = q.evaluate(POSEE), q.evaluate(BLANC)
        verifie('la neige s\'épaissit, sans déborder', p1 + .05 < p2 <= 1 and b2['blanc'] > b1['blanc'] and b2['ailleurs'] == 0, f'{l} {p2} {b2}')
        verifie('la neige ne gêne pas les boutons', q.evaluate("['fus','well'].every(i=>{const b=document.getElementById(i),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+3))})"), l)
        clic(q, '#more')
        q.locator('#rVoir > summary').click()
        verifie('bouton de la neige', q.locator('#nei').is_visible() and mot in q.inner_text('#nei'), l)
        q.locator('#nei').click()
        q.keyboard.press('Escape')
        q.clock.run_for(300)
        q.wait_for_timeout(300)
        verifie('neige arrêtée', q.evaluate(POSEE) == 0 and q.evaluate(BLANC)['blanc'] == 0, l)
        q.reload()
        for _ in range(40):
            q.clock.run_for(300)
            if q.evaluate('window.pret===true'):
                break
            q.wait_for_timeout(300)
        verifie('neige toujours arrêtée à la visite suivante', q.evaluate(POSEE) == 0, l)
        clic(q, '#nei')
        q.clock.run_for(300)
        q.wait_for_timeout(300)
        verifie('neige rallumée', q.evaluate(POSEE) > 0 and q.evaluate(BLANC)['blanc'] > 300, l)
        clic(q, '#red')
        q.clock.run_for(300)
        q.wait_for_timeout(300)
        # ce qui reste après le filtre rouge : la composante rouge du texte et du fond
        k = q.evaluate("""[...document.querySelectorAll('#ev button,#ev button small')].map(e=>{const r=c=>{const v=+c.match(/\\d+/)[0]/255;return .2126*(v<.04045?v/12.92:((v+.055)/1.055)**2.4)+.05},f=getComputedStyle(e.closest('button')).backgroundColor;return r(getComputedStyle(e).color)/r(f)})""")
        verifie('mode rouge : les boutons de la nuit restent lisibles', len(k) > 2 and min(k) >= 3, f'{l} {min(k or [0]):.2f}')
        verifie('pas de neige en mode rouge', q.evaluate(POSEE) == 0 and q.evaluate(BLANC)['blanc'] == 0, l)
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' neige')
        c.close()
    c, q = ouvre('#narbonne-2026-08-12-2300')
    clic(q, '#more')
    verifie('pas de neige en août', q.evaluate(POSEE) == 0 and q.evaluate(BLANC)['blanc'] == 0 and not q.locator('#nei').is_visible())
    c.close()

    # la date du jour : à toute heure, page rouverte ou laissée ouverte
    def heure(j, h, m=0):
        return datetime.datetime(2026, 12, j, h, m, tzinfo=datetime.timezone(datetime.timedelta(hours=1)))  # heure de Paris, en hiver
    def visite(q):
        clic(q, '#guide')
        q.wait_for_selector('#hist .etapes2')
        r = q.inner_text('#ht'), [int(x[:2]) for x in q.locator('.etapes2 button>span:first-child').all_inner_texts()]
        q.keyboard.press('Escape')
        return r
    for j, h, m, nuit, tour in ((25, 0, 30, '2026-12-24', '24 au 25'), (25, 7, 30, '2026-12-24', '25 au 26'), (25, 9, 0, '2026-12-25', '25 au 26'), (25, 13, 0, '2026-12-25', '25 au 26'), (25, 23, 30, '2026-12-25', '25 au 26')):
        c, q = ouvre('?lang=fr', avant=lambda q: q.clock.install(time=heure(j, h, m)))
        verifie('nuit du jour', q.input_value('#date') == nuit and f' {j} décembre' in q.inner_text('#clock'), f'{j} {h}:{m} ' + q.input_value('#date') + ' ' + q.inner_text('#clock'))
        titre, L = visite(q)
        verifie('la visite est celle du jour', tour in titre and len(L) >= 3, f'{j} {h}:{m} {titre} {L}')
        if h == 0:
            verifie('la visite part de l’heure qu’il est', all(x < 8 for x in L), str(L))
        c.close()
    for l, tour in (('fr', 'nuit du 25 au 26 décembre'), ('en', '25 to 26 December'), ('es', '25 al 26 de diciembre')):
        # ouverte le soir du 24, retrouvée le 25 à 9 h 22 : elle suit ; sur une date choisie, elle n'y touche pas
        c, q = ouvre('?lang=' + l, avant=lambda q: q.clock.install(time=heure(24, 22)))
        verifie('veille au soir', q.input_value('#date') == '2026-12-24', l)
        clic(q, '#guide')
        q.wait_for_selector('#hist .etapes2')
        clic(q, '#corps .acts button')
        q.evaluate("()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}")
        q.clock.set_system_time(heure(25, 9, 22))
        q.evaluate("()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}")
        q.clock.run_for(3000)
        verifie('au retour, la page passe au jour', q.input_value('#date') == '2026-12-25' and '25' in q.inner_text('#clock'), l + ' ' + q.inner_text('#clock'))
        verifie('au retour, la visite aussi', tour in visite(q)[0], l)
        clic(q, '#prev')
        q.clock.set_system_time(heure(26, 9, 22))
        q.clock.run_for(45000)
        verifie('une date choisie reste', q.input_value('#date') == '2026-12-24', l + ' ' + q.input_value('#date'))
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' date')
        c.close()
    c, q = ouvre('', avant=lambda q: q.clock.install(time=heure(25, 7, 50)))  # laissée à l'écran toute la nuit, sans y toucher
    q.clock.set_system_time(heure(25, 8, 40))
    q.clock.run_for(45000)
    verifie('page laissée ouverte', q.input_value('#date') == '2026-12-25', q.input_value('#date'))
    c.close()

    # une orbite trop vieille : ce satellite-là n'a plus de position, les autres gardent la leur
    c, q = ouvre('?lang=fr')
    attends(q, 'window.satellites?.date', timeout=30000)
    cherche = '''([id,nom,jours])=>{const s=satellites.parId.get(id),c=document.getElementById('cherche');s.epoque=new Date(Date.now()-jours*864e5);document.getElementById('hist').close();
      c.value=nom;c.oninput();document.querySelector('#trouve button').click()}'''
    for i, nom, jours, montre in (('sat20580', 'Hubble', 1, True), ('sat20580', 'Hubble', 60, False), ('sat25544', 'Station spatiale', 1, True)):
        q.evaluate(cherche, [i, nom, jours])
        # sous l'horizon, la recherche ouvre la fiche ; sinon, elle mène à la carte, dont le bouton l'ouvre
        attends(q, '''()=>{const h=document.querySelector('#hist[open] .direct');if(h)return h.textContent;
          [...document.querySelectorAll('#card button')].find(b=>/Fiche|3D et/.test(b.textContent))?.click()}''', timeout=15000)
        r = q.inner_text('#hist .direct')
        verifie('orbite trop vieille non montrée', ('inconnue' not in r and 'km' in r) if montre else 'inconnue' in r, f'{nom}, {jours} j : {r}')
    c.close()

    # satellites allumés d'office, lien direct vers le passage d'une station, écran gardé allumé
    c, q = ouvre('?lang=fr')
    allumes = lambda q: q.get_attribute('#sat', 'aria-pressed') == 'true'
    pixels = "()=>{const c=document.getElementById('orb');return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)}"
    verifie('satellites allumés d’office', allumes(q))
    clic(q, '#sat')
    verifie('satellites éteints', not allumes(q))
    q.reload()
    attends(q, 'window.pret===true', timeout=60000)
    q.wait_for_timeout(1500)
    verifie('satellites encore éteints au retour', not allumes(q) and not q.evaluate(pixels))
    clic(q, '#sat')
    q.wait_for_timeout(500)
    q.reload()
    attends(q, 'window.pret===true', timeout=60000)
    q.wait_for_timeout(1500)
    verifie('satellites rallumés au retour', allumes(q))
    P = q.evaluate(  # le prochain passage d'une station d'au moins deux minutes, là où il y en a un
        """async()=>{await satellites.charge();const d=+satellites.date;for(const[v,la,lo]of[['narbonne',43.1843,3.0031],['madrid',40.417,-3.704],['la-reunion',-20.88,55.45],['nice',43.696,7.266]])for(const id of['sat48274','sat25544']){
      const p=satellites.passages(Astronomy,satellites.parId.get(id),la,lo,new Date(d+36e5),new Date(d+8*864e5),9).find(p=>p.fin-p.de>12e4);if(p){const z=new Date(Math.ceil(+p.de/6e4)*6e4);return{v,id,de:+p.de,fin:+p.fin,z:+z}}}return null}""")
    c.close()
    verifie('un passage de station à essayer', bool(P))
    if P:
        from zoneinfo import ZoneInfo
        zone = ZoneInfo({'la-reunion': 'Indian/Reunion', 'madrid': 'Europe/Madrid'}.get(P['v'], 'Europe/Paris'))
        z = datetime.datetime.fromtimestamp(P['z'] / 1000, zone)
        soir = (z - datetime.timedelta(hours=12)).date().isoformat()
        nom = 'Station Tiangong' if P['id'] == 'sat48274' else 'Station spatiale internationale'
        lien = f"?lang=fr#{P['v']}-{soir}-{z:%H%M}"
        for quand, ms in (('deux minutes avant', P['de'] - 12e4), ('trois heures après', P['fin'] + 108e5), ('la veille', P['de'] - 864e5)):
            c, q = ouvre(lien, avant=lambda q: q.clock.install(time=ms / 1000))
            q.wait_for_timeout(1500)
            verifie('le lien montre la station', q.inner_text('#card b').startswith(nom) and q.evaluate(pixels), f"{quand} {lien} {q.inner_text('#card')[:160]}")
            verifie('en direct seulement au bon moment', ('C’est pour maintenant' in q.inner_text('#card')) == (quand == 'deux minutes avant'), f"{quand} {q.inner_text('#card')[:160]}")
            c.close()
    phares = "window.phares=[];Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{const s=new EventTarget();s.allume=true;s.release=async()=>{s.allume=false;s.dispatchEvent(new Event('release'))};phares.push(s);return s}}})"
    c, q = ouvre('?lang=fr', avant=lambda q: (q.clock.install(time=datetime.datetime(2026, 12, 25, 21, 0, tzinfo=datetime.timezone(datetime.timedelta(hours=1)))), q.add_init_script(phares)))
    allume = lambda: q.evaluate('phares.filter(p=>p.allume).length')
    verifie('écran : rien avant le premier geste', allume() == 0)
    q.mouse.click(200, 300)
    q.mouse.click(210, 320)
    q.wait_for_timeout(300)
    verifie('écran gardé allumé, une seule demande', allume() == 1 and q.evaluate('phares.length') == 1)
    q.clock.fast_forward(9 * 60000)
    verifie('écran encore allumé après neuf minutes', allume() == 1)
    q.clock.fast_forward(2 * 60000)
    verifie('écran rendu au téléphone après dix minutes', allume() == 0)
    penche = "a=>{for(const n of['deviceorientationabsolute','deviceorientation'])dispatchEvent(Object.assign(new Event(n),{alpha:a,beta:120,gamma:5,absolute:true}))}"
    clic(q, '#pointe')
    for a in range(0, 90, 5):
        q.evaluate(penche, a)
        q.wait_for_timeout(20)
    verifie('écran allumé en pointant le ciel', allume() == 1)
    for a in range(90, 180, 5):
        q.clock.fast_forward(60000)
        for _ in range(20):
            q.evaluate(penche, a)
    verifie('écran allumé tant que le téléphone bouge', allume() == 1)
    q.clock.fast_forward(11 * 60000)
    verifie('téléphone posé : écran rendu', allume() == 0)
    c.close()
    c, q = ouvre('?lang=fr', avant=lambda q: q.add_init_script("Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{throw new DOMException('non','NotAllowedError')}}})"))
    q.mouse.click(200, 300)
    q.wait_for_timeout(300)
    c.close()
    # partager une nuit revue : la phrase du soir est toujours là (défaut trouvé par les gestes au hasard, graine 1798189541)
    c, q = ouvre('?lang=fr#tromso-1909-01-06-1030')
    q.locator('#sky').click(position={'x': 200, 'y': 300})
    q.evaluate("()=>{const d=document.querySelector('#date');d.dispatchEvent(new Event('change'))}")
    clic(q, '#part')
    q.wait_for_timeout(1200)
    verifie('partage d’une nuit revue', q.locator('#hist[open] img, #hist[open] canvas').count() >= 1)
    c.close()

    # planètes au plus beau, T Coronae Borealis au calme et annoncée, et le carnet
    for l, beau, jamais, vu in (('fr', 'au plus beau', 'Aucun signe', 'Je l’ai vu'), ('en', 'at its best', 'No sign', 'I saw it'), ('es', 'en su mejor momento', 'Ninguna señal', 'Lo he visto')):
        etats = {'etat': 'calme', 'releve': iso(t)}
        def prepare(q):
            q.clock.install(time=t)
            q.route('**/tcrb.json*', lambda r: r.fulfill(body=json.dumps(etats), content_type='application/json'))
        c, q = ouvre('?lang=' + l, avant=prepare)
        verifie('T CrB au calme', not q.locator('#tcrb').is_visible() and not re.search('Coro|Couro', q.inner_text('#card')), l)
        clic(q, '#fus')
        q.wait_for_timeout(1500)
        e = q.text_content('#corps')
        verifie('oppositions à venir', e.count(beau) == 2 and jamais in e, l + ' ' + e[:400])
        q.evaluate("b=>[...document.querySelectorAll('#corps li')].find(e=>e.textContent.includes(b)).querySelector('button').click()", beau)
        q.wait_for_timeout(1000)
        verifie('la planète se montre', q.inner_text('#card').startswith(('Jupiter', 'Júpiter')) and bool(re.search(r'\b11\b.*0?1', q.inner_text('#clock'))), l + ' ' + q.inner_text('#clock'))
        clic(q, '#more')
        attends(q, "document.querySelectorAll('#best .l').length>3", timeout=20000)
        verifie('oppositions du menu', q.text_content('#best').count(beau) >= 2, l)
        q.keyboard.press('Escape')
        # le carnet : noter, retrouver, copier, effacer, reprendre
        q.locator('#card button', has_text=vu).click()
        q.wait_for_timeout(300)
        verifie('astre noté', q.evaluate("carnet.vu('Jupiter')?.l") in ('Narbonne', 'Narbona') and q.locator('#card button[aria-pressed=true]').count() == 1 and q.evaluate("document.activeElement.ariaPressed==='true'"), l)
        q.reload()
        attends(q, 'window.pret===true', timeout=60000)
        clic(q, '#more')
        q.locator('#carn').click()
        q.wait_for_timeout(500)
        verifie('carnet gardé à la visite suivante', q.locator('#corps .coche').count() == 12 and q.locator('#corps .coche[aria-pressed=true]').count() == 1, l)
        q.locator('#corps .coche').first.click()
        verifie('carnet : cocher la Lune', q.evaluate("!!carnet.vu('Moon')&&document.activeElement.dataset.id==='Moon'"), l)
        with q.expect_download() as d:
            q.locator('#corps .acts button').first.click()
        copie = pathlib.Path(d.value.path()).read_bytes()
        verifie('copie du carnet', set(json.loads(copie)['vus']) == {'Moon', 'Jupiter'}, l)
        vide = q.locator('#corps .acts button').nth(2)
        vide.click()
        verifie('effacer demande deux fois', q.evaluate('carnet.liste().length') == 2, l)
        vide.click()
        verifie('carnet effacé', q.evaluate("carnet.liste().length===0&&localStorage.getItem('ciel-carnet')===null"), l)
        fichier = lambda b: q.locator('#corps input[type=file]').set_input_files({'name': 'carnet.json', 'mimeType': 'application/json', 'buffer': b})
        fichier(b'{"vus":[1]}')
        q.wait_for_timeout(200)
        verifie('faux carnet refusé', q.evaluate('carnet.liste().length') == 0 and len(q.inner_text('#corps [role=status]')) > 10, l)
        fichier(copie)
        q.wait_for_timeout(200)
        verifie('carnet repris', q.evaluate('carnet.liste().length') == 2 and q.locator('#corps .coche[aria-pressed=true]').count() == 2, l)
        q.keyboard.press('Escape')
        # l'étoile explose, peut-être, puis pour de bon
        for etat in ('possible', 'explosion'):
            etats.update(etat=etat, debut=iso(t - datetime.timedelta(hours=20)))
            q.reload()
            attends(q, 'window.pret===true', timeout=60000)
            q.wait_for_timeout(1500)
            verifie('T CrB annoncée', q.locator('#tcrb').is_visible() and bool(re.search('Coro|Couro', q.inner_text('#card'))), f"{l} {etat} {q.inner_text('#card')[:300]}")
            q.locator('#tcrb').click()
            q.wait_for_timeout(1000)
            m = q.inner_text('#card')
            verifie('T CrB dans le ciel', m.startswith('T Coronae Borealis') and 'NASA' in m and bool(re.search(r'\b[23][.,]\d', m)) == (etat == 'explosion'), f'{l} {etat} {m}')
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' carnet')
        c.close()

    # où observer : trois endroits au plus, et deux de gens du coin, dits honnêtement, choisis sur l'appareil, sans rien demander ailleurs
    for l, h, combien in (('fr', '#narbonne-2027-01-20-2100', 5), ('es', '#c11095-2027-01-20-2100', 3), ('en', '#new-york-2027-01-20-2100', 0)):
        c, q = ouvre('?lang=' + l + h, 320, 640)
        dehors = []
        q.on('request', lambda r: dehors.append(r.url) if 'openstreetmap' in r.url or 'endroits.txt' in r.url else None)
        clic(q, '#more')
        verifie('liste des endroits lue seulement à l\'ouverture', not dehors and not q.evaluate('endroits.liste'), l)
        q.locator('#ou').click()
        q.wait_for_selector('#corps ul', timeout=20000)
        verifie('où observer', q.locator('#corps .endroit:not(.club)').count() == combien and q.locator('#corps .club').count() == (0 if l == 'en' else 6) and q.locator('#corps a[href="https://www.afastronomie.fr/structures"]').count() == (l != 'en') and q.locator('#corps ul li').count() == 4 and len(q.inner_text('#ht')) > 12, l + ' ' + q.text_content('#corps')[:200])
        verifie('où observer : rien ne part', len(dehors) == 1 and 'endroits.txt' in dehors[0], l + ' ' + str(dehors))
        verifie('où observer : replié, les associations d\'abord', q.locator('#corps .endroit[open]').count() == 0 and q.locator('#corps .liens a:visible').count() <= 1 and (l != 'fr' or q.locator('#corps .endroit').first.evaluate("e=>e.classList.contains('club')")) and all(re.search(r'\d\skm|1 km', x) for x in q.locator('#corps .endroit summary small').all_inner_texts()), l)
        for k in range(q.locator('#corps .endroit').count()):
            q.locator('#corps .endroit summary').nth(k).click()
        verifie('où observer : liens de carte', q.evaluate("[...document.querySelectorAll('#corps .liens a')].filter(a=>a.href.startsWith('https://www.openstreetmap.org/?mlat=')&&a.rel.includes('noreferrer')&&a.target==='_blank'&&a.getBoundingClientRect().height>=40).length") == combien, l)
        verifie('où observer : fermetures d\'été', q.evaluate("(()=>{const n=document.querySelectorAll('#corps .liens a[href=\"https://www.risque-prevention-incendie.fr/\"]').length,L=[...document.querySelectorAll('#corps .endroit:not(.club)')].filter(e=>/incendi/.test(e.textContent)).length;return n===L&&n>=%d})()" % (1 if combien else 0)) and (l != 'fr' or 'Clape' in q.text_content('#corps')), l)
        verifie('où observer tient en largeur', q.evaluate("document.getElementById('hist').scrollWidth<=document.getElementById('hist').clientWidth"), l)
        # les associations : les plus proches d'abord, à moins de 60 km, avec une page à lire ; aucun téléphone ni courriel
        verifie('associations', q.evaluate("CLUBS.length>=28&&CLUBS.every(c=>c.nom&&c.lieu&&c.fr&&c.en&&c.page.startsWith('https://')&&!/@|\\d\\d \\d\\d \\d\\d/.test(JSON.stringify(c)))&&LIEUX.flat().every(x=>{const L=endroits.clubs({la:x[3],lo:x[4]});return L.length<=6&&L.every((e,i)=>e.km<60&&(!i||e.km>=L[i-1].km))})&&['narbonne','carcassonne','perpignan','montpellier','toulouse'].every(i=>{const x=LIEUX[0].find(x=>x[0]===i);return endroits.clubs({la:x[3],lo:x[4]}).length>=4})"), l)
        # chaque lieu du site : quelques endroits, du plus proche au plus loin, à moins de 60 km, et presque toujours au moins deux en France
        verifie('où observer partout', q.evaluate("LIEUX.flat().every(x=>{const L=endroits.pres({la:x[3],lo:x[4]});return L.length<=5&&L.filter(e=>!e.local).length<=3&&L.every((e,i)=>e.km<60&&(!i||e.km>=L[i-1].km))})&&LIEUX[0].every(x=>endroits.pres({la:x[3],lo:x[4]}).length>1)"), l)
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' où observer')
        c.close()

    # écrire aux auteurs : le message est prêt, complet, et rien n'est parti ; la version affichée en bas du panneau y est, avec son empreinte entière
    numero = re.search(r'^## (\S+)', (ICI / 'VERSIONS.md').read_text(encoding='utf-8'), re.M)[1]
    for l, stade in (('fr', 'Version bêta '), ('en', 'Beta version '), ('es', 'Versión beta ')):
        c, q = ouvre('?lang=' + l + '#madrid-2027-01-20-2100')
        clic(q, '#more')
        q.wait_for_timeout(400)
        # le panneau rangé : les gestes en une phrase, les réglages d'affichage repliés, puis tous là une fois dépliés
        verifie('gestes en haut du panneau', q.locator('#gestes').is_visible() and {'fr': 'Glisse', 'en': 'Drag', 'es': 'Desliza'}[l] in q.inner_text('#gestes'), l + ' ' + q.inner_text('#gestes'))
        # la liste des astres levés, juste sous la recherche : le nombre annoncé est le bon, et en choisir un le montre
        n = q.locator('#find option').count() - 1
        verifie('astres levés sous la recherche', n > 20 and str(n) in q.locator('#find option').first.inner_text() and q.locator('#cherche').bounding_box()['y'] < q.locator('#find').bounding_box()['y'] < q.locator('#place').bounding_box()['y'], f"{l} {n} {q.locator('#find option').first.inner_text()}")
        reglages = q.locator('#rVoir button:not([hidden])')
        replies = reglages.count() >= 5 and not any(b.is_visible() for b in reglages.all())
        q.locator('#rVoir > summary').click()
        verifie('réglages d’affichage repliés', replies and all(b.is_visible() for b in reglages.all()) and q.locator('#leg li').first.is_visible(), l)
        q.locator('#rVoir > summary').click()
        q.locator('#version').scroll_into_view_if_needed()
        verifie('numéro de version en bas du panneau', q.locator('#version a').is_visible() and q.inner_text('#version').strip() == stade + numero and q.locator('#version a').bounding_box()['height'] >= 36 and q.get_attribute('#version a', 'href').endswith('/VERSIONS.md'), l + ' ' + q.inner_text('#version'))
        verifie('cœur de soutien à côté', q.locator('#soutien a').is_visible() and q.get_attribute('#soutien a', 'href') == 'https://github.com/sponsors/Torvast' and q.inner_text('#soutien').strip() == {'fr': 'Soutenir ce ciel', 'en': 'Support this sky', 'es': 'Apoyar este cielo'}[l] and q.locator('#soutien a').bounding_box()['height'] >= 36, l + ' ' + q.inner_text('#soutien'))
        q.locator('#avis').click()
        empreinte = q.get_attribute('script[src^="textes.js"]', 'src').split('=')[1]
        verifie('version exacte dans le message', len(empreinte) == 8 and f'{numero} ({empreinte})' in q.inner_text('#corps .infos'), l + ' ' + q.inner_text('#corps .infos')[:200])
        L = q.evaluate("[...document.querySelectorAll('#corps .acts a')].map(a=>a.href)")
        verifie('écrire aux auteurs', len(L) == 2 and L[0].startswith('mailto:torvast' + chr(64) + 't-core.fr?subject=') and L[1].startswith('https://github.com/Torvast/ciel-de-narbonne/issues/new?') and all('madrid-2027-01-20-2100' in x and len(x) < 1900 for x in L), l + ' ' + str(L)[:300])
        verifie('liens lisibles', q.evaluate("[...document.querySelectorAll('#corps .acts a')].every(a=>{const c=getComputedStyle(a);return c.color!==c.backgroundColor&&a.getBoundingClientRect().height>=40})"), l)
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' avis')
        c.close()

    # un village : la recherche, son ciel, ses nuages, le lien qui le garde, et le souvenir à la visite suivante
    grille = json.dumps({'passe': iso(t - datetime.timedelta(hours=4)), 'points': {'89_6': [0] * 38}})
    for l, de in (('fr', 'Le ciel de Nasbinals'), ('en', 'The sky over Nasbinals'), ('es', 'El cielo de Nasbinals')):
        def prepare(q):
            q.clock.install(time=t)
            q.route('**/nuages.json*', lambda r: r.fulfill(body=fauxN, content_type='application/json'))
            q.route('**/nuages-france.json*', lambda r: r.fulfill(body=grille, content_type='application/json'))
        c, q = ouvre('?lang=' + l, avant=prepare)
        clic(q, '#more')
        q.fill('#cherche', 'nasbinals 48')
        attends(q, "document.querySelectorAll('#trouve button').length===1", timeout=20000)
        q.evaluate("document.querySelector('#trouve button').click()")
        q.wait_for_timeout(3500)
        verifie('le ciel d\'un village', q.inner_text('#title') == de and q.evaluate("document.querySelector('#place').value") == 'c48104', l + ' ' + q.inner_text('#title'))
        verifie('le puits du village', '#c48104-' in q.get_attribute('#well', 'href'), l + ' ' + q.get_attribute('#well', 'href'))
        clic(q, '#nuages')
        verifie('les nuages du village', '100' not in q.inner_text('#corps .nuages') and de in q.inner_text('#corps'), l + ' ' + q.inner_text('#corps')[:160])
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' village')
        q.goto(q.url.split('#')[0] + ('&' if '?' in q.url else '?') + 'retour=1')
        attends(q, 'window.pret===true')
        verifie('le village retrouvé', q.inner_text('#title') == de, l)
        c.close()
    for lien, titre in (('#c98728-2027-01-20-2000', 'Le ciel de Maupiti'), ('#c11262-2027-01-20-1900', 'Le ciel de Narbonne'), ('#c99999-2027-01-20-1900', 'Le ciel de Narbonne'), ('#c30-2027-01-20', 'Le ciel de Narbonne')):
        c, q = ouvre('?lang=fr' + lien)
        q.wait_for_timeout(2500)
        verifie('lien vers une commune', q.inner_text('#title') == titre, lien + ' ' + q.inner_text('#title'))
        c.close()
    # avec « Ma position », le puits ne reçoit que la ville la plus proche, jamais la position
    c, q = ouvre('?lang=fr', avant=lambda q: q.add_init_script("navigator.geolocation.getCurrentPosition=f=>f({coords:{latitude:43.2312,longitude:3.0571}})"))
    clic(q, '#geo')
    q.wait_for_timeout(1500)
    puits = q.get_attribute('#well', 'href')
    verifie('le puits depuis ma position', q.inner_text('#title') != 'Le ciel de Narbonne' and re.search(r'#narbonne-\d{4}-\d\d-\d\d-\d{4}$', puits), q.inner_text('#title') + ' ' + puits)
    c.close()

    # les constellations au fil des siècles : textes, images, étoiles à écouter, gravure posée sur la photo
    for l, noms, histoire, ecoute in (('fr', ('Lion', 'Carène', 'Serpent'), 'Son histoire', 'Écouter ses étoiles'), ('en', ('Orion', 'Octans'), 'Its story', 'Listen to its stars'), ('es', ('Osa Mayor', 'Lira'), 'Su historia', 'Escuchar sus estrellas')):
        c, q = ouvre('?lang=' + l, 1280, 720)
        for n in noms:
            q.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
            q.evaluate("n=>{const c=document.getElementById('cherche');c.value=n;c.oninput();[...document.querySelectorAll('#trouve button')].find(b=>/onstel/.test(b.textContent)).click()}", n)
            q.wait_for_timeout(600)
            q.get_by_role('button', name=histoire, exact=True).click()
            attends(q, "document.querySelectorAll('#corps figure img').length>0&&[...document.querySelectorAll('#corps figure img')].every(i=>i.complete&&i.naturalWidth>300)", timeout=20000)
            verifie('origine de la constellation', len(q.inner_text('#corps .origine')) > 20, l + ' ' + n)
            b = q.get_by_role('button', name=ecoute, exact=True)
            verifie('étoiles à écouter', b.count() == 1, l + ' ' + n)
            b.click()
            q.wait_for_timeout(700)
            verifie('étoiles qui sonnent', q.evaluate("document.querySelector('#corps .acts [aria-pressed=true]')!==null"), l + ' ' + n)
            q.evaluate("document.querySelector('#corps .acts [aria-pressed=true]')?.click()")
            verifie('son arrêté', q.evaluate("document.querySelector('#corps .acts [aria-pressed=true]')===null"), l + ' ' + n)
            r = q.evaluate("()=>{const c=document.querySelector('#corps .fondu input');if(!c)return null;c.dispatchEvent(new Event('pointerdown'));const o=v=>{c.value=v;c.dispatchEvent(new Event('input'));return +getComputedStyle(document.querySelector('#corps img.dessus')).opacity};return [o(0),o(100)]}")
            verifie('gravure et photo', r == [0, 1] or n == 'Octans' and r is None, f'{l} {n} {r}')
        verifie('textes traduits', not q.evaluate('[...(window.manques||[])]'), l + ' constellations')
        if l == 'fr':
            L = q.evaluate("Object.keys(EPOQUES.E).flatMap(n=>EPOQUES.images(n).flatMap(x=>x.gravure?[x.photo[0],x.gravure[0]]:[x[0]]))")
            verifie('images des 88 constellations', len(q.evaluate('Object.keys(EPOQUES.E)')) == 88 and len(L) > 200 and all((ICI / 'images' / (x + '.webp')).exists() for x in L), len(L))
        c.close()

    # la lecture à voix haute n'existe qu'avec une voix installée sur l'appareil : une voix en ligne enverrait le texte ailleurs
    for locale in (True, False):
        faux = "window.dits=[];window.paroles=[];Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'fr-FR',name:'x',localService:%s,default:true}],speak:m=>{paroles.push(m);dits.push(m.text)},cancel(){},addEventListener(){}}});window.SpeechSynthesisUtterance=function(t){this.text=t}" % str(locale).lower()
        c, q = ouvre('?lang=fr', avant=lambda q: q.add_init_script(faux))
        q.evaluate("()=>{const c=document.getElementById('cherche');c.value='Lion';c.oninput();[...document.querySelectorAll('#trouve button')].find(b=>/onstel/.test(b.textContent)).click()}")
        q.wait_for_timeout(600)
        q.get_by_role('button', name='Son histoire', exact=True).click()
        q.wait_for_selector('#corps .origine')
        b = q.get_by_role('button', name='Lire à voix haute', exact=True)
        verifie('lecture à voix haute', b.count() == int(locale), f'voix installée : {locale}')
        if b.count():
            b.click()
            D = q.evaluate('dits')
            verifie('histoire lue en entier', len(D) >= 3 and D[0] == 'Lion.' and 'Copernic' in D[-1], D)
            q.get_by_role('button', name='Arrêter la lecture', exact=True).click()
            verifie('lecture arrêtée', b.count() == 1)
        c.close()
        # les autres fiches se lisent aussi, le paragraphe lu s'éclaire, et ouvrir une autre fiche fait taire la voix
        c, q = ouvre('?lang=fr&voir=Sun', avant=lambda q: q.add_init_script(faux))
        for nom, mot in (('Soleil', 'Le Soleil.'), ('jour', '24 décembre.'), ('fusée', 'Ariane 6.'), ('satellites', None)):
            if nom == 'jour':
                c.close()
                c, q = ouvre('?lang=fr&voir=jour#narbonne-2027-12-24-2000', avant=lambda q: q.add_init_script(faux))
            elif nom == 'fusée':
                q.locator('#corps button', has_text='fiche').last.click()
            elif nom == 'satellites':
                q.evaluate("()=>{document.getElementById('hist').close();const c=document.getElementById('cherche');c.value='starlink';c.oninput();document.querySelector('#trouve button').click()}")
            q.wait_for_timeout(1200)
            q.evaluate('dits.length=0')
            b = q.locator('#corps .voix button:visible')
            verifie('fiche à écouter', b.count() == int(locale), f'{nom}, voix installée : {locale}')
            if b.count():
                verifie('voix arrêtée par une autre fiche', b.inner_text() == 'Lire à voix haute', nom)
                b.click()
                D = q.evaluate('dits')
                verifie('fiche lue', len(D) >= 2 and all(D) and mot in (None, D[0]), f'{nom} {D}')
                verifie('paragraphe éclairé', q.evaluate("(paroles.at(-1).onstart(),document.querySelectorAll('#corps p.lu').length)") == 1, nom)
        c.close()
        # la visite guidée à écouter
        c, q = ouvre('?lang=fr#narbonne-2027-01-15-2200', avant=lambda q: q.add_init_script(faux))
        clic(q, '#guide')
        q.wait_for_selector('#hist .etapes2')
        b = q.get_by_role('button', name='Écouter la visite', exact=True)
        verifie('visite à écouter', b.count() == int(locale), f'voix installée : {locale}')
        if b.count():
            lus = lambda: [x for x in q.evaluate('dits') if x]
            b.click()
            q.wait_for_timeout(1500)
            verifie('première étape lue une fois', len(lus()) == 1 and len(lus()[0]) > 20, lus())
            q.locator('#card button', has_text='Étape suivante').click()
            q.wait_for_timeout(1500)
            verifie('étape suivante lue', len(lus()) == 2 and lus()[0] != lus()[1], lus())
            q.locator('#card button', has_text='Couper la voix').click()
            q.locator('#card button', has_text='Étape suivante').click()
            q.wait_for_timeout(1000)
            verifie('voix coupée', len(lus()) == 2, lus())
        c.close()

    # les sources sous les récits : chaque adresse complète, chaque langue servie, aucun récit inconnu
    c, q = ouvre('?lang=fr')
    F = q.evaluate("""()=>{const aur=[...LUEURS.histoires,LUEURS.plus,LUEURS.couleurs,...LUEURS.planetes].map(q=>'aurore-'+q.id);return[...aur.filter(i=>!SOURCES.PAGES[i]),...Object.entries(SOURCES.PAGES).filter(([id,L])=>!RECITS[id]&&!aur.includes(id)||!L.length||L.some(s=>s.length!==4||s.some(t=>!t)||!(s[3].startsWith('https://')||s[3].startsWith('http://stars.astro.illinois.edu/')))).map(e=>e[0])]}""")
    verifie('sources complètes', not F, F)
    F = q.evaluate("""()=>{const K=JOURS.map(e=>e[0]+'-'+e[1]),S=SOURCES.JOURS;return[...K.filter(k=>!S[k]?.length),...Object.keys(S).filter(k=>!K.includes(k)),...K.filter((k,i)=>i&&k.slice(0,4)<K[i-1].slice(0,4)),...Object.entries(S).filter(([k,L])=>L.some(s=>s.length!==4||s.some(t=>!t)||!s[3].startsWith('https://'))).map(e=>e[0])]}""")
    verifie('calendrier : une source par date', not F, F)
    c.close()
    c, q = ouvre('?lang=fr&voir=jour#narbonne-2026-12-23-2100')
    q.wait_for_selector('#corps .sources')
    verifie('calendrier : la source sous le jour', q.locator('#corps .sources').count() == 1 and 'Curiosity' in q.locator('#corps .sources a').first.text_content())
    c.close()
    for l, mot in (('fr', 'Les 3 sources de ce récit'), ('en', 'The 3 sources of this story'), ('es', 'Las 3 fuentes de este relato')):
        c, q = ouvre('?lang=' + l + '&voir=GK%20Per')
        q.locator('#card button', has_text=re.compile('récit|story|relato')).first.click(timeout=20000)
        q.wait_for_selector('#corps .sources')
        verifie('sources repliées', q.inner_text('#corps .sources summary') == mot and not q.locator('#corps .sources a').first.is_visible(), l)
        q.click('#corps .sources summary')
        verifie('sources ouvertes', q.locator('#corps .sources a:visible').count() == 3 and q.locator('#corps .sources a[target=_blank][rel=noopener]').count() == 3, l)
        verifie('sources dans l’écran', q.evaluate("document.getElementById('hist').scrollWidth<=document.getElementById('hist').clientWidth+1"), l)
        c.close()

    # 2. les liens directs, y compris abîmés ou périmés
    for s in ('?voir=evenements', '?voir=eclipse#narbonne-2027-08-01-1059', '?voir=Saturn', '?voir=sat25544#narbonne-2027-03-10-2000', '?voir=train1999-001', '?voir=%E0%A4%A', '?voir=%3Cimg%3E', '#tromso-2026-06-21-0100', '#ville-inconnue-2026-13-45-9999', '#la-reunion-1866-05-12-2300'):
        c, q = ouvre(s)
        verifie('ciel dessiné', q.evaluate("(()=>{const c=document.getElementById('sky'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,v=new Set;for(let i=0;i<d.length;i+=4004)v.add(d[i]+','+d[i+1]+','+d[i+2]);return v.size})()") > 20, s)
        c.close()

    # 3. rien ne dépasse, du petit téléphone au grand écran
    for w, h in ((320, 568), (390, 800), (844, 390), (820, 1180), (1400, 900)):
        c, q = ouvre('?lang=es', w, h)
        for s in ('', '#more', '#fus'):
            if s:
                q.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
                clic(q, s)
                q.wait_for_timeout(1200)
            verifie('débordement', q.evaluate("Math.max(document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('dialog[open]')].map(d=>d.scrollWidth-d.clientWidth))") <= 1, f'{w}x{h} {s}')
        c.close()

    # sur un écran d'ordinateur, la rangée d'événements tient en entier ; l'icône « Partager » est au milieu de son rond
    for w, h in ((390, 800), (820, 1100), (1280, 720), (1920, 950)):
        c, q = ouvre('?lang=fr', w, h)
        e = q.evaluate("()=>{const m=s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},a=m('#part'),b=m('#part svg');return Math.hypot(a[0]-b[0],a[1]-b[1])}")
        verifie('icône « Partager » centrée', e < 1, f'{w}x{h} {e}')
        verifie('événements non coupés', w < 600 or q.evaluate("document.querySelector('#ev').scrollWidth-document.querySelector('#ev').clientWidth") <= 1, f'{w}x{h}')
        c.close()

    # 4. des gestes au hasard : la graine affichée permet de rejouer la même suite
    random.seed(GRAINE)
    for tour in range(4):
        w, h = random.choice(((390, 800), (844, 390), (1400, 900)))
        c, q = ouvre(f'?lang={random.choice(("fr", "en", "es"))}#' + random.choice(('narbonne', 'chamonix', 'madrid', 'tromso', 'noumea')) + f'-{random.randint(1900, 2100)}-{random.randint(1, 12):02}-{random.randint(1, 28):02}-{random.randint(0, 23):02}30', w, h)
        q.evaluate("addEventListener('click',e=>{const a=e.target.closest?.('a[href^=http]');if(a)e.preventDefault()},true)")  # un clic au hasard ne doit pas quitter la page, par exemple vers le puits
        for _ in range(GESTES // 4):
            if random.random() < .8:
                q.evaluate("""r=>{const d=[...document.querySelectorAll('dialog[open]')].pop()||document,L=[...d.querySelectorAll('button')].filter(e=>e.offsetParent&&!e.disabled&&!['geo','photo','part','share','pointe'].includes(e.id));L[Math.floor(r*L.length)]?.click()}""", random.random())
            else:
                q.mouse.click(random.random() * w, random.random() * h)
            q.wait_for_timeout(random.choice((15, 60, 150)))
        verifie('page vivante', q.evaluate('document.getElementById("title").textContent.length') > 5)
        c.close()
    nav.close()

# 5. l'agenda des décollages suit bien le calendrier
sys.path.insert(0, str(ICI / 'outils'))
from agenda_decollages import agenda
espace, licences = (ICI / 'espace.js').read_text('utf-8'), (ICI / 'LICENCES-TIERCES.md').read_text('utf-8')
for photo in re.findall(r'^  "([\w-]+)": \["', espace, re.M):
    verifie('photo présente et créditée', (ICI / f'images/{photo}.webp').exists() and f'`{photo}.webp`' in licences, photo)
verifie('decollages.ics à jour', agenda(json.loads((ICI / 'lancements.json').read_text('utf-8')))[0].encode() == (ICI / 'decollages.ics').read_bytes())

bilan = f'{MOTEUR} : {bons} vérifications réussies, {len(defauts)} défaut(s), graine {GRAINE}'
print(bilan)
if os.environ.get('GITHUB_STEP_SUMMARY'):
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
        f.write('\n'.join(['### ' + bilan, *('- ' + d for d in defauts)]) + '\n')
sys.exit(1 if defauts else 0)
