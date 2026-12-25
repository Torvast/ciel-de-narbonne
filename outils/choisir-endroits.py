#!/usr/bin/env python3
"""Prépare endroits.txt, la liste de « Où observer » : des endroits sombres, dégagés et accessibles en voiture.

À lancer à la main, rarement : le relief et les lumières changent peu. Il faut numpy et rasterio, du réseau, et une bonne demi-heure.
    python3 outils/choisir-endroits.py                          # toute la liste
    python3 outils/choisir-endroits.py --zone 42.9,43.5,2.5,3.3  # un essai sur un petit carré, sans rien écrire dans le dépôt
Les fichiers téléchargés restent dans --dossier et resservent la fois suivante.

En France : points de vue et plages de l'IGN, cols, plages et caps de Wikidata et GeoNames. On garde ceux qui sont sombres, dont
l'horizon sud est bas et qu'une route ouverte aux voitures approche à moins de 250 m, puis un seul tous les 11 km.
Les endroits de outils/endroits-locaux.txt, conseillés par des gens du coin, s'y ajoutent.
Ailleurs : la liste relue de outils/endroits-ailleurs.txt, sans contrôle de la route.
SPDX-License-Identifier: MIT
"""
import argparse, concurrent.futures as F, functools, io, json, math, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request, zipfile
import numpy as np
import rasterio

CENTRES = []
RACINE = pathlib.Path(__file__).resolve().parent.parent
AGENT = {'User-Agent': 'planetarium-data-prep/1.0'}
NUIT = 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_3km_gray_geo.tif'
GENRES = {'vue': 'v', 'col': 'c', 'plage': 'p', 'cap': 'k', 'chateau': 'h'}
WIKIDATA = {'col': 'Q133056', 'vue': 'Q6017969', 'plage': 'Q40080', 'cap': 'Q185113'}
FRANCE = [(41.2, 51.3, -5.5, 9.8), (14.2, 16.7, -62, -60.6), (2, 6, -55, -51.5), (-21.6, -20.7, 55, 56), (-13.1, -12.5, 44.9, 45.4), (46.6, 47.3, -56.6, -56)]
# des lieux de ville, gardés la nuit ou de recueillement : pas des endroits où poser une chaise longue
ECARTES = re.compile(r'^(beffroi|tour |hôtel|phare|terril|gratte|arc |église|cathéd|donjon|clocher|musée|gold beach|juno|sword|omaha|Q\d)', re.I)
# départements dont les préfectures ferment des massifs l'été, d'après https://www.prevention-incendie-foret.com/connaitre-les-regles/acces-en-foret (lu le 25 décembre 2026)
FEUX = {'04', '06', '07', '11', '13', '17', '26', '2A', '2B', '30', '34', '66', '81', '83', '84'}
# espaces boisés brûlés à l'été 2025 (feu de Ribaute), interdits jusqu'à nouvel ordre : arrêté DDTM-SAFEB-UFCB-2026-024 de l'Aude. À relire à chaque préparation.
FERMEES = {'Albas', "Camplong-d'Aude", 'Coustouge', 'Durban-Corbières', 'Fabrezan', 'Fontjoncouse', 'Fraissé-des-Corbières', 'Jonquières', 'Lagrasse', 'Ribaute', 'Roquefort-des-Corbières',
           'Saint-Laurent-de-la-Cabrerisse', 'Talairan', 'Thézan-des-Corbières', 'Tournissan', 'Villesèque-des-Corbières'}
ENTETE = """# Où observer le ciel : une ligne par endroit. Préparé une fois, le {date}, par outils/choisir-endroits.py ; la page le lit seulement quand on ouvre « Où observer ».
# Points de vue, plages, routes et parkings de France : IGN, BD TOPO (Licence Ouverte 2.0). Autres noms et positions : Wikidata (CC0) et GeoNames (CC BY 4.0).
# Lumière : calculée d'après Black Marble 2016 (NASA). Horizon et altitude : calculés d'après le modèle Copernicus GLO-90. Une route ouverte aux voitures passe à moins de 250 m en France ; ailleurs, l'accès n'a pas été contrôlé.
# latitude,longitude,genre (v point de vue, c col, p plage, k cap, h château),altitude,lumière des villes,côté le plus éclairé (0 nord, 2 est...),parking (1 à moins de 500 m, 0 aucun connu, 2 non contrôlé),accès (somme : 1 route fermée l'hiver, 2 massif parfois fermé l'été, 4 conseillé par quelqu'un du coin),nom|commune
"""


def demande(url, delai=60, donnees=None, essais=4):
    for n in range(essais):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, data=donnees, headers=AGENT), timeout=delai).read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 404) or n == essais - 1:
                raise
        except OSError:
            if n == essais - 1:
                raise
        time.sleep(1 + 2 * n)


def garde(nom, fabrique):
    """Le contenu du fichier s'il est déjà là, sinon le fabrique et le garde."""
    f = DOSSIER / nom
    if not f.exists():
        f.write_bytes(fabrique())
    return f


def distance(a, b, c, d):
    r = math.radians
    return 12742 * math.asin(math.sqrt(math.sin(r(c - a) / 2) ** 2 + math.cos(r(a)) * math.cos(r(c)) * math.sin(r(d - b) / 2) ** 2))


# --- lumière : somme des lumières de nuit jusqu'à 200 km, affaiblies comme la distance puissance 2,5 (loi de Walker)
def lueur(la, lo, gamma=1.6, fond=6, portee=200):
    pas = 360 / NUITS.shape[1]
    cos = math.cos(math.radians(la))
    ry, rx = int(portee / (111.2 * pas)) + 1, int(min(portee / (111.2 * pas * max(.12, cos)), 2000)) + 1
    i0, j0 = int((90 - la) / pas), int((lo + 180) / pas)
    i, j = np.clip(np.arange(i0 - ry, i0 + ry + 1), 0, NUITS.shape[0] - 1), np.arange(j0 - rx, j0 + rx + 1)
    y, x = (90 - (i + .5) * pas - la) * 111.2, (-180 + (j + .5) * pas - lo) * 111.2 * cos
    d2 = (y ** 2)[:, None] + (x ** 2)[None, :]
    z = np.clip(NUITS[np.ix_(i, j % NUITS.shape[1])] - fond, 0, None) / 249
    w = z ** gamma * cos / np.sqrt(d2 + 2.5 ** 2) ** 2.5
    w[d2 > portee ** 2] = 0
    cote = (np.degrees(np.arctan2(x[None, :], y[:, None])) % 360 // 45).astype(int)
    return float(w.sum() * 1000), int(np.argmax([w[cote == k].sum() for k in range(8)]))


# --- horizon : la hauteur du relief dans 24 directions, jusqu'à 30 km
AZIMUTS, PORTEES = np.arange(0, 360, 15), np.geomspace(.18, 30, 34)


@functools.lru_cache(40)
def tuile(a, b):
    n = f"Copernicus_DSM_COG_30_{'N' if a >= 0 else 'S'}{abs(a):02d}_00_{'E' if b >= 0 else 'W'}{abs(b):03d}_00_DEM"
    f, vide = DOSSIER / f'relief_{a}_{b}.tif', DOSSIER / f'relief_{a}_{b}.mer'
    if vide.exists():
        return None
    if not f.exists():
        try:
            f.write_bytes(demande(f'https://copernicus-dem-90m.s3.amazonaws.com/{n}/{n}.tif'))
        except urllib.error.HTTPError as e:
            if e.code not in (403, 404):
                raise
            vide.touch()  # pas de tuile : la mer
            return None
    with rasterio.open(f) as r:
        return r.read(1)


def altitude(la, lo):
    o, a, b = np.zeros(la.shape), np.floor(la).astype(int), np.floor(lo).astype(int)
    for x, y in set(zip(a.tolist(), b.tolist())):
        t, m = tuile(x, y), (a == x) & (b == y)
        if t is not None:
            o[m] = t[np.clip(((x + 1 - la[m]) * t.shape[0]).astype(int), 0, t.shape[0] - 1), np.clip(((lo[m] - y) * t.shape[1]).astype(int), 0, t.shape[1] - 1)]
    return np.maximum(o, 0)


def horizon(la, lo):
    k, p = math.cos(math.radians(la)), .0008
    h = float(np.median(altitude(la + np.array([0, p, -p, 0, 0]), lo + np.array([0, 0, 0, p / k, -p / k]))))
    x, y = np.sin(np.radians(AZIMUTS))[:, None] * PORTEES, np.cos(np.radians(AZIMUTS))[:, None] * PORTEES
    z = altitude((la + y / 111.2).ravel(), (lo + x / (111.2 * k)).ravel()).reshape(x.shape)
    # l'œil à 2 m du sol ; la Terre ronde et la réfraction cachent un peu le relief lointain
    e = np.degrees(np.arctan2(z - h - 2 - PORTEES ** 2 * 1000 / 12742 * .87, PORTEES * 1000))
    return h, np.maximum(e.max(1), 0)


# --- candidats
def ign(couche, filtre, depart=0, nombre=5000, champs=None):
    q = dict(SERVICE='WFS', VERSION='2.0.0', REQUEST='GetFeature', TYPENAMES='BDTOPO_V3:' + couche, OUTPUTFORMAT='application/json', COUNT=nombre, STARTINDEX=depart, CQL_FILTER=filtre)
    return json.loads(demande('https://data.geopf.fr/wfs/ows?' + urllib.parse.urlencode({**q, **({'PROPERTYNAME': champs} if champs else {})}), 50))


def points(g):
    return [g] if isinstance(g[0], (int, float)) else [p for x in g for p in points(x)]


def ign_tout(couche, nature):
    r = ign(couche, f"nature='{nature}'")
    L, n = r['features'], int(r.get('numberMatched') or r['totalFeatures'])
    for s in range(5000, n, 5000):
        L += ign(couche, f"nature='{nature}'", s)['features']
    o = []
    for f in L:
        if f['geometry']:
            P, q = points(f['geometry']['coordinates']), f['properties']
            o.append([sum(p[1] for p in P) / len(P), sum(p[0] for p in P) / len(P), q.get('toponyme') or q.get('toponyme_principal'), q.get('insee_commune')])
    return json.dumps(o).encode()


def wikidata(genre):
    sur = '/wdt:P279*' if genre == 'vue' else ''
    s = f'''SELECT ?i ?c ?fr ?n WHERE {{ ?i wdt:P31{sur} wd:{WIKIDATA[genre]}; wdt:P625 ?c; wikibase:sitelinks ?n; rdfs:label ?fr. FILTER(lang(?fr)="fr") {'' if genre == 'col' else 'FILTER(?n>0)'} }}'''
    L = json.loads(demande('https://query.wikidata.org/sparql?format=json&query=' + urllib.parse.quote(s), 100))['results']['bindings']
    vus = {}
    for b in L:
        m = re.match(r'Point\((\S+) (\S+)\)', b['c']['value'], re.I)
        if m:
            vus.setdefault(b['i']['value'], [float(m[2]), float(m[1]), b['fr']['value'], None])
    return json.dumps(list(vus.values())).encode()


def geonames():
    z = zipfile.ZipFile(io.BytesIO(demande('https://download.geonames.org/export/dump/FR.zip', 120)))
    genre, o = {'PASS': 'col', 'BCH': 'plage', 'CAPE': 'cap'}, []
    for l in z.read('FR.txt').decode().splitlines():
        c = l.split('\t')
        if c[7] in genre:
            o.append([genre[c[7]], float(c[4]), float(c[5]), c[1], None])
    return json.dumps(o).encode()


def candidats():
    lit = lambda nom, f: json.loads(garde(nom, f).read_text())
    L = [('vue', *x) for x in lit('ign-vue.json', lambda: ign_tout('zone_d_activite_ou_d_interet', 'Point de vue'))]
    L += [('plage', *x) for x in lit('ign-plage.json', lambda: ign_tout('detail_orographique', 'Plage'))]
    for g in WIKIDATA:
        L += [(g, *x) for x in lit(f'wikidata-{g}.json', lambda: wikidata(g))]
    L += [tuple(x) for x in lit('geonames.json', geonames)]
    dans = lambda c, z: z[0] < c[1] < z[1] and z[2] < c[2] < z[3]
    return [c for c in L if not (c[3] and ECARTES.match(c[3])) and any(dans(c, z) for z in FRANCE) and (not ZONE or dans(c, ZONE))]


def note(c):
    """Plus petit, mieux c'est. Rien si l'endroit est trop éclairé ou enfermé au sud."""
    genre, la, lo, nom, commune = c
    lum, cote = lueur(la, lo)
    if lum > 140:
        return None
    h, e = horizon(la, lo)
    sud = e[(AZIMUTS >= 90) & (AZIMUTS <= 270)]
    if sud.mean() > 7 or sud.max() > 24:
        return None
    n = math.log(max(lum, 2)) + sud.mean() / 6 + {'vue': 0, 'col': .35, 'plage': .3, 'cap': .5}[genre] - (.15 if nom else 0)
    return dict(note=n, genre=genre, la=la, lo=lo, nom=nom, commune=commune, lum=lum, cote=cote, alt=h)


# --- accès : une route goudronnée, publique, ouverte aux voitures, à moins de 250 m
def ecart(la, lo, g):
    k, m = math.cos(math.radians(la)), 9e9
    if not isinstance(g[0][0], (int, float)):
        return min(ecart(la, lo, x) for x in g)
    q = [((p[0] - lo) * 111200 * k, (p[1] - la) * 111200) for p in g]
    for (a, b), (c, d) in zip(q, q[1:]):
        u, v = c - a, d - b
        t = max(0, min(1, -(a * u + b * v) / ((u * u + v * v) or 1)))
        m = min(m, math.hypot(a + t * u, b + t * v))
    return m


def acces(c):
    la, lo, e = c['la'], c['lo'], .0045
    k = e / math.cos(math.radians(la))
    carre = f"BBOX(geometrie,{lo - k},{la - e},{lo + k},{la + e},'EPSG:4326')"
    R = ign('troncon_de_route', carre, 0, 300, 'geometrie,nature,acces_vehicule_leger,prive,periode_de_fermeture')['features']
    ok = []
    for f in R:
        q, m = f['properties'], ecart(la, lo, f['geometry']['coordinates'])
        if m <= 250 and q.get('acces_vehicule_leger') == 'Libre' and not q.get('prive') and str(q.get('nature')).startswith(('Route à 1', 'Route à 2', 'Rond')):
            ok.append((m, bool(q.get('periode_de_fermeture'))))
    if not ok:
        return False
    P = ign('equipement_de_transport', carre + " AND nature='Parking'", 0, 60)['features']
    return dict(hiver=min(ok)[1], parking=any(ecart(la, lo, f['geometry']['coordinates']) < 500 for f in P))


def espace(L, etat, km=11):
    """Le meilleur d'abord, puis un seul par rayon de 11 km ; ceux dont l'accès est refusé laissent leur place."""
    cases, S = {}, []
    for i, c in enumerate(L):
        if etat.get(i) is False:
            continue
        a, b = int(c['la'] * 8), int(c['lo'] * 5)
        if any(distance(c['la'], c['lo'], L[j]['la'], L[j]['lo']) < km for x in (a - 1, a, a + 1) for y in (b - 1, b, b + 1) for j in cases.get((x, y), ())):
            continue
        cases.setdefault((a, b), []).append(i)
        S.append(i)
    return S


def france():
    C = candidats()
    print(len(C), 'candidats', flush=True)
    L = sorted((n for n in map(note, C) if n), key=lambda n: n['note'])
    print(len(L), 'sombres et dégagés', flush=True)
    etat = {}
    while True:
        S = espace(L, etat)
        reste = [i for i in S if i not in etat]
        if not reste:
            break
        with F.ThreadPoolExecutor(12) as p:
            etat.update(zip(reste, p.map(lambda i: acces(L[i]), reste)))
        print(len(S), 'retenus,', len(reste), 'accès contrôlés', flush=True)
    return [{**L[i], **etat[i]} for i in S]


def ailleurs():
    L = [l.split(' ', 2) for l in (RACINE / 'outils/endroits-ailleurs.txt').read_text().splitlines() if l and l[0] != '#']
    q = 'SELECT ?i ?c WHERE{ VALUES ?i{' + ' '.join('wd:' + x[0] for x in L) + '} ?i wdt:P625 ?c }'
    R = json.loads(demande('https://query.wikidata.org/sparql', 100, urllib.parse.urlencode({'query': q, 'format': 'json'}).encode()))['results']['bindings']
    P = {b['i']['value'].split('/')[-1]: [float(x) for x in b['c']['value'][6:-1].split()] for b in R}
    o = []
    for i, genre, nom in L:
        if i not in P:
            print('sans position, laissé de côté :', nom, file=sys.stderr)
            continue
        lo, la = P[i]
        lum, cote = lueur(la, lo)
        o.append(dict(genre=genre, la=la, lo=lo, nom=nom, commune=None, lum=lum, cote=cote, alt=horizon(la, lo)[0], parking=2, hiver=False))
    return o


def locaux():
    o = []
    for l in (RACINE / 'outils/endroits-locaux.txt').read_text().splitlines():
        if l[0] == '#':
            continue
        la, lo, genre, reste = l.split(' ', 3)
        la, lo, (nom, commune) = float(la), float(lo), reste.split('|')
        c = dict(genre=genre, la=la, lo=lo, nom=nom, commune=None, ville=commune, local=True, alt=horizon(la, lo)[0])
        c['lum'], c['cote'] = lueur(la, lo)
        a = acces(c)
        if a:
            o.append({**c, **a})
        else:
            print('pas de route contrôlée, laissé de côté :', nom, file=sys.stderr)
    return o


def communes():
    L = (re.match(r'(\w{5}) (-?\d+) (-?\d+) (.+)', l) for l in (RACINE / 'communes.txt').read_text().splitlines())
    L = [m for m in L if m]
    # les centres, au dixième de degré, servent à trouver le département d'un col ou d'un cap sans commune connue
    CENTRES.extend((int(m[2]) / 10, int(m[3]) / 10, m[1]) for m in L)
    return {m[1]: m[4] for m in L}


def feux(c):
    """Vrai si le massif peut être fermé l'été ; une plage ne l'est pas."""
    if c['genre'] == 'plage':
        return False
    k = c['commune'] or min(((c['la'] - a) ** 2 + ((c['lo'] - b) * .73) ** 2, k) for a, b, k in CENTRES)[1]
    return k[:2] in FEUX


def ligne(c, noms):
    k = c['commune'] or ''
    k = '75056' if k.startswith('751') else '69123' if k.startswith('6938') else '13055' if k.startswith('132') else k
    n = re.sub(r'\s+', ' ', (c['nom'] or '').replace('’', "'")).strip()
    n = re.sub(r',? *(point de vue|panorama)$', '', n, flags=re.I) or n
    n, commune = n[:1].upper() + n[1:], c.get('ville') or noms.get(k, '')
    if commune in FERMEES:
        return None
    if not n and not commune:
        return None
    lum = round(c['lum']) if c['lum'] >= 10 else round(c['lum'], 1)
    return (round(c['la'], 4), round(c['lo'], 4), GENRES[c['genre']], round(c['alt']), lum, c['cote'], int(c['parking']), int(c['hiver']) + 2 * (c['parking'] != 2 and feux(c)) + 4 * bool(c.get('local')), f'{n}|{commune}')


if __name__ == '__main__':
    A = argparse.ArgumentParser()
    A.add_argument('--dossier', default='/tmp/endroits', type=pathlib.Path)
    A.add_argument('--zone', help='latitude min,max,longitude min,max')
    A = A.parse_args()
    DOSSIER, ZONE = A.dossier, [float(x) for x in A.zone.split(',')] if A.zone else None
    DOSSIER.mkdir(parents=True, exist_ok=True)
    with rasterio.open(garde('nuit.tif', lambda: demande(NUIT, 120))) as r:
        NUITS = r.read(1).astype(np.float32)
    noms = communes()
    L = sorted(l for l in (ligne(c, noms) for c in france() + ([] if ZONE else locaux())) if l)
    if not ZONE:
        L += sorted(l for l in (ligne(c, noms) for c in ailleurs()) if l)
    texte = '\n'.join(','.join(map(str, l)) for l in L) + '\n'
    if ZONE:
        print(texte)
    else:
        mois = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split()
        t = time.localtime()
        (RACINE / 'endroits.txt').write_text(ENTETE.format(date=f'{t.tm_mday} {mois[t.tm_mon - 1]} {t.tm_year}') + texte)
        print(len(L), 'endroits écrits')
