"""Relance une fois un robot tombé en panne. S'il échoue encore, prévient le propriétaire du projet : un ticket GitHub à son nom, donc un courriel de GitHub.
Chaque robot finit par ce script, même s'il a échoué. Le ticket se referme seul quand le robot remarche.
Si le ticket lui-même ne peut pas s'ouvrir, le passage échoue exprès : GitHub envoie alors son courriel d'échec.
Usage (dans un robot) : RESULTAT="success failure" python3 outils/alerte.py satellites.yml [--veille]
   le fichier est celui du robot qui vient de tourner ; --veille : regarder aussi si tous les robots démarrent encore.
   python3 outils/alerte.py --essai-reel : ouvre un ticket d'essai, puis le referme. --essai : dit sans faire.
SPDX-License-Identifier: MIT"""
import datetime, json, os, subprocess, sys, time, zoneinfo

DEPOT = os.environ.get('GITHUB_REPOSITORY', 'Torvast/ciel-de-narbonne')
PROPRIETAIRE = DEPOT.split('/')[0]
essai = '--essai' in sys.argv
utc = datetime.timezone.utc
maintenant = datetime.datetime.now(utc)
rates = []  # ce que GitHub a refusé


def note(t):
    print(t)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as f:
            f.write('- ' + t + '\n')


def gh(*a):  # une action refusée n'arrête pas le contrôle ; None veut dire « refusé », '' « rien »
    if essai and ('-X' in a or a[0] != 'api'):
        note('(essai) gh ' + ' '.join(x[:70] for x in a[:7]))
        return ''
    r = subprocess.run(['gh', *a], capture_output=True, text=True)
    if r.returncode:
        print(f'::warning::gh {a[0]} {a[1]} : {r.stderr.strip()[:200]}')
        rates.append(' '.join(a[:4]))
        return None
    return r.stdout.strip()


def heures(t):  # âge en heures d'une date de GitHub
    return (maintenant - datetime.datetime.fromisoformat(t.replace('Z', '+00:00'))).total_seconds() / 3600


def ouvert(titre):
    r = gh('api', f'repos/{DEPOT}/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100', '--jq', '[.[]|{number,title,updated_at}]')
    return next((x for x in json.loads(r or '[]') if x['title'] == titre), None)


def ticket(titre, texte):
    """Ouvre le ticket, ou le rappelle une fois par jour tant que la panne dure. Rend False si GitHub a refusé."""
    t = ouvert(titre)
    if t and heures(t['updated_at']) < 24:
        note(f'Ticket {t["number"]} déjà ouvert : {titre}.')
        return True
    appel = f'@{PROPRIETAIRE}, '
    if t:
        ok = gh('api', '-X', 'POST', f'repos/{DEPOT}/issues/{t["number"]}/comments', '-f', f'body={appel}la panne dure encore.\n\n{texte}', '--silent')
    else:
        ok = gh('api', '-X', 'POST', f'repos/{DEPOT}/issues', '-f', f'title={titre}', '-f', f'body={appel}{texte}', '-f', f'assignees[]={PROPRIETAIRE}', '--silent')
    note(('Alerte envoyée : ' if ok is not None else 'Alerte refusée par GitHub : ') + titre + '.')
    return ok is not None


def fermer(titre, texte='Tout remarche : ce ticket se ferme seul.'):
    t = ouvert(titre)
    if t:
        gh('api', '-X', 'POST', f'repos/{DEPOT}/issues/{t["number"]}/comments', '-f', f'body={texte}', '--silent')
        gh('api', '-X', 'PATCH', f'repos/{DEPOT}/issues/{t["number"]}', '-f', 'state=closed', '--silent')
        note(f'Ticket {t["number"]} refermé.')


# --- la non-exécution : un robot qui ne démarre pas ne peut pas prévenir lui-même, les autres le font pour lui
ROBOTS = {  # fichier : nom, heures sans réussite avant de le relancer, heures sans démarrage automatique avant d'alerter
    'satellites.yml': ('Orbites des satellites', 8, 26),
    'nuages.yml': ('Nuages et aurores', 8, 26),
    'gardien.yml': ('Gardien des données', 8, 26),
    'essais.yml': ("Banc d'essai", 9 * 24, 9 * 24),
    'communes.yml': ('Villes et communes', 9 * 24, 9 * 24),
    'lisezmoi.yml': ('README et crédits', 9 * 24, 9 * 24),
}
SUR_DEMANDE = {'publier.yml': 'Mise en ligne'}  # pas d'horaire : les autres le lancent


def surveiller(fichier, moi):
    """Relance un robot en retard, réveille un robot endormi. Rend la phrase d'alerte s'il ne démarre plus seul, sinon ''."""
    nom, tard, muet = ROBOTS[fichier]
    base = f'repos/{DEPOT}/actions/workflows/{fichier}'
    w = json.loads(gh('api', base, '--jq', '{state,created_at}') or '{}')
    if not w:
        note(f'{nom} : état inconnu, GitHub n\'a pas répondu.')
        return ''
    if w['state'] == 'disabled_manually':
        note(f'{nom} : arrêté à la main, rien à faire.')
        return ''
    if w['state'] != 'active':
        note(f'{nom} : endormi par GitHub, réactivé.')
        gh('api', '-X', 'PUT', base + '/enable', '--silent')

    def dernier(filtre):
        r = gh('api', f'{base}/runs?per_page=1&{filtre}', '--jq', '.workflow_runs[0].created_at // "aucun"')
        return r if r else None

    reussi, seul = dernier('status=success'), dernier('event=schedule')
    if reussi is None or seul is None:
        note(f'{nom} : passages inconnus, GitHub n\'a pas répondu.')
        return ''
    if fichier != moi and heures(w['created_at'] if reussi == 'aucun' else reussi) > tard:
        note(f'{nom} : aucune réussite depuis plus de {tard} h, relancé.')
        gh('workflow', 'run', fichier, '--repo', DEPOT, '--ref', 'main')
    age = heures(w['created_at'] if seul == 'aucun' else seul)
    note(f'{nom} : ' + ('jamais démarré seul' if seul == 'aucun' else f'démarré seul il y a {age:.0f} h') + (', trop long.' if age > muet else '.'))
    if age <= muet:
        return ''
    return f'**{nom}** ' + (f"n'a encore jamais démarré seul, {age:.0f} h après sa création." if seul == 'aucun' else f'n\'a pas démarré seul depuis {age:.0f} h.')


MUETS = 'GitHub ne démarre plus les robots à l\'heure'


def surveiller_tous(moi):
    P = [p for p in (surveiller(f, moi) for f in ROBOTS) if p]
    if not P:
        if not rates:
            fermer(MUETS, 'Les robots démarrent de nouveau seuls.')
        return True
    return ticket(MUETS, 'le planificateur de GitHub a oublié un robot :\n\n' + '\n'.join('- ' + p for p in P)
                  + '\n\nLe robot a été relancé à la main si ses données vieillissaient. Pour le lancer soi-même : onglet **Actions**, le robot, bouton **Run workflow**. Ce ticket se fermera seul.')


def relance(fichier):
    """Première panne : le robot repart une fois, sans déranger personne. False si le passage d'avant avait déjà échoué, ou si GitHub refuse."""
    avant = gh('api', f'repos/{DEPOT}/actions/workflows/{fichier}/runs?branch=main&status=completed&per_page=20', '--jq', '[.workflow_runs[]|select(.event!="pull_request" and .conclusion!="skipped" and .conclusion!="cancelled")][0].conclusion // "aucun"')
    return avant == 'success' and gh('workflow', 'run', fichier, '--repo', DEPOT, '--ref', 'main') is not None


if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--essai-reel' in sys.argv:
        ok = ticket("Essai de l'alerte", 'ceci est un essai : tout va bien. Si ce message t\'arrive par courriel, les alertes des robots t\'arriveront aussi.')
        time.sleep(8)  # GitHub met quelques secondes à lister un ticket neuf
        fermer("Essai de l'alerte", 'Essai terminé.')
        sys.exit(0 if ok else 'GitHub a refusé le ticket.')
    fichier, nom = A[0], SUR_DEMANDE.get(A[0]) or ROBOTS[A[0]][0]
    lien = f'https://github.com/{DEPOT}/actions/runs/' + os.environ.get('GITHUB_RUN_ID', '')
    titre = f'Robot en panne : {nom}'
    resultats = os.environ.get('RESULTAT', '').split()
    if resultats and all(r in ('success', 'skipped') for r in resultats):
        note(f'{nom} : passage réussi.')
        fermer(titre)
        ok = True
    elif relance(fichier):
        note(f'{nom} : premier échec, relancé. Un ticket ne s\'ouvrira que s\'il échoue encore.')
        ok = True
    else:
        ok = ticket(titre, f'le robot « {nom} » a échoué deux fois de suite, la dernière le {maintenant.astimezone(zoneinfo.ZoneInfo("Europe/Paris")):%d/%m/%Y à %H h %M} (heure de Paris).\n\nLe détail : {lien}\n\nLa page continue avec ses dernières données. Ce ticket se fermera seul au prochain passage réussi.')
    if '--veille' in sys.argv:
        ok = surveiller_tous(fichier) and ok
    if not ok:
        sys.exit('L\'alerte n\'a pas pu partir : ce passage échoue exprès, pour que GitHub envoie son courriel d\'échec.')
