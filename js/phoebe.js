/* =========================================================
   Phoebe ("Phoebe Chubi") — shared pictures and voice clips for the Phoebe world.
   The pictures and the "chubi" clips are NOT stored in this repo. They are loaded from the
   Phoebe Chubby fan site (github.com/Genius-Society/phoebe_chubby, CC BY-NC-SA 4.0,
   character © Kuro Games) through the jsDelivr CDN, pinned to one commit, and the
   service worker keeps them on the phone so they also work offline.
   ========================================================= */
const Phoebe = (() => {
  const BASE = 'https://cdn.jsdelivr.net/gh/Genius-Society/phoebe_chubby@0e87035798812ebe564defad72407940a8f8d456/';
  // 500x500 transparent pictures; she sits in the lower 2/3, the hats stick out above her head
  const LOOKS = { plain: 'img/phoebe_0.png', hat: 'img/phoebe_1.png', santa: 'img/phoebe_2.png' };
  // all 18 voice clips (0.5–2.1 s); SHORT ones are nice for quick taps
  const CLIPS = ['phoebe_chubby_0', 'phoebe_chubby_1', 'phoebe_chubby_2', 'phoebe_chubby_3', 'phoebe_chubby_4', 'phoebe_chubby_5',
    'phoebe_chubby_6', 'phoebe_chubby_7', 'phoeba_chubby_0', 'phoeba_chubby_1', 'phoeba_chubby_2', 'phoeba_chubby_3',
    'chubby_0', 'chubby_1', 'chubby_2', 'phoebe_0', 'phoebe_1', 'phoebe_2'];
  // 6 extra "wuu~ Phoebe chubi~" clips by 虾饺shrimp (github.com/bujue53/phoebe-vs-nuonuo), recorded a bit quieter
  const EXTRA_BASE = 'https://cdn.jsdelivr.net/gh/bujue53/phoebe-vs-nuonuo@545ccc72a08cb34cb6058be2e22f9604e17379e5/dist/assets/audio/';
  const EXTRA = ['fire', 'frost', 'moon', 'nova', 'prism', 'shield'].map(c => 'wu_' + c);
  CLIPS.push(...EXTRA);
  const SHORT = ['phoebe_0', 'phoebe_chubby_6', 'phoeba_chubby_3', 'chubby_0', 'chubby_1', 'phoebe_1', 'phoebe_2'];
  const LONG = ['phoebe_chubby_0', 'phoebe_chubby_1', 'phoebe_chubby_2', 'phoebe_chubby_3', 'phoebe_chubby_5', 'phoeba_chubby_0', 'phoeba_chubby_1', 'phoeba_chubby_2', ...EXTRA];
  const clipUrl = c => c.startsWith('wu_') ? `${EXTRA_BASE}${c.slice(3)}.mp3` : `${BASE}audio/${c}.mp3`;
  const sid = c => 'phoebe:' + c;
  let loaded = false, last = null;

  // start downloading + decoding all clips (cheap: ~800 KB, once; the service worker keeps them)
  function preload() {
    if (loaded || typeof Sound === 'undefined') return;
    loaded = true;
    CLIPS.forEach(c => Sound.loadExtra(sid(c), clipUrl(c)));
    Object.values(LOOKS).forEach(p => { const i = new Image(); i.src = BASE + p; });
  }

  // play a random Phoebe clip (never the same one twice in a row); returns its length in seconds.
  // opts.short: only the short ones; opts.long: only the long "Phoebe chubi~" ones; opts.solo (default true): stop the previous clip
  function say(opts = {}) {
    preload();
    const pool = (opts.short ? SHORT : opts.long ? LONG : CLIPS).filter(c => Sound.hasExtra(sid(c)) && c !== last);
    if (!pool.length) { Sound.giggle(); return 0.6; }
    const c = pool[Math.floor(Math.random() * pool.length)];
    last = c;
    if (typeof Speech !== 'undefined' && opts.stopSpeech) Speech.stop();
    return Sound.playExtra(sid(c), { vol: (opts.vol ?? 0.95) * (c.startsWith('wu_') ? 1.5 : 1), rate: opts.rate || 1, solo: opts.solo !== false });
  }

  // every Phoebe game keeps its words in one object: Phoebe.text('<gameId>', { nl: {...}, pl: {...}, en: {...} })
  // (values are strings or arrays of strings) so tools/phrases.js can collect them for the voice recordings
  const TEXT = {};
  function text(id, T) { TEXT[id] = T; return T; }

  /* ---------- progress shared by ALL Phoebe games ----------
     Every finished round gives tomatoes 🍅. Tomatoes unlock new things for Phoebe's little house (game "phoebehome"). */
  const ROOM = [
    { id: 'bed', at: 3, e: '🛏️' }, { id: 'teddy', at: 6, e: '🧸' }, { id: 'gugu', at: 8, e: '🐧', friend: 'gugu' }, { id: 'lamp', at: 10, e: '💡' }, { id: 'plant', at: 14, e: '🪴' },
    { id: 'nuonuo', at: 16, e: '💤', friend: 'nuonuo' }, { id: 'balloon', at: 18, e: '🎈' }, { id: 'cake', at: 23, e: '🎂' }, { id: 'train', at: 28, e: '🚂' }, { id: 'rainbow', at: 34, e: '🌈' },
    { id: 'fish', at: 40, e: '🐠' }, { id: 'piano', at: 47, e: '🎹' }, { id: 'car', at: 54, e: '🚗' }, { id: 'unicorn', at: 62, e: '🦄' },
    { id: 'castle', at: 71, e: '🏰' }, { id: 'rocket', at: 80, e: '🚀' }, { id: 'crown', at: 90, e: '👑' }
  ];
  const W = text('phoebe', {
    nl: { newThing: 'Iets nieuws voor Phoebe!', room: { gugu: 'Gugu Gaga komt logeren!', nuonuo: 'Nuonuo komt logeren!', bed: 'Een bed!', teddy: 'Een teddybeer!', lamp: 'Een lampje!', plant: 'Een tomatenplant!', balloon: 'Een ballon!', cake: 'Een taart!', train: 'Een trein!', rainbow: 'Een regenboog!', fish: 'Een visje!', piano: 'Een piano!', car: 'Een auto!', unicorn: 'Een eenhoorn!', castle: 'Een kasteel!', rocket: 'Een raket!', crown: 'Een kroon!' } },
    pl: { newThing: 'Coś nowego dla Phoebe!', room: { gugu: 'Gugu Gaga przyjechała w odwiedziny!', nuonuo: 'Nuonuo przyjechała w odwiedziny!', bed: 'Łóżko!', teddy: 'Miś!', lamp: 'Lampka!', plant: 'Krzaczek pomidorów!', balloon: 'Balonik!', cake: 'Tort!', train: 'Pociąg!', rainbow: 'Tęcza!', fish: 'Rybka!', piano: 'Pianino!', car: 'Samochód!', unicorn: 'Jednorożec!', castle: 'Zamek!', rocket: 'Rakieta!', crown: 'Korona!' } },
    en: { newThing: 'Something new for Phoebe!', room: { gugu: 'Gugu Gaga comes to stay!', nuonuo: 'Nuonuo comes to stay!', bed: 'A bed!', teddy: 'A teddy bear!', lamp: 'A little lamp!', plant: 'A tomato plant!', balloon: 'A balloon!', cake: 'A cake!', train: 'A train!', rainbow: 'A rainbow!', fish: 'A little fish!', piano: 'A piano!', car: 'A car!', unicorn: 'A unicorn!', castle: 'A castle!', rocket: 'A rocket!', crown: 'A crown!' } }
  });
  const prog = () => {
    const d = Store.d;
    if (!d.phoebe) d.phoebe = { tom: 0 };
    return d.phoebe;
  };
  const tomatoes = () => prog().tom;
  const unlockedRoom = () => ROOM.filter(r => tomatoes() >= r.at);
  const nextRoom = () => ROOM.find(r => tomatoes() < r.at) || null;

  // call once after every finished round: await Phoebe.reward(ctx[, n]) — shows "something new for Phoebe!" when an item unlocks.
  // opts.silent: only count (e.g. he already started the next round); the new item is shown at the next normal reward
  async function reward(ctx, n = 1, opts = {}) {
    const p = prog();
    if (p.shown == null) p.shown = p.tom;
    p.tom += n;
    Store.save();
    showTomatoes(n);
    if (opts.silent) return;
    for (const r of ROOM.filter(r => r.at > p.shown && r.at <= p.tom)) {
      if (!ctx.alive()) return;
      p.shown = r.at;
      Store.save();
      await showNew(ctx, r);
    }
    p.shown = Math.max(p.shown, p.tom);
    Store.save();
  }
  // little "+1 🍅" that flies to the top
  function showTomatoes(n) {
    const t = document.createElement('div');
    t.className = 'phoebe-plus';
    t.textContent = `+${n} 🍅`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1300);
  }
  async function showNew(ctx, r) {
    const L = ctx.L;
    const ov = document.createElement('div');
    ov.className = 'celebrate unlock phoebe-new';
    const fr = r.friend && typeof Friends !== 'undefined' ? r.friend : null;
    ov.innerHTML = `<div class="new-badge">${W[L].newThing}</div><div class="phoebe-new-item">${fr ? Friends.pic(fr, 'happy', 'phoebe-new-friend') : r.e}</div>
      <div class="phoebe-new-girl"><img src="${BASE + LOOKS.plain}" alt=""></div>`;
    document.body.appendChild(ov);
    ctx.cleanup(() => ov.remove());
    Sound.fanfare();
    await ctx.wait(700);
    await ctx.speak(W[L].room[r.id], 200, fr ? () => Friends.say(fr, { long: true }) : () => say({ long: true }));
    await ctx.wait(500);
    ov.classList.add('out');
    await ctx.wait(350);
    ov.remove();
  }

  return {
    BASE,
    ROOM, words: W, tomatoes, unlockedRoom, nextRoom, reward,
    img: (look = 'plain') => BASE + (LOOKS[look] || LOOKS.plain),
    looks: Object.keys(LOOKS),
    clips: CLIPS,
    urls: () => [...Object.values(LOOKS).map(p => BASE + p), ...CLIPS.map(clipUrl)],
    preload,
    say,
    text,
    TEXT,
    // menu tile: Phoebe + one big prop emoji (so the tiles are easy to tell apart)
    tile: (look, prop, flip) => `<div class="phoebe-tile${flip ? ' flip' : ''}"><img class="phoebe-icon" src="${BASE + (LOOKS[look] || LOOKS.plain)}" alt="" draggable="false"><b>${prop}</b></div>`,
    // small round picture of Phoebe for tiles / tabs
    icon: (look = 'plain', cls = '') => `<img class="phoebe-icon${cls ? ' ' + cls : ''}" src="${BASE + (LOOKS[look] || LOOKS.plain)}" alt="" draggable="false">`
  };
})();
if (typeof module !== 'undefined') module.exports = { Phoebe };
