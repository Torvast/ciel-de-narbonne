/* Liste tous les textes anglais qui ont besoin d'une version espagnole, et vérifie espagnol.js.
   node outils/verifier-espagnol.cjs          -> ce qui manque ou ne sert plus
   node outils/verifier-espagnol.cjs --liste  -> tous les textes, en JSON [français, anglais]
   SPDX-License-Identifier: MIT */
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..') + '/';
global.window = global; global.dit = (fr, en) => en;
for (const f of ['textes', 'merveilles', 'recits', 'vue3d', 'modeles', 'astres', 'eclipses', 'guide', 'figures', 'epoques', 'espace', 'stations', 'lancements', 'cometes', 'voyageurs', 'grandes-aurores', 'clubs']) require(D + f + '.js');
const L = new Map(), vus = new Set(), note = (fr, en) => { if (typeof en === 'string' && /\p{L}/u.test(en) && !L.has(en)) L.set(en, fr) };
const paire = a => Array.isArray(a) && a.length === 2 && a.every(x => typeof x === 'string') && !/^https?:/.test(a[1]) && !/^#/.test(a[0]);
const fouille = o => { // objets { fr, en }, { tfr, ten } et paires [français, anglais]
  if (!o || typeof o !== 'object' || vus.has(o) || ArrayBuffer.isView(o)) return; vus.add(o);
  if (paire(o)) return note(...o);
  if (Array.isArray(o) && o.length === 2 && o.every(x => Array.isArray(x) && x.every(t => typeof t === 'string')) && !paire(o[0])) return o[1].forEach((t, i) => note(o[0][i], t));
  if (typeof o.fr === 'string') note(o.fr, o.en); if (typeof o.tfr === 'string') note(o.tfr, o.ten);
  if (Array.isArray(o.fr) && Array.isArray(o.en)) o.en.forEach((t, i) => note(o.fr[i], t));
  for (const p of [...o.photos || [], ...o.films || []]) if (Array.isArray(p)) note(p[6], p[7]);
  if (Array.isArray(o.source) && o.source[2]) note(o.source[0], o.source[2]);
  for (const k in o) if (!['photos', 'films', 'fr', 'en', 'source', 'video'].includes(k)) fouille(o[k]);
};
for (const o of [MERVEILLES, RECITS, MODELES, HISTOIRE, LUEURS, CLUBS]) fouille(o);
for (const id in PHOTOS) for (const p of PHOTOS[id]) note(p[6], p[7]);
for (const f of FUSEES) { for (const i of [2, 4, 5, 6, 7]) note(...f[i]); note(f[3][6], f[3][7]) }
for (const j of JOURS) { note(...j[2]); note(...j[3]); if (j[5]) note(j[5][6], j[5][7]) }
for (const id in DESTINS) fouille(DESTINS[id]);
for (const k in ETAPES) for (const e of ETAPES[k]) note(e[1], e[2]);
for (const g of GUIDE.lune) note(g[1], g[2]); for (const p in GUIDE.planetes) note(...GUIDE.planetes[p]); for (const g of GUIDE.astres) note(g[3], g[4]);
for (const n in FIGURES.textes) FIGURES.textes[n].en.forEach((t, i) => note(FIGURES.textes[n].fr[i], t));
for (const n in EPOQUES.E) { if (EPOQUES.E[n].length !== 4 || EPOQUES.E[n].some(x => !x)) throw Error('epoques.js, texte manquant : ' + n); for (const i of EPOQUES.images(n)) for (const p of i.gravure ? [i.photo, i.gravure] : [i]) note(p[6], p[7]) } // les récits y sont déjà dans les trois langues
for (const id in MODELES) for (const v of MODELES[id].video || []) note(v[0], v[1]);
for (const id in MODELES) for (const v of MODELES[id].vues || []) { if (v.credit) note(v.credit[0], v.credit[1]); for (const c of v.choix || []) note(c[0], c[1]) }
// tableaux privés de deux fichiers, lus dans leur source
const lire = (f, n) => { const s = fs.readFileSync(D + f, 'utf8'), i = s.indexOf(`const ${n} = `), j = s.indexOf(/^const \w+ = \[/.test(s.slice(i)) ? '];\n' : '};\n', i); return eval('(' + s.slice(s.indexOf('=', i) + 1, j + 1) + ')') };
for (const b of lire('lancements.js', 'BASES')) note(b[1], b[2]);
for (const n of ['LIEUX', 'MISSIONS', 'ORBITES', 'RENDEZVOUS']) { const o = lire('lancements.js', n); for (const k in o) note(...o[k]) }
for (const f of [...lancements.familles([], 'en'), ...[['', 'Autres fusées américaines', 'Other American rockets'], ['', 'Chine', 'China'], ['', 'Russie', 'Russia'], ['', 'Inde', 'India'], ['', 'Japon', 'Japan'], ['', 'Autres pays', 'Other countries'], ['', 'Europe', 'Europe'], ['', 'SpaceX', 'SpaceX'], ['', 'NASA', 'NASA'], ['', 'Amazon Leo', 'Amazon Leo']]]) note(f[1], f[2]);
for (const f of lire('satellites.js', 'FICHES')) { if (f[2]) note(f[1], f[2]); note(f[3], f[4]) }
if (process.argv[2] === '--liste') { console.log(JSON.stringify([...L].map(([en, fr]) => [fr, en]))); process.exit() }
require(D + 'espagnol.js');
const K = JSON.parse(fs.readFileSync(D + 'constellations.json')).map(c => c[0]), E = JSON.parse(fs.readFileSync(D + 'etoiles.json')).map(s => s[4]).filter(Boolean); // noms : toutes les constellations doivent en avoir un
const sansNom = K.filter(n => !(n in TEXTES.es.noms) && !/^(Dorado|Columba)$/.test(n)), inconnus = Object.keys(TEXTES.es.noms).filter(n => !K.includes(n) && !E.includes(n) && !(n in TEXTES.en.noms) && !(n in TEXTES.fr.noms) && n !== 'Le Moucherotte' && n !== 'Le Néron' && n !== 'La Roche Écrite' && n !== 'Canigou' && n !== 'Le Brévent');
const cles = (a, b, p = '') => Object.keys(a).flatMap(k => !(k in b) ? [p + k] : typeof a[k] !== typeof b[k] || Array.isArray(a[k]) && a[k].length !== b[k].length ? [p + k + ' (forme)'] : a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? cles(a[k], b[k], p + k + '.') : typeof a[k] === 'function' && a[k].length !== b[k].length ? [p + k + ' (paramètres)'] : []);
const manque = [...L.keys()].filter(t => !(t in ESPAGNOL.dits)), inutile = Object.keys(ESPAGNOL.dits).filter(t => !L.has(t)), c = [...cles(TEXTES.fr, TEXTES.es), ...cles(TEXTES.es, TEXTES.fr).filter(k => !k.startsWith('noms.')).map(k => 'en trop : ' + k), ...cles(TEXTES.fr, TEXTES.en).filter(k => !k.startsWith('noms.')), ...sansNom.map(n => 'constellation sans nom espagnol : ' + n), ...inconnus.map(n => 'nom inconnu : ' + n)];
console.log(`${L.size} textes, ${manque.length} sans espagnol, ${inutile.length} inutiles, ${c.length} clés à revoir.`); for (const t of [...manque, ...inutile.map(t => 'inutile : ' + t), ...c.map(k => 'clé : ' + k)].slice(0, 40)) console.log(' -', t);
process.exit(manque.length || c.length ? 1 : 0);
