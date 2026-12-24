"""Télécharge les orbites des satellites les plus brillants (CelesTrak) dans satellites.csv.
Le fichier n'est remplacé que si les nouvelles données sont complètes, bien formées et plus récentes.
Règles de CelesTrak : format CSV, un téléchargement par mise à jour, aucun nouvel essai après une erreur.
Usage : python3 outils/rafraichir-satellites.py
SPDX-License-Identifier: MIT"""
import csv, datetime, gzip, io, os, pathlib, re, sys, urllib.error, urllib.request

URL = 'https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=csv'
FICHIER = pathlib.Path(__file__).resolve().parent.parent / 'satellites.csv'
COLONNES = 'OBJECT_NAME,OBJECT_ID,EPOCH,MEAN_MOTION,ECCENTRICITY,INCLINATION,RA_OF_ASC_NODE,ARG_OF_PERICENTER,MEAN_ANOMALY,EPHEMERIS_TYPE,CLASSIFICATION_TYPE,NORAD_CAT_ID,ELEMENT_SET_NO,REV_AT_EPOCH,BSTAR,MEAN_MOTION_DOT,MEAN_MOTION_DDOT'.split(',')
maintenant = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)


def note(t):  # visible aussi dans le résumé du passage, sur GitHub
    print(t)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write(t + '\n')


def etat(e):  # nouveau, rien ou rate : l'étape suivante du robot en dépend
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as f:
            f.write(f'etat={e}\n')


def lire(texte):
    lignes = list(csv.reader(io.StringIO(texte.strip())))
    if not lignes or lignes[0] != COLONNES:
        raise ValueError('colonnes inattendues : ' + texte[:120].replace('\n', ' '))
    R = [dict(zip(COLONNES, l)) for l in lignes[1:]]
    if not 80 <= len(R) <= 1000 or any(len(l) != len(COLONNES) for l in lignes):
        raise ValueError(f'{len(R)} lignes, ou une ligne incomplète')
    for r in R:
        if not re.fullmatch(r"[\w .()&/+'#:-]{1,60}", r['OBJECT_NAME'], re.A) or not re.fullmatch(r'\d{4}-\d{3}[A-Z]{1,3}', r['OBJECT_ID']) or not r['NORAD_CAT_ID'].isdigit():
            raise ValueError('nom ou numéro inattendu : ' + repr(r['OBJECT_NAME']))
        for c in COLONNES[3:9] + COLONNES[14:]:
            float(r[c])
    if not any(r['NORAD_CAT_ID'] == '25544' for r in R):
        raise ValueError('la station spatiale internationale manque')
    return R, max(datetime.datetime.fromisoformat(r['EPOCH']) for r in R)


ancien = lire(FICHIER.read_text('utf-8'))[1]
try:
    q = urllib.request.Request(URL, headers={'User-Agent': 'ciel-de-narbonne (https://github.com/Torvast/ciel-de-narbonne)', 'Accept-Encoding': 'gzip'})
    with urllib.request.urlopen(q, timeout=60) as rep:
        brut = rep.read(2_000_000)
        texte = (gzip.decompress(brut) if rep.headers.get('Content-Encoding') == 'gzip' else brut).decode('utf-8')
    R, nouveau = lire(texte)
    if nouveau > maintenant + datetime.timedelta(days=3):
        raise ValueError(f'date impossible : {nouveau}')
    if nouveau <= ancien:
        note(f'Rien de plus récent que le {ancien:%d/%m/%Y %H:%M} UTC.')
        etat('rien')
    else:
        FICHIER.write_text('\n'.join(texte.strip().splitlines()) + '\n', 'utf-8')
        note(f'{len(R)} satellites, orbites jusqu’au {nouveau:%d/%m/%Y %H:%M} UTC (avant : {ancien:%d/%m/%Y %H:%M}).')
        etat('nouveau')
except (urllib.error.URLError, TimeoutError, ValueError, OSError) as e:
    # un raté isolé n'a rien de grave : la page garde les orbites de la veille ; au bout de cinq jours, on alerte
    print(f'::warning::Orbites non rafraîchies : {e}')
    note(f'Orbites non rafraîchies : {e}')
    etat('rate')
    if maintenant - ancien > datetime.timedelta(days=5):
        sys.exit(f'Aucune mise à jour depuis le {ancien:%d/%m/%Y}.')
