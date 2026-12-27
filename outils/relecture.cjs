/* Le registre des relectures : quel texte vérifier, et quand.
   node outils/relecture.cjs                      -> où en est la relecture
   node outils/relecture.cjs lot [caractères]     -> les textes à relire maintenant, du plus pressé au moins pressé
   node outils/relecture.cjs texte clé...         -> ces textes, en trois langues, avec leurs sources
   node outils/relecture.cjs confirme clé...      -> vérifiés aujourd'hui à la source, et justes
   Un texte modifié change d'empreinte : ses confirmations repartent de zéro, il repasse en tête.
   Le registre est outils/relecture.json : { clé : [empreinte, jours de vérification] }. Rien d'autre n'y est écrit.
   SPDX-License-Identifier: MIT */
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..') + '/', FICHIER = __dirname + '/relecture.json';
const auj = process.env.JOUR || new Date().toISOString().slice(0, 10), jours = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// les délais, en jours
const NEUF = 14, COURANT = 42, SUR = 182, ANCIEN = 365, VIF = 13, SAISON = 91;
const ASSEZ = 3, RECUL = 80; // un texte est sûr après trois confirmations étalées sur près de trois mois ; après cinq, une fois par an suffit
// ce qui se périme : relu toutes les deux semaines, quel que soit le nombre de confirmations
const PERISSABLE = /^recit:(sat25544|sat48274|sat20580|Encke|Voyager [12]|New Horizons|Bételgeuse|Jupiter|Saturn|Mercury|T CrB)$|^merveille:(T CrB|Encke)$|^fusee:/;
// les associations changent de site, d'horaire ou s'arrêtent : relues au moins une fois par saison, même après de nombreuses confirmations
const SAISONNIER = /^club:/;

global.window = global; global.dit = fr => fr;
for (const f of ['textes', 'espagnol', 'merveilles', 'recits', 'vue3d', 'modeles', 'astres', 'eclipses', 'guide', 'figures', 'epoques', 'espace', 'stations', 'lancements', 'cometes', 'voyageurs', 'grandes-aurores', 'clubs', 'films', 'sources']) require(D + f + '.js');
const TEXTES_ = new Map(), 
  chiffres = v => Array.isArray(v) && v.length > 12 && v.flat().every(x => typeof x === 'number'), // tracés et courbes : rien à relire
  plat = o => JSON.stringify(o, (k, v) => typeof v === 'function' ? v.toString() : ArrayBuffer.isView(v) || chiffres(v) ? undefined : v);
const met = (cle, o) => { // l'espagnol est rangé par texte anglais : on le remet à côté
  const es = {}, vus = new Set(), f = x => { if (typeof x === 'string') { if (Object.hasOwn(ESPAGNOL.dits, x)) es[x] = ESPAGNOL.dits[x] } else if (x && typeof x === 'object' && !ArrayBuffer.isView(x) && !vus.has(x)) { vus.add(x); for (const k in x) f(x[k]) } };
  f(o); TEXTES_.set(cle, plat(Object.keys(es).length ? { ...o, es: Object.values(es) } : o)) };
const lus = id => SOURCES.PAGES[id];
for (const id of new Set([...Object.keys(RECITS), ...Object.keys(MODELES)])) met('recit:' + id, { recit: RECITS[id], vues: MODELES[id], sources: lus(id) });
for (const m of MERVEILLES) met('merveille:' + m.id, { ...m });
for (const id in DESTINS) met('destin:' + id, { d: DESTINS[id] });
for (const id in PHOTOS) met('photo:' + id, { p: PHOTOS[id] });
FUSEES.forEach((f, i) => met('fusee:' + (typeof f[0] === 'string' ? f[0] : i), { f }));
for (const j of JOURS) met(`jour:${j[0]}-${j[1]}`, { j, sources: SOURCES.JOURS[`${j[0]}-${j[1]}`] });
for (const k in ETAPES) met('etapes:' + k, { e: ETAPES[k] });
for (const k in GUIDE) met('guide:' + k, { g: GUIDE[k] });
met('histoire:stations', { h: HISTOIRE });
for (const q of [...LUEURS.histoires, LUEURS.plus, LUEURS.couleurs, ...LUEURS.planetes]) met('aurore:' + q.id, { q, sources: lus('aurore-' + q.id) });
for (const c of CLUBS) met('club:' + c.nom, { c });
for (const n in FIGURES.textes) met('figure:' + n, { t: FIGURES.textes[n] });
for (const n in EPOQUES.E) met('epoque:' + n, { t: EPOQUES.E[n] });
for (const n in EPOQUES.ORIGINES) met('origine:' + n, { t: EPOQUES.ORIGINES[n] });
{ const K = Object.keys(TEXTES.fr); for (let i = 0; i < K.length; i += 40) { const t = l => Object.fromEntries(K.slice(i, i + 40).map(k => [k, TEXTES[l][k]])); TEXTES_.set('interface:' + K[i], plat({ fr: t('fr'), en: t('en'), es: t('es') })) } }
for (const f of ['README.md', 'README.en.md', 'README.es.md', 'LICENCES-TIERCES.md']) for (const s of fs.readFileSync(D + f, 'utf8').split(/^(?=## )/m)) TEXTES_.set(`${f}:${(/^#+ (.*)/.exec(s) || [])[1] || 'début'}`, s);

const empreinte = t => require('crypto').createHash('sha256').update(t).digest('hex').slice(0, 10);
const R = fs.existsSync(FICHIER) ? JSON.parse(fs.readFileSync(FICHIER, 'utf8')) : {};
const etat = cle => { // ce qu'on sait d'un texte, et dans combien de jours il est à relire (négatif : en retard)
  const r = R[cle], e = empreinte(TEXTES_.get(cle)), V = r && r[0] === e ? r[1] : [], n = V.length; if (!n) return { n, dans: -1e4, sorte: r ? 'modifié' : 'nouveau' };
  const sur = n >= ASSEZ && jours(V[0], V[n - 1]) >= RECUL, vif = PERISSABLE.test(cle), delai = vif ? VIF : n === 1 && jours(V[0], auj) < COURANT ? NEUF : !sur ? COURANT : SAISONNIER.test(cle) ? SAISON : n >= ASSEZ + 2 ? ANCIEN : SUR;
  return { n, dans: delai - jours(V[n - 1], auj), sorte: vif ? 'périssable' : sur ? 'sûr' : n === 1 ? 'récent' : 'en cours' } };
const ecrit = () => { const T = {}; for (const k of [...TEXTES_.keys()].sort()) if (R[k]) T[k] = R[k]; fs.writeFileSync(FICHIER, '{\n' + Object.entries(T).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n') };
const [ordre, ...reste] = process.argv.slice(2), RANG = ['modifié', 'périssable', 'nouveau', 'récent', 'en cours', 'sûr'];
if (ordre === 'lot') {
  const max = +reste[0] || 165000; let c = 0; const L = [...TEXTES_.keys()].map(k => ({ k, ...etat(k), t: TEXTES_.get(k).length })).filter(x => x.dans <= 0).sort((a, b) => RANG.indexOf(a.sorte) - RANG.indexOf(b.sorte) || a.dans - b.dans || a.k.localeCompare(b.k));
  for (const x of L) { if (c && c + x.t > max) continue; c += x.t; console.log([x.k, x.sorte, x.n + ' confirmation(s)', x.t].join('\t')) }
} else if (ordre === 'texte') { for (const k of reste) console.log('=== ' + k + '\n' + (TEXTES_.get(k) ?? 'inconnu')) }
else if (ordre === 'confirme') {
  for (const k of reste) { if (!TEXTES_.has(k)) { console.error('inconnu : ' + k); process.exitCode = 1; continue } const e = empreinte(TEXTES_.get(k)); if (!R[k] || R[k][0] !== e) R[k] = [e, []]; if (R[k][1].at(-1) !== auj) R[k][1] = [...R[k][1], auj].slice(-8) } ecrit()
} else { const N = {}; let retard = 0; for (const k of TEXTES_.keys()) { const x = etat(k); N[x.sorte] = (N[x.sorte] || 0) + 1; if (x.dans <= 0) retard++ } console.log(`${TEXTES_.size} textes, ${Math.round([...TEXTES_.values()].reduce((a, t) => a + t.length, 0) / 1000)} 000 caractères ; ${retard} à relire. ` + Object.entries(N).map(([k, v]) => `${k} : ${v}`).join(', ') + '.') }
