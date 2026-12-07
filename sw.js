/* Offline support + reliable updates.
   - Program code (html/js/css/json): always fetched fresh from the internet first; the saved copy is only used offline.
   - Media (voices, sounds, icons, pictures): saved once in a separate cache that survives updates.
   Bump VERSION after changing files. */
const VERSION = 'malik-v16';
const CODE = 'malik-code-' + VERSION;
const MEDIA = 'malik-media-v1';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/kid.js', 'js/i18n.js', 'js/voicekey.js', 'js/art2.js', 'js/season.js', 'voice/manifest.json', 'js/vehicles.js', 'js/audio.js', 'js/app.js', 'js/music.js',
  'js/games/explore.js', 'js/games/find.js', 'js/games/colors.js', 'js/games/count.js', 'js/games/size.js',
  'js/games/sounds.js', 'js/games/shadows.js', 'js/games/places.js', 'js/games/wash.js',
  'js/games/traffic.js', 'js/games/garage.js', 'js/games/puzzle.js', 'js/games/drive.js', 'js/games/shapes.js', 'js/games/music.js', 'js/games/farm.js', 'js/games/moo.js', 'js/games/feed.js', 'js/games/teeth.js', 'js/games/hands.js', 'js/games/tidy.js', 'js/games/dress.js', 'js/games/xmas.js', 'js/games/sint.js', 'js/games/easter.js', 'js/games/lantern.js', 'js/games/fruit.js', 'js/games/body.js',
  'js/games/chibibubbles.js', 'art/chibi-bubbles.webp',
  'rayan/', 'rayan/index.html', 'rayan/manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  // fetch every file fresh (bypassing the browser's HTTP cache); one missing file never blocks the update
  e.waitUntil(caches.open(CODE).then(cache => Promise.all(ASSETS.map(a =>
    fetch(new Request(a, { cache: 'reload' })).then(r => (r.ok ? cache.put(a, r) : null)).catch(() => null)
  ))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CODE && k !== MEDIA).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isMedia = p => /\/(voice|sfx|icons|art)\//.test(p) && !p.endsWith('manifest.json');

function networkFirst(req) {
  return caches.open(CODE).then(cache => {
    const url = req.mode === 'navigate' ? req.url : req;
    const net = fetch(url, { cache: 'no-cache' }).then(res => {
      if (res && res.status === 200) cache.put(req, res.clone()).catch(() => {});
      return res;
    });
    const fallback = () => cache.match(req, { ignoreSearch: true })
      .then(c => c || (req.mode === 'navigate' ? cache.match(new URL(req.url).pathname.includes('/rayan/') ? 'rayan/index.html' : 'index.html') : undefined));
    // slow network: use the saved copy after 5 s, but keep updating it in the background
    const timeout = new Promise(res => setTimeout(() => fallback().then(c => c && res(c)), 5000));
    return Promise.race([net, timeout]).catch(() => fallback());
  });
}

function cacheFirst(req) {
  return caches.open(MEDIA).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res && res.status === 200) cache.put(req, res.clone()).catch(() => {});
    return res;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // streamed music (range requests) goes straight to the network
  if (req.headers.has('range') || url.pathname.includes('/music/')) return;
  e.respondWith(isMedia(url.pathname) ? cacheFirst(req) : networkFirst(req));
});
