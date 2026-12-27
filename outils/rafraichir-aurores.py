"""Prévision de l'activité magnétique (indice Kp) sur trois jours, dans aurores.json : elle dit jusqu'où descendent les aurores.
Données : Centre de prévision de la météo spatiale de la NOAA (SWPC), service météorologique des États-Unis, domaine public.
Rien n'est remplacé si la prévision paraît incomplète ou douteuse. Aucun paquet à installer.
Usage : python3 outils/rafraichir-aurores.py [fichier déjà téléchargé, pour un essai sans réseau]
SPDX-License-Identifier: MIT"""
import datetime, json, os, pathlib, sys, urllib.error, urllib.request

URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json'
FICHIER = pathlib.Path(__file__).resolve().parent.parent / 'aurores.json'
maintenant = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)


def ecrire(variable, t):
    if os.environ.get(variable):
        with open(os.environ[variable], 'a', encoding='utf-8') as f:
            f.write(t + '\n')


def note(t):
    print(t)
    ecrire('GITHUB_STEP_SUMMARY', t)


def principal(fichier=None):
    if fichier:
        brut = pathlib.Path(fichier).read_bytes()
    else:
        q = urllib.request.Request(URL, headers={'User-Agent': 'ciel-de-narbonne (https://github.com/Torvast/ciel-de-narbonne)'})
        with urllib.request.urlopen(q, timeout=60) as r:
            brut = r.read(1_000_000)
    L, observe = [], ''
    for x in json.loads(brut):
        t, kp = datetime.datetime.fromisoformat(x['time_tag']), float(x['kp'])
        if not 0 <= kp <= 9 or x['observed'] not in ('observed', 'estimated', 'predicted'):
            raise ValueError(f'valeur inattendue : {x}')
        if t > maintenant - datetime.timedelta(hours=9):  # les heures passées ne servent plus
            L.append((t, round(kp, 1)))
            if x['observed'] == 'observed':
                observe = f'{t:%Y-%m-%dT%H:%MZ}'  # la dernière tranche mesurée ; la suivante, en cours, n'est encore qu'une estimation
    if L != sorted(L) or len({t for t, _ in L}) != len(L) or any(t.hour % 3 or t.minute for t, _ in L):
        raise ValueError('dates en désordre')
    if len(L) < 12 or L[-1][0] < maintenant + datetime.timedelta(hours=36) or L[-1][0] > maintenant + datetime.timedelta(days=5):
        raise ValueError(f'prévision trop courte ou mal datée : {len(L)} valeurs')
    neuf = [[f'{t:%Y-%m-%dT%H:%MZ}', kp] for t, kp in L]
    vieux = json.loads(FICHIER.read_text('utf-8')) if FICHIER.exists() else {'releve': '2000-01-01T00:00Z', 'kp': []}
    age = maintenant - datetime.datetime.strptime(vieux['releve'], '%Y-%m-%dT%H:%MZ')
    if vieux['kp'] == neuf and vieux.get('observe', '') == observe and age < datetime.timedelta(hours=10):
        note('Aurores : rien de changé.')
        return 'rien'
    FICHIER.write_text('{"source":"NOAA SWPC","releve":"%s","observe":"%s","pas":3,"kp":%s}\n' % (f'{maintenant:%Y-%m-%dT%H:%MZ}', observe, json.dumps(neuf, separators=(',', ':'))), 'utf-8')
    note(f'Aurores : indice Kp jusqu’au {L[-1][0]:%d/%m à %H h} UTC, au plus fort {max(k for _, k in L):.1f}.')
    return 'nouveau'


if __name__ == '__main__':
    try:
        etat = principal(*sys.argv[1:2])
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, TypeError, OSError) as e:
        # un raté n'a rien de grave : la page ne parle simplement plus d'aurores ; le gardien alerte si cela dure
        print(f'::warning::Aurores non rafraîchies : {type(e).__name__} {e}')
        note(f'Aurores non rafraîchies : {type(e).__name__} {e}')
        etat = 'rate'
    ecrire('GITHUB_OUTPUT', 'etat=' + etat)
