"""T Coronae Borealis a-t-elle explosé ? Réponse dans tcrb.json, d'après deux sources publiques de la NASA :
1. les rayons gamma mesurés jour après jour par le satellite Fermi (table FITS, relevé préliminaire du LAT) : une nova de ce genre y brille fort, alors que rien n'en vient au calme ;
2. les circulaires GCN, où les astronomes annoncent leurs découvertes : seuls le titre, la date et le numéro servent.
Une source sur deux : « possible ». Les deux : « explosion ». Le jour où l'état change, un ticket prévient le propriétaire du projet.
On peut aussi écrire "main": true dans tcrb.json, avec l'état et le début voulus : le robot n'y touche alors plus.
Rien n'est remplacé si une réponse paraît incomplète ou douteuse. Aucun paquet à installer.
Usage : python3 outils/surveiller-tcrb.py [--essai]   (--essai : dit ce qu'il a lu, sans rien écrire)
        python3 outils/surveiller-tcrb.py --ticket    (ouvre le ticket, d'après ETAT_TCRB)
SPDX-License-Identifier: MIT"""
import datetime, html, json, math, os, pathlib, re, struct, sys, urllib.error, urllib.parse, urllib.request

FERMI = 'https://fermi.gsfc.nasa.gov/FTP/glast/data/lat/catalogs/asp/current/lightcurves/TCrB_86400.lc'
GCN = 'https://gcn.nasa.gov/circulars'
FICHIER = pathlib.Path(__file__).resolve().parent.parent / 'tcrb.json'
utc = datetime.timezone.utc
maintenant = datetime.datetime.now(utc)
iso = lambda d: f'{d:%Y-%m-%dT%H:%MZ}'
FLUX, SIGMA = 1e-6, 5  # photons/cm²/s au-dessus de 100 MeV ; T CrB est attendue vers 1e-5 (circulaire GCN 35271)
MEMOIRE = datetime.timedelta(days=45)  # au-delà, l'explosion appartient au passé : la page n'en parle plus au présent


def ecrire(variable, t):
    if os.environ.get(variable):
        with open(os.environ[variable], 'a', encoding='utf-8') as f:
            f.write(t + '\n')


def note(t):
    print(t)
    ecrire('GITHUB_STEP_SUMMARY', t)


def telecharge(url, taille):
    q = urllib.request.Request(url, headers={'User-Agent': 'ciel-de-narbonne (https://github.com/Torvast/ciel-de-narbonne)'})
    with urllib.request.urlopen(q, timeout=60) as r:
        return r.read(taille)


def table_fits(b):
    """Première table binaire d'un fichier FITS : une liste de dictionnaires."""
    p = 0
    while p < len(b):
        K = {}
        while True:
            c = b[p:p + 80].decode('latin-1')
            p += 80
            if len(c) < 80:
                raise ValueError('fichier FITS coupé')
            if c.rstrip() == 'END':
                break
            if c[8:9] == '=':
                v = c[10:].strip()
                K[c[:8].strip()] = v[1:].split("'")[0].strip() if v.startswith("'") else v.split('/')[0].strip()
        p = (p + 2879) // 2880 * 2880
        if K.get('XTENSION') == 'BINTABLE':
            break
        if int(K.get('NAXIS', 0)):
            raise ValueError('fichier FITS inattendu')
    else:
        raise ValueError('aucune table dans le fichier FITS')
    forme, noms = '>', []
    for i in range(1, int(K['TFIELDS']) + 1):
        m = re.fullmatch(r'(\d*)([DEJIAL])', K[f'TFORM{i}'])
        if not m or (m[2] != 'A' and m[1] not in ('', '1')):
            raise ValueError('colonne inattendue : ' + K[f'TFORM{i}'])
        forme += {'D': 'd', 'E': 'f', 'J': 'i', 'I': 'h', 'L': 'c', 'A': (m[1] or '1') + 's'}[m[2]]
        noms.append(K[f'TTYPE{i}'])
    pas, lignes = int(K['NAXIS1']), int(K['NAXIS2'])
    if struct.calcsize(forme) != pas or len(b) < p + pas * lignes:
        raise ValueError('table FITS incomplète')
    return [dict(zip(noms, struct.unpack_from(forme, b, p + i * pas))) for i in range(lignes)]


def gamma():
    """Jours où Fermi voit T CrB briller nettement, et toutes les mesures."""
    zero = datetime.datetime(2001, 1, 1, tzinfo=utc)  # origine des temps de Fermi
    J = []
    for r in table_fits(telecharge(FERMI, 5_000_000)):
        if abs(r['RA'] - 239.876) > .1 or abs(r['DEC'] - 25.92) > .1:
            raise ValueError('ce n\'est pas T CrB')
        J.append((zero + datetime.timedelta(seconds=r['START']), r['FLUX_100_300000'], r['ERROR_100_300000'], r['UL_100_300000'] == b'T', r['TEST_STATISTIC']))
    J.sort(key=lambda j: j[0])
    if len(J) < 1000 or not maintenant - datetime.timedelta(days=400) < J[-1][0] < maintenant + datetime.timedelta(days=2):
        raise ValueError(f'mesures trop peu nombreuses ou mal datées : {len(J)}')
    fort = lambda j: not j[3] and math.isfinite(j[1]) and math.isfinite(j[2]) and j[2] > 0 and j[1] >= FLUX and j[1] / j[2] >= SIGMA
    return [j[0] for j in J if fort(j)], J


# un titre qui annonce l'explosion, et pas l'attente, un essai manqué ou un autre astre
NOM = re.compile(r'\bT[\s_-]*(CrB|Cor(onae)?\s*Bor(ealis)?)\b', re.I)
DIT = re.compile(r'erupt|outburst|explo|\bnova\b|brighten|detect|discover', re.I)
NON = re.compile(r'pre-?\s?(erupt|outburst|nova|explo)|prior to|before|quiescen|upper limit|non-?detect|no (evidence|detect|erupt|outburst|significant)|not (yet|detect|erupt)|expected|upcoming|anticipat|impending|predict|await|monitor|now available|false|retract', re.I)


def annonce(titre):
    return bool(NOM.search(titre) and DIT.search(titre) and not NON.search(titre))


def circulaires():
    """Circulaires dont le titre annonce l'explosion : (numéro, date, titre), de la plus ancienne à la plus récente."""
    vues = {}
    for nom in ('T CrB', 'T Coronae Borealis'):
        page = telecharge(f'{GCN}?' + urllib.parse.urlencode({'query': f'"{nom}"', 'limit': 100}), 3_000_000).decode('utf-8')
        if 'GCN Circulars' not in page:
            raise ValueError('la page des circulaires a changé de forme')
        for n, titre in re.findall(r'<li value="(\d+)"><a [^>]*>(.*?)</a>', page, re.S):
            vues[int(n)] = html.unescape(re.sub(r'<[^>]+>', '', titre)).strip()
    if 35271 not in vues:  # celle de décembre 2023 parle de T CrB : si elle manque, la recherche ne marche plus
        raise ValueError('la recherche des circulaires ne trouve plus celle de 2023')
    L = []
    for n, titre in sorted(vues.items()):
        if n > 35271 and annonce(titre):
            d = datetime.datetime.fromtimestamp(json.loads(telecharge(f'{GCN}/{n}.json', 500_000))['createdOn'] / 1000, utc)
            L.append((n, d, titre))
    return L, len(vues)


def principal(essai=False):
    vieux = json.loads(FICHIER.read_text('utf-8')) if FICHIER.exists() else {'etat': 'calme', 'releve': '2000-01-01T00:00Z'}
    if vieux.get('main') and not essai:
        note('T CrB : état écrit à la main, le robot n\'y touche pas.')
        return 'rien', ''
    jours, J = gamma()
    L, lues = circulaires()
    if essai:
        S = [(j[1] / j[2], f'{j[0]:%d/%m/%Y}', j[1], j[2], j[4]) for j in J if not j[3] and j[2] > 0 and math.isfinite(j[1])]
        print(len(J), 'jours de mesures,', len(S), 'mesures vraies, le reste en limites hautes. Dernier jour :', J[-1])
        print('Les plus nettes :', *sorted(S, reverse=True)[:5], sep='\n  ')
        print('Les plus fortes :', *sorted(S, key=lambda s: -s[2])[:5], sep='\n  ')
        print(lues, 'circulaires citent T CrB ; annonces retenues :', L)
    recent = lambda d: d > maintenant - MEMOIRE
    jours, L = [d for d in jours if recent(d)], [c for c in L if recent(c[1])]
    etat = ('calme', 'possible', 'explosion')[bool(jours) + bool(L)]
    neuf = {'etat': etat, 'releve': iso(maintenant), 'gamma': iso(J[-1][0])}
    if etat != 'calme':
        neuf['debut'] = vieux['debut'] if vieux['etat'] != 'calme' and vieux.get('debut') else iso(min(jours[:1] + [c[1] for c in L[:1]]))
        if L:
            neuf['circulaire'] = L[0][0]
    note(f'T CrB : {etat}. Dernier jour mesuré par Fermi : {J[-1][0]:%d/%m/%Y} ; {lues} circulaire(s) de la NASA la citent.')
    change = etat != vieux['etat']
    if essai or (not change and maintenant - datetime.datetime.fromisoformat(vieux['releve'].replace('Z', '+00:00')) < datetime.timedelta(hours=20)):
        return 'rien', ''
    FICHIER.write_text(json.dumps(neuf, separators=(',', ':')) + '\n', 'utf-8')
    return 'nouveau', etat if change and etat != 'calme' else ''


def previens(etat):
    from alerte import ouvert, ticket
    titre = 'T Coronae Borealis a explosé' if etat == 'explosion' else 'T Coronae Borealis a peut-être explosé'
    if ouvert(titre):
        return True
    return ticket(titre, ('deux sources de la NASA le disent : le satellite Fermi et une circulaire d\'astronomes.' if etat == 'explosion' else 'une source de la NASA sur deux le laisse penser. La page le dit au conditionnel.')
                  + '\n\nÀ vérifier : [mesures de Fermi](https://fermi.gsfc.nasa.gov/ssc/data/access/lat/msl_lc/source/T_CrB), [circulaires](https://gcn.nasa.gov/circulars?query=%22T+CrB%22), [AAVSO](https://www.aavso.org/).'
                  + '\n\nPour corriger la page à la main, modifier `tcrb.json` et y ajouter `"main":true`. Ce ticket ne se ferme pas seul.')


if __name__ == '__main__':
    if '--ticket' in sys.argv:
        e = os.environ.get('ETAT_TCRB', '')
        sys.exit(0 if e not in ('possible', 'explosion') or previens(e) else 'GitHub a refusé le ticket.')
    try:
        etat, alerte = principal('--essai' in sys.argv)
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, TypeError, OSError, struct.error) as e:
        print(f'::warning::T CrB non vérifiée : {type(e).__name__} {e}')
        note(f'T CrB non vérifiée : {type(e).__name__} {e}')
        etat, alerte = 'rate', ''
        if '--essai' in sys.argv:
            raise
    ecrire('GITHUB_OUTPUT', f'etat={etat}\nalerte={alerte}')
