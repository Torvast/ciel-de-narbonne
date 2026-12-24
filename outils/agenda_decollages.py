"""Fabrique decollages.ics, l'agenda auquel on s'abonne, à partir de lancements.json.
Seuls les décollages dont l'heure est connue y figurent. Aucun rappel n'est imposé : chacun règle le sien.
Appelé par rafraichir-lancements.py à chaque nouveau calendrier. Usage seul : python3 outils/agenda_decollages.py
SPDX-License-Identifier: MIT"""
import datetime, json, pathlib, re

ICI = pathlib.Path(__file__).resolve().parent.parent
PAGE = 'https://torvast.github.io/ciel-de-narbonne/'


def fuite(t):  # caractères réservés du format iCalendar
    return re.sub(r'([\\,;])', r'\\\1', str(t)).replace('\r', '').replace('\n', '\\n')


def plie(ligne):  # 75 octets au plus par ligne, la suite commence par une espace (RFC 5545)
    morceaux, n = [''], 0
    for c in ligne:
        k = len(c.encode())
        if n + k > 74:
            morceaux.append(' ')
            n = 1
        morceaux[-1] += c
        n += k
    return '\r\n'.join(morceaux)


def heure(t):
    return t.strftime('%Y%m%dT%H%M%SZ')


def agenda(j):
    lu = datetime.datetime.fromisoformat(j['releve'].replace('Z', '+00:00'))
    L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Torvast//Le ciel de Narbonne//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'NAME:Décollages · Le ciel de Narbonne', 'X-WR-CALNAME:Décollages · Le ciel de Narbonne',
         'URL:' + PAGE, 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H']
    vus, n = {}, 0
    for x in j['lancements']:
        if x['p'] > 2:
            continue
        t = datetime.datetime.fromisoformat(x['d'].replace('Z', '+00:00'))
        cle = re.sub(r'[^a-z0-9]+', '-', ' '.join((x['f'], x['m'], x['b'])).lower()).strip('-')
        vus[cle] = vus.get(cle, 0) + 1
        texte = '\n'.join(filter(None, ('L’heure peut glisser. / The time may slip. / La hora puede cambiar.', x.get('w') or x.get('i'), PAGE + '?voir=evenements')))
        L += ['BEGIN:VEVENT', f'UID:{cle}-{vus[cle]}@ciel-de-narbonne', 'DTSTAMP:' + heure(lu), 'DTSTART:' + heure(t), 'DTEND:' + heure(t + datetime.timedelta(minutes=30)), 'SUMMARY:' + fuite(f"🚀 {x['f']} : {x['m']}"),
              'LOCATION:' + fuite(x['b']), 'DESCRIPTION:' + fuite(texte), 'URL:' + PAGE + '?voir=evenements', 'TRANSP:TRANSPARENT', 'END:VEVENT']
        n += 1
    return '\r\n'.join(map(plie, L + ['END:VCALENDAR', ''])), n


def ecrire_agenda():
    t, n = agenda(json.loads((ICI / 'lancements.json').read_text('utf-8')))
    (ICI / 'decollages.ics').write_bytes(t.encode())
    return n


if __name__ == '__main__':
    print(ecrire_agenda(), 'décollages dans decollages.ics')
