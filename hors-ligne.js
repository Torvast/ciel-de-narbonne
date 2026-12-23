// Réseau d'abord, copie locale en secours : une visite avec réseau montre toujours la dernière version.
const COPIE = 'ciel-1';
const FICHIERS = ['./', 'etoiles.json', 'constellations.json', 'astronomy.browser.min.js', 'textes.js', 'merveilles.js', 'icone.svg', 'manifest.webmanifest',
  ...['alegreya-500', 'alegreya-700', 'alegreya-500-italique', 'alegreya-sans-400', 'alegreya-sans-500', 'alegreya-sans-700'].map(n => `polices/${n}.woff2`)];

self.addEventListener('install', e => e.waitUntil(caches.open(COPIE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const copie = await caches.open(COPIE);
    const secours = () => copie.match(e.request, { ignoreSearch: true });
    try {
      const attente = new Promise((_, non) => setTimeout(non, 5000, new Error('réseau trop lent')));
      const rep = await Promise.race([fetch(e.request), attente]);
      if (rep.ok) { await copie.put(e.request.url.split(/[?#]/)[0], rep.clone()); return rep; }
      return (await secours()) || rep;
    } catch (err) {
      return (await secours()) || Response.error();
    }
  })());
});
