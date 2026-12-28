// Réseau d'abord pour la page et les relevés, et une copie locale en secours : une visite avec réseau montre toujours la dernière version.
// Chaque version de la page a sa propre copie, « ciel-v-… » : page, scripts et données. La nouvelle se remplit à côté de l'ancienne et ne la remplace
// qu'une fois entière : une mise à jour coupée en route laisse l'ancienne intacte, et jamais les fichiers de deux versions ne se mélangent.
// Les photos, la liste des communes et celle des endroits ne sont gardées qu'une fois vues, dans « ciel-1 », qui sert à toutes les versions :
// hors ligne, une ancienne liste peut donc servir avec une page plus récente.
const VUES = 'ciel-1', VERSION = 'version-gardee', AVANT = 'version-avant', PATIENCE = 5000;
const FICHIERS = ['./', 'etoiles.json', 'constellations.json', 'astronomy.browser.min.js', 'textes.js', 'espagnol.js', 'lieux.js', 'essaims.js', 'trains.csv', 'essaims.bin', 'merveilles.js', 'recits.js', 'films.js', 'vue3d.js', 'modeles.js', 'astres.js', 'sons.js', 'eclipses.js', 'guide.js', 'figures.js', 'epoques.js', 'orbites.min.js', 'satellites.js', 'satellites.csv', 'espace.js', 'stations.js', 'sources.js', 'agenda.js', 'neige.js', 'carnet.js', 'tcrb.js', 'tcrb.json', 'lancements.js', 'lancements.json', 'nuages.js', 'nuages.json', 'communes.js', 'endroits.js', 'aurores.js', 'grandes-aurores.js', 'clubs.js', 'aurores.json', 'cometes.js', 'voyageurs.js', 'terres.json', 'images/carte-lune.webp', 'icone.svg', 'icone-180.png', 'icone-192.png', 'manifest.webmanifest',
  ...['alegreya-500', 'alegreya-700', 'alegreya-500-italique', 'alegreya-sans-400', 'alegreya-sans-500', 'alegreya-sans-700'].map(n => `polices/${n}.woff2`)];

const BASE = new URL('./', location.href).href, ENSEMBLE = new Set(FICHIERS.map(f => new URL(f, BASE).href)), nomDe = v => `ciel-v-${v}`;
// ce que le numéro de version suffit à reconnaître (voir outils/politique.cjs) ; les autres données changent au passage des robots
const FIGE = /\.js$|\/(etoiles|constellations|terres)\.json$/;

// le numéro de version écrit dans la page, celui de la dernière copie complète, et celui d'avant
const numero = t => /\?v=(\w+)/.exec(t)?.[1] || '';
// une mémoire abîmée ou refusée vaut une copie absente : la page passe alors par le réseau
const cherche = (cle, nom) => caches.match(cle, { cacheName: nom }).catch(() => undefined);
const note = async quoi => (await (await cherche(quoi, VUES))?.text()) || '';
// les mêmes adresses que la page : ce qu'elle vient de télécharger n'est pas redemandé au serveur
const adresse = (f, v) => v && /\.(js|json|csv|bin)$/.test(f) ? `${f}?v=${v}` : f;

// Une copie à la fois, dans tout le navigateur : pendant une mise à jour, l'ancien service et le nouveau travaillent ensemble sur les mêmes copies.
// Sans verrou (Safari d'avant 2022), chacun attend au moins son propre tour
let file = Promise.resolve();
const seul = faire => navigator.locks ? navigator.locks.request('ciel-copie', faire) : file = file.catch(() => {}).then(faire);

// une copie est entière quand sa marque nomme tous les fichiers de FICHIERS. L'ancien service, qui ne connaît pas encore un fichier ajouté par la nouvelle version,
// peut avoir fait la copie sans lui : le nouveau service la complète
const entiere = async v => {
  const faits = (await (await cherche(VERSION, nomDe(v)))?.text())?.split(' ') || [];
  return FICHIERS.every(f => faits.includes(f));
};

// l'empreinte d'un fichier, comparée à celle qu'outils/politique.cjs écrit dans empreintes.json : un ancien fichier servi sous un nouveau numéro
// n'entre jamais dans la copie, et un fichier qui n'a pas changé vient de la copie d'avant, sans être téléchargé de nouveau
const sceau = async rep => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await rep.clone().arrayBuffer()))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
async function fichier(f, v, attendu, ancienne) {
  const deja = attendu && ancienne && await cherche(f, ancienne);
  if (deja && await sceau(deja) === attendu) return deja;
  for (const cache of ['default', 'reload']) { // le second passage ignore ce que le navigateur aurait gardé d'un serveur en retard
    const rep = await fetch(adresse(f, v), { cache });
    if (!rep.ok) throw new Error(`${f} : ${rep.status}`);
    if (!attendu || await sceau(rep) === attendu) return rep;
  }
  throw new Error(`${f} : pas encore la version ${v}`);
}

// garde tous les fichiers de cette version ; s'il en manque un seul, la copie d'avant reste la bonne et la prochaine visite recommence.
// La marque VERSION, rangée dans la copie, dit ce qu'elle contient. Une copie marquée n'est jamais supprimée ici, même s'il lui manque un fichier ajouté depuis.
// À appeler dans « seul »
async function complete(v, page) {
  const nom = nomDe(v);
  const marquee = await cherche(VERSION, nom);
  if (!await entiere(v)) try {
    const c = await caches.open(nom);
    await c.put('./', page);
    const sceaux = await (await fetch('empreintes.json', { cache: 'no-cache' })).json(), derniere = await note(VERSION), ancienne = derniere && nomDe(derniere);
    for (let i = 1; i < FICHIERS.length; i += 6) await Promise.all(FICHIERS.slice(i, i + 6).map(async f => c.put(f, await fichier(f, v, sceaux[f], ancienne))));
    // une mise en ligne pendant la copie : des fichiers plus récents que la page ont pu s'y glisser
    const fin = await fetch('./', { cache: 'no-cache' });
    if (!fin.ok || numero(await fin.text()) !== v) throw new Error('le site a changé pendant la copie');
    await c.put(VERSION, new Response(FICHIERS.join(' ')));
  } catch (e) {
    if (!marquee) await caches.delete(nom);
    throw e;
  }
  const vues = await caches.open(VUES), avant = await note(VERSION);
  if (avant && avant !== v) await vues.put(AVANT, new Response(avant));
  await vues.put(VERSION, new Response(v)); // la bascule, en une seule écriture
}

// restent la version complète et celle d'avant, pour un onglet encore ouvert dessus ; les copies du Puits de Mímir, à la même adresse, ne sont pas à nous. À appeler dans « seul »
async function menage() {
  const v = await note(VERSION), bons = [VUES, nomDe(v), nomDe(await note(AVANT))], vues = await caches.open(VUES);
  for (const nom of await caches.keys()) if (nom.startsWith('ciel-') && !bons.includes(nom)) await caches.delete(nom);
  if (v) for (const cle of ENSEMBLE) await vues.delete(cle); // jusqu'au 27/12/2026, tout était dans « ciel-1 »
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const page = await fetch('./', { cache: 'no-cache' });
  if (!page.ok) throw new Error(`page : ${page.status}`);
  const v = numero(await page.clone().text());
  await seul(() => complete(v, page));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil(seul(menage).then(() => self.clients.claim())));

async function garde(cle, n, rep) {
  if (cle === BASE) { // une nouvelle version de la page : tous ses fichiers la suivent, même ceux qu'elle ne charge pas tout de suite (l'espagnol, les époques…)
    const v = numero(await rep.clone().text());
    const bonne = async () => v === await note(VERSION) && await entiere(v);
    if (!v || await bonne()) return;
    return seul(async () => { if (!await bonne()) { await complete(v, rep); await menage() } });
  }
  if (!ENSEMBLE.has(cle)) return (await caches.open(VUES)).put(cle, rep);
  const v = await note(VERSION);
  if (v && (n || v) === v && !FIGE.test(cle)) await (await caches.open(nomDe(v))).put(cle, rep); // un relevé plus frais
}

self.addEventListener('fetch', e => {
  // les films vont droit au réseau : le navigateur les demande par morceaux, et la copie locale ne garde que des fichiers entiers
  if (e.request.destination === 'video' || e.request.headers.has('range')) return;
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const ici = url.origin + url.pathname, cle = ici === BASE + 'index.html' ? BASE : ici, n = url.searchParams.get('v');
  const dans = nom => cherche(cle, nom);
  // la copie de la version demandée ; à défaut, un relevé des robots peut venir de la dernière complète, un script jamais
  const copie = async () => {
    if (!ENSEMBLE.has(cle)) return dans(VUES);
    return (n && await dans(nomDe(n))) || (n && FIGE.test(cle) ? undefined : dans(nomDe(await note(VERSION))));
  };
  e.respondWith((async () => {
    if (n && ENSEMBLE.has(cle) && FIGE.test(cle)) { const rep = await copie(); if (rep) return rep } // même version, même contenu : rien à redemander
    const reseau = fetch(url.href.split('#')[0], { cache: 'no-cache' });
    // ranger la copie ne retarde pas la page, et une mémoire pleine ne l'empêche pas de s'afficher
    e.waitUntil(reseau.then(rep => rep.ok && garde(cle, n, rep.clone())).catch(() => {}));
    let minuteur;
    const attente = new Promise(ok => minuteur = setTimeout(ok, PATIENCE, null));
    try {
      let rep = await Promise.race([reseau, attente]);
      if (!rep) { // réseau lent : la copie, si elle est de la même version que la page ; sinon, mieux vaut attendre
        const secours = !n || n === await note(VERSION) ? await copie() : null;
        if (secours) return secours;
        rep = await reseau;
      }
      return rep.ok ? rep : (await copie()) || rep;
    } catch {
      return (await copie()) || Response.error();
    } finally { clearTimeout(minuteur) }
  })());
});
