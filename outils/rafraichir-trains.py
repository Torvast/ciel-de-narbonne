"""Télécharge les orbites des grands réseaux internet par satellite (CelesTrak) et en tire deux fichiers :
- trains.csv : les satellites lancés il y a peu et encore groupés en « train », avec leur orbite complète (deux fois par jour) ;
- essaims.bin : tous les satellites de ces réseaux, en très abrégé, pour les montrer d'un coup (une fois par jour).
Rien n'est remplacé si les données de Starlink ou d'Amazon Leo sont incomplètes ou mal formées ; un des trois autres réseaux peut manquer un jour.
Règles de CelesTrak : format CSV, un téléchargement par mise à jour, aucun nouvel essai après une erreur.
Usage : python3 outils/rafraichir-trains.py [dossier contenant starlink.csv, kuiper.csv…, pour un essai sans réseau]
SPDX-License-Identifier: MIT"""
import csv, datetime, gzip, io, math, os, pathlib, re, struct, sys, urllib.error, urllib.request

ICI = pathlib.Path(__file__).resolve().parent.parent
TRAINS, ESSAIMS = ICI / 'trains.csv', ICI / 'essaims.bin'
# Amazon Leo s'est d'abord appelé Kuiper : CelesTrak garde l'ancien nom
# groupe CelesTrak, début du nom, nombre minimal et maximal attendu ; le même ordre que RESEAUX dans essaims.js
GROUPES = [('starlink', 'STARLINK', 5000, 60000), ('kuiper', 'KUIPER', 100, 20000), ('oneweb', 'ONEWEB', 300, 5000), ('qianfan', 'QIANFAN', 50, 20000), ('hulianwang', 'HULIANWANG', 50, 20000)]
COLONNES = 'OBJECT_NAME,OBJECT_ID,EPOCH,MEAN_MOTION,ECCENTRICITY,INCLINATION,RA_OF_ASC_NODE,ARG_OF_PERICENTER,MEAN_ANOMALY,EPHEMERIS_TYPE,CLASSIFICATION_TYPE,NORAD_CAT_ID,ELEMENT_SET_NO,REV_AT_EPOCH,BSTAR,MEAN_MOTION_DOT,MEAN_MOTION_DDOT'.split(',')
essai = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
maintenant = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
J2, RT, MU = 1.08263e-3, 6378.137, 398600.4418


def note(t):  # visible aussi dans le résumé du passage, sur GitHub
    print(t)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(t + '\n')


def etat(e):  # nouveau, rien ou rate : l'étape suivante du robot en dépend
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as f:
            f.write(f'etat={e}\n')


def lire(groupe, nom, mini, maxi):
    if essai:
        texte = (essai / f'{groupe}.csv').read_text('utf-8')
    else:
        q = urllib.request.Request(f'https://celestrak.org/NORAD/elements/gp.php?GROUP={groupe}&FORMAT=csv', headers={'User-Agent': 'ciel-de-narbonne (https://github.com/Torvast/ciel-de-narbonne)', 'Accept-Encoding': 'gzip'})
        with urllib.request.urlopen(q, timeout=90) as rep:
            brut = rep.read(20_000_000)
            texte = (gzip.decompress(brut) if rep.headers.get('Content-Encoding') == 'gzip' else brut).decode('utf-8')
    lignes = list(csv.reader(io.StringIO(texte.strip())))
    if not lignes or lignes[0] != COLONNES:
        raise ValueError(f'{groupe} : colonnes inattendues : ' + texte[:120].replace('\n', ' '))
    if not mini <= len(lignes) - 1 <= maxi or any(len(l) != len(COLONNES) for l in lignes):
        raise ValueError(f'{groupe} : {len(lignes) - 1} lignes, ou une ligne incomplète')
    R = []
    for l in lignes[1:]:
        r = dict(zip(COLONNES, l))
        if not re.fullmatch(r"[\w .()\[\]&/+'#:-]{1,60}", r['OBJECT_NAME'], re.A) or not re.fullmatch(r'\d{4}-\d{3}[A-Z]{1,3}', r['OBJECT_ID']) or not r['NORAD_CAT_ID'].isdigit():
            raise ValueError(f'{groupe} : nom ou numéro inattendu : ' + repr(r['OBJECT_NAME']))
        v = {c: float(r[c]) for c in COLONNES[3:9] + COLONNES[14:]}
        if not all(math.isfinite(x) for x in v.values()):
            raise ValueError(f'{groupe} : nombre inattendu')
        if not r['OBJECT_NAME'].startswith(nom) or not 12.5 < v['MEAN_MOTION'] < 16.9 or v['ECCENTRICITY'] > .02:
            continue  # orbite particulière : la formule abrégée ne lui irait pas
        r.update(v=v, quand=datetime.datetime.fromisoformat(r['EPOCH']))
        R.append(r)
    return R


def avance(r, date):  # ascension du nœud et angle depuis le nœud, à une autre date (orbite ronde, Terre aplatie)
    v, n = r['v'], r['v']['MEAN_MOTION']
    i, a = math.radians(v['INCLINATION']), (MU / (n * 2 * math.pi / 86400) ** 2) ** (1 / 3)
    k, j = 1.5 * J2 * (RT / a) ** 2 * n * 360, (date - r['quand']).total_seconds() / 86400
    return (v['RA_OF_ASC_NODE'] - k * math.cos(i) * j) % 360, (v['ARG_OF_PERICENTER'] + v['MEAN_ANOMALY'] + (n * 360 + k * (2 - 2.5 * math.sin(i) ** 2)) * j) % 360


def train(L, date):  # le groupe serré d'un lancement, ou rien s'il s'est déjà dispersé
    P = sorted(((avance(r, date)[1], r) for r in L), key=lambda p: p[0])
    n, k = len(P), max(8, math.ceil(len(P) * .7))
    if n < k:
        return []
    arcs = [((P[(i + k - 1) % n][0] - P[i][0]) % 360, i) for i in range(n)]
    arc, i = min(arcs)
    if arc > 32:
        return []
    G = [P[(i + j) % n] for j in range(k)]
    j = k
    while j < n and (P[(i + j) % n][0] - G[-1][0]) % 360 < 3:  # ceux qui suivent de près
        G.append(P[(i + j) % n]); j += 1
    m = i - 1
    while len(G) < n and (G[0][0] - P[m % n][0]) % 360 < 3:
        G.insert(0, P[m % n]); m -= 1
    if (G[-1][0] - G[0][0]) % 360 > 45:
        return []
    noeuds = [math.radians(avance(r, date)[0]) for _, r in G]
    x, y = sum(map(math.cos, noeuds)) / len(G), sum(map(math.sin, noeuds)) / len(G)
    return [r for _, r in G] if math.hypot(x, y) > .999 else []  # même plan, à quelques degrés près


try:
    if not essai and not os.environ.get('FORCER') and TRAINS.exists() and ESSAIMS.exists():  # deux fois par jour suffisent : les fichiers font 2 Mo
        t = TRAINS.read_text('utf-8').splitlines()[0]
        d = datetime.datetime.fromisoformat(t.split(' ')[-1])
        if maintenant - d < datetime.timedelta(hours=10):
            note(f'Trains déjà relevés le {d:%d/%m/%Y %H:%M} UTC.')
            etat('rien')
            sys.exit()
    F, rates = [], []
    for g in GROUPES:
        try:
            F.append(lire(*g))
        except (urllib.error.URLError, TimeoutError, ValueError, OSError) as e:
            if g[0] in ('starlink', 'kuiper'):
                raise
            print(f'::warning::{g[0]} : {e}')
            rates.append(g[0])
            F.append([])
    date = max(r['quand'] for L in F for r in L)
    if not maintenant - datetime.timedelta(days=8) < date < maintenant + datetime.timedelta(days=3):
        raise ValueError(f'date impossible : {date}')
    sortie, noms = [], []
    for (g, *_), L in zip(GROUPES, F):
        V = {}
        for r in L:
            V.setdefault(r['OBJECT_ID'][:8], []).append(r)
        for code in sorted(V)[-14:]:  # seuls les derniers lancements peuvent être encore groupés
            T = train(V[code], date)
            if T:
                sortie += T
                noms.append(f'{g} {code} ({len(T)})')
    # première ligne : date du relevé ; ensuite, des lignes CelesTrak, de la tête à la queue de chaque train
    corps = ['# ' + ', '.join(f'{len(L)} {g[0]}' for g, L in zip(GROUPES, F)) + f', {maintenant:%Y-%m-%dT%H:%M}', ','.join(COLONNES)]
    corps += [','.join(r[c] for c in COLONNES) for r in reversed(sortie)]
    TRAINS.write_text('\n'.join(corps) + '\n', 'utf-8')
    note(f'{len(noms)} train(s) : ' + (', '.join(noms) or 'aucun') + '.')
    vieux = None
    if ESSAIMS.exists() and not essai:
        vieux = datetime.datetime.fromtimestamp(struct.unpack('<4sI', ESSAIMS.read_bytes()[:8])[1], datetime.timezone.utc).replace(tzinfo=None)
    ancien = not ESSAIMS.exists() or ESSAIMS.read_bytes()[:4] != b'ESS2'
    if ancien or not vieux or maintenant - vieux > datetime.timedelta(hours=60 if rates else 20):  # un réseau manquant : on garde un peu l'ancien fichier
        d0 = maintenant.replace(minute=0, second=0, microsecond=0)
        t = b'ESS2' + struct.pack(f'<{len(F) + 2}I', int(d0.replace(tzinfo=datetime.timezone.utc).timestamp()), len(F), *map(len, F))
        q = lambda x, m: min(65535, round(x / m * 65536) % 65536)
        for L in F:
            for r in L:  # inclinaison, nœud, angle depuis le nœud, tours par jour
                n, u = avance(r, d0)
                t += struct.pack('<HHHH', q(r['v']['INCLINATION'], 180), q(n, 360), q(u, 360), round((r['v']['MEAN_MOTION'] - 12) / 5 * 65535))
        ESSAIMS.write_bytes(t)
        note('Tous les satellites : ' + ', '.join(f'{len(L)} {g[0]}' for g, L in zip(GROUPES, F)) + f', {len(t) // 1024} Ko.')
    etat('nouveau')
except (urllib.error.URLError, TimeoutError, ValueError, OSError) as e:
    # un raté n'a rien de grave : la page cesse simplement de montrer des trains trop vieux
    print(f'::warning::Trains non rafraîchis : {e}')
    note(f'Trains non rafraîchis : {e}')
    etat('rate')
