/* Les vérifications rapides, toutes d'un coup, avant d'envoyer une modification : les mêmes que chez GitHub, sans navigateur ni bibliothèque à installer.
   Un oubli se voit ainsi en deux secondes, et non après une dizaine de minutes d'essais.
   Il se lance à la main, rien ne le déclenche tout seul. Il ne change aucun fichier et n'envoie rien.
   Il exécute le code du dossier où il se trouve : ne jamais le lancer sur la proposition d'un inconnu avant de l'avoir lue.
   Usage : node outils/avant-envoi.cjs
   SPDX-License-Identifier: MIT */
const { spawn } = require('child_process'), RACINE = require('path').join(__dirname, '..');
const VERIFICATIONS = [
  ['version et politique de sécurité', 'node', 'outils/politique.cjs'],
  ['numéro affiché et VERSIONS.md', 'node', 'outils/verifier-version.cjs'],
  ['le contrôle du numéro lui-même', 'node', 'outils/verifier-version.cjs', '--essai'],
  ['traduction espagnole', 'node', 'outils/verifier-espagnol.cjs'],
  ['README, fichiers et crédits', 'node', 'outils/verifier-lisezmoi.cjs'],
  ['calculs du ciel', 'node', 'outils/verifier-science.cjs'],
  ['sondes lointaines', 'node', 'outils/verifier-voyageurs.cjs'],
  ['choix de la version à publier', 'python3', 'outils/publier.py', '--essai'],
  ['alerte des aurores', 'python3', 'outils/guetter-aurores.py', '--essai'],
];
const lance = ([nom, outil, ...args]) => new Promise(fini => {
  let dit = '';
  const p = spawn(outil === 'node' ? process.execPath : outil, args, { cwd: RACINE });
  for (const s of [p.stdout, p.stderr]) s.setEncoding('utf8').on('data', t => dit += t);
  p.on('error', e => fini({ nom, bon: false, dit: e.message }));
  p.on('close', code => fini({ nom, commande: [outil, ...args].join(' '), bon: code === 0, dit: dit.trim() }));
});
Promise.all(VERIFICATIONS.map(lance)).then(resultats => {
  const rates = resultats.filter(r => !r.bon);
  for (const { nom, commande, bon, dit } of resultats) {
    console.log(`${bon ? 'ok   ' : 'RATÉ '} ${nom}`);
    if (!bon) console.log([commande, ...dit.split('\n').slice(-15)].filter(Boolean).map(l => '      ' + l).join('\n'));
  }
  if (rates.some(r => /Pas de version d'avant/.test(r.dit))) console.log('L\'historique manque pour comparer : lancer « git fetch --depth=50 origin main ».');
  console.log(rates.length ? `${rates.length} vérification(s) ratée(s) sur ${resultats.length} : ne rien envoyer.` : `${resultats.length} vérifications réussies. Restent les essais dans les trois navigateurs, chez GitHub.`);
  process.exit(rates.length ? 1 : 0);
});
