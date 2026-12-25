// Réseau d'abord, en revalidant toujours la mémoire du navigateur, et copie locale en secours :
// une visite avec réseau montre toujours la dernière version, sans mélange de fichiers.
// Les photos, la liste des communes et celle des endroits ne sont gardées qu'une fois vues.
const COPIE = 'ciel-1';
const FICHIERS = ['./', 'etoiles.json', 'constellations.json', 'astronomy.browser.min.js', 'textes.js', 'espagnol.js', 'lieux.js', 'essaims.js', 'trains.csv', 'essaims.bin', 'merveilles.js', 'recits.js', 'films.js', 'vue3d.js', 'modeles.js', 'astres.js', 'sons.js', 'eclipses.js', 'guide.js', 'figures.js', 'epoques.js', 'orbites.min.js', 'satellites.js', 'satellites.csv', 'espace.js', 'stations.js', 'sources.js', 'agenda.js', 'neige.js', 'carnet.js', 'tcrb.js', 'tcrb.json', 'lancements.js', 'lancements.json', 'nuages.js', 'nuages.json', 'communes.js', 'endroits.js', 'aurores.js', 'aurores.json', 'cometes.js', 'voyageurs.js', 'terres.json', 'images/carte-lune.webp', 'icone.svg', 'icone-180.png', 'icone-192.png', 'manifest.webmanifest',
  ...['alegreya-500', 'alegreya-700', 'alegreya-500-italique', 'alegreya-sans-400', 'alegreya-sans-500', 'alegreya-sans-700'].map(n => `polices/${n}.woff2`)];

self.addEventListener('install', e => e.waitUntil(caches.open(COPIE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  // les films vont droit au réseau : le navigateur les demande par morceaux, et la copie locale ne garde que des fichiers entiers
  if (e.request.destination === 'video' || e.request.headers.has('range')) return;
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const copie = await caches.open(COPIE);
    const secours = () => copie.match(e.request, { ignoreSearch: true });
    try {
      const attente = new Promise((_, non) => setTimeout(non, 5000, new Error('réseau trop lent')));
      const rep = await Promise.race([fetch(e.request.url, { cache: 'no-cache' }), attente]);
      if (rep.ok) { await copie.put(e.request.url.split(/[?#]/)[0], rep.clone()); return rep; }
      return (await secours()) || rep;
    } catch (err) {
      return (await secours()) || Response.error();
    }
  })());
});
