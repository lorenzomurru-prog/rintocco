// Janas senza rete: prima la versione online (così gli aggiornamenti arrivano subito), altrimenti la copia salvata.
const BOX = 'gioco-7', FILES = ['./', 'index.html', 'levels.js', 'sim.js', 'forest.js', 'art.js', 'living.js', 'sughereta.js', 'lago.js', 'mamoiada.js', 'bosa.js', 'map.js', 'audio.js', 'main.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('gioco-') && n !== BOX).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  const keep = async r => { if (r && (r.ok || r.type === 'opaque')) (await caches.open(BOX)).put(q, r.clone()); return r; };
  if (FONTS.includes(u.origin)) return e.respondWith(caches.match(q).then(h => h || fetch(q).then(keep)));
  if (u.origin !== location.origin) return;
  const saved = () => caches.match(q, { ignoreSearch: true }), net = fetch(q).then(keep);
  // con una rete lentissima non si aspetta più di 4 secondi, se c'è una copia
  e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(async () => await saved() || net));
});
