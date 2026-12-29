"""Vérifie, avec un faux GitHub, qu'une première panne relance le robot et que seule la seconde ouvre un ticket.
Usage : python3 outils/essai-alerte.py    SPDX-License-Identifier: MIT"""
import os, pathlib, subprocess, sys, tempfile

FAUX = '''#!/bin/sh
echo "$*" >> "$JOURNAL"
case "$*" in
  *status=completed*) echo "$AVANT" ;;
  workflow?run*) [ "$REFUS" = oui ] && exit 1 ;;
  *issues?state=open*) echo '[]' ;;
esac
exit 0
'''


def joue(resultat, avant, refus='non'):
    with tempfile.TemporaryDirectory() as d:
        gh, journal = pathlib.Path(d, 'gh'), pathlib.Path(d, 'journal')
        gh.write_text(FAUX)
        gh.chmod(0o755)
        journal.touch()
        env = {k: v for k, v in os.environ.items() if k != 'GITHUB_STEP_SUMMARY'}
        subprocess.run([sys.executable, pathlib.Path(__file__).with_name('alerte.py'), 'essais.yml'], check=True, stdout=subprocess.DEVNULL,
                       env={**env, 'PATH': d + ':' + env['PATH'], 'JOURNAL': str(journal), 'AVANT': avant, 'REFUS': refus, 'RESULTAT': resultat})
        t = journal.read_text()
        return 'workflow run' in t, 'title=' in t


# (relancé, ticket)
assert joue('success skipped', 'failure') == (False, False), 'tout va bien : ni relance, ni ticket'
assert joue('success failure', 'success') == (True, False), 'première panne : une relance, pas de ticket'
assert joue('failure', 'failure') == (False, True), 'seconde panne : un ticket, plus de relance'
assert joue('failure', 'aucun') == (False, True), 'passé inconnu : un ticket'
assert joue('failure', 'success', 'oui') == (True, True), 'relance refusée : un ticket'
print('Alerte des robots : 5 cas justes.')
