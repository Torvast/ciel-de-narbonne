/* La politique de sécurité de la page (Content-Security-Policy) : seuls les fichiers du site, les scripts et les styles écrits dans index.html sont acceptés,
   et la page ne peut appeler aucun autre site. GitHub Pages ne permet pas de régler les en-têtes : elle tient donc dans une balise « meta ».
   Chaque script et chaque bloc de style écrit dans la page est reconnu par son empreinte : après une retouche d'index.html, l'empreinte change.
   Un attribut style="…" serait refusé (il n'a pas d'empreinte) : passer par une classe, ou par element.style dans un script.
   Le même outil tient le numéro de version (« ?v= ») : une empreinte du code et des fichiers écrits à la main, la même pour tous.
   Les relevés des robots n'y comptent pas : la page les revérifie à chaque visite.
   Il écrit aussi empreintes.json, l'empreinte de chaque fichier gardé hors ligne.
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

const signe = motif => [...page.matchAll(motif)].map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
// l'empreinte de chaque fichier de la copie hors ligne qu'aucun robot ne touche : hors-ligne.js s'en sert pour refuser un fichier périmé et ne pas reprendre ce qui n'a pas changé
const SCEAUX = path.join(RACINE, 'empreintes.json'), gardes = eval(/const FICHIERS = (\[[\s\S]*?\)\]);/.exec(fs.readFileSync(path.join(RACINE, 'hors-ligne.js'), 'utf8'))[1]);
const sceaux = '{\n' + gardes.filter(f => ecrits.includes(f) || /\.(woff2|webp|png|svg|webmanifest)$/.test(f)).sort().map(f => `  "${f}": "${createHash('sha256').update(fs.readFileSync(path.join(RACINE, f))).digest('hex').slice(0, 16)}"`).join(',\n') + '\n}\n';
const scelle = fs.existsSync(SCEAUX) && fs.readFileSync(SCEAUX, 'utf8') === sceaux;
const empreintes = signe(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g), styles = signe(/<style>([\s\S]*?)<\/style>/g);
const REGLES = [
  "default-src 'none'", // tout ce qui n'est pas nommé ci-dessous est refusé
  `script-src 'self' ${empreintes.join(' ')}`,
  `style-src 'self' ${styles.join(' ')}`,
  "img-src 'self' blob:", // blob: l'aperçu de l'image à partager, fabriquée sur l'appareil
  "font-src 'self'", "media-src 'self'", "connect-src 'self'", "worker-src 'self'", "manifest-src 'self'",
  "base-uri 'none'", "form-action 'none'"
];
const balise = `<meta http-equiv="Content-Security-Policy" content="${REGLES.join('; ')}">`;
const juste = POLITIQUE.test(page) ? page.replace(POLITIQUE, () => balise) : page.replace('<meta charset="utf-8">\n', m => m + balise + '\n');
const attributs = [...page.matchAll(/<[a-z][^>]*\sstyle="[^"]*"/g)];
if (attributs.length) { console.error('Attribut style refusé par la politique de sécurité : ' + attributs[0][0]); process.exit(1) }
if (process.argv.includes('--ecrire')) {
  if (juste !== avant) fs.writeFileSync(FICHIER, juste);
  if (!scelle) fs.writeFileSync(SCEAUX, sceaux);
  console.log(`Version ${version}, politique de sécurité et empreintes : ${juste === avant && scelle ? 'déjà à jour' : 'écrites'}.`);
} else if (juste !== avant || !scelle) {
  console.error('Version, politique de sécurité (index.html) ou empreintes (empreintes.json) périmées : lancer « node outils/politique.cjs --ecrire ».');
  process.exit(1);
} else console.log(`Version ${version} et politique de sécurité : à jour, ${empreintes.length} scripts et ${styles.length} blocs de style de la page reconnus.`);
