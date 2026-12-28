/* Le numéro de version affiché en bas de la page (« bêta 0.9.0 ») est écrit à la main : ce contrôle empêche de l'oublier.
   1. le numéro d'index.html est celui de la première entrée de VERSIONS.md ; 2. chaque entrée a sa date et ses trois langues, de la plus récente à la plus ancienne ;
   3. si la page ou un de ses scripts a changé depuis la version d'avant (l'empreinte « ?v= » d'outils/politique.cjs), le numéro a monté lui aussi.
   La version d'avant est le commit précédent sur main ; sur une branche ou avec des retouches en cours, c'est main.
   Usage : node outils/verifier-version.cjs           (après « node outils/politique.cjs --ecrire »)
           node outils/verifier-version.cjs --essai   (se vérifie sur des cas fabriqués)
   SPDX-License-Identifier: MIT */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const RACINE = path.join(__dirname, '..');

const numero = page => /<span id="numero">(\d+\.\d+\.\d+)<\/span>/.exec(page)?.[1];
const empreinte = page => /const VER='\?v=(\w+)'/.exec(page)?.[1];
const monte = (a, b) => { const [A, B] = [a, b].map(n => n.split('.').map(Number)), i = A.findIndex((x, k) => x !== B[k]); return i >= 0 && B[i] > A[i] };

function controle(page, liste, avant) {
  const P = [], n = numero(page), E = liste.split(/^## /m).slice(1).map(t => ({ tete: t.split('\n')[0], t }));
  if (!n) return ['index.html : pas de numéro de version.'];
  if (!E.length) return ['VERSIONS.md : aucune version.'];
  let suivant = null;
  for (const { tete, t } of E) {
    const [, v, date] = /^(\d+\.\d+\.\d+) \((\d{4}-\d\d-\d\d)\)$/.exec(tete) || [];
    if (!v || isNaN(new Date(date))) { P.push(`VERSIONS.md : « ${tete} » devrait s'écrire « 0.9.0 (2026-12-28) ».`); continue }
    for (const l of ['fr', 'en', 'es']) if (!RegExp(`^- \\*\\*${l}\\*\\* : \\S`, 'm').test(t)) P.push(`VERSIONS.md : ${v} n'a pas de ligne « ${l} ».`);
    if (suivant && (!monte(v, suivant.v) || date > suivant.date)) P.push(`VERSIONS.md : ${v} (${date}) est rangée sous ${suivant.v} (${suivant.date}), l'ordre est faux.`);
    suivant = { v, date };
  }
  if (!E[0].tete.startsWith(n + ' ')) P.push(`La page affiche ${n}, mais VERSIONS.md commence par ${E[0].tete}.`);
  const a = avant && numero(avant);
  if (a && a !== n && !monte(a, n)) P.push(`Le numéro recule : ${a}, puis ${n}.`);
  if (a && a === n && empreinte(avant) !== empreinte(page)) P.push(`La page a changé, mais son numéro est resté ${n} : le monter dans index.html et ajouter une entrée à VERSIONS.md (dernier chiffre pour une correction, celui du milieu pour une nouveauté).`);
  return P;
}

const git = (...a) => execFileSync('git', a, { cwd: RACINE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).trim();
const essaie = (...a) => { try { return git(...a) } catch { return '' } };
function precedente() {
  const tete = git('rev-parse', 'HEAD'), main = process.env.GITHUB_ACTIONS ? '' : essaie('merge-base', 'HEAD', 'origin/main');
  const base = main && (main !== tete || git('status', '--porcelain', '--', 'index.html')) ? main : essaie('rev-parse', '--verify', 'HEAD^1');
  if (!base) throw new Error("Pas de version d'avant : dans un robot, il faut « fetch-depth: 2 ».");
  return git('show', base + ':index.html');
}

function essai() {
  const page = (n, v) => `const VER='?v=${v}';<span id="numero">${n}</span>`, entree = (v, d, L = ['fr', 'en', 'es']) => `## ${v} (${d})\n\n${L.map(l => `- **${l}** : x`).join('\n')}\n\n`;
  const v1 = entree('0.9.0', '2026-12-28'), v2 = entree('0.9.1', '2026-12-29'), avant = page('0.9.0', 'aaaa');
  const CAS = [
    ['rien n\'a changé', page('0.9.0', 'aaaa'), v1, avant, 0], ['première version numérotée', page('0.9.0', 'bbbb'), v1, "const VER='?v=aaaa'", 0],
    ['correction numérotée', page('0.9.1', 'bbbb'), v2 + v1, avant, 0], ['de 0.9.0 à 0.10.0', page('0.10.0', 'bbbb'), entree('0.10.0', '2026-12-29') + v1, avant, 0],
    ['numéro oublié', page('0.9.0', 'bbbb'), v1, avant, 1], ['liste oubliée', page('0.9.1', 'bbbb'), v1, avant, 1], ['page oubliée', page('0.9.0', 'bbbb'), v2 + v1, avant, 2],
    ['numéro qui recule', page('0.8.9', 'bbbb'), entree('0.8.9', '2026-12-29'), avant, 1], ['une langue oubliée', page('0.9.1', 'bbbb'), entree('0.9.1', '2026-12-29', ['fr', 'en']) + v1, avant, 1],
    ['ordre faux', page('0.9.0', 'aaaa'), v1 + v2, avant, 1], ['date illisible', page('0.9.0', 'aaaa'), entree('0.9.0', '2026-13-45'), avant, 1], ['page sans numéro', 'x', v1, avant, 1]
  ];
  const rates = CAS.filter(([, p, l, a, n]) => controle(p, l, a).length !== n);
  for (const [quoi, p, l, a, n] of rates) console.error(`${quoi} : ${n} écart(s) attendu(s), ${JSON.stringify(controle(p, l, a))}`);
  console.log(`Numéro de version : ${CAS.length} cas vérifiés, ${rates.length} raté(s).`);
  process.exit(rates.length ? 1 : 0);
}

if (process.argv.includes('--essai')) essai();
else {
  const lit = f => fs.readFileSync(path.join(RACINE, f), 'utf8'), P = controle(lit('index.html'), lit('VERSIONS.md'), precedente());
  for (const p of P) console.error((process.env.GITHUB_ACTIONS ? '::error::' : '') + p);
  if (!P.length) console.log(`Version ${numero(lit('index.html'))} : la page et VERSIONS.md sont d'accord.`);
  process.exit(P.length ? 1 : 0);
}
