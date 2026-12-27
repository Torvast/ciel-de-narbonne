/* La politique de sécurité de la page (Content-Security-Policy) : seuls les fichiers du site et les deux scripts écrits dans index.html peuvent s'exécuter,
   et la page ne peut appeler aucun autre site. GitHub Pages ne permet pas de régler les en-têtes : elle tient donc dans une balise « meta ».
   Chaque script écrit dans la page est reconnu par son empreinte : après une retouche d'index.html, l'empreinte change.
   Le même outil tient le numéro de version (« ?v= ») : une empreinte du code et des fichiers écrits à la main, la même pour tous.
   Les relevés des robots n'y comptent pas : la page les revérifie à chaque visite.
   node outils/politique.cjs            contrôle (code de sortie 1 si la page n'est pas à jour : ses scripts seraient refusés, ou d'anciens fichiers resservis)
   node outils/politique.cjs --ecrire   à lancer après toute retouche de la page ou d'un de ses fichiers
   SPDX-License-Identifier: MIT */
const fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const RACINE = path.join(__dirname, '..'), FICHIER = path.join(RACINE, 'index.html'), avant = fs.readFileSync(FICHIER, 'utf8');
const POLITIQUE = /<meta http-equiv="Content-Security-Policy"[^>]*>/, V = /\?v=\w+/g;

// la version : huit signes tirés du contenu de la page, de ses scripts et des données qu'aucun robot ne touche
const ecrits = [...fs.readdirSync(RACINE).filter(f => f.endsWith('.js')), 'etoiles.json', 'constellations.json', 'terres.json', 'endroits.txt'].sort();
const h = createHash('sha256').update(avant.replace(POLITIQUE, '').replace(V, '?v='));
for (const f of ecrits) h.update(`\n${f}\n`).update(fs.readFileSync(path.join(RACINE, f)));
const version = h.digest('hex').slice(0, 8), page = avant.replace(V, '?v=' + version);

const empreintes = [...page.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
const REGLES = [
  "default-src 'none'", // tout ce qui n'est pas nommé ci-dessous est refusé
  `script-src 'self' ${empreintes.join(' ')}`,
  "style-src 'self' 'unsafe-inline'", // les styles sont écrits dans la page
  "img-src 'self' blob:", // blob: l'aperçu de l'image à partager, fabriquée sur l'appareil
  "font-src 'self'", "media-src 'self'", "connect-src 'self'", "worker-src 'self'", "manifest-src 'self'",
  "base-uri 'none'", "form-action 'none'"
];
const balise = `<meta http-equiv="Content-Security-Policy" content="${REGLES.join('; ')}">`;
const juste = POLITIQUE.test(page) ? page.replace(POLITIQUE, () => balise) : page.replace('<meta charset="utf-8">\n', m => m + balise + '\n');
if (process.argv.includes('--ecrire')) {
  if (juste !== avant) fs.writeFileSync(FICHIER, juste);
  console.log(`Version ${version}, politique de sécurité : ${juste === avant ? 'déjà à jour' : 'écrites dans index.html'}.`);
} else if (juste !== avant) {
  console.error('Version ou politique de sécurité périmée dans index.html : lancer « node outils/politique.cjs --ecrire ».');
  process.exit(1);
} else console.log(`Version ${version} et politique de sécurité : à jour, ${empreintes.length} scripts de la page reconnus.`);
