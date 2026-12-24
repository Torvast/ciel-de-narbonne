/* Les communes de France (communes.txt), pour regarder le ciel de n'importe quel village.
   Le fichier n'est lu que si l'on cherche un nom, et tout se cherche sur l'appareil : rien n'est envoyé.
   Noms : Insee et IGN (Licence Ouverte 2.0). Centres arrondis au dixième de degré, assez pour le ciel.
   SPDX-License-Identifier: MIT */
(() => {
// l'heure légale outre-mer, par territoire ou par commune ; la métropole suit Paris
const HEURES = { 971: 'America/Guadeloupe', 972: 'America/Martinique', 973: 'America/Cayenne', 974: 'Indian/Reunion', 975: 'America/Miquelon', 976: 'Indian/Mayotte', 977: 'America/St_Barthelemy', 978: 'America/Marigot', 986: 'Pacific/Wallis', 987: 'Pacific/Tahiti', 988: 'Pacific/Noumea' };
const MARQUISES = ['98718', '98723', '98731', '98746', '98756', '98757'], GAMBIER = '98719';
const simple = t => t.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\bste\b/g, 'sainte').replace(/\bst\b/g, 'saint');
const territoire = c => c.slice(0, c[0] === '9' && c[1] > '6' ? 3 : 2);
let attente = null, table = null;
const API = window.communes = {
  liste: null, simple, territoire,
  charge: (v = '') => attente ||= fetch('communes.txt' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.text() }).then(t => {
    const L = t.trimEnd().split('\n').filter(l => l[0] !== '#'), noms = new Map(L[0].split('|').map(x => { const i = x.indexOf(' '); return [x.slice(0, i), x.slice(i + 1)] }));
    const C = L.slice(1).map(l => { const [code, la, lo, ...n] = l.split(' '), nom = n.join(' '); return { code, nom, la: la / 10, lo: lo / 10, cle: simple(nom), dep: noms.get(territoire(code)) } });
    if (C.length < 3e4) throw Error('format');
    table = new Map(C.map(c => [c.code, c])); return API.liste = C;
  }).catch(e => { attente = null; throw e }),
  code: c => table?.get(c),
  // de la meilleure réponse à la moins bonne ; à égalité, l'ordre du fichier : les plus peuplées d'abord. « Coursan 11 » précise le département
  cherche(q, max = 8) {
    const mots = simple(q).split(' '), d = mots.length > 1 && /^(\d\d\d?|2[ab])$/.test(mots[mots.length - 1]) ? mots.pop().toUpperCase() : '', k = mots.join(' '), R = [[], [], []];
    if (k.length < 2 || !API.liste) return [];
    for (const c of API.liste) {
      if (d && territoire(c.code) !== d) continue;
      const n = c.cle === k ? 0 : c.cle.startsWith(k) ? 1 : c.cle.includes(' ' + k) ? 2 : 3;
      if (n < 3 && R[n].length < max) R[n].push([n, c]);
    }
    return R.flat().slice(0, max);
  },
  // le même objet que les lieux de lieux.js
  lieu(c) {
    const n = c.nom, t = territoire(c.code), art = /^(Les?) (.*)/.exec(n);
    return { id: 'c' + c.code, n, en: n, es: n, la: c.la, lo: c.lo, dep: c.dep + ' (' + t + ')',
      de: art ? (art[1] === 'Le' ? 'du ' : 'des ') + art[2] : /^([aeiouàâéèêëîïôœ]|y[^aeiou])/i.test(n) ? 'd’' + n : 'de ' + n,
      tz: MARQUISES.includes(c.code) ? 'Pacific/Marquesas' : c.code === GAMBIER ? 'Pacific/Gambier' : HEURES[t] || 'Europe/Paris' };
  }
};
})();
