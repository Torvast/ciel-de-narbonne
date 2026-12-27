"""Une aurore est-elle à guetter à Narbonne ? Réponse d'après aurores.json (indice Kp de la NOAA) et, pour les nuages, nuages.json.
Le jour où une très forte tempête magnétique est annoncée ou mesurée, avec de la nuit noire à Narbonne dans les heures voisines, un ticket prévient
le propriétaire du projet. Un second message part si la tempête, d'abord annoncée, est mesurée. Le ticket se ferme seul quand elle est passée.

SEUIL : 7,67, le début du niveau G4 de la NOAA. La page, elle, ne dit « possible » à Narbonne que vers 9. Mais les prévisions de la NOAA restent plus basses :
8,33 le matin du 10 mai 2024, 7,67 le 1er juin 2025, 8,00 le 19 janvier 2026 (fiches « 3-Day Forecast » d'alors, archivées par web.archive.org).
Avec le seuil de la page, l'alerte n'aurait donc prévenu pour aucune des trois. En contrepartie, elle peut sonner pour rien.
Avant mai 2024, la NOAA n'avait pas annoncé ce niveau depuis 2005 : l'alerte sera rare.

Usage : python3 outils/guetter-aurores.py            (écrit la réponse dans GITHUB_OUTPUT : « calme », ou le message à envoyer)
        python3 outils/guetter-aurores.py --ticket   (ouvre, complète ou ferme le ticket, d'après GUET)
        python3 outils/guetter-aurores.py --essai    (rejoue des tempêtes passées, sans rien envoyer)
SPDX-License-Identifier: MIT"""
import datetime, json, math, os, pathlib, sys, zoneinfo

ICI = pathlib.Path(__file__).resolve().parent.parent
LAT, LON = 43.18, 3.00  # Narbonne
SEUIL = 7.6  # l'indice est arrondi au dixième dans aurores.json : 7,67 y devient 7,7
AVANT, APRES = 12, 9  # une tempête peut devancer la prévision : le 10 mai 2024, le plus fort est venu une demi-nuit plus tôt qu'annoncé
utc, paris = datetime.timezone.utc, zoneinfo.ZoneInfo('Europe/Paris')
h = lambda n: datetime.timedelta(hours=n)
date = lambda t: datetime.datetime.fromisoformat(t.replace('Z', '+00:00'))
JOURS = ('lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche')
MOIS = ('janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre')
jour = lambda d: f'{JOURS[d.weekday()]} {"1er" if d.day == 1 else d.day} {MOIS[d.month - 1]}'
heure = lambda d: f'{d.hour} h' + (f' {d:%M}' if d.minute else '')
nombre = lambda k: f'{k:.1f}'.replace('.', ',')
TITRE = 'Aurore à guetter à Narbonne'
MESURE = '<!-- tempête mesurée -->'


def soleil(t):
    """Hauteur du Soleil à Narbonne, en degrés (formule courte de l'Astronomical Almanac, à moins d'un dixième de degré)."""
    n = (t - datetime.datetime(2000, 1, 1, 12, tzinfo=utc)).total_seconds() / 86400
    g, l = math.radians(357.528 + .9856003 * n), 280.460 + .9856474 * n
    e, lam = math.radians(23.439 - 4e-7 * n), math.radians(l + 1.915 * math.sin(g) + .020 * math.sin(2 * g))
    ra, dec = math.atan2(math.cos(e) * math.sin(lam), math.cos(lam)), math.asin(math.sin(e) * math.sin(lam))
    angle = math.radians((18.697374558 + 24.06570982441908 * n) * 15 + LON) - ra
    p = math.radians(LAT)
    return math.degrees(math.asin(math.sin(p) * math.sin(dec) + math.cos(p) * math.cos(dec) * math.cos(angle)))


def nuits(kp, pas, maintenant):
    """Morceaux de nuit noire (Soleil à plus de 12° sous l'horizon) proches d'une très forte tempête, à partir de maintenant."""
    F = [(t - h(AVANT), t + h(pas + APRES)) for t, k in kp if k >= SEUIL]
    L, t = [], maintenant.replace(minute=maintenant.minute // 10 * 10, second=0, microsecond=0)
    fin = max((b for _, b in F), default=t)
    while t < fin:
        if any(a <= t < b for a, b in F) and soleil(t) < -12:
            if L and t - L[-1][1] <= datetime.timedelta(minutes=10):
                L[-1][1] = t
            else:
                L.append([t, t])
        t += datetime.timedelta(minutes=10)
    return [(a, b) for a, b in L if b - a >= datetime.timedelta(minutes=30)]


def nuages(j, a, b):
    """Couverture nuageuse moyenne prévue à Narbonne entre deux instants, ou None."""
    try:
        t, V = date(j['debut']), []
        for i, v in enumerate(j['villes']['narbonne']):
            dure = j['pas'] if i < j['nombre'] else j['pas2']
            if t < b and t + h(dure) > a and v is not None:
                V.append(v)
            t += h(dure)
    except (KeyError, TypeError, ValueError):  # fichier absent ou incomplet : l'alerte part quand même, sans les nuages
        return None
    return sum(V) / len(V) if V else None


def regarde(aurores, ciel, maintenant):
    """None si rien n'est à guetter, sinon {'mesure': la tempête est déjà là, 'texte': le message}."""
    kp, pas = [(date(t), k) for t, k in aurores['kp']], aurores['pas']
    N = nuits(kp, pas, maintenant)
    if not N:
        return None
    # la tempête la plus forte parmi celles qui touchent ces nuits
    utiles = [(t, k) for t, k in kp if k >= SEUIL and nuits([(t, k)], pas, maintenant)]
    # mesurée : seulement si la NOAA la donne pour observée. Une tranche en cours, ou passée depuis un vieux relevé, n'est encore qu'une prévision
    observe = aurores.get('observe')
    vus = [x for x in utiles if observe and x[0] <= date(observe)]
    prevus = [x for x in utiles if x not in vus]
    P = []
    if vus:
        t, k = max(vus, key=lambda x: x[1])
        P.append(f'**La NOAA a mesuré une très forte tempête magnétique** : indice {nombre(k)} sur 9, vers {heure(t.astimezone(paris))}.')
    if prevus:
        t, k = max(prevus, key=lambda x: x[1])
        d = t.astimezone(paris)
        P.append(('Elle annonce encore' if vus else '**La NOAA annonce une très forte tempête magnétique**, indice') + f' {nombre(k)} sur 9, {jour(d)} entre {heure(d)} et {heure((t + h(pas)).astimezone(paris))}. L’heure peut se décaler de plusieurs heures.')
    L = []
    for a, b in N:
        c, x, y = nuages(ciel, a, b), a.astimezone(paris), b.astimezone(paris)
        L.append(f'- {jour(x)}, de {heure(x)} à {heure(y)}' + ('' if x.date() == y.date() else ' le lendemain') + ('' if c is None else f' : {c:.0f} % de nuages prévus') + '.')
    P.append('**Quand regarder, à Narbonne :**\n\n' + '\n'.join(L))
    P.append('**Comment :** vers le nord, loin des lumières. D’ici, une aurore est surtout une lueur rouge, basse, souvent invisible à l’œil nu : essaie une photo en mode nuit, téléphone calé, quelques secondes de pose.')
    P.append('C’est une chance, pas une promesse. Ce ticket prévient plus tôt que la page, qui attend un indice proche de 9 : en mai 2024, la NOAA annonçait 8,3 le matin, et la tempête a atteint 9 dans la nuit.')
    P.append('[La page « Les aurores »](https://torvast.github.io/ciel-de-narbonne/?voir=aurores) · [l’indice en direct, à la NOAA](https://www.swpc.noaa.gov/products/planetary-k-index)')
    return {'mesure': bool(vus), 'texte': '\n\n'.join(P)}


def previens(guet):
    """Ouvre le ticket, le complète une fois quand la tempête est mesurée, ou le ferme. Rend False si GitHub a refusé."""
    from alerte import DEPOT, PROPRIETAIRE, fermer, gh, note, ouvert, ticket
    if guet == 'calme':
        fermer(TITRE, 'La tempête magnétique est passée, ou n’est plus annoncée : ce ticket se ferme seul.')
        return True
    g = json.loads(guet)
    fin = '\n\nCe ticket se fermera seul.' + ('\n' + MESURE if g['mesure'] else '')
    t = ouvert(TITRE)
    if not t:
        return ticket(TITRE, 'une aurore est à guetter.\n\n' + g['texte'] + fin)
    if not g['mesure']:
        note(f'Ticket {t["number"]} déjà ouvert : {TITRE}.')
        return True
    deja = gh('api', f'repos/{DEPOT}/issues/{t["number"]}', '--jq', '.body'), gh('api', f'repos/{DEPOT}/issues/{t["number"]}/comments?per_page=100', '--jq', '.[].body')
    if None in deja:
        return False
    if any(MESURE in x for x in deja):
        note(f'Ticket {t["number"]} : tempête mesurée, déjà dit.')
        return True
    note(f'Ticket {t["number"]} : la tempête est mesurée, second message.')
    return gh('api', '-X', 'POST', f'repos/{DEPOT}/issues/{t["number"]}/comments', '-f', f'body=@{PROPRIETAIRE}, la tempête est arrivée.\n\n{g["texte"]}{fin}', '--silent') is not None


def essai():
    """Tempêtes passées, d'après les fiches de la NOAA du moment, et cas où il ne faut rien dire."""
    def fiche(debut, colonnes, observe=''):
        t = date(debut + 'T00:00Z')
        return {'pas': 3, 'observe': observe, 'kp': [(f'{t + h(24 * j + 3 * i):%Y-%m-%dT%H:%MZ}', v) for j, c in enumerate(colonnes) for i, v in enumerate(c)]}
    mai = fiche('2024-05-10', [[3, 3, 2.7, 2.3, 2.7, 3.7, 4.3, 5.3], [5.3, 7, 8.3, 6.7, 5.7, 5, 4.7, 4.3], [4.7, 5.7, 4.7, 4, 3.7, 2.7, 2.7, 3.7]])
    juin = fiche('2025-06-01', [[4, 4, 4, 3.7, 7.7, 7.7, 7.3, 7.3], [7, 7.7, 6.7, 6.3, 6, 6, 5.7, 5.3], [5.3, 5.7, 5, 4.7, 4.7, 4.3, 4.7, 4.3]])
    janvier = fiche('2026-01-19', [[3.3, 1.7, .7, 1, 3.3, 3.3, 3, 4.3], [5, 5.7, 8, 5.7, 6.7, 6, 5.3, 5], [4.3, 4.7, 4, 3, 2.3, 2.7, 2, 3]])
    G3 = fiche('2026-03-20', [[7.3] * 8] * 3)
    midi = fiche('2026-06-21', [[2, 2, 2, 8.3, 2, 2, 2, 2], [2] * 8])
    ciel = {'debut': '2024-05-10T12:00Z', 'pas': 3, 'nombre': 20, 'pas2': 6, 'villes': {'narbonne': [20] * 38}}
    juin_soir, juin_midi = dict(juin, observe='2025-06-01T15:00Z'), dict(juin, observe='2025-06-01T09:00Z')
    C = [('10 mai 2024, le matin, annoncée', mai, '2024-05-10T12:30Z', 'annoncée'), ('1er juin 2025, annoncée', juin, '2025-06-01T00:30Z', 'annoncée'),
         ('1er juin 2025, le soir, mesurée', juin_soir, '2025-06-01T18:30Z', 'mesurée'),
         ('tranche en cours, seulement estimée', juin_midi, '2025-06-01T13:00Z', 'annoncée'), ('vieux relevé : rien n’est dit mesuré', juin, '2025-06-01T18:30Z', 'annoncée'), ('19 janvier 2026, annoncée', janvier, '2026-01-19T12:30Z', 'annoncée'),
         ('niveau G3 seulement', G3, '2026-03-20T12:00Z', None), ('tempête de midi en juin, loin de la nuit', midi, '2026-06-21T05:00Z', None),
         ('tempête passée depuis longtemps', mai, '2024-05-12T12:00Z', None)]
    mal = 0
    nuit = 'vendredi 10 mai' in regarde(mai, ciel, date('2024-05-10T12:30Z'))['texte']  # la vraie nuit de l'aurore
    print('ok ' if nuit else 'NON', '10 mai 2024 : la bonne nuit est conseillée')
    mal += not nuit
    for nom, a, t, attendu in C:
        r = regarde(a, ciel, date(t))
        vu = r and ('mesurée' if r['mesure'] else 'annoncée')
        mal += vu != attendu
        print('ok ' if vu == attendu else 'NON', nom, ':', vu or 'rien')
    for nom, c in (('absents', None), ('incomplets', {'villes': {}}), ('sans Narbonne', dict(ciel, villes={'narbonne': None}))):
        r = regarde(mai, c, date('2024-05-10T12:30Z'))
        vu = bool(r) and 'nuages prévus' not in r['texte']
        mal += not vu
        print('ok ' if vu else 'NON', f'nuages {nom} : l’alerte part quand même')
    # la hauteur du Soleil : midi vrai du solstice d'été, 90 - 43,18 + 23,44 ; et la nuit la plus longue
    haut = max(soleil(date('2026-06-21T10:00Z') + datetime.timedelta(minutes=5 * i)) for i in range(48))
    bas = max(soleil(date('2026-12-21T10:00Z') + datetime.timedelta(minutes=5 * i)) for i in range(48))
    for nom, v, w in (('Soleil au plus haut en juin', haut, 70.26), ('Soleil au plus haut en décembre', bas, 23.38)):
        mal += abs(v - w) > .1
        print('ok ' if abs(v - w) <= .1 else 'NON', nom, f': {v:.2f}° pour {w}°')
    if '--montre' in sys.argv:
        for a, t in ((mai, '2024-05-10T12:30Z'), (juin_soir, '2025-06-01T18:30Z')):
            print('\n' + regarde(a, ciel if a is mai else None, date(t))['texte'])
    return mal


if __name__ == '__main__':
    if '--essai' in sys.argv:
        n = essai()
        print(f'Guet des aurores : {n} erreur(s).')
        sys.exit(1 if n else 0)
    if '--ticket' in sys.argv:
        e = os.environ.get('GUET', '')
        sys.exit(0 if not e or previens(e) else 'GitHub a refusé le ticket.')
    maintenant = datetime.datetime.now(utc)
    a = json.loads((ICI / 'aurores.json').read_text('utf-8'))
    if maintenant - date(a['releve']) > h(20):
        print('Prévision trop vieille : le guet ne dit rien.')
        r = ''
    else:
        try:
            ciel = json.loads((ICI / 'nuages.json').read_text('utf-8'))
        except (OSError, ValueError):
            ciel = None  # sans nuages, l'alerte part quand même
        g = regarde(a, ciel, maintenant)
        r = json.dumps(g, ensure_ascii=False) if g else 'calme'
        t = 'Aurore à guetter à Narbonne : ' + ('rien.' if not g else 'oui, tempête ' + ('mesurée.' if g['mesure'] else 'annoncée.'))
        print(t)
        if os.environ.get('GITHUB_STEP_SUMMARY'):
            with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
                f.write(t + '\n')
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as f:
            f.write(f'guet={r}\n')
