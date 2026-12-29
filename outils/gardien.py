"""Vérifie que les données de la page sont fraîches, bien formées et en ligne. Lancé toutes les deux heures par gardien.yml.
Un fichier trop vieux : le robot des orbites est relancé. Un retard qui dure : un ticket est ouvert, puis refermé quand tout va mieux.
Usage : python3 outils/gardien.py [--essai]   (--essai : dit ce qu'il ferait, sans rien faire)
SPDX-License-Identifier: MIT"""
import csv, datetime, hashlib, json, os, pathlib, struct, sys, time, urllib.error, urllib.request

from alerte import DEPOT, essai, fermer, gh, maintenant, note, surveiller_tous, ticket, utc

ICI = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://torvast.github.io/ciel-de-narbonne/'
TITRE = 'Les données de la page ont pris du retard'


# --- âge et contenu de chaque fichier : chaque fonction rend la date du relevé, ou échoue
def orbites():
    R = list(csv.DictReader((ICI / 'satellites.csv').open(encoding='utf-8')))
    assert len(R) >= 80 and any(r['NORAD_CAT_ID'] == '25544' for r in R), 'fichier incomplet'
    return max(datetime.datetime.fromisoformat(r['EPOCH']) for r in R).replace(tzinfo=utc)


def trains():
    L = (ICI / 'trains.csv').read_text('utf-8').splitlines()
    assert L[0].startswith('# ') and L[1].startswith('OBJECT_NAME,') and all(l.count(',') == L[1].count(',') for l in L[1:]), 'fichier mal formé'
    return datetime.datetime.fromisoformat(L[0].split(' ')[-1]).replace(tzinfo=utc)


def essaims():
    b = (ICI / 'essaims.bin').read_bytes()
    n = struct.unpack('<I', b[8:12])[0]
    C = struct.unpack(f'<{n}I', b[12:12 + 4 * n])
    assert b[:4] == b'ESS2' and len(b) == 12 + 4 * n + 8 * sum(C) and C[0] > 5000, 'fichier incomplet'
    return datetime.datetime.fromtimestamp(struct.unpack('<I', b[4:8])[0], utc)


def lancements():
    j = json.loads((ICI / 'lancements.json').read_text('utf-8'))
    assert len(j['lancements']) >= 10, 'calendrier presque vide'
    return datetime.datetime.fromisoformat(j['releve'].replace('Z', '+00:00'))


def agenda():
    t = (ICI / 'decollages.ics').read_text('utf-8')
    assert t.startswith('BEGIN:VCALENDAR') and t.rstrip().endswith('END:VCALENDAR') and t.count('BEGIN:VEVENT') >= 1, 'agenda vide ou coupé'
    return datetime.datetime.strptime(t.split('DTSTAMP:')[1][:16], '%Y%m%dT%H%M%SZ').replace(tzinfo=utc)


def nuages():
    j = json.loads((ICI / 'nuages.json').read_text('utf-8'))
    assert len(j['villes']) >= 150 and all(len(v) == j['nombre'] + 18 and all(isinstance(n, int) and 0 <= n <= 100 for n in v) for v in j['villes'].values()), 'prévision incomplète'
    f = json.loads((ICI / 'nuages-france.json').read_text('utf-8'))  # la grille des villages vient du même calcul
    assert f['passe'] == j['passe'] and len(f['points']) >= 300 and all(len(v) == j['nombre'] + 18 for v in f['points'].values()), 'grille des villages incomplète'
    return datetime.datetime.fromisoformat(j['passe'].replace('Z', '+00:00'))


def aurores():
    j = json.loads((ICI / 'aurores.json').read_text('utf-8'))
    assert len(j['kp']) >= 12 and all(0 <= k <= 9 for _, k in j['kp']), 'prévision incomplète'
    return datetime.datetime.fromisoformat(j['releve'].replace('Z', '+00:00'))


def tcrb():
    j = json.loads((ICI / 'tcrb.json').read_text('utf-8'))
    assert j['etat'] in ('calme', 'possible', 'explosion') and (j['etat'] == 'calme' or j['debut']), 'état inconnu'
    return maintenant if j.get('main') else datetime.datetime.fromisoformat(j['releve'].replace('Z', '+00:00'))  # écrit à la main : il ne vieillit pas


# fichier, nom, contrôle, âge en heures à partir duquel on relance, puis on alerte
# Le ticket part quand la page va s'en ressentir, pas avant : personne ne peut hâter une source en retard. Les orbites servent dix jours, les trains quatre, les grands réseaux six,
# les nuages et les aurores un jour et demi. Le 28/12/2026, CelesTrak n'a rien publié de neuf pendant près d'un jour : un ticket pour rien.
# les aurores sont relancées tôt : GitHub saute environ un départ sur quatre, et une tempête magnétique n'attend pas (jusqu'à neuf heures sans passage le 27/12/2026)
FICHIERS = [('satellites.csv', 'Satellites brillants', orbites, 14, 72), ('trains.csv', 'Trains de satellites', trains, 16, 60), ('essaims.bin', 'Grands réseaux', essaims, 28, 72), ('lancements.json', 'Décollages', lancements, 14, 48), ('decollages.ics', 'Agenda des décollages', agenda, 14, 48), ('nuages.json', 'Nuages', nuages, 18, 30), ('aurores.json', 'Aurores', aurores, 5, 30), ('tcrb.json', 'T Coronae Borealis', tcrb, 40, 240)]
PREVISIONS = ('Nuages', 'Aurores', 'T Coronae Borealis')  # ce que prépare nuages.yml ; le reste vient de satellites.yml
relance, alertes = [], []
for f, nom, controle, tard, grave in FICHIERS:
    try:
        age = (maintenant - controle()).total_seconds() / 3600
    except (AssertionError, ValueError, KeyError, IndexError, OSError, struct.error) as e:
        note(f'{nom} : illisible ({e}).')
        relance.append(nom)
        alertes.append(f'`{f}` est illisible : {e}.')
        continue
    note(f'{nom} : relevé il y a {age:.0f} h' + (', trop vieux.' if age > tard else ', bon.'))
    if age > tard:
        relance.append(nom)
    if age > grave:
        alertes.append(f'`{f}` date d\'il y a {age / 24:.1f} jours.')

# --- le site sert-il bien ces fichiers ? Une mise en ligne prend une minute ou deux
def differents():
    D, muets = [], []
    for f, *_ in FICHIERS:
        try:
            q = urllib.request.Request(f'{SITE}{f}?gardien={int(time.time())}', headers={'User-Agent': 'ciel-de-narbonne', 'Cache-Control': 'no-cache'})
            with urllib.request.urlopen(q, timeout=60) as r:
                if hashlib.sha256(r.read(20_000_000)).digest() != hashlib.sha256((ICI / f).read_bytes()).digest():
                    D.append(f)
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            (D if getattr(e, 'code', 0) == 404 else muets).append(f)
    return D, muets


D, muets = differents()
if (D or muets) and not essai:
    time.sleep(75)
    D, muets = differents()
if muets:  # panne passagère de GitHub, sans doute : le prochain passage le dira
    note('Le site n\'a pas répondu pour : ' + ', '.join(muets) + '.')
if D:
    note('Le site ne sert pas encore la dernière version de : ' + ', '.join(D) + '.')
    dernier = gh('api', f'repos/{DEPOT}/commits/main', '--jq', '.commit.committer.date')
    if dernier and maintenant - datetime.datetime.fromisoformat(dernier.replace('Z', '+00:00')) > datetime.timedelta(hours=6):
        alertes.append('Le site en ligne ne suit plus le dépôt : ' + ', '.join(D) + '.')
    gh('workflow', 'run', 'publier.yml', '--repo', DEPOT, '--ref', 'main')
elif not muets:
    note('Le site en ligne sert bien ces fichiers.')

# --- les robots des données : relancés si un de leurs fichiers vieillit, sauf si quelqu'un les a arrêtés exprès
def arrete(robot):
    return gh('api', f'repos/{DEPOT}/actions/workflows/{robot}', '--jq', '.state') == 'disabled_manually'


for robot, siens in (('nuages.yml', [n for n in relance if n in PREVISIONS]), ('satellites.yml', [n for n in relance if n not in PREVISIONS])):
    if not siens:
        continue
    if arrete(robot):
        note(f'{robot} a été arrêté à la main : rien n\'est relancé, aucun ticket.')
        alertes = [a for a in alertes if any(f in a for f, nom, *_ in FICHIERS if nom in PREVISIONS) != (robot == 'nuages.yml')]
        relance = [n for n in relance if n not in siens]
    else:
        note('Robot relancé pour : ' + ', '.join(siens) + '.')
        gh('workflow', 'run', robot, '--repo', DEPOT, '--ref', 'main')

# --- les alertes : un ticket par sujet, ouvert puis refermé
envoye = True
if alertes:
    envoye = ticket(TITRE, 'les relances automatiques n\'ont pas encore rattrapé ce retard :\n\n' + '\n'.join('- ' + a for a in alertes) + '\n\nLe plus souvent, la source ne répond pas et tout rentre dans l\'ordre seul : ce ticket se fermera alors de lui-même. Sinon, le détail est dans l\'onglet Actions.')
else:
    fermer(TITRE, 'Les données sont de nouveau à jour.')
envoye = surveiller_tous('gardien.yml') and envoye

fin = 'alerte' if alertes else 'relance' if relance else 'bon'
if os.environ.get('GITHUB_OUTPUT'):
    with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as f:
        f.write(f'etat={fin}\n')
if not envoye:
    sys.exit('Une alerte n\'a pas pu partir : ce passage échoue exprès, pour que GitHub envoie son courriel d\'échec.')
