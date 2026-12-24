"""Télécharge le calendrier spatial (Launch Library 2, The Space Devs) et en garde l'essentiel dans lancements.json :
prochains décollages, retours prévus, sorties dans l'espace, vaisseaux amarrés aux stations.
Limite du service : 15 appels par heure sans clé ; ce script en fait trois. Aucun nouvel essai après une erreur.
Usage : python3 outils/rafraichir-lancements.py [dossier de fichiers déjà téléchargés : ll.json ev.json st.json]
SPDX-License-Identifier: MIT"""
import datetime, json, os, pathlib, re, sys, urllib.error, urllib.parse, urllib.request

from agenda_decollages import ecrire_agenda

API = 'https://ll.thespacedevs.com/2.3.0/'
APPELS = {'ll': 'launches/upcoming/?format=json&limit=60&mode=detailed&hide_recent_previous=true',
          'ev': 'events/upcoming/?format=json&limit=30&mode=normal',
          'st': 'space_stations/?format=json&status__ids=1&mode=detailed'}
FICHIER = pathlib.Path(__file__).resolve().parent.parent / 'lancements.json'
STATIONS = {4: 'sat25544', 18: 'sat48274'}
GARDES = {'EVA', 'Docking', 'Berthing', 'Spacecraft Undocking', 'Spacecraft Release', 'Spacecraft Landing', 'Flyby'}
maintenant = datetime.datetime.now(datetime.timezone.utc)
# seuls ces sites peuvent être liés depuis la page : diffuseurs des directs et organismes qui lancent
SITES = ('youtube.com', 'x.com', 'nasa.gov', 'esa.int', 'cnes.fr', 'arianespace.com', 'avio.com', 'spacex.com', 'ulalaunch.com', 'blueorigin.com', 'rocketlabcorp.com', 'rocketlabusa.com', 'jaxa.jp', 'isro.gov.in', 'isaraerospace.com', 'fireflyspace.com', 'boeing.com', 'northropgrumman.com')
PROGRAMMES_NASA = {'Commercial Crew Program', 'Commercial Resupply Services', 'Commercial Lunar Payload Services', 'Artemis'}


def ecrire(variable, t):
    if os.environ.get(variable):
        with open(os.environ[variable], 'a', encoding='utf-8') as f:
            f.write(t + '\n')


def note(t):
    print(t)
    ecrire('GITHUB_STEP_SUMMARY', t)


def lire(nom):
    if len(sys.argv) > 1:
        return json.loads((pathlib.Path(sys.argv[1]) / (nom + '.json')).read_text('utf-8'))
    q = urllib.request.Request(API + APPELS[nom], headers={'User-Agent': 'ciel-de-narbonne (https://github.com/Torvast/ciel-de-narbonne)'})
    with urllib.request.urlopen(q, timeout=90) as r:
        return json.loads(r.read(12_000_000).decode('utf-8'))


def d(x, *cles):  # descend dans le JSON sans jamais échouer sur un champ vide
    for c in cles:
        x = x.get(c) if isinstance(x, dict) else None
    return x


def mot(t, n=90):  # un nom court, sans caractère de contrôle ni chevron
    return re.sub(r'[\x00-\x1f<>]', '', str(t or '')).strip()[:n]


def adresse(u):  # https seulement, vers un site connu, sans caractère douteux
    p = urllib.parse.urlsplit(str(u or ''))
    h = p.hostname or ''
    return u if p.scheme == 'https' and not p.username and any(h == s or h.endswith('.' + s) for s in SITES) and re.fullmatch(r'[\w:/.?=&%~+-]{12,200}', u, re.A) else None


def liens(r):  # le direct officiel, en français s'il existe, sinon la page officielle
    V = sorted((v for v in r.get('vid_urls') or [] if 'Official' in str(d(v, 'type', 'name')) and 'Unofficial' not in str(d(v, 'type', 'name')) and adresse(v.get('url'))), key=lambda v: v.get('priority') or 99)
    R = {}
    if V:
        R['w'] = V[0]['url']
        fr = next((v['url'] for v in V if str(d(v, 'language', 'code')).startswith('fr')), None)
        if fr and fr != V[0]['url']:
            R['wf'] = fr
    i = next((x['url'] for x in r.get('info_urls') or [] if adresse(x.get('url'))), None)
    return {**R, **({'i': i} if i else {})}


def instant(t):
    return datetime.datetime.fromisoformat(t.replace('Z', '+00:00'))


def lancement(r):
    p, posees = r['pad'], []
    for e in d(r, 'rocket', 'launcher_stage') or []:
        a = d(e, 'landing')
        if a and a.get('attempt') and d(a, 'type', 'abbrev'):
            l = mot(d(a, 'landing_location', 'name'), 50)
            posees.append([mot(d(a, 'type', 'abbrev'), 12), '' if l == 'Unknown' else l])
    a = [mot(x.get('abbrev') or x.get('name'), 40) for x in d(r, 'mission', 'agencies') or []]
    if 'NASA' not in a and any(x.get('name') in PROGRAMMES_NASA for x in r.get('program') or []):
        a.append('NASA')
    v = [mot(d(s, 'spacecraft', 'name'), 50) for s in d(r, 'rocket', 'spacecraft_stage') or []]
    n = mot(r['name'])
    f, _, m = n.partition(' | ')
    return {'d': instant(r['net']).strftime('%Y-%m-%dT%H:%M:%SZ'), 'p': int(d(r, 'net_precision', 'id') if d(r, 'net_precision', 'id') is not None else 9), 's': int(r['status']['id']),
            'f': f, 'm': m, 'b': mot(d(p, 'location', 'name'), 80), 'l': [round(float(p['latitude']), 2), round(float(p['longitude']), 2)],
            'c': mot(d(p, 'country', 'alpha_2_code') or d(p, 'location', 'country', 'alpha_2_code'), 2), 'q': mot(d(r, 'launch_service_provider', 'name'), 60),
            't': mot(d(r, 'mission', 'type'), 40), 'o': mot(d(r, 'mission', 'orbit', 'abbrev'), 16), **({'e': posees} if posees else {}), **({'v': v} if v else {}), **({'a': a} if a else {}), **liens(r)}


def evenement(r):
    return {'d': instant(r['date']).strftime('%Y-%m-%dT%H:%M:%SZ'), 'p': int(d(r, 'date_precision', 'id') if d(r, 'date_precision', 'id') is not None else 9),
            't': r['type']['name'], 'n': mot(r['name']), 'b': mot(r.get('location'), 80), **liens(r)}


def amarres(st):
    R = {}
    for s in st['results']:
        if s['id'] in STATIONS:
            L = []
            for port in s.get('docking_location') or []:
                k = port.get('currently_docked') or {}
                v = d(k, 'flight_vehicle_chaser', 'spacecraft') or {}
                if v.get('name'):
                    L.append({'n': mot(v['name'], 60), 'k': 'cargo' if 'Cargo' in str(d(v, 'spacecraft_config', 'type', 'name')) else 'equipage', 'd': (k.get('docking') or '')[:10]})
            R[STATIONS[s['id']]] = sorted(L, key=lambda x: x['d'])
    return R


try:
    ll, ev, st = lire('ll'), lire('ev'), lire('st')
    L = [lancement(r) for r in ll['results']]
    E = [evenement(r) for r in ev['results'] if r['type']['name'] in GARDES and instant(r['date']) < maintenant + datetime.timedelta(days=240)]
    Q = amarres(st)
    if len(L) < 5 or any(abs(x['l'][0]) > 90 or abs(x['l'][1]) > 180 for x in L):
        raise ValueError(f'{len(L)} décollages seulement, ou un pas de tir mal placé')
    if not Q.get('sat25544'):
        raise ValueError('aucun vaisseau amarré à la station internationale : données douteuses')
    if instant(L[0]['d']) > maintenant + datetime.timedelta(days=45):
        raise ValueError('aucun décollage avant 45 jours : données douteuses')
    neuf = {'releve': maintenant.strftime('%Y-%m-%dT%H:%MZ'), 'lancements': L, 'evenements': E, 'amarres': Q}
    vieux = json.loads(FICHIER.read_text('utf-8')) if FICHIER.exists() else {}
    if {**vieux, 'releve': 0} == {**neuf, 'releve': 0} and maintenant - instant(vieux['releve']) < datetime.timedelta(hours=10):
        note('Calendrier spatial : rien de changé.')
    else:
        T = '{"releve":%s,\n"amarres":%s,\n"evenements":[\n%s],\n"lancements":[\n%s]}\n' % (json.dumps(neuf['releve']), json.dumps(Q, ensure_ascii=False), ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in E), ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in L))
        json.loads(T)
        FICHIER.write_text(T, 'utf-8')
        note(f'Calendrier spatial : {len(L)} décollages, {len(E)} rendez-vous, {ecrire_agenda()} décollages dans l’agenda à suivre.')
        ecrire('GITHUB_OUTPUT', 'etat=nouveau')
except (urllib.error.URLError, TimeoutError, ValueError, KeyError, TypeError, AttributeError, OSError) as e:
    print(f'::warning::Calendrier spatial non rafraîchi : {type(e).__name__} {e}')
    note(f'Calendrier spatial non rafraîchi : {type(e).__name__} {e}')
    ecrire('GITHUB_OUTPUT', 'etat=rate')
