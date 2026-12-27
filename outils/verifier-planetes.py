"""Compare la Lune, Saturne et les lunes de Jupiter calculées par attitude() (astres.js) à PyEphem.
Usage : python3 outils/verifier-planetes.py   (demande node et `pip install ephem` ; code de sortie 1 au-delà de 0,1° ou de 0,1 rayon de Jupiter)
SPDX-License-Identifier: MIT"""
import json, math, pathlib, subprocess, sys
import ephem

racine = pathlib.Path(__file__).resolve().parent.parent
DATES = ['2026-12-24T21:00:00Z', '2027-05-10T03:00:00Z', '2028-09-01T00:00:00Z', '2033-02-14T12:00:00Z']
js = """
global.window = global; const fs = require('fs');
for (const f of ['merveilles', 'recits', 'vue3d', 'modeles', 'astres']) (0, eval)(fs.readFileSync(f + '.js', 'utf8'));
const A = require('./astronomy.browser.min.js'), o = {};
for (const d of %s) { for (const c of ['Moon', 'Saturn']) { const a = attitude(A, c, new Date(d)); o[d + c] = [a.lat, a.lon] } o[d + 'lunes'] = attitude(A, 'Jupiter', new Date(d), 1).lunes }
console.log(JSON.stringify(o));""" % json.dumps(DATES)
nous = json.loads(subprocess.check_output(['node', '-e', js], cwd=racine))
deg = math.degrees
ecart = lambda a, b: abs((a - b + 180) % 360 - 180)
mal = 0
for d in DATES:
    t = ephem.Date(d.replace('T', ' ').replace('Z', '').replace('-', '/'))
    l, s = ephem.Moon(t), ephem.Saturn(t)
    lunes = [k(t) for k in (ephem.Io, ephem.Europa, ephem.Ganymede, ephem.Callisto)]
    # PyEphem donne x vers l'est ou l'ouest et y le long de l'équateur de Jupiter : on compare la distance au centre
    pire = max(abs(math.hypot(*nous[d + 'lunes'][i][:2]) - math.hypot(k.x, k.y)) for i, k in enumerate(lunes))
    la, lo, an = ecart(nous[d + 'Moon'][0], deg(l.libration_lat)), ecart(nous[d + 'Moon'][1], deg(l.libration_long)), abs(nous[d + 'Saturn'][0] - deg(s.earth_tilt))
    bon = max(la, lo, an, pire) <= .1
    mal += not bon
    print('ok ' if bon else 'NON', d, '| Lune, balancement : %.2f° et %.2f°' % (la, lo), '| Saturne, anneaux : %.2f°' % an, '| lunes de Jupiter : %.2f rayon' % pire)
sys.exit(1 if mal else 0)
