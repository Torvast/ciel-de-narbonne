// Réseau d'abord, en revalidant toujours la mémoire du navigateur, et copie locale en secours :
// une visite avec réseau montre toujours la dernière version, sans mélange de fichiers.
// Les photos, la liste des communes et celle des endroits ne sont gardées qu'une fois vues.
// Le nom de la copie ne change pas à chaque version : on perdrait les photos déjà vues. C'est le contenu qui suit la version de la page (« ?v= »).
const COPIE = 'ciel-1', VERSION = 'version-gardee', PATIENCE = 5000;
const FICHIERS = ['./', 'etoiles.json', 'constellations.json', 'astronomy.browser.min.js', 'textes.js', 'espagnol.js', 'lieux.js', 'essaims.js', 'trains.csv', 'essaims.bin', 'merveilles.js', 'recits.js', 'films.js', 'vue3d.js', 'modeles.js', 'astres.js', 'sons.js', 'eclipses.js', 'guide.js', 'figures.js', 'epoques.js', 'orbites.min.js', 'satellites.js', 'satellites.csv', 'espace.js', 'stations.js', 'sources.js', 'agenda.js', 'neige.js', 'carnet.js', 'tcrb.js', 'tcrb.json', 'lancements.js', 'lancements.json', 'nuages.js', 'nuages.json', 'communes.js', 'endroits.js', 'aurores.js', 'aurores.json', 'cometes.js', 'voyageurs.js', 'terres.json', 'images/carte-lune.webp', 'icone.svg', 'icone-180.png', 'icone-192.png', 'manifest.webmanifest',
  ...['alegreya-500', 'alegreya-700', 'alegreya-500-italique', 'alegreya-sans-400', 'alegreya-sans-500', 'alegreya-sans-700'].map(n => `polices/${n}.woff2`)];

// le numéro de version écrit dans la page, et celui de la dernière copie complète
const numero = t => /\?v=(\d+)/.exec(t)?.[1] || '';
const gardee = async c => (await (await c.match(VERSION))?.text()) || '';
// les mêmes adresses que la page : ce qu'elle vient de télécharger n'est pas redemandé au serveur
const adresse = (f, v) => v && /\.(js|json|csv|bin)$/.test(f) ? `${f}?v=${v}` : f;

// garde tous les fichiers de cette version ; s'il en manque un seul, elle n'est pas notée complète et la prochaine visite recommence
async function complete(c, v) {
  for (let i = 1; i < FICHIERS.length; i += 6) await Promise.all(FICHIERS.slice(i, i + 6).map(async f => {
    const rep = await fetch(adresse(f, v));
    if (!rep.ok) throw new Error(`${f} : ${rep.status}`);
    await c.put(f, rep);
  }));
  await c.put(VERSION, new Response(v));
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(COPIE), page = await fetch('./', { cache: 'no-cache' });
  if (!page.ok) throw new Error(`page : ${page.status}`);
  const v = numero(await page.clone().text());
  await c.put('./', page);
  await complete(c, v);
  await self.skipWaiting();
})()));

// les copies d'un autre nom ne servent plus ; celles du Puits de Mímir, à la même adresse, ne sont pas à nous
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const nom of await caches.keys()) if (nom.startsWith('ciel-') && nom !== COPIE) await caches.delete(nom);
  await self.clients.claim();
})()));

let encours = null;
async function garde(cle, rep) {
  const c = await caches.open(COPIE), page = cle === new URL('./', location.href).href ? await rep.clone().text() : '';
  await c.put(cle, rep);
  // une nouvelle version de la page : les fichiers qu'elle ne charge pas tout de suite (l'espagnol, les époques…) doivent suivre
  const v = numero(page);
  if (v && v !== await gardee(c)) await (encours ??= complete(c, v).finally(() => encours = null));
}

self.addEventListener('fetch', e => {
  // les films vont droit au réseau : le navigateur les demande par morceaux, et la copie locale ne garde que des fichiers entiers
  if (e.request.destination === 'video' || e.request.headers.has('range')) return;
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const cle = url.origin + url.pathname, reseau = fetch(url.href.split('#')[0], { cache: 'no-cache' });
  // ranger la copie ne retarde pas la page, et une mémoire pleine ne l'empêche pas de s'afficher
  e.waitUntil(reseau.then(rep => rep.ok && garde(cle, rep.clone())).catch(() => {}));
  e.respondWith((async () => {
    const c = await caches.open(COPIE), copie = () => c.match(cle);
    let minuteur;
    const attente = new Promise(ok => minuteur = setTimeout(ok, PATIENCE, null));
    try {
      let rep = await Promise.race([reseau, attente]);
      if (!rep) { // réseau lent : la copie, si elle est de la même version que la page ; sinon, mieux vaut attendre
        const v = url.searchParams.get('v'), secours = !v || v === await gardee(c) ? await copie() : null;
        if (secours) return secours;
        rep = await reseau;
      }
      return rep.ok ? rep : (await copie()) || rep;
    } catch {
      return (await copie()) || Response.error();
    } finally { clearTimeout(minuteur) }
  })());
});
