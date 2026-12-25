/* Les README et les crédits disent-ils encore vrai ? On recompte tout dans les fichiers de la page, sans réseau.
   1. les nombres annoncés (vues, villes, étoiles...) dans les trois langues ; 2. chaque fichier du dépôt est présenté, chaque fichier cité existe ;
   3. chaque image a sa ligne de crédit, et chaque crédit son image ; 4. il y a autant de nouveautés dans les trois langues.
   Ce qu'un programme ne sait pas juger (une phrase devenue fausse, une nouveauté oubliée partout) reste à relire.
   Usage : node outils/verifier-lisezmoi.cjs
   SPDX-License-Identifier: MIT */
const fs = require('fs'), D = require('path').join(__dirname, '..') + '/', lit = f => fs.readFileSync(D + f, 'utf8');
globalThis.window = globalThis; globalThis.dit = f => f;
for (const f of ['textes', 'merveilles', 'recits', 'vue3d', 'modeles', 'astres', 'eclipses', 'guide', 'figures', 'espace', 'stations', 'lancements', 'cometes', 'voyageurs', 'lieux']) require(D + f + '.js');
const R = { fr: lit('README.md'), en: lit('README.en.md'), es: lit('README.es.md') }, credits = lit('LICENCES-TIERCES.md'), P = [];

// 1. les nombres : [quoi, valeur recomptée, où les lire dans chaque langue]
const N = '(\\d[\\d ,.\\u00a0\\u202f]*)', constellations = JSON.parse(lit('constellations.json')), etoiles = JSON.parse(lit('etoiles.json'));
const NOMBRES = [
  ['vues en trois dimensions', Object.values(MODELES).reduce((s, m) => s + (m.vues || []).length, 0), { fr: `${N} vues en trois`, en: `${N} three-dimensional views`, es: `${N} vistas en tres` }],
  ['villes', LIEUX.flat().length, { fr: `(?:les|mêmes) ${N} villes|${N} lieux, dont`, en: `(?:all|same) ${N} cities|${N} places, including`, es: `(?:las|mismas) ${N} ciudades|entre ${N} lugares` }],
  ['villes de métropole', LIEUX[0].length, { fr: `${N} en France métropolitaine`, en: `${N} in mainland France` }],
  ['villes d\'outre-mer', LIEUX[1].length, { fr: `${N} outre-mer`, en: `${N} in French overseas` }],
  ['villes d\'Espagne', LIEUX[2].length, { fr: `${N} en Espagne`, en: `${N} in Spain`, es: `${N} de ellos en España` }],
  ['communes', lit('communes.txt').trim().split('\n').filter(l => !l.startsWith('#')).length - 1, { fr: `${N} communes de France`, en: `${N} communes of France`, es: `${N} municipios de Francia` }],
  ['endroits où observer', lit('endroits.txt').trim().split('\n').filter(l => !l.startsWith('#')).length, { fr: `${N} endroits choisis`, en: `${N} spots chosen`, es: `${N} lugares elegidos` }],
  ['étoiles', etoiles.length, { fr: `des ${N} étoiles \\|`, en: `the ${N} stars \\|` }],
  ['étoiles nommées', etoiles.filter(e => e[4]).length, { fr: `${N} étoiles nommées`, en: `${N} named stars` }],
  ['constellations', Object.keys(FIGURES.textes).length, { fr: `(?:chacune des|Les) ${N}(?:,| y sont)|histoire des ${N} constellations`, en: `each of the ${N},|All ${N} are there`, es: `cada una de las ${N},` }],
  ['symboles de la vie des étoiles', MERVEILLES.filter(m => !['comete', 'sonde'].includes(m.type)).length, { fr: `${N} symboles`, en: `${N} symbols` }],
  ['anniversaires', JOURS.length, { fr: `${N} anniversaires`, en: `${N} anniversaries`, es: `${N} aniversarios` }],
];
for (const [quoi, vrai, L] of NOMBRES) for (const l in L) {
  const M = [...R[l].matchAll(RegExp(L[l], 'g'))].map(m => +m.slice(1).find(x => x).replace(/\D/g, ''));
  if (!M.length) P.push(`README ${l} : le nombre de ${quoi} (${vrai}) n'est plus trouvé ; phrase changée ?`);
  for (const n of M) if (n !== vrai) P.push(`README ${l} : ${n} annoncés pour « ${quoi} », il y en a ${vrai}.`);
}

// 2. les fichiers
const fichiers = require('child_process').execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files', '-co', '--exclude-standard'], { cwd: D, encoding: 'utf8' }).trim().split('\n').filter(f => !/_cache\/|__pycache__/.test(f));
const evidents = /^(images\/|polices\/|README|icone|\.nojekyll|\.gitignore|\.DS_Store)/;
for (const f of fichiers) if (!evidents.test(f) && !R.fr.includes(f)) P.push(`README fr : ${f} n'est présenté nulle part.`);
for (const l in R) for (const [, f] of [...R[l].matchAll(/`((?:outils\/|\.github\/|images\/)?[\w.-]+\.(?:js|cjs|py|yml|json|csv|bin|txt|ics|webmanifest))`/g), ...R[l].matchAll(/\]\((?!http|#|mailto)([^)\s]+)\)/g)])
  if (!fs.existsSync(D + f)) P.push(`README ${l} : ${f} est cité mais n'existe pas.`);

// 3. les crédits des images
const lignes = [...credits.matchAll(/^\| `([^`]+)`(?: \((\d+) [^)]*\))?([^|]*)\|([^|]*)\|([^|]*)\|/gm)].flatMap(m => [m[1], ...[...m[3].matchAll(/`(\.\w+)`/g)].map(x => m[1].replace(/\.\w+$/, x[1]))].map(nom => ({ nom, combien: m[2], ok: m[4].trim() && m[5].trim() })));
const motif = n => RegExp('^' + n.replace(/[.]/g, '\\.').replace(/\*/g, '.*') + '$'), images = fichiers.filter(f => /^images\/.*\.(webp|jpg|png|mp4|webm|bin)$/.test(f)).map(f => f.slice(7));
for (const i of images) if (!lignes.some(l => motif(l.nom).test(i))) P.push(`Crédits : ${i} n'a pas de ligne dans LICENCES-TIERCES.md.`);
for (const l of lignes) {
  const n = images.filter(i => motif(l.nom).test(i)).length;
  if (!n) P.push(`Crédits : ${l.nom} est crédité mais l'image n'est plus là.`);
  if (l.combien && +l.combien !== n) P.push(`Crédits : ${l.combien} images ${l.nom} annoncées, il y en a ${n}.`);
  if (!l.ok) P.push(`Crédits : ${l.nom} n'a pas d'auteur ou pas de licence.`);
}

// 4. autant de nouveautés dans chaque langue
const nouveautes = Object.fromEntries(Object.entries(R).map(([l, t]) => [l, (t.split(/^## /m)[1].match(/^- /gm) || []).length]));
if (new Set(Object.values(nouveautes)).size > 1) P.push(`Nouveautés : ${JSON.stringify(nouveautes)}, il en manque dans une langue.`);

console.log(`${NOMBRES.length} nombres recomptés, ${fichiers.length} fichiers, ${images.length} images, ${nouveautes.fr} nouveautés par langue : ${P.length} écart(s).`);
for (const p of P) console.log(' - ' + p);
if (P.length && process.env.GITHUB_ACTIONS) for (const p of P) console.log('::error::' + p);
process.exit(P.length ? 1 : 0);
