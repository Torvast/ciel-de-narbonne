"""Prévisions de nuages pour les lieux de la page, d'après le modèle GFS de la NOAA, dans nuages.json.
Données : NOAA Global Forecast System, https://registry.opendata.aws/noaa-gfs-bdp-pds (utilisation libre, sans compte ni clé).
Le script ne télécharge que le champ « nébulosité totale » (0,8 Mo sur 500 par échéance), toutes les trois heures sur deux nuits, puis toutes les six heures jusqu'à une semaine,
et en tire un pourcentage par lieu : ce fichier n'est donc plus la donnée d'origine de la NOAA.
Rien n'est remplacé si une échéance manque ou paraît douteuse. Aucun paquet à installer.
Usage : python3 outils/rafraichir-nuages.py [dossier contenant f000.grib2, f003.grib2…, pour un essai sans réseau]
SPDX-License-Identifier: MIT"""
import datetime, json, os, pathlib, re, struct, sys, urllib.error, urllib.request

ICI = pathlib.Path(__file__).resolve().parent.parent
FICHIER = ICI / 'nuages.json'
FIN = ICI / 'nuages-france.json'  # la grille fine, que la page ne lit que pour un village ou une position loin des villes
BASE = 'https://noaa-gfs-bdp-pds.s3.amazonaws.com/'
PAS, NOMBRE = 3, 20  # une valeur toutes les trois heures, pendant 57 heures
PAS2, NOMBRE2 = 6, 18  # puis toutes les six heures : 165 heures en tout, soit les six ou sept prochaines nuits
ECHEANCES = [i * PAS for i in range(NOMBRE)] + [(NOMBRE - 1) * PAS + (i + 1) * PAS2 for i in range(NOMBRE2)]
utc = datetime.timezone.utc
maintenant = datetime.datetime.now(utc)


def ecrire(variable, t):
    if os.environ.get(variable):
        with open(os.environ[variable], 'a', encoding='utf-8') as f:
            f.write(t + '\n')


def note(t):
    print(t)
    ecrire('GITHUB_STEP_SUMMARY', t)


def lieux():  # identifiant, latitude, longitude, lus dans lieux.js
    n = r'(-?\d*\.?\d+)'
    L = re.findall(r"\['([a-z0-9-]+)',.*?, " + n + ', ' + n + r", '[A-Z][A-Za-z_/-]+'", (ICI / 'lieux.js').read_text('utf-8'))
    if len(L) < 150 or len({l[0] for l in L}) != len(L):
        raise ValueError(f'{len(L)} lieux lus dans lieux.js')
    return [(i, float(la), float(lo)) for i, la, lo in L]


# --- lecture d'un champ GRIB2 (OMM, manuel des codes, FM 92) : grille régulière, compactage simple ou par groupes
def signe(b):  # entier de la forme signe puis valeur
    v = int.from_bytes(b, 'big')
    s = 1 << (8 * len(b) - 1)
    return -(v - s) if v & s else v


def entiers(b, bit, nb, large):  # nb entiers de « large » bits, à partir du bit donné
    if not large or not nb:
        return [0] * nb
    d, f = bit >> 3, (bit + nb * large + 7) >> 3
    v = int.from_bytes(b[d:f], 'big') >> (f * 8 - bit - nb * large)
    m = (1 << large) - 1
    if nb <= 64:
        return [(v >> (large * (nb - 1 - i))) & m for i in range(nb)]
    k = nb // 2 // 8 * 8 or nb // 2  # un grand nombre se découpe plus vite en deux
    return entiers(b, bit, k, large) + entiers(b, bit + k * large, nb - k, large)


def champ(b):
    """Rend (date de référence, échéance en heures, nx, ny, valeurs) ; la première valeur est à 90° N, 0° E."""
    if b[:4] != b'GRIB' or b[7] != 2 or b[-4:] != b'7777' or int.from_bytes(b[8:16], 'big') != len(b):
        raise ValueError('message GRIB2 incomplet')
    S, p = {}, 16
    while p < len(b) - 4:
        n = int.from_bytes(b[p:p + 4], 'big')
        if n < 5 or b[p + 4] in S:
            raise ValueError('sections GRIB2 inattendues')
        S[b[p + 4]] = b[p:p + n]
        p += n
    a, g, q, c, d = S[1], S[3], S[4], S[5], S[7]
    date = datetime.datetime(int.from_bytes(a[12:14], 'big'), *a[14:19], tzinfo=utc)
    nx, ny = int.from_bytes(g[30:34], 'big'), int.from_bytes(g[34:38], 'big')
    coin = [signe(g[i:i + 4]) for i in (46, 50, 55, 59, 63, 67)]
    if g[12:14] != b'\0\0' or coin != [90_000_000, 0, -90_000_000, 359_750_000, 250_000, 250_000] or g[71] or (nx, ny) != (1440, 721):
        raise ValueError(f'grille inattendue : {nx} × {ny}, {coin}')
    # discipline 0, catégorie 6, paramètre 1 : nébulosité totale ; modèle 0 : valeur à un instant donné
    if (b[6], q[7:9], q[9], q[10], q[17]) != (0, b'\0\0', 6, 1, 1) or S[6][5] != 255:
        raise ValueError('ce champ n\'est pas la nébulosité totale à un instant donné')
    modele, N = int.from_bytes(c[9:11], 'big'), int.from_bytes(c[5:9], 'big')
    R, E, D, bits = struct.unpack('>f', c[11:15])[0], signe(c[15:17]), signe(c[17:19]), c[19]
    if N != nx * ny or modele not in (0, 2, 3):
        raise ValueError(f'compactage non prévu ({modele}, {N} points)')
    if modele == 0:
        X = entiers(d, 40, N, bits)
    else:
        if c[22]:
            raise ValueError('valeurs manquantes non prévues')
        NG, l0, lb, n0, inc, der, nb = int.from_bytes(c[31:35], 'big'), c[35], c[36], int.from_bytes(c[37:41], 'big'), c[41], int.from_bytes(c[42:46], 'big'), c[46]
        ordre, octets = (c[47], c[48]) if modele == 3 else (0, 0)
        if ordre > 2:
            raise ValueError('différences non prévues')
        p = 5
        tete = [signe(d[p + i * octets:p + (i + 1) * octets]) for i in range(ordre + 1)] if ordre else []
        bit = 8 * (p + len(tete) * octets)
        T = []
        for large in (bits, lb, nb):
            T.append(entiers(d, bit, NG, large))
            bit = (bit + NG * large + 7) // 8 * 8
        refs, larges, longs = T[0], [l0 + x for x in T[1]], [n0 + inc * x for x in T[2]]
        longs[-1] = der
        if sum(longs) != N:
            raise ValueError('groupes mal comptés')
        X = []
        for r, w, n in zip(refs, larges, longs):
            X += [r + x for x in entiers(d, bit, n, w)] if w else [r] * n
            bit += w * n
        if ordre:
            mini = tete[-1]
            X[:ordre] = tete[:-1]
            if ordre == 1:
                for i in range(1, N):
                    X[i] += mini + X[i - 1]
            else:
                u, v = X[0], X[1]
                for i in range(2, N):
                    u, v = v, X[i] + mini + 2 * v - u
                    X[i] = v
    e, k = 2.0 ** E, 10.0 ** -D
    V = [(R + x * e) * k for x in X]
    if min(V) < -.5 or max(V) > 100.5 or not 40 < sum(V) / N < 85:
        raise ValueError(f'nébulosité douteuse : de {min(V):.0f} à {max(V):.0f} %, {sum(V) / N:.0f} % en moyenne')
    return date, int.from_bytes(q[18:22], 'big'), nx, ny, V


def ici(V, nx, la, lo):  # moyenne pondérée des quatre points voisins
    y, x = (90 - la) * 4, lo % 360 * 4
    j, i = min(int(y), 719), int(x) % nx
    v, u = y - j, x - int(x)
    k = (i + 1) % nx
    return (V[j * nx + i] * (1 - u) + V[j * nx + k] * u) * (1 - v) + (V[(j + 1) * nx + i] * (1 - u) + V[(j + 1) * nx + k] * u) * v


def demande(chemin, **entetes):
    q = urllib.request.Request(BASE + chemin, headers={'User-Agent': 'ciel-de-narbonne (https://github.com/Torvast/ciel-de-narbonne)', **entetes})
    with urllib.request.urlopen(q, timeout=60) as r:
        if entetes and r.status != 206:
            raise ValueError('le serveur ne sait plus envoyer un morceau de fichier')
        return r.read(6_000_000)


def nom(passe, h):
    return f'gfs.{passe:%Y%m%d}/{passe:%H}/atmos/gfs.t{passe:%H}z.pgrb2.0p25.f{h:03d}'


def index(passe, h):  # début et fin, dans le gros fichier, du champ voulu
    L = [l.split(':') for l in demande(nom(passe, h) + '.idx').decode('ascii').splitlines()]
    for i, l in enumerate(L):
        if l[3:6] == ['TCDC', 'entire atmosphere', f'{h} hour fcst'] and i + 1 < len(L):
            return int(l[1]), int(L[i + 1][1]) - 1
    raise ValueError(f'nébulosité absente de l\'échéance {h}')


def derniere():  # la passe la plus récente dont la dernière échéance utile est déjà en ligne
    p = maintenant.replace(minute=0, second=0, microsecond=0)
    p -= datetime.timedelta(hours=p.hour % 6)
    for _ in range(5):
        h0 = max(3, int((maintenant - p).total_seconds() // 3600 // PAS * PAS))
        try:
            index(p, h0 + ECHEANCES[-1])
            return p, h0
        except urllib.error.HTTPError as e:
            if e.code not in (403, 404):
                raise
        p -= datetime.timedelta(hours=6)
    raise ValueError('aucune passe récente')


def grille():  # un point tous les demi-degrés là où il y a des communes, pour les villages loin des villes suivies ; la page refait le même arrondi
    G = set()
    for l in (ICI / 'communes.txt').read_text('utf-8').splitlines():
        if l[:1] != '#' and '|' not in l:
            _, la, lo, _ = l.split(' ', 3)
            G.add((round(int(la) / 5), round(int(lo) / 5)))
    if not 300 < len(G) < 700:
        raise ValueError(f'{len(G)} points dans la grille des communes')
    return sorted(G)


def principal(dossier=None):
    L, G = lieux(), grille()
    if dossier:
        passe, h0 = None, 0
    else:
        passe, h0 = derniere()
        vieux = json.loads(FICHIER.read_text('utf-8')) if FICHIER.exists() else {}
        if vieux.get('passe') == f'{passe:%Y-%m-%dT%H:%MZ}' and vieux.get('pas2') == PAS2 and FIN.exists() and json.loads(FIN.read_text('utf-8')).get('passe') == vieux['passe']:
            note(f'Nuages : rien de plus récent que la passe du {passe:%d/%m/%Y à %H h} UTC.')
            return 'rien'
    villes = {i: [] for i, *_ in L}
    points = {g: [] for g in G}
    for e in ECHEANCES:
        h = h0 + e
        if dossier:
            b = (pathlib.Path(dossier) / f'f{h:03d}.grib2').read_bytes()
        else:
            d, f = index(passe, h)
            b = demande(nom(passe, h), Range=f'bytes={d}-{f}')
        date, ech, nx, ny, V = champ(b)
        passe = passe or date
        if date != passe or ech != h:
            raise ValueError(f'échéance inattendue : {date} + {ech} h')
        for i, la, lo in L:
            villes[i].append(max(0, min(100, round(ici(V, nx, la, lo)))))
        for g in G:
            points[g].append(max(0, min(100, round(ici(V, nx, g[0] / 2, g[1] / 2)))))
    debut = passe + datetime.timedelta(hours=h0)
    if len({tuple(v) for v in villes.values()}) < len(villes) * .7:
        raise ValueError('trop de lieux au même ciel')
    T = '{"source":"d\'après NOAA GFS 0,25°","passe":"%s","debut":"%s","pas":%d,"nombre":%d,"pas2":%d,"villes":{\n%s}}\n' % (
        f'{passe:%Y-%m-%dT%H:%MZ}', f'{debut:%Y-%m-%dT%H:%MZ}', PAS, NOMBRE, PAS2, ',\n'.join(f'"{i}":{json.dumps(v, separators=(",", ":"))}' for i, v in villes.items()))
    T2 = '{"source":"d\'après NOAA GFS 0,25°","passe":"%s","points":{\n%s}}\n' % (
        f'{passe:%Y-%m-%dT%H:%MZ}', ',\n'.join(f'"{a}_{b}":{json.dumps(v, separators=(",", ":"))}' for (a, b), v in points.items()))
    json.loads(T), json.loads(T2)
    FICHIER.write_text(T, 'utf-8')
    FIN.write_text(T2, 'utf-8')
    note(f'Nuages : {len(L)} lieux et {len(G)} points de grille, passe du {passe:%d/%m/%Y à %H h} UTC, prévisions jusqu’au {debut + datetime.timedelta(hours=ECHEANCES[-1]):%d/%m à %H h} UTC.')
    return 'nouveau'


if __name__ == '__main__':
    try:
        etat = principal(*sys.argv[1:2])
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, IndexError, OSError, struct.error) as e:
        # un raté n'a rien de grave : la page dit « Par ciel dégagé » quand la prévision est trop vieille ; le gardien alerte si cela dure
        print(f'::warning::Nuages non rafraîchis : {type(e).__name__} {e}')
        note(f'Nuages non rafraîchis : {type(e).__name__} {e}')
        etat = 'rate'
    ecrire('GITHUB_OUTPUT', 'etat=' + etat)
