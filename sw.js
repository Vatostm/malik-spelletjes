/* Offline support: everything is cached so the games work without internet.
   Bump VERSION after changing files so phones pick up the update. */
const VERSION = 'malik-v11';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/kid.js', 'js/i18n.js', 'js/voicekey.js', 'js/art2.js', 'js/season.js', 'voice/manifest.json', 'js/vehicles.js', 'js/audio.js', 'js/app.js', 'js/music.js',
  'js/games/explore.js', 'js/games/find.js', 'js/games/colors.js', 'js/games/count.js', 'js/games/size.js',
  'js/games/sounds.js', 'js/games/shadows.js', 'js/games/places.js', 'js/games/wash.js',
  'js/games/traffic.js', 'js/games/garage.js', 'js/games/puzzle.js', 'js/games/drive.js', 'js/games/shapes.js', 'js/games/music.js', 'js/games/farm.js', 'js/games/moo.js', 'js/games/feed.js', 'js/games/teeth.js', 'js/games/hands.js', 'js/games/tidy.js', 'js/games/dress.js', 'js/games/xmas.js', 'js/games/sint.js', 'js/games/easter.js', 'js/games/lantern.js',
  'js/games/chibibubbles.js', 'art/chibi-bubbles.webp',
  'rayan/', 'rayan/index.html', 'rayan/manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// stale-while-revalidate: instant from cache, refresh in the background
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // streamed music (range requests) goes straight to the network
  if (e.request.headers.has('range') || new URL(e.request.url).pathname.includes('/music/')) return;
  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const fresh = fetch(e.request).then(res => {
        if (res && res.status === 200) cache.put(e.request, res.clone()).catch(() => {});
        return res;
      }).catch(() => cached || (e.request.mode === 'navigate' ? cache.match('index.html') : undefined));
      return cached || fresh;
    })
  );
});
