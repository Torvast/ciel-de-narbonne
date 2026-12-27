/* Où observer : quelques endroits sombres et dégagés près du lieu choisi, tirés de endroits.txt (1 466 endroits préparés d'avance).
   Le fichier n'est lu que si l'on ouvre « Où observer », et le choix se fait sur l'appareil : la position n'est envoyée à personne.
   Sources et méthode : voir l'en-tête de endroits.txt et LICENCES-TIERCES.md.
   SPDX-License-Identifier: MIT */
(() => {
const LOIN = 60, rad = Math.PI / 180;
// les îles sans pont : on n'y envoie pas quelqu'un du continent, et l'inverse [latitudes, longitudes]
const ILES = [[41.3, 43.1, 8.5, 9.6], [48.36, 48.5, -5.2, -4.88], [48.02, 48.06, -4.9, -4.82], [47.6, 47.67, -3.54, -3.4], [47.27, 47.4, -3.27, -3.04], [47.31, 47.42, -3.03, -2.83], [46.66, 46.75, -2.42, -2.26],
  [42.97, 43.02, 6.15, 6.26], [42.98, 43.06, 6.35, 6.52], [43.49, 43.53, 7.02, 7.08], [48.86, 48.9, -1.87, -1.77], [48.83, 48.87, -3.02, -2.97], [48.73, 48.76, -4.05, -3.98], [47.69, 47.74, -4.06, -3.93], [47.57, 47.62, -2.87, -2.77],
  [15.82, 15.9, -61.7, -61.55], [15.85, 16.03, -61.36, -61.17], [16.28, 16.36, -61.12, -60.96], [46.73, 46.835, -56.26, -56.1], [46.77, 47.2, -56.5, -56.17], [38.8, 39.2, 1.15, 1.7], [38.6, 38.8, 1.3, 1.65], [39.2, 40, 2.3, 3.5], [39.75, 40.15, 3.75, 4.4], [35.86, 35.93, -5.4, -5.27]];
const ile = (la, lo) => ILES.findIndex(b => la >= b[0] && la <= b[1] && lo >= b[2] && lo <= b[3]);
const km = (a, b, c, d) => 12742 * Math.asin(Math.sqrt(Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2));
const cap = (a, b, c, d) => (Math.atan2(Math.sin((d - b) * rad) * Math.cos(c * rad), Math.cos(a * rad) * Math.sin(c * rad) - Math.sin(a * rad) * Math.cos(c * rad) * Math.cos((d - b) * rad)) / rad + 360) % 360;
let attente = null;
// des observatoires d'amateurs qui reçoivent du public : seulement ceux dont l'adresse et les séances sont confirmées par deux sources (mairie, association, Association française d'astronomie)
const CLUBS = [
  // vérifié le 25 décembre 2026 : ville de Narbonne, AFA, et carte de l'IGN pour la position
  { la: 43.148, lo: 2.9709, nom: 'Observatoire Jacques Cazenove', lieu: 'Narbonne, domaine de Montplaisir', qui: "Association narbonnaise d'astronomie populaire", page: 'https://www.narbonne.fr/association-narbonnaise-astronomie-populaire-anap-jacques-cazenove-observatoire-narbonne' }
];
const API = window.endroits = {
  liste: null,
  charge: (v = '') => attente ||= fetch('endroits.txt' + v, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error(r.status); return r.text() }).then(t => {
    const L = t.trimEnd().split('\n').filter(l => l[0] !== '#').map(l => {
      const c = l.split(','), [nom, commune] = c.slice(8).join(',').split('|');
      return { la: +c[0], lo: +c[1], genre: c[2], alt: +c[3], lum: +c[4], cote: +c[5], parking: +c[6], hiver: !!(c[7] & 1), ete: !!(c[7] & 2), local: !!(c[7] & 4), nom, commune, ile: ile(+c[0], +c[1]) };
    });
    if (L.length < 1000 || L.some(e => !(e.lum >= 0) || !(e.nom || e.commune))) throw Error('format');
    return API.liste = L;
  }).catch(e => { attente = null; throw e }),
  // 0 très sombre, 1 sombre, 2 assez sombre, 3 encore éclairé. Repères : le pic du Midi vaut 4, le mont Aigoual 6, le centre de Narbonne 185, Paris 612
  niveau: e => e.lum < 8 ? 0 : e.lum < 25 ? 1 : e.lum < 70 ? 2 : 3,
  // les observatoires d'amateurs à moins de 25 km
  clubs: p => CLUBS.map(c => ({ ...c, km: km(p.la, p.lo, c.la, c.lo), cap: cap(p.la, p.lo, c.la, c.lo) })).filter(c => c.km < 25),
  // trois endroits au plus, et jusqu'à deux conseillés par quelqu'un du coin à moins de 15 km : le meilleur tout près, un bon compromis, le plus sombre à une heure de route environ ; du plus proche au plus loin
  pres(p) {
    const ici = ile(p.la, p.lo), O = [];
    const L = (API.liste || []).filter(e => e.ile === ici && Math.abs(e.la - p.la) < .6).map(e => ({ ...e, km: km(p.la, p.lo, e.la, e.lo), cap: cap(p.la, p.lo, e.la, e.lo) })).filter(e => e.km < LOIN);
    for (const d of [9, 24, 70]) {
      const note = e => Math.log(Math.max(e.lum, 2)) + e.km / d + (e.parking ? 0 : .25) + (e.hiver ? .3 : 0) - (e.nom ? .1 : 0);
      // plus loin, oui, mais pas pour un ciel nettement plus clair
      const m = L.filter(e => !e.local && O.every(o => km(o.la, o.lo, e.la, e.lo) > 7 && !(e.km > o.km && e.lum > o.lum * 1.25))).sort((a, b) => note(a) - note(b))[0];
      if (m) O.push(m);
    }
    L.filter(e => e.local && e.km < 15).sort((a, b) => a.km - b.km).slice(0, 2).forEach(e => O.push(e));
    return O.sort((a, b) => a.km - b.km);
  }
};
})();
