/* Offline support + reliable updates.
   - Program code (html/js/css/json): always fetched fresh from the internet first; the saved copy is only used offline.
   - Media (voices, sounds, icons, pictures): saved once in a separate cache that survives updates.
   Bump VERSION after changing files. */
const VERSION = 'malik-v22';
const CODE = 'malik-code-' + VERSION;
const MEDIA = 'malik-media-v1';
// Phoebe's pictures + voice clips come from the Phoebe Chubby fan site via jsDelivr (pinned commit) — see js/phoebe.js
const PHOEBE_CDN = 'https://cdn.jsdelivr.net/gh/Genius-Society/phoebe_chubby@0e87035798812ebe564defad72407940a8f8d456/';
const PHOEBE_FILES = ['img/phoebe_0.png', 'img/phoebe_1.png', 'img/phoebe_2.png',
  ...['phoebe_chubby_0', 'phoebe_chubby_1', 'phoebe_chubby_2', 'phoebe_chubby_3', 'phoebe_chubby_4', 'phoebe_chubby_5', 'phoebe_chubby_6',
    'phoebe_chubby_7', 'phoeba_chubby_0', 'phoeba_chubby_1', 'phoeba_chubby_2', 'phoeba_chubby_3', 'chubby_0', 'chubby_1', 'chubby_2',
    'phoebe_0', 'phoebe_1', 'phoebe_2'].map(c => `audio/${c}.mp3`)].map(f => PHOEBE_CDN + f);
// her friends Gugu Gaga + Nuonuo and 6 extra Phoebe clips (other fan repos, also pinned) — see js/friends.js
const GUGU_IMG = 'https://cdn.jsdelivr.net/gh/nbspqq/gugugaga@06e5ebf59ece0bd25d1005ec9f4a29d041f4d16f/assets/';
const GUGU_SND = 'https://cdn.jsdelivr.net/gh/Hidden61ade/GugugagaPenguin@5980b41b5c40073e91bc252e75563407255ed703/Assets/Audios/';
const NUO_IMG = 'https://cdn.jsdelivr.net/gh/Yakuso234/workFeiBi@e509b361a3f53f19763e74dbf4a52718f9287e98/assets/images/';
const NUO_SND = 'https://cdn.jsdelivr.net/gh/bujue53/phoebe-vs-nuonuo@545ccc72a08cb34cb6058be2e22f9604e17379e5/dist/assets/audio/';
const FRIEND_FILES = [
  ...['open', 'blink', 'wink', 'walk'].map(p => `${GUGU_IMG}pet-penguin-${p}.png`),
  ...['GUGU', 'GAGA', 'GUGUGAGA%20%282%29', 'gu-gu-ga-ga_Hyvo7id'].map(c => `${GUGU_SND}${c}.mp3`),
  ...['front', 'wave', 'drowsy', 'angry'].map(p => `${NUO_IMG}nuonuo_${p}.png`),
  ...['violin', 'nuonuo-eat', 'nuonuo-full', 'runner', 'armor', 'summon', 'fire', 'frost', 'moon', 'nova', 'prism', 'shield'].map(c => `${NUO_SND}${c}.mp3`)
];
const CDN_MEDIA = [PHOEBE_CDN, GUGU_IMG, GUGU_SND, NUO_IMG, NUO_SND];
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/kid.js', 'js/i18n.js', 'js/voicekey.js', 'js/art2.js', 'js/season.js', 'voice/manifest.json', 'js/vehicles.js', 'js/audio.js', 'js/app.js', 'js/music.js',
  'js/games/explore.js', 'js/games/find.js', 'js/games/colors.js', 'js/games/count.js', 'js/games/size.js',
  'js/games/sounds.js', 'js/games/shadows.js', 'js/games/places.js', 'js/games/wash.js',
  'js/games/traffic.js', 'js/games/garage.js', 'js/games/puzzle.js', 'js/games/drive.js', 'js/games/shapes.js', 'js/games/music.js', 'js/games/farm.js', 'js/games/moo.js', 'js/games/feed.js', 'js/games/teeth.js', 'js/games/hands.js', 'js/games/tidy.js', 'js/games/dress.js', 'js/games/xmas.js', 'js/games/sint.js', 'js/games/easter.js', 'js/games/lantern.js', 'js/games/fruit.js', 'js/games/body.js',
  'js/phoebe.js', 'js/friends.js', 'js/games/chibibubbles.js', 'art/chibi-bubbles.webp',
  'js/games/phoebetap.js', 'js/games/phoebedress.js', 'js/games/phoebehide.js', 'js/games/phoebecount.js', 'css/phoebe.css', 'css/phoebetap.css', 'css/phoebedress.css', 'css/phoebehide.css', 'css/phoebecount.css',
  'js/games/phoebepuzzle.js', 'css/phoebepuzzle.css', 'js/games/phoebememory.js', 'css/phoebememory.css', 'js/games/phoebecatch.js', 'css/phoebecatch.css', 'js/games/phoebephone.js', 'css/phoebephone.css', 'js/games/phoebebath.js', 'css/phoebebath.css', 'js/games/phoebeparty.js', 'css/phoebeparty.css', 'js/games/phoebehome.js', 'css/phoebehome.css',
  'js/games/friendsband.js', 'css/friendsband.css', 'js/games/nuonuochase.js', 'css/nuonuochase.css', 'js/games/gugufish.js', 'css/gugufish.css',
  'js/games/nuonuopop.js', 'css/nuonuopop.css', 'js/games/friendswho.js', 'css/friendswho.css',
  'js/fx.js', 'css/newyear.css', 'js/games/fireworks.js', 'js/games/phoebebake.js', 'js/games/phoebesnow.js', 'js/games/phoebestars.js', 'js/games/phoebepiano.js',
  'css/phoebemore.css', 'js/games/phoebeeggs.js', 'js/games/phoebetrain.js', 'js/games/phoebesled.js', 'js/games/phoebedoctor.js', 'js/games/phoebeshop.js', 'js/games/phoeberoad.js', 'js/games/phoebepaint.js',
  'rayan/', 'rayan/index.html', 'rayan/manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  // fetch every file fresh (bypassing the browser's HTTP cache); one missing file never blocks the update
  e.waitUntil(caches.open(CODE).then(cache => Promise.all(ASSETS.map(a =>
    fetch(new Request(a, { cache: 'reload' })).then(r => (r.ok ? cache.put(a, r) : null)).catch(() => null)
  ))).then(() => self.skipWaiting()));
  // Phoebe + friends: save their pictures and voices once (media cache survives updates); never blocks the update
  e.waitUntil(caches.open(MEDIA).then(cache => Promise.all([...PHOEBE_FILES, ...FRIEND_FILES].map(u =>
    cache.match(u).then(hit => hit || fetch(u, { mode: 'cors' }).then(r => (r.ok ? cache.put(u, r) : null)))
  ))).catch(() => null));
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
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res && (res.status === 200 || res.type === 'opaque')) cache.put(req, res.clone()).catch(() => {});
    return res;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (CDN_MEDIA.some(c => url.href.startsWith(c))) { e.respondWith(cacheFirst(req)); return; }
  if (url.origin !== location.origin) return;
  // streamed music (range requests) goes straight to the network
  if (req.headers.has('range') || url.pathname.includes('/music/')) return;
  e.respondWith(isMedia(url.pathname) ? cacheFirst(req) : networkFirst(req));
});
