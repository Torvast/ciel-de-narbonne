/* Rendez-vous à ajouter à son agenda : fichier .ics (Apple, Outlook, Thunderbird…) ou lien Google Agenda.
   agenda.ics(e) -> texte du fichier ; agenda.google(e) -> adresse ; agenda.fichier(e) -> nom du fichier
   e = { titre, a: début, b: fin, lieu, texte, lien, rappel: minutes, cle: identifiant stable }
   Tout est fabriqué dans le navigateur : rien n'est envoyé. SPDX-License-Identifier: MIT */
{
const utc = d => new Date(d).toISOString().replace(/[-:]|\.\d+/g, '');
const fuite = t => String(t).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
// une ligne ne dépasse pas 75 octets : la suite commence par une espace (RFC 5545)
const plie = l => { const E = new TextEncoder(); let o = '', n = 0; for (const c of l) { const k = E.encode(c).length; if (n + k > 74) { o += '\r\n '; n = 1 } o += c; n += k } return o };
const plat = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const corps = e => [e.texte, e.lien].filter(Boolean).join('\n\n');
window.agenda = {
  ics: (e, maintenant = new Date()) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Torvast//Le ciel de Narbonne//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    'UID:' + plat(e.cle) + '@ciel-de-narbonne', 'DTSTAMP:' + utc(maintenant), 'DTSTART:' + utc(e.a), 'DTEND:' + utc(e.b), 'SUMMARY:' + fuite(e.titre), ...(e.lieu ? ['LOCATION:' + fuite(e.lieu)] : []), 'DESCRIPTION:' + fuite(corps(e)), 'URL:' + e.lien,
    'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + fuite(e.titre), `TRIGGER:-PT${e.rappel}M`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(plie).join('\r\n'),
  google: e => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: e.titre, dates: utc(e.a) + '/' + utc(e.b), details: corps(e), ...(e.lieu && { location: e.lieu }) }),
  fichier: e => plat(e.titre).slice(0, 60) + '.ics'
};
}
