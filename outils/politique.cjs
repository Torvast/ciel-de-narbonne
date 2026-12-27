/* La politique de sécurité de la page (Content-Security-Policy) : seuls les fichiers du site et les deux scripts écrits dans index.html peuvent s'exécuter,
   et la page ne peut appeler aucun autre site. GitHub Pages ne permet pas de régler les en-têtes : elle tient donc dans une balise « meta ».
   Chaque script écrit dans la page est reconnu par son empreinte : après une retouche d'index.html, l'empreinte change.
   node outils/politique.cjs            contrôle (code de sortie 1 si une empreinte manque : la page resterait vide)
   node outils/politique.cjs --ecrire   recalcule et écrit la balise
   SPDX-License-Identifier: MIT */
const fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const FICHIER = path.join(__dirname, '..', 'index.html'), page = fs.readFileSync(FICHIER, 'utf8');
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
const actuelle = /<meta http-equiv="Content-Security-Policy"[^>]*>/.exec(page)?.[0];
if (process.argv.includes('--ecrire')) {
  fs.writeFileSync(FICHIER, actuelle ? page.replace(actuelle, () => balise) : page.replace('<meta charset="utf-8">\n', m => m + balise + '\n'));
  console.log(actuelle === balise ? 'Politique de sécurité : déjà à jour.' : 'Politique de sécurité écrite dans index.html.');
} else if (actuelle !== balise) {
  console.error('Politique de sécurité absente ou périmée dans index.html : lancer « node outils/politique.cjs --ecrire ».');
  process.exit(1);
} else console.log(`Politique de sécurité : à jour, ${empreintes.length} scripts de la page reconnus.`);
