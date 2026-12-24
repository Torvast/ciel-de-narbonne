"""Garde les mêmes lieux que « Le puits de Mímir », l'autre page de Torvast : les 161 villes et toutes les communes de France.
1. Les villes de lieux.js doivent être celles du puits, au nom et au millième de degré près. Sinon, un ticket donne la liste des différences.
2. communes.txt suit celui du puits, que ses robots refont d'après l'Insee et l'IGN (Licence Ouverte 2.0).
   Outre-mer, quelques centres y viennent d'OpenStreetMap (ODbL). Ici, ils sont remplacés par ceux de Wikidata, domaine public (CC0).
Rien n'est enregistré si le fichier paraît abîmé. Usage : python3 outils/rafraichir-communes.py [dossier du puits]
SPDX-License-Identifier: MIT"""
import json, os, pathlib, re, sys, time, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import alerte

ICI = pathlib.Path(__file__).resolve().parent.parent
SOURCE = 'https://raw.githubusercontent.com/Torvast/puits-de-mimir/main/'
TITRE = 'Le ciel et le puits n\'ont plus les mêmes villes'
ENTETE = """# Communes de France, des plus nombreuses naissances aux plus rares. Noms et ordre : Insee ; centres : IGN, API Découpage administratif (Licence Ouverte 2.0).
# Collectivités d'outre-mer : centres d'après Wikidata (CC0). Préparé par outils/rafraichir-communes.py.
# territoires, puis une ligne par commune : code, latitude et longitude en dixièmes de degré, nom
"""
# centres d'après Wikidata (CC0), propriétés P374 et P625, relevés le 24 décembre 2026
OUTREMER = {
    '97501': (47.1, -56.4), '97502': (46.8, -56.2), '97701': (17.9, -62.8), '97801': (18.1, -63.1), '98611': (-14.3, -178.1), '98612': (-14.3, -178.2),
    '98613': (-13.3, -176.2), '98711': (-17.4, -145.5), '98712': (-17.5, -149.5), '98713': (-15.3, -146.9), '98714': (-16.5, -151.7), '98715': (-17.6, -149.6),
    '98716': (-16.3, -145.6), '98717': (-15.8, -140.9), '98718': (-10.5, -138.6), '98719': (-23.1, -134.9), '98720': (-18.3, -140.9), '98721': (-17.6, -142.6),
    '98722': (-17.6, -149.3), '98723': (-9.8, -139), '98724': (-16.8, -151), '98725': (-17.5, -149.5), '98726': (-16.6, -143.7), '98727': (-14.4, -146),
    '98728': (-16.4, -152.3), '98729': (-17.5, -149.8), '98730': (-14.2, -141.2), '98731': (-8.9, -140.1), '98732': (-19.3, -138.8), '98733': (-17.7, -149.6),
    '98734': (-17.8, -149.5), '98735': (-17.5, -149.6), '98736': (-17.5, -149.5), '98737': (-14.8, -138.8), '98738': (-17.6, -149.6), '98739': (-23.9, -147.6),
    '98740': (-15.3, -147.3), '98741': (-27.6, -144.3), '98742': (-18.5, -136.4), '98743': (-22.7, -152.8), '98744': (-22.5, -151.3), '98745': (-16.6, -151.5),
    '98746': (-10, -139.1), '98747': (-17.7, -149.3), '98748': (-17.8, -149.3), '98749': (-14.5, -145), '98750': (-16.8, -151.4), '98751': (-17.3, -138.4),
    '98752': (-17.8, -149.4), '98753': (-23.4, -149.5), '98754': (-16.9, -151.5), '98755': (-20.8, -138.5), '98756': (-8.9, -139.6), '98757': (-9.4, -140.1),
    '98758': (-16.7, -151.5), '98801': (-19.7, 163.7), '98802': (-21.9, 166.1), '98803': (-21.6, 165.5), '98804': (-21.5, 165.9), '98805': (-22.1, 166.4),
    '98806': (-21.7, 165.8), '98807': (-20.7, 164.9), '98808': (-21.3, 165.6), '98809': (-22.7, 167.5), '98810': (-20.7, 164.4), '98811': (-21.1, 164.9),
    '98812': (-20.6, 164.3), '98813': (-21.7, 165.8), '98814': (-20.9, 167.3), '98815': (-21.5, 168), '98816': (-21.7, 165.7), '98817': (-22.3, 166.6),
    '98818': (-22.3, 166.4), '98819': (-20.4, 164.4), '98820': (-20.4, 166.6), '98821': (-22.1, 166.4), '98822': (-20.9, 165.3), '98823': (-21.1, 165.4),
    '98824': (-20.4, 164.6), '98825': (-21.1, 164.9), '98826': (-20.2, 164), '98827': (-21.4, 165.2), '98828': (-21.6, 165.7), '98829': (-21.6, 166.2),
    '98830': (-20.8, 165.2), '98831': (-21, 164.7), '98832': (-22.2, 166.9), '98833': (-21.4, 165.8),
}


def lit(nom):
    if len(sys.argv) > 1:
        return (pathlib.Path(sys.argv[1]) / nom).read_text('utf-8')
    for essai in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(SOURCE + nom, headers={'User-Agent': 'ciel-de-narbonne'}), timeout=60) as r:
                return r.read().decode('utf-8')
        except OSError:
            if essai == 2:
                raise
            time.sleep(20)


def villes(t):  # les lignes [identifiant, nom, titre, latitude, longitude, fuseau, anglais, espagnol] d'un fichier JavaScript
    texte = r"""(?:'(?:[^'\\]|\\.)*'|"[^"]*"|null)"""
    n = r'-?\d*\.?\d+'
    V = {}
    for l in re.findall(r"\['[a-z-]+', *" + texte + ', *' + texte + ', *' + n + ', *' + n + ", *'[A-Za-z_/-]+'(?:, *" + texte + ')*\\]', t):
        m = re.findall(texte + '|' + n, l)
        v = [float(x) if re.fullmatch(n, x) else None if x == 'null' else x[1:-1].replace("\\'", "'") for x in m]
        V[v[0]] = v + [None] * (8 - len(v))
    if len(V) < 150:
        raise ValueError(f'{len(V)} villes lues')
    return V


def compare():
    nous, puits = villes((ICI / 'lieux.js').read_text('utf-8')), villes(lit('index.html'))
    D = [f'`{i}` ({v[1]}) manque dans le ciel' for i, v in puits.items() if i not in nous] + [f'`{i}` ({v[1]}) manque dans le puits' for i, v in nous.items() if i not in puits]
    D += [f'`{i}` diffère : ciel {nous[i][1:]}, puits {v[1:]}' for i, v in puits.items() if i in nous and nous[i] != v]
    alerte.note(f'Villes : {len(nous)} ici, {len(puits)} dans le puits, {len(D)} différence(s).')
    if len(sys.argv) > 1:
        print('\n'.join(D))
    elif D:
        return alerte.ticket(TITRE, 'les deux pages se renvoient l\'une à l\'autre et doivent connaître les mêmes villes.\n\n' + '\n'.join('- ' + d for d in D[:40]))
    else:
        alerte.fermer(TITRE, 'Les deux listes sont de nouveau identiques.')
    return True


def communes():
    L = [l for l in lit('communes.txt').strip().split('\n') if not l.startswith('#')]
    territoires, C = L[0], [l.split(' ', 3) for l in L[1:]]
    codes = {c[0] for c in C}
    connus = {t.split(' ', 1)[0] for t in territoires.split('|')}
    for c in C:
        if not re.fullmatch(r'\d[\dAB]\d{3}', c[0]) or not -900 < int(c[1]) < 900 or not -1800 <= int(c[2]) <= 1800 or not c[3].strip() or re.search(r'[<>&|]', c[3]):
            raise ValueError(f'ligne inattendue : {c}')
        if c[0][:3] in ('975', '977', '978', '986', '987', '988'):
            if c[0] not in OUTREMER:
                raise ValueError(f'{c[3]} ({c[0]}) : il lui faut un centre dans OUTREMER')
            c[1], c[2] = (str(round(x * 10)) for x in OUTREMER[c[0]])
    noms = {c[0]: c for c in C}
    if not 34000 < len(C) < 36000 or len(codes) != len(C) or noms['11262'][3] != 'Narbonne' or abs(int(noms['11262'][1]) - 432) > 1 or abs(int(noms['11262'][2]) - 30) > 1 or C[0][3] != 'Paris':
        raise ValueError(f'{len(C)} communes, fichier douteux')
    if {c[:3] if c[:2] in ('97', '98') else c[:2] for c in codes} != connus:
        raise ValueError('un territoire n\'a pas de nom, ou pas de commune')
    t, f = ENTETE + territoires + '\n' + '\n'.join(' '.join(c) for c in C) + '\n', ICI / 'communes.txt'
    if f.exists() and f.read_text('utf-8') == t:
        alerte.note(f'Communes : {len(C)}, rien de changé.')
        return 'rien'
    f.write_text(t, 'utf-8')
    alerte.note(f'Communes : {len(C)} enregistrées.')
    return 'nouveau'


if __name__ == '__main__':
    ok = compare()
    etat = communes()
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
            f.write(f'etat={etat}\n')
    sys.exit(0 if ok else 'GitHub a refusé le ticket.')
