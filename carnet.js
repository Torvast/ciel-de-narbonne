/* Le carnet « Je l'ai vu » : ce qu'on a observé soi-même, avec la nuit et le nom du lieu. Il reste dans le navigateur, sur cet appareil :
   rien n'est envoyé, et la position de l'appareil n'y est jamais écrite. On peut en garder une copie dans un fichier, et la reprendre ailleurs.
   SPDX-License-Identifier: MIT */
{
const CLE = 'ciel-carnet', MAX = 600, JOUR = /^\d{4}-\d\d-\d\d$/;
let vus = null;
const propre = o => { // ne garde que ce qui ressemble à un carnet
  if (!o || typeof o !== 'object' || !o.vus || typeof o.vus !== 'object' || Array.isArray(o.vus)) throw Error('format');
  const r = new Map();
  for (const [id, n] of Object.entries(o.vus).slice(0, MAX)) if (id.length < 60 && n && JOUR.test(n.d)) r.set(id, { d: n.d, l: String(n.l ?? '').slice(0, 80) });
  return r;
};
const lis = () => { if (!vus) try { vus = propre(JSON.parse(localStorage.getItem(CLE))) } catch { vus = new Map() } return vus };
const texte = () => JSON.stringify({ carnet: 'ciel-de-narbonne', v: 1, vus: Object.fromEntries(lis()) });
const garde = () => { try { localStorage.setItem(CLE, texte()); return true } catch { return false } };
// à la première note, demande au navigateur de ne pas effacer ce carnet pour faire de la place. Chrome et Safari décident sans rien afficher ;
// Firefox ouvrirait une question à l'écran : on ne la lui pose pas
let demande = false;
const protege = () => { if (demande || / Firefox\//.test(navigator.userAgent)) return; demande = true; try { navigator.storage?.persist?.().catch(() => {}) } catch {} };
window.carnet = {
  // pour commencer : ce qui se voit à l'œil nu depuis la France, au fil de l'année
  buts: ['Moon', 'Venus', 'Jupiter', 'Saturn', 'Mars', 'sat25544', 'M45', 'Orion', 'Sirius', 'M42', 'Grande Ourse', 'Cassiopée'],
  vu: id => lis().get(id),
  // rend faux si le navigateur refuse de garder quoi que ce soit
  note: (id, d, l) => { lis().set(id, { d, l }); protege(); return garde() },
  ote: id => { lis().delete(id); return garde() },
  // du plus récent au plus ancien
  liste: () => [...lis()].map(([id, n]) => ({ id, ...n })).reverse().sort((a, b) => b.d < a.d ? -1 : b.d > a.d ? 1 : 0),
  vide: () => { vus = new Map(); try { localStorage.removeItem(CLE) } catch {} },
  copie: () => new Blob([texte()], { type: 'application/json' }),
  // ajoute au carnet ce que contient une copie, sans effacer ce qui y est ; rend le nombre d'astres ajoutés, ou échoue si ce n'est pas un carnet
  reprend: t => { const n = propre(JSON.parse(t)); let k = 0; for (const [id, o] of n) if (!lis().has(id)) { vus.set(id, o); k++ } garde(); return k }
};
addEventListener('storage', e => { if (e.key === CLE) vus = null }); // le carnet a changé dans un autre onglet
}
