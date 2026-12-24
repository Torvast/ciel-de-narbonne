"""Vérifie que les données de la page sont fraîches, bien formées et en ligne. Lancé deux fois par jour par gardien.yml.
Un fichier trop vieux : le robot des orbites est relancé. Un retard qui dure : un ticket est ouvert, puis refermé quand tout va mieux.
Usage : python3 outils/gardien.py [--essai]   (--essai : dit ce qu'il ferait, sans rien faire)
SPDX-License-Identifier: MIT"""
import csv, datetime, hashlib, json, os, pathlib, struct, subprocess, sys, time, urllib.error, urllib.request

ICI = pathlib.Path(__file__).resolve().parent.parent
DEPOT = os.environ.get('GITHUB_REPOSITORY', 'Torvast/ciel-de-narbonne')
SITE = 'https://torvast.github.io/ciel-de-narbonne/'
TITRE = 'Les données de la page ont pris du retard'
essai = '--essai' in sys.argv
maintenant = datetime.datetime.now(datetime.timezone.utc)
utc = datetime.timezone.utc


def note(t):
    print(t)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write('- ' + t + '\n')


def gh(*a):  # une action refusée n'arrête pas le contrôle
    if essai and '-X' in a or essai and a[0] != 'api':
        note('(essai) gh ' + ' '.join(a[:4]))
        return ''
    r = subprocess.run(['gh', *a], capture_output=True, text=True)
    if r.returncode:
        print(f'::warning::gh {a[0]} {a[1]} : {r.stderr.strip()[:200]}')
        return ''
    return r.stdout.strip()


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


# fichier, nom, contrôle, âge en heures à partir duquel on relance, puis on alerte
FICHIERS = [('satellites.csv', 'Satellites brillants', orbites, 24, 60), ('trains.csv', 'Trains de satellites', trains, 24, 60), ('essaims.bin', 'Grands réseaux', essaims, 44, 100), ('lancements.json', 'Décollages', lancements, 24, 60), ('decollages.ics', 'Agenda des décollages', agenda, 24, 60)]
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
    gh('api', '-X', 'POST', f'repos/{DEPOT}/pages/builds', '--silent')
elif not muets:
    note('Le site en ligne sert bien ces fichiers.')

# --- le robot : réveillé si GitHub l'a endormi, jamais si quelqu'un l'a arrêté exprès
etat = gh('api', f'repos/{DEPOT}/actions/workflows/satellites.yml', '--jq', '.state')
if etat == 'disabled_inactivity':
    note('GitHub avait endormi le robot : il est réactivé.')
    gh('api', '-X', 'PUT', f'repos/{DEPOT}/actions/workflows/satellites.yml/enable', '--silent')
arrete = etat == 'disabled_manually'
if arrete:
    note('Le robot a été arrêté à la main : rien n\'est relancé, aucun ticket.')
elif relance:
    note('Robot relancé pour : ' + ', '.join(relance) + '.')
    gh('workflow', 'run', 'satellites.yml', '--repo', DEPOT, '--ref', 'main')

# --- un seul ticket, ouvert puis refermé
ouvert = gh('api', f'repos/{DEPOT}/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100', '--jq', f'[.[]|select(.title=="{TITRE}")][0].number // empty')
if alertes and not arrete:
    if ouvert:
        note(f'Le ticket {ouvert} est déjà ouvert.')
    else:
        texte = 'Le gardien a trouvé un retard que les relances automatiques n\'ont pas encore rattrapé :\n\n' + '\n'.join('- ' + a for a in alertes) + '\n\nLe plus souvent, la source ne répond pas et tout rentre dans l\'ordre seul : ce ticket se fermera alors de lui-même. Sinon, le détail est dans l\'onglet Actions.'
        gh('api', '-X', 'POST', f'repos/{DEPOT}/issues', '-f', f'title={TITRE}', '-f', f'body={texte}', '--silent')
        note('Ticket ouvert.')
elif ouvert:
    gh('api', '-X', 'POST', f'repos/{DEPOT}/issues/{ouvert}/comments', '-f', 'body=Les données sont de nouveau à jour.', '--silent')
    gh('api', '-X', 'PATCH', f'repos/{DEPOT}/issues/{ouvert}', '-f', 'state=closed', '--silent')
    note(f'Ticket {ouvert} refermé.')

fin = 'alerte' if alertes and not arrete else 'relance' if relance and not arrete else 'bon'
if os.environ.get('GITHUB_OUTPUT'):
    with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as f:
        f.write(f'etat={fin}\n')
