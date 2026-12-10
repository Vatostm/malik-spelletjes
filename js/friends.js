/* =========================================================
   Phoebe's friends from the same memes:
   - Gugu Gaga 🐧: the chibi girl in a penguin onesie ("gugu gaga!")
     pictures: github.com/nbspqq/gugugaga (Apache-2.0 repo; fan art of the Arknights: Endfield Endministrator)
     sounds:   github.com/Hidden61ade/GugugagaPenguin
   - Nuonuo (糯糯, he says "noenoe"): the sleepy grey-green haired chibi (meme version of Phrolova, Wuthering Waves, by Akaoni)
     pictures: github.com/Yakuso234/workFeiBi   sounds: github.com/bujue53/phoebe-vs-nuonuo ("wuu~ nuonuo" by 虾饺shrimp)
   Like Phoebe, nothing is copied into this repo: everything comes through jsDelivr pinned to one commit
   and the service worker keeps it on the phone (private, non-commercial use).
   ========================================================= */
const Friends = (() => {
  const GUGU_IMG = 'https://cdn.jsdelivr.net/gh/nbspqq/gugugaga@06e5ebf59ece0bd25d1005ec9f4a29d041f4d16f/assets/';
  const GUGU_SND = 'https://cdn.jsdelivr.net/gh/Hidden61ade/GugugagaPenguin@5980b41b5c40073e91bc252e75563407255ed703/Assets/Audios/';
  const NUO_IMG = 'https://cdn.jsdelivr.net/gh/Yakuso234/workFeiBi@e509b361a3f53f19763e74dbf4a52718f9287e98/assets/images/';
  const NUO_SND = 'https://cdn.jsdelivr.net/gh/bujue53/phoebe-vs-nuonuo@545ccc72a08cb34cb6058be2e22f9604e17379e5/dist/assets/audio/';

  /* poses: 'happy' is the default. Pictures are transparent PNGs:
     Gugu 322x412 (portrait, full body, feet at the bottom); Nuonuo 1254x1254 (square, full body, feet at ~95%) */
  const F = {
    gugu: {
      name: 'Gugu Gaga', color: '#2b2d42', aspect: '322 / 412',
      poses: { happy: GUGU_IMG + 'pet-penguin-open.png', blink: GUGU_IMG + 'pet-penguin-blink.png', wink: GUGU_IMG + 'pet-penguin-wink.png', walk: GUGU_IMG + 'pet-penguin-walk.png' },
      // short: "gugu" / "gaga" / "gugugaga" (0.8–1.6 s); long: 13.6 s song "gugu gaga gugu gaga..." (for dancing)
      clips: { gugu: GUGU_SND + 'GUGU.mp3', gaga: GUGU_SND + 'GAGA.mp3', gugugaga: GUGU_SND + 'GUGUGAGA%20%282%29.mp3', song: GUGU_SND + 'gu-gu-ga-ga_Hyvo7id.mp3' },
      short: ['gugu', 'gaga', 'gugugaga'], long: ['gugugaga'], vol: 0.8
    },
    nuonuo: {
      name: 'Nuonuo', color: '#7fa39a', aspect: '1 / 1',
      poses: { happy: NUO_IMG + 'nuonuo_front.png', wave: NUO_IMG + 'nuonuo_wave.png', sleepy: NUO_IMG + 'nuonuo_drowsy.png', angry: NUO_IMG + 'nuonuo_angry.png' },
      // "wuu~ nuonuo" (1.2 s), "nono" (0.5 s), "nuonuo?" (0.6 s), "oh nonononono" (1.7 s), "nununu" (1.5 s), "wuwuwu" (1.8 s)
      clips: { nuonuo: NUO_SND + 'violin.mp3', no: NUO_SND + 'nuonuo-eat.mp3', nuo: NUO_SND + 'nuonuo-full.mp3', nonono: NUO_SND + 'runner.mp3', nunu: NUO_SND + 'armor.mp3', wuwu: NUO_SND + 'summon.mp3' },
      short: ['nuonuo', 'no', 'nuo'], long: ['nuonuo', 'nonono', 'nunu'], vol: 1.6 // these clips are recorded quieter
    }
  };
  const sid = (id, c) => `friend:${id}:${c}`;
  const loaded = {};
  const last = {};

  function preload(id) {
    if (!id) { Object.keys(F).forEach(preload); return; }
    if (loaded[id] || typeof Sound === 'undefined') return;
    loaded[id] = true;
    Object.entries(F[id].clips).forEach(([c, url]) => Sound.loadExtra(sid(id, c), url));
    Object.values(F[id].poses).forEach(u => { const i = new Image(); i.src = u; });
  }

  // play one of the friend's sounds; returns its length in seconds.
  // opts.clip: a clip name (e.g. 'song', 'nunu'); opts.short / opts.long: pick from that pool; opts.solo (default true)
  function say(id, opts = {}) {
    preload(id);
    const f = F[id];
    let pool = opts.clip ? [opts.clip] : (opts.short ? f.short : opts.long ? f.long : f.short.concat(f.long));
    pool = pool.filter(c => Sound.hasExtra(sid(id, c)));
    if (pool.length > 1) pool = pool.filter(c => c !== last[id]);
    if (!pool.length) { Sound.giggle(); return 0.6; }
    const c = pool[Math.floor(Math.random() * pool.length)];
    last[id] = c;
    return Sound.playExtra(sid(id, c), { vol: (opts.vol ?? 1) * f.vol, rate: opts.rate || 1, solo: opts.solo !== false });
  }

  const img = (id, pose = 'happy') => F[id].poses[pose] || F[id].poses.happy;
  return {
    ids: Object.keys(F),
    info: id => F[id],
    name: id => F[id].name,
    poses: id => Object.keys(F[id].poses),
    img,
    preload,
    say,
    urls: () => Object.values(F).flatMap(f => [...Object.values(f.poses), ...Object.values(f.clips)]),
    // <img> html with the right aspect ratio (box keeps its size while the picture loads)
    pic: (id, pose = 'happy', cls = '') => `<img class="friend-pic friend-${id}${cls ? ' ' + cls : ''}" src="${img(id, pose)}" style="aspect-ratio:${F[id].aspect}" alt="" draggable="false">`,
    // menu tile: friend picture + a big prop emoji (same style as Phoebe.tile)
    tile: (id, pose, prop, flip) => `<div class="phoebe-tile friend-tile${flip ? ' flip' : ''}"><img class="phoebe-icon friend-${id}" src="${img(id, pose)}" alt="" draggable="false"><b>${prop}</b></div>`
  };
})();
if (typeof module !== 'undefined') module.exports = { Friends };
