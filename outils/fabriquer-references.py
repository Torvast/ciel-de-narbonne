"""Fabrique outils/references.json : les valeurs de référence du contrôle scientifique (outils/verifier-science.cjs).
Aucune ne vient des bibliothèques de la page. Sources : JPL Horizons (NASA), catalogues d'éclipses de la NASA (F. Espenak et J. Meeus),
et un second calcul avec Skyfield (éphéméride DE421 du JPL) et la bibliothèque Python sgp4 (code de D. Vallado).
À relancer seulement pour étendre le contrôle : les références sont figées exprès, un essai qui échoue ne se répare pas en les refaisant.
Usage : pip install skyfield==1.55 skyfield-data==7.0.0 sgp4==2.27
        python3 outils/fabriquer-references.py [dossier de copies des pages, si le réseau n'est pas ouvert]
SPDX-License-Identifier: MIT"""
import csv, datetime, html, json, pathlib, re, sys, urllib.request, warnings
import numpy as np, sgp4, skyfield
from sgp4 import exporter, omm
from sgp4.api import Satrec
from skyfield import almanac
from skyfield.api import Loader, Star, wgs84
from skyfield.framelib import ecliptic_frame
from skyfield.sgp4lib import TEME, EarthSatellite
from skyfield_data import get_skyfield_data_path
warnings.filterwarnings('ignore')
ICI = pathlib.Path(__file__).resolve().parent
COPIES = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
UTC, ZERO = datetime.timezone.utc, datetime.datetime(1970, 1, 1, tzinfo=datetime.timezone.utc)
LIEUX = {'narbonne': (43.184, 3.004), 'tromso': (69.649, 18.955), 'tokyo': (35.69, 139.692), 'ushuaia': (-54.807, -68.304), 'quito': (-.18, -78.467)}
ms = lambda d: round((d - ZERO).total_seconds() * 1000)
date = lambda x: ZERO + datetime.timedelta(milliseconds=float(x))


def lit(nom, url):
    if COPIES:
        return (COPIES / nom).read_text('utf-8')
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'ciel-de-narbonne (https://github.com/Torvast/ciel-de-narbonne)'}), timeout=60) as r:
        return r.read().decode('utf-8', 'replace')


def horizons(nom, corps, centre, quantites, instants):
    u = f"https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND='{corps}'&OBJ_DATA='NO'&EPHEM_TYPE='OBSERVER'&{centre}&TLIST='{instants}'&QUANTITIES='{quantites}'&ANG_FORMAT='DEG'&EXTRA_PREC='YES'&CSV_FORMAT='YES'"
    o = []
    for l in lit('jpl-' + nom.replace(' ', '-') + '.txt', u).split('$$SOE')[1].split('$$EOE')[0].strip().splitlines():
        c = [x.strip() for x in l.split(',')]
        o.append([ms(datetime.datetime.strptime(c[0], '%Y-%b-%d %H:%M:%S.%f').replace(tzinfo=UTC)), *[float(x) for x in c[3:] if x]])
    return o


R = {'_': {'fait': str(datetime.date.today()), 'versions': f'skyfield {skyfield.__version__}, DE421, sgp4 {sgp4.__version__}'}}

# 1. Horizons : position apparente (équateur et équinoxe de la date), azimut et hauteur sans réfraction, distance ; temps universel
CORPS = {'Sun': '10', 'Moon': '301', 'Mercury': '199', 'Venus': '299', 'Mars': '499', 'Jupiter': '599', 'Saturn': '699', 'Uranus': '799', 'Neptune': '899', 'Pluto': '999'}
COUPLES = 'Moon-narbonne Moon-tokyo Moon-ushuaia Sun-tromso Mercury-quito Venus-narbonne Mars-tromso Jupiter-tokyo Saturn-ushuaia Uranus-quito Neptune-narbonne Pluto-tokyo'.split()
T1 = '2378537.375,2396939.625,2415020.5,2433448,2451545,2461402.25,2461619.875,2466233.5,2470172.5,2488433.5'
R['jpl'] = []
for k in COUPLES:
    a, l = k.split('-'); la, lo = LIEUX[l]
    for t, ad, de, az, al, ua, _, dt in horizons(k, CORPS[a], f"CENTER='coord@399'&SITE_COORD='{lo},{la},0'", '2,4,20,30', T1):
        R['jpl'].append([a, l, t, round(ad, 6), round(de, 6), round(az, 6), round(al, 6), round(ua, 9), round(dt, 2)])
# sondes et comète : direction J2000 vue du centre de la Terre
G = "CENTER='500@399'"; T2 = '2461402.25,2463000.5,2466000.5,2469000.5'
R['sondes'] = [[n, t, round(ad, 6), round(de, 6), round(ua, 7)] for n, c, T in [
    ('Voyager 1', '-31', T2), ('Voyager 2', '-32', T2), ('Pioneer 10', '-23', T2), ('Pioneer 11', '-24', T2), ('New Horizons', '-98', '2461402.25,2462200.5'),
    ('Roadster', '-143205', '2461402.25,2462000.5,2463000.5'), ('Encke', 'DES%3D2P%3BCAP%3BNOFRAG', '2461390.5,2461410.5,2461430.5,2461450.5,2461470.5')] for t, ad, de, ua, _ in horizons(n, c, G, '1,20', T)]

# 2. catalogues de la NASA, 2001 à 2100, en temps terrestre (jours depuis J2000)
MOIS = {m: i + 1 for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}
for cle, page in (('sol', 'SEcat5/SE2001-2100.html'), ('lun', 'LEcat5/LE2001-2100.html')):
    texte = html.unescape(re.sub('<[^>]+>', '', '\n'.join(re.findall(r'<pre>(.*?)</pre>', lit(f'nasa-{cle}.html', 'https://eclipse.gsfc.nasa.gov/' + page), re.S | re.I))))
    R[cle] = []
    for l in texte.split('\n'):
        if not re.match(r'\s*\d{5}\s', l): continue
        c = l.split(); d = datetime.datetime.strptime(f'{c[1]} {MOIS[c[2]]} {c[3]} {c[4]}', '%Y %m %d %H:%M:%S')
        t = round((d - datetime.datetime(2000, 1, 1, 12)).total_seconds() / 86400, 6)
        R[cle].append([t, c[8], float(c[10])] if cle == 'sol' else [t, c[8], float(c[11]), float(c[12]), *[0 if x == '-' else float(x) for x in c[13:16]]])

# 3. second calcul, avec Skyfield et DE421
ld = Loader(get_skyfield_data_path(), verbose=False, expire=False); ts = ld.timescale(builtin=True); E = ld('de421.bsp'); terre, soleil, lune = E['earth'], E['sun'], E['moon']
# la page compte en temps universel (rotation de la Terre). Avant 1972, le temps « UTC » de Skyfield s'en écarte : 13 s en 1950, 45 s en 1900
temps = lambda L: ts.ut1_jd(2440587.5 + np.asarray(L, float) / 864e5)
utc = lambda L: ts.from_datetimes([date(x) for x in L])  # les satellites, eux, sont datés en UTC


def eclipse(site, x):  # même géométrie que la page : disques de 695 700 km et de 1 737,4 km, vus du lieu
    o = (terre + site).at(temps(x)); s, m = o.observe(soleil).apparent(), o.observe(lune).apparent(); rs = np.arcsin(695700 / s.distance().km); r = np.arcsin(1737.4 / m.distance().km) / rs; d = s.separation_from(m).radians / rs
    a = np.arccos(np.clip((d * d + 1 - r * r) / (2 * d), -1, 1)); b = np.arccos(np.clip((d * d + r * r - 1) / (2 * d * r), -1, 1)); p = (a - np.sin(2 * a) / 2 + r * r * (b - np.sin(2 * b) / 2)) / np.pi
    return d, r, np.where(d >= 1 + r, 0, np.where(d <= r - 1, 1, np.where(d <= 1 - r, r * r, p))), s.altaz('standard')[0].degrees


R['locales'] = []
# Bilbao et Madrid encadrent la limite nord et sud de la totalité de 2026, Malaga et Séville celle de 2027
VILLES = dict(LIEUX, reims=(49.258, 4.032), bilbao=(43.263, -2.935), madrid=(40.417, -3.704), valence=(39.47, -.376), barcelone=(41.387, 2.17), malaga=(36.721, -4.421), seville=(37.389, -5.984), louxor=(25.69, 32.64), reykjavik=(64.147, -21.94))
for annee in (1900, 1999, 2026, 2027, 2028):
    t0, t1 = ts.utc(annee, 1, 1), ts.utc(annee + 1, 1, 1); g = np.arange(t0.tt, t1.tt, .02); o = terre.at(ts.tt_jd(g)); q = o.observe(soleil).apparent().separation_from(o.observe(lune).apparent()).degrees
    for i in np.where((q[1:-1] < q[:-2]) & (q[1:-1] < q[2:]) & (q[1:-1] < 1.6))[0]:
        c = ms(ts.tt_jd(g[i + 1]).utc_datetime())
        for n, (la, lo) in VILLES.items():
            site = wgs84.latlon(la, lo); x = np.arange(c - 144e5, c + 144e5, 6e4); d, r, p, al = eclipse(site, x); v = (d < 1 + r) & (al > -1)
            if not v.any(): continue
            x = np.arange(x[v][0] - 6e4, x[v][-1] + 6e4, 4e3); d, r, p, al = eclipse(site, x); tout = d < 1 + r; v = tout & (al > 0)
            if v.sum() < 60: continue
            k = np.where(v)[0]; m = k[np.argmin(d[k])]; bord = not bool((al[tout] > 0).all())
            if p[m] < .02: continue
            sorte = 'totale' if (d[k] <= r[k] - 1).any() else 'annulaire' if (d[k] <= 1 - r[k]).any() else 'partielle'
            R['locales'].append([n, la, lo, int(x[k[0]]), int(x[m]), int(x[k[-1]]), round(float(p[m]), 4), sorte, round(float(al[m]), 1), int(bord)])

lon = lambda a, c: a.observe(c).apparent().frame_latlon(ecliptic_frame)[1].degrees
R['phases'], R['apsides'], R['levers'] = [], [], []
for a in (1900, 1950, 2027, 2049):
    t, k = almanac.find_discrete(ts.utc(a, 1, 1), ts.utc(a, 5, 1), almanac.moon_phases(E)); R['phases'] += [[int(q), round(x.tt - 2451545, 6)] for x, q in zip(t, k)]
    g = np.arange(ts.utc(a, 1, 1).tt, ts.utc(a, 5, 1).tt, 1 / 48); r = (lune - terre).at(ts.tt_jd(g)).distance().km
    for i in range(1, len(g) - 1):
        if (r[i] - r[i - 1]) * (r[i + 1] - r[i]) < 0:
            c = np.polyfit([-1, 0, 1], r[i - 1:i + 2], 2); s = -c[1] / 2 / c[0]; R['apsides'].append([int(c[0] < 0), round(g[i] + s / 48 - 2451545, 6), round(float(np.polyval(c, s)), 1)])
RAYON = {'Sun': 695700, 'Moon': 1737.4}  # bord supérieur, réfraction de 34 minutes d'arc : la convention des almanachs
for n, (la, lo) in LIEUX.items():
    for a in ('Sun', 'Moon', 'Venus', 'Jupiter'):
        for j in ('1950-05-05', '2027-03-20', '2027-06-21'):
            t0 = ms(datetime.datetime.fromisoformat(j).replace(tzinfo=UTC)); x = t0 + 6e4 * np.arange(2881)
            al, _, di = (terre + wgs84.latlon(la, lo)).at(temps(x)).observe(E[{'Jupiter': 'jupiter barycenter'}.get(a, a.lower())]).apparent().altaz(); h = al.degrees + 34 / 60 + np.degrees(np.arcsin(RAYON.get(a, 0) / di.km))
            for sens in (1, -1):
                i = np.where((h[:-1] * sens < 0) & (h[1:] * sens >= 0))[0]; R['levers'].append([a, la, lo, t0, sens, round(x[i[0]] + 6e4 * h[i[0]] / (h[i[0]] - h[i[0] + 1])) if len(i) else None])

# étoiles : position J2000 de la page amenée dans le ciel du lieu ; seul le changement de repère est contrôlé (aberration comprise dans la référence)
R['etoiles'] = []
for ad, de, *_, nom in [e for e in json.loads((ICI.parent / 'etoiles.json').read_text('utf-8')) if e[-1] in ('Sirius', 'Arcturus', 'Véga', 'Canopus', 'Étoile polaire')]:
    for a in (1950, 2027, 2049):
        for n in ('narbonne', 'ushuaia'):
            j = ms(datetime.datetime(a, 4, 7, 21, tzinfo=UTC)); t = temps([j]); al, az, _ = (terre + wgs84.latlon(*LIEUX[n])).at(t).observe(Star(ra_hours=ad / 15 % 24, dec_degrees=de)).apparent().altaz()
            R['etoiles'].append([nom, ad, de, *LIEUX[n], j, round(float(az.degrees[0]), 5), round(float(al.degrees[0]), 5)])
# réfraction : hauteur vraie, hauteur apparente (formule de Bennett, 10 °C et 1 010 mb)
from skyfield.earthlib import refract
R['refraction'] = [[h, round(float(refract(h, 10, 1010)), 4)] for h in (-.5, 0, .5, 1, 2, 5, 10, 20, 45, 80)]

# 4. satellites : les cas officiels de la vérification de SGP4 (AIAA 2006-6753), puis des orbites réelles figées
L = (pathlib.Path(sgp4.__file__).parent / 'SGP4-VER.TLE').read_text().split('\n'); R['sgp4'] = []
for i, l in enumerate(L):
    if not l.startswith('1 '): continue
    s = Satrec.twoline2rv(l[:69], L[i + 1][:69]); s.intldesg = s.intldesg.strip() or '58002B'; o = {k: str(v) for k, v in exporter.export_omm(s, 'X').items()}
    a, b, pas = [float(x) for x in L[i + 1][69:].split()[:3]]; ep = (s.jdsatepoch - 2440587.5 + s.jdsatepochF) * 864e5; P = []
    for x in np.linspace(a, b, 5):
        t = round(ep + x * 6e4); e, p, _ = s.sgp4(2440587.5 + t // 86400000, t % 86400000 / 864e5); P.append([t, *([None] if e else [round(q, 4) for q in p])])
    R['sgp4'].append([o, P])
lignes = {r['OBJECT_NAME']: r for r in csv.DictReader((ICI.parent / 'satellites.csv').open(encoding='utf-8'))}
S = [lignes[n] for n in ('ISS (ZARYA)', 'CSS (TIANHE)', 'HST', 'ISIS 1', 'INTERCOSMOS 25', 'ENVISAT', 'SPACEMOBILE-003')]
RT, K = 6378.137, 298.257223563 / 297.257223563


def visible(p, S):  # part du disque du Soleil qui dépasse d'une Terre aplatie, vue du satellite ; sans atmosphère
    d = S - p; D = np.linalg.norm(d, axis=0); z = d / D; a = np.cross(z.T, [0, 0, 1]).T; a /= np.linalg.norm(a, axis=0); b = np.cross(z.T, a.T).T; e = np.array([[1], [1], [K]]); P = p * e; h = []
    for q in (.2, .5, .8, 1):
        for th in np.arange(0, 2 * np.pi, np.pi / 6):
            g = (z + 695700 * q / D * (np.cos(th) * a + np.sin(th) * b)) * e; B = (P * g).sum(0); h.append((B < 0) & (B * B - (g * g).sum(0) * ((P * P).sum(0) - RT ** 2) > 0))
    return 1 - np.mean(h, 0)


R['satellites'] = {'csv': [','.join(S[0]), *[','.join(r.values()) for r in S]], 'points': [], 'passages': [], 'ombres': []}
debut = ms(max(datetime.datetime.fromisoformat(r['EPOCH']) for r in S).replace(tzinfo=UTC, minute=0, second=0, microsecond=0))
for r in S:
    s = Satrec(); omm.initialize(s, r); es = EarthSatellite.from_satrec(s, ts); n = 'sat' + r['NORAD_CAT_ID']
    x = debut + 6e4 * 1511 * np.arange(-2, 10); t = utc(x); p = es.at(t)
    for q, (la, lo) in enumerate(LIEUX.values()):
        al, az, d = (es - wgs84.latlon(la, lo)).at(t).altaz(); [R['satellites']['points'].append([n, la, lo, int(x[i]), *[round(float(c), 3) for c in p[i].frame_xyz(TEME).km], round(float(az.degrees[i]), 4), round(float(al.degrees[i]), 4), round(float(d.km[i]), 2)]) for i in range(q, len(x), 5)]
    # ombre : début et fin de l'ombre complète sur une demi-journée
    x = debut + 2e3 * np.arange(21600); t = utc(x); v = visible(es.at(t).frame_xyz(TEME).km, terre.at(t).observe(soleil).apparent().frame_xyz(TEME).km) <= 0; i = np.where(v[1:] != v[:-1])[0]; R['satellites']['ombres'].append([n, int(x[0]), int(v[0]), [int(x[j + 1]) for j in i]])
    if n not in ('sat25544', 'sat48274'): continue
    for ville in ('narbonne', 'tokyo'):  # passages visibles : plus de 10° de haut, au soleil, Soleil à plus de 5° sous l'horizon
        site = wgs84.latlon(*LIEUX[ville]); x = debut + 5e3 * np.arange(7 * 17280); t = utc(x); al = (es - site).at(t).altaz()[0].degrees; k = np.where(al > 9)[0]; t = utc(x[k])
        ok = np.zeros(len(x), bool); ok[k] = (al[k] > 10) & ((terre + site).at(t).observe(soleil).apparent().altaz('standard')[0].degrees < -5) & (visible(es.at(t).frame_xyz(TEME).km, terre.at(t).observe(soleil).apparent().frame_xyz(TEME).km) > 0)
        c = np.where(ok[1:] != ok[:-1])[0] + 1
        for a, b in zip(c[::2], c[1::2]):
            m = a + np.argmax(al[a:b])
            if al[m] > 20 and b - a > 24: R['satellites']['passages'].append([n, *LIEUX[ville], int(x[a]), int(x[m]), int(x[b - 1]), round(float(al[m]), 2)])
R['satellites']['debut'] = debut
t = utc([debut]); v = terre.at(t).observe(soleil).apparent().frame_xyz(TEME).km[:, 0]; R['satellites']['soleil'] = [round(float(c), 7) for c in v / np.linalg.norm(v)]
(ICI / 'references.json').write_text('{\n' + ',\n'.join(f'"{k}":' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in R.items()) + '\n}\n', 'utf-8')
print({k: len(v) for k, v in R.items()}, {k: len(v) for k, v in R['satellites'].items() if hasattr(v, '__len__')})
