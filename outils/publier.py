"""Prépare ce que le site doit servir : la dernière version dont les essais ont réussi, avec les relevés les plus frais des robots.
Une version en cours d'essai, ou qui y a échoué, n'est donc jamais en ligne, et elle n'empêche pas les orbites ni les nuages d'arriver.
Si quelqu'un a retouché un fichier de données ou le robot qui l'écrit, les relevés suivants attendent les essais avec lui : leur forme a pu changer.
Usage : python3 outils/publier.py DOSSIER   (dans publier.yml ; le dossier ne doit pas exister)
        python3 outils/publier.py --essai   (se vérifie sur un petit dépôt fabriqué)
SPDX-License-Identifier: MIT"""
import io, pathlib, subprocess, sys, tarfile, tempfile

from alerte import DEPOT, gh, note

ICI = pathlib.Path(__file__).resolve().parent.parent
ROBOT = '41898282+github-actions[bot]@users.noreply.github.com'
DONNEES = ['satellites.csv', 'trains.csv', 'essaims.bin', 'lancements.json', 'decollages.ics', 'nuages.json', 'nuages-france.json', 'aurores.json', 'tcrb.json', 'communes.txt']
ECRIVAINS = ['outils/rafraichir-*.py', 'outils/agenda_decollages.py', 'outils/surveiller-tcrb.py']


def git(ou, *a):
    return subprocess.run(['git', '-C', str(ou), *a], capture_output=True, check=True).stdout


def choisir(ou, reussis):
    """La version éprouvée, puis l'enregistrement d'où viennent les relevés. (None, None) si aucune n'a réussi."""
    code = next((c for c in git(ou, 'rev-list', '--first-parent', 'HEAD').decode().split() if c in reussis), None)
    if not code:
        return None, None
    releves = code
    for l in git(ou, 'log', '--first-parent', '--reverse', '--format=%H %ae', f'{code}..HEAD').decode().splitlines():
        c, auteur = l.split(' ', 1)
        if auteur != ROBOT and git(ou, 'diff', '--name-only', c + '^', c, '--', *DONNEES, *ECRIVAINS):
            break
        releves = c
    return code, releves


def assembler(ou, code, releves, dossier):
    dossier.mkdir(parents=True)
    with tarfile.open(fileobj=io.BytesIO(git(ou, 'archive', code))) as t:
        t.extractall(dossier, [m for m in t if m.name.split('/')[0] != 'outils' and m.name[0] != '.'], filter='data')
    for f in git(ou, 'ls-tree', '--name-only', releves, '--', *DONNEES).decode().split():
        (dossier / f).write_bytes(git(ou, 'show', f'{releves}:{f}'))


def essai():
    with tempfile.TemporaryDirectory() as d:
        ou, n = pathlib.Path(d) / 'depot', 0
        ou.mkdir()
        git(ou, 'init', '-q')

        def enregistre(auteur=ROBOT, **F):
            for f, t in F.items():
                p = ou / {'page': 'index.html', 'orbites': 'satellites.csv', 'robot': 'outils/rafraichir-satellites.py'}[f]
                p.parent.mkdir(exist_ok=True)
                p.write_text(t)
            git(ou, 'add', '.')
            git(ou, '-c', 'user.name=x', '-c', f'user.email={auteur}', 'commit', '-qm', 'x')
            return git(ou, 'rev-parse', 'HEAD').decode().strip()

        def sert(reussis, page, orbites, quoi):
            nonlocal n
            n += 1
            assembler(ou, *choisir(ou, reussis), pathlib.Path(d) / str(n))
            vu = [(pathlib.Path(d) / str(n) / f).read_text() for f in ('index.html', 'satellites.csv')]
            assert vu == [page, orbites] and not (pathlib.Path(d) / str(n) / 'outils').exists(), f'{quoi} : {vu}'

        a = enregistre('moi', page='A', orbites='1', robot='r')
        assert choisir(ou, set()) == (None, None)
        sert({a}, 'A', '1', 'version éprouvée')
        enregistre(orbites='2')
        sert({a}, 'A', '2', 'relevé frais')
        b = enregistre('moi', page='B')
        enregistre(orbites='3')
        sert({a}, 'A', '3', 'version à l’essai : ancienne page, relevé frais')
        sert({a, b}, 'B', '3', 'version réussie')
        c = enregistre('moi', page='C', robot='autre forme')
        enregistre(orbites='4, autre forme')
        sert({a, b}, 'B', '3', 'nouvelle forme pas encore éprouvée')
        sert({a, b, c}, 'C', '4, autre forme', 'nouvelle forme éprouvée')
        print(f'Publication : {n} cas vérifiés.')


if __name__ == '__main__':
    if sys.argv[1:] == ['--essai']:
        sys.exit(essai())
    # une demande de fusion venue d'une copie du projet peut aussi s'appeler « main » : ses essais ne comptent pas
    r = gh('api', f'repos/{DEPOT}/actions/workflows/essais.yml/runs?branch=main&status=success&per_page=100', '--jq', '.workflow_runs[]|select(.event!="pull_request")|.head_sha')
    code, releves = choisir(ICI, set((r or '').split()))
    if not code:
        sys.exit('Aucune version éprouvée : rien n\'est publié, le site garde la sienne.')
    assembler(ICI, code, releves, pathlib.Path(sys.argv[1]))
    note(f'Page de la version {code[:7]}, relevés de {releves[:7]}.')
