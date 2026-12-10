/* Phoebe catches Nuonuo — the meme where Phoebe chases Nuonuo across a meadow.
   Nuonuo runs ahead ("oh nonononono!"), every tap anywhere (or the big ⚡ button) makes Phoebe hop forward.
   Nuonuo never escapes: when Phoebe reaches her they hug and spin, then Nuonuo climbs on Phoebe and they ride home.
   Level 1: 8 taps, Nuonuo almost stands still. Level 2: 14 taps, Nuonuo runs, a puddle and a flower to hop over.
   Level 3: 20 taps, Gugu Gaga slides by on her belly, and Nuonuo hides behind a tree once (tap the tree!).
   Taps never fail. Everything moves with transforms only (one rAF loop, style writes only when a value changes). */
(() => {
const T = Phoebe.text('nuonuochase', {
  nl: { catch: 'Vang Nuonuo! Tik tik tik!', almost: 'Bijna!', got: 'Hebbes! Knuffel!', where: 'Waar is Nuonuo? Tik op de boom!', peek: 'Kiekeboe!', home: 'Samen naar huis!' },
  pl: { catch: 'Złap Nuonuo! Stuk, stuk, stuk!', almost: 'Prawie!', got: 'Mam cię! Przytulas!', where: 'Gdzie jest Nuonuo? Dotknij drzewa!', peek: 'A kuku!', home: 'Razem do domu!' },
  en: { catch: 'Catch Nuonuo! Tap tap tap!', almost: 'Almost!', got: 'Got you! Hug!', where: 'Where is Nuonuo? Tap the tree!', peek: 'Peekaboo!', home: 'Home together!' }
});
GAME_TITLES.nuonuochase = { nl: 'Phoebe vangt Nuonuo', pl: 'Phoebe goni Nuonuo', en: 'Phoebe catches Nuonuo' };

/* all distances are in "S" = the size of Phoebe's picture box (so it looks the same on phone and desktop)
   N: taps to catch her; r: how far Nuonuo runs on with every tap; v / slack: her slow running between taps */
const CFG = {
  1: { N: 8, r: 0.04, v: 0.02, slack: 0.04, obst: [], gugu: [], tree: 0, bob: 0.9 },
  2: { N: 14, r: 0.24, v: 0.12, slack: 0.35, obst: ['puddle', 'flower'], gugu: [], tree: 0, bob: 0.42 },
  3: { N: 20, r: 0.26, v: 0.14, slack: 0.4, obst: ['flower', 'puddle'], gugu: [4, 15], tree: 9, bob: 0.36 }
};
const HOME = 0.9;       // where Phoebe starts and where they ride back to (the house stands at x = 0)
const CONTACT = 0.45;   // distance between Phoebe and Nuonuo when she is caught
const FLOWERS = ['🌼', '🌷', '🌸', '🌼', '🌱', '🌿', '🍄', '🌻', '🍅'];
const HEARTS = ['💗', '💖', '💕', '💗', '✨', '🍅'];

App.register({
  id: 'nuonuochase',
  color: '#ffb703',
  maxLevel: 3,
  icon: () => Phoebe.tile('hat', `<img class="nuonuochase-tile-nuo" src="${Friends.img('nuonuo', 'happy')}" alt="" draggable="false">`),
  start(ctx) {
    Phoebe.preload();
    Friends.preload('nuonuo');
    Friends.preload('gugu');
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (ctx.alive()) fn(); }, ms); timers.add(t); };
    let raf = 0, ro = null;
    ctx.cleanup(() => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); if (ro) ro.disconnect(); });

    const head = (cls, src) => `<span class="nuonuochase-head ${cls}"><img src="${src}" alt="" draggable="false"></span>`;
    const wrap = h('div', 'nuonuochase-wrap', `
      <div class="nuonuochase-bar" aria-hidden="true"><div class="nuonuochase-track">
        <div class="nuonuochase-fill"></div>
        <div class="nuonuochase-goal">${head('nuonuochase-head-n', Friends.img('nuonuo', 'happy'))}</div>
        <div class="nuonuochase-mover">${head('nuonuochase-head-p', Phoebe.img('plain'))}</div>
      </div></div>
      <div class="nuonuochase-scene">
        <span class="nuonuochase-sun" aria-hidden="true">☀️</span>
        <div class="nuonuochase-layer nuonuochase-clouds" aria-hidden="true"></div>
        <div class="nuonuochase-layer nuonuochase-hills" aria-hidden="true"></div>
        <div class="nuonuochase-ground" aria-hidden="true"></div>
        <div class="nuonuochase-layer nuonuochase-near" aria-hidden="true"></div>
        <div class="nuonuochase-actor nuonuochase-nuo"><div class="nuonuochase-jump"><div class="nuonuochase-turn">
          ${Friends.pic('nuonuo', 'angry', 'nuonuochase-nuo-img phoebe-anim')}</div></div></div>
        <button type="button" class="nuonuochase-actor nuonuochase-tree" aria-label="Nuonuo"><span class="nuonuochase-tree-in phoebe-anim">🌳</span></button>
        <div class="nuonuochase-actor nuonuochase-pho"><div class="nuonuochase-jump"><div class="nuonuochase-hop">
          <img class="nuonuochase-pho-img phoebe-anim" src="${Phoebe.img('plain')}" alt="" draggable="false"></div></div></div>
        <div class="nuonuochase-actor nuonuochase-hug nuonuochase-off"><div class="nuonuochase-hug-in">
          <img class="nuonuochase-hug-pho" src="${Phoebe.img('plain')}" alt="" draggable="false">
          ${Friends.pic('nuonuo', 'happy', 'nuonuochase-hug-nuo')}</div></div>
        <div class="nuonuochase-actor nuonuochase-ride nuonuochase-off"><div class="nuonuochase-ride-in"><div class="nuonuochase-ride-flip">
          <img class="nuonuochase-ride-pho" src="${Phoebe.img('plain')}" alt="" draggable="false">
          ${Friends.pic('nuonuo', 'sleepy', 'nuonuochase-rider')}</div></div></div>
        <div class="nuonuochase-gugu" aria-hidden="true">${Friends.pic('gugu', 'happy', 'nuonuochase-gugu-img')}</div>
        <div class="nuonuochase-fx" aria-hidden="true"></div>
        <button type="button" class="nuonuochase-go" aria-label="Phoebe"><span class="phoebe-anim">⚡</span></button>
      </div>`);
    ctx.stage.appendChild(wrap);

    const $ = s => wrap.querySelector(s);
    const scene = $('.nuonuochase-scene');
    const layers = { clouds: $('.nuonuochase-clouds'), hills: $('.nuonuochase-hills'), near: $('.nuonuochase-near') };
    const fill = $('.nuonuochase-fill'), mover = $('.nuonuochase-mover');
    const pho = $('.nuonuochase-pho'), phoJump = pho.querySelector('.nuonuochase-jump'), phoHop = pho.querySelector('.nuonuochase-hop');
    const nuo = $('.nuonuochase-nuo'), nuoJump = nuo.querySelector('.nuonuochase-jump'), nuoTurn = nuo.querySelector('.nuonuochase-turn');
    const nuoImg = nuo.querySelector('.nuonuochase-nuo-img');
    const tree = $('.nuonuochase-tree'), treeIn = tree.querySelector('.nuonuochase-tree-in');
    const hug = $('.nuonuochase-hug'), hugIn = $('.nuonuochase-hug-in');
    const ride = $('.nuonuochase-ride'), rideIn = $('.nuonuochase-ride-in'), rider = $('.nuonuochase-rider');
    const gugu = $('.nuonuochase-gugu');
    const fx = $('.nuonuochase-fx');
    const goBtn = $('.nuonuochase-go');

    /* ---------- sizes (measured once and on resize, never per tap) ---------- */
    let W = 1, S = 1, hw = 1, footY = 0;
    function measure() {
      W = scene.clientWidth || 1;
      S = pho.offsetWidth || 1;
      hw = W / S / 2;
      footY = pho.offsetTop + pho.offsetHeight;
    }
    if (window.ResizeObserver) { ro = new ResizeObserver(() => { measure(); written.clear(); }); ro.observe(scene); }

    /* ---------- state ---------- */
    let cfg = CFG[1], N = 8, k = 0, g0 = 1;
    let pX = HOME, gE = 1, gMax = 1;          // Phoebe's place, Nuonuo's lead (on top of CONTACT)
    let rp = HOME, rn = HOME, bp = 0;          // what is drawn (eases towards the real values)
    let state = 'idle', peekOff = 0, misses = 0;
    let hugX = 0, rideX = 0, rideFrom = 0, rideT0 = 0, rideDur = 2000, camShift = 0, riding = false;
    let treeX = -99, obst = [], talking = 0, chubiUntil = 0, lastTap = 0, teases = 0, almostSaid = false;
    let onCaught = null, pose = 'angry', hopAnim = null, goAnim = null;

    const written = new Map();
    const setT = (el, v) => { if (written.get(el) !== v) { written.set(el, v); el.style.transform = v; } };

    function setPose(p) {
      if (p === pose) return;
      pose = p;
      nuoImg.src = Friends.img('nuonuo', p);
    }
    const show = el => el.classList.remove('nuonuochase-off');
    const hide = el => el.classList.add('nuonuochase-off');

    // speak and remember that a sentence is playing (so tap-chubis don't talk over it)
    async function say(...parts) {
      talking++;
      try { return await ctx.speak(...parts); } finally { talking--; }
    }

    /* ---------- little effects (WAAPI on transform / opacity, removed when done) ---------- */
    function puff(txt, x, y, dx, dy, ms, size) {
      if (fx.childElementCount > 40) return;
      const s = h('span', 'nuonuochase-puff', txt);
      if (size) s.style.fontSize = size;
      fx.appendChild(s);
      const a = s.animate([
        { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(.4)`, opacity: 1 },
        { transform: `translate(${x + dx}px, ${y + dy}px) translate(-50%, -50%) scale(1.25)`, opacity: 0 }
      ], { duration: reduced() ? 300 : ms, easing: 'cubic-bezier(.2,.7,.3,1)' });
      a.onfinish = () => s.remove();
    }
    // camera target: during the chase it keeps Phoebe and Nuonuo (or the tree) in view
    const camTarget = () => {
      if (state === 'hug') return hugX - hw;
      if (state === 'ride' || state === 'home') return rideX - hw + camShift;
      if (state === 'hide') return (rp - 0.27 + treeX + 0.52) / 2 - hw;
      return (rp + rn) / 2 - hw;
    };
    let camR = 0;
    const screenX = x => (x - camR) * S;
    function dust() {
      const x = screenX(rp) - S * 0.22;
      puff('💨', x, footY - S * 0.08, -S * 0.35, -S * 0.05, 520, `calc(var(--S) * .16)`);
    }
    function hearts(x, n) {
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const d = S * (0.5 + Math.random() * 0.7);
        puff(pick(HEARTS), x + (Math.random() - 0.5) * S * 0.3, footY - S * 0.45, Math.cos(ang) * d, Math.sin(ang) * d, 900 + Math.random() * 500);
      }
    }
    function jump(el, big) {
      if (reduced()) return;
      el.animate([
        { transform: 'translateY(0)' },
        { transform: `translateY(${big ? -48 : -18}%)`, offset: 0.45 },
        { transform: 'translateY(0)' }
      ], { duration: big ? 560 : 320, easing: 'ease-in-out' });
    }

    /* ---------- the meadow (built once per round) ---------- */
    function buildWorld() {
      const end = HOME + N * (cfg.r + 0.35) + g0 + 8;
      const L = (x, extra) => `left:calc(${x.toFixed(2)} * var(--S));${extra || ''}`;
      let html = `<span class="nuonuochase-house" style="${L(0)}">🏡</span>`;
      for (let x = -3; x < end; x += 0.22 + Math.random() * 0.3) {
        const lo = Math.random() < 0.45;
        html += `<span class="nuonuochase-deco${lo ? ' lo' : ''}" style="${L(x)}">${pick(FLOWERS)}</span>`;
      }
      for (let x = -2.5; x < end; x += 0.7 + Math.random() * 0.6) html += `<span class="nuonuochase-tuft" style="${L(x)}"></span>`;
      if (cfg.tree) html += '<span class="nuonuochase-butterfly phoebe-anim" style="' + L(HOME + 1.2) + '">🦋</span>';
      // obstacles (level 2+): a puddle and a big flower roughly where Phoebe will be after 1/3 and 2/3 of the taps
      obst = cfg.obst.map((kind, i) => {
        const kk = Math.round(N * (i ? 0.68 : 0.32));
        const x = HOME + kk * (cfg.r + g0 / N) + 0.15;
        html += kind === 'puddle'
          ? `<span class="nuonuochase-puddle" style="${L(x)}"></span>`
          : `<span class="nuonuochase-bigflower" style="${L(x)}">🌻</span>`;
        return { kind, x, p: false, n: false };
      });
      layers.near.innerHTML = html;

      let hills = '';
      const GREENS = ['#8fd16a', '#a6dc7e', '#7cc65c', '#b5e48c'];
      for (let x = -3; x < end * 0.45 + 4; x += 1 + Math.random() * 0.9) {
        hills += `<span class="nuonuochase-hill" style="${L(x)}width:calc(${(1.6 + Math.random() * 1.4).toFixed(2)} * var(--S));height:${(16 + Math.random() * 16).toFixed(0)}%;background:${pick(GREENS)}"></span>`;
      }
      layers.hills.innerHTML = hills;
      let clouds = '';
      for (let x = -2; x < end * 0.15 + 4; x += 0.9 + Math.random() * 0.9) {
        clouds += `<span class="nuonuochase-cloud" style="${L(x)}top:${(3 + Math.random() * 22).toFixed(0)}%">☁️</span>`;
      }
      layers.clouds.innerHTML = clouds;
    }

    /* ---------- the rAF loop: eases positions, scrolls the parallax, writes transforms ---------- */
    let lastT = performance.now();
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - lastT) / 1000);
      lastT = t;
      if (state === 'chase' && gE < gMax) gE = Math.min(gMax, gE + cfg.v * dt);
      const nX = pX + CONTACT + gE + peekOff;
      rp += (pX - rp) * (1 - Math.exp(-dt * 12));
      rn += (nX - rn) * (1 - Math.exp(-dt * (state === 'hide' ? 4.5 : 6)));
      bp += (k / N - bp) * (1 - Math.exp(-dt * 10));
      if (riding) {
        const p = Math.min(1, (t - rideT0) / rideDur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        rideX = rideFrom + (HOME - rideFrom) * e;
        camShift = -0.45 * e;
      }
      camR += (camTarget() - camR) * (riding ? 1 : 1 - Math.exp(-dt * 8));
      const cam = camR;
      const px = x => `translate3d(${((x - cam) * S).toFixed(1)}px,0,0)`;
      setT(layers.near, `translate3d(${(-cam * S).toFixed(1)}px,0,0)`);
      setT(layers.hills, `translate3d(${(-cam * 0.45 * S).toFixed(1)}px,0,0)`);
      setT(layers.clouds, `translate3d(${(-cam * 0.15 * S).toFixed(1)}px,0,0)`);
      setT(pho, px(rp));
      setT(nuo, px(rn));
      if (treeX > -50) setT(tree, px(treeX));
      if (state === 'hug') setT(hug, px(hugX));
      if (state === 'ride' || state === 'home') setT(ride, px(rideX));
      setT(fill, `scaleX(${bp.toFixed(3)})`);
      setT(mover, `translateX(${(bp * 100).toFixed(2)}%)`);

      // hop over the puddle / the big flower (automatic, just for fun)
      for (const o of obst) {
        if (!o.n && rn >= o.x - 0.1) { o.n = true; jump(nuoJump, true); Sound.whoosh(); }
        if (!o.p && rp >= o.x - 0.12) {
          o.p = true;
          jump(phoJump, true);
          const x = screenX(o.x);
          if (o.kind === 'puddle') { Sound.water(0.5); for (let i = 0; i < 4; i++) puff('💦', x, footY - S * 0.05, (i - 1.5) * S * 0.25, -S * 0.3, 650); }
          else { Sound.sparkle(); for (let i = 0; i < 4; i++) puff('🌸', x, footY - S * 0.2, (i - 1.5) * S * 0.3, -S * 0.45, 900); }
        }
      }
      // waiting too long? Nuonuo turns around and teases
      if (state === 'chase' && !talking && t - lastTap > 4500) { lastTap = t; tease(); }
    }

    function tease() {
      teases++;
      setPose('wave');
      nuoTurn.classList.add('nuonuochase-back');
      jump(nuoJump, false);
      if (!reduced()) {
        if (goAnim) goAnim.cancel();
        goAnim = goBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 1000 });
      }
      if (teases % 3 === 0) say(T[ctx.L].catch, 150, () => Friends.say('nuonuo', { short: true }));
      else Friends.say('nuonuo', { short: true });
      later(() => { nuoTurn.classList.remove('nuonuochase-back'); if (state === 'chase') setPose('happy'); }, 1300);
    }

    /* ---------- taps ---------- */
    function chubi(t) {
      if (talking || t < chubiUntil) return;
      const d = Phoebe.say({ short: true, vol: 0.85 });
      chubiUntil = t + d * 1000 + 700;
    }
    function squishGo() {
      if (reduced()) return;
      if (goAnim) goAnim.cancel();
      goAnim = goBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(.86, .9)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 260 });
    }

    function tap() {
      const t = performance.now();
      if (state === 'hide') { lookAround(t); return; }
      if (state !== 'chase') { Sound.tap(); return; }
      lastTap = t;
      if (pose === 'angry') { setPose('happy'); nuoImg.classList.add('nuonuochase-run'); }
      const rem = N - k;                      // taps still needed, this one included
      const gNew = rem <= 1 ? 0 : gE * (1 - 1 / rem);
      pX += cfg.r + (gE - gNew);
      gE = gNew;
      // she may run on a little between taps, but the gap still shrinks with every tap (and stays on screen)
      gMax = rem <= 1 ? 0 : Math.min(gE + cfg.slack, g0 * (1 - k / N) + 0.15);
      k++;
      if (hopAnim) hopAnim.cancel();
      if (!reduced()) {
        hopAnim = phoHop.animate([
          { transform: 'translateY(0) scale(1, 1)' },
          { transform: 'translateY(-16%) scale(.94, 1.08)', offset: 0.4 },
          { transform: 'translateY(0) scale(1.12, .88)', offset: 0.78 },
          { transform: 'translateY(0) scale(1, 1)' }
        ], { duration: 320, easing: 'ease-out' });
      }
      dust();
      squishGo();
      Sound.pop(Math.round(k / N * 10));
      if (k >= N) { state = 'caught'; Phoebe.say({ short: true }); if (onCaught) onCaught(); return; }
      chubi(t);
      if (!almostSaid && k >= N - 2) {
        almostSaid = true;
        ctx.prompt(T[ctx.L].almost);
        say(T[ctx.L].almost, 100, () => Friends.say('nuonuo', { clip: 'no' }));
      }
      if (cfg.tree && k === cfg.tree) startHide();
      if (cfg.gugu.includes(k)) later(guguSlide, 300);
    }

    /* ---------- level 3: Nuonuo hides behind a tree ---------- */
    function startHide() {
      state = 'hide';
      misses = 0;
      // a tree pops up a bit ahead of her and she runs behind it
      gE = Math.min(gE + 0.4, Math.max(g0, 0.5));
      treeX = pX + CONTACT + gE;
      tree.classList.remove('nuonuochase-off');
      written.delete(tree);
      if (!reduced()) treeIn.animate([{ transform: 'scale(0, 0)' }, { transform: 'scale(1.15, 1.1)', offset: 0.7 }, { transform: 'scale(1, 1)' }], { duration: 520, easing: 'ease-out' });
      Sound.whoosh();
      nuo.classList.add('nuonuochase-hiding');
      setPose('happy');
      const L = ctx.L;
      ctx.prompt(T[L].where);
      later(() => {
        if (state !== 'hide') return;
        tree.classList.add('nuonuochase-wobble');
        say(() => Friends.say('nuonuo', { clip: 'wuwu' }), 150, T[L].where);
      }, 700);
    }
    function lookAround(t) {
      Sound.tap();
      misses++;
      if (!reduced()) {
        if (hopAnim) hopAnim.cancel();
        hopAnim = phoHop.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)', offset: 0.25 }, { transform: 'scaleX(-1)', offset: 0.65 }, { transform: 'scaleX(1)' }], { duration: 800 });
      }
      chubi(t);
      if (misses >= 2) {
        tree.classList.add('nuonuochase-glow');
        peekOff = -0.22;                        // her hair peeks out next to the tree
      }
    }
    function foundHer() {
      state = 'chase';
      tree.classList.remove('nuonuochase-glow', 'nuonuochase-wobble');
      peekOff = 0;
      nuo.classList.remove('nuonuochase-hiding');   // she jumps out in front of the tree
      gE = Math.max(0.1, treeX - 0.08 - pX - CONTACT);
      gMax = gE;
      lastTap = performance.now();
      setPose('wave');
      nuoTurn.classList.add('nuonuochase-back');
      jump(nuoJump, true);
      Sound.sparkle();
      ctx.burst(tree, 10);
      const L = ctx.L;
      ctx.prompt(T[L].catch);
      say(T[L].peek, 100, () => Friends.say('nuonuo', { clip: 'nuo' }), 100, () => Phoebe.say({ short: true }));
      later(() => { nuoTurn.classList.remove('nuonuochase-back'); if (state === 'chase') setPose('happy'); }, 1500);
    }
    ctx.listen(tree, 'pointerdown', e => {
      if (state !== 'hide') return;           // not hiding: the tap goes to the scene (normal hop)
      e.preventDefault();
      e.stopPropagation();
      foundHer();
    });
    ctx.listen(tree, 'click', e => { if (e.detail === 0) { if (state === 'hide') foundHer(); else tap(); } });

    /* ---------- level 3: Gugu Gaga slides by on her belly ---------- */
    let guguBusy = false;
    function guguSlide() {
      if (guguBusy) return;
      guguBusy = true;
      gugu.classList.add('nuonuochase-on');
      const from = W + S * 0.5, to = -S * 0.9;
      const a = gugu.animate([
        { transform: `translate3d(${from}px,0,0) rotate(-90deg)` },
        { transform: `translate3d(${(from + to) / 2}px,-4%,0) rotate(-84deg)`, offset: 0.5 },
        { transform: `translate3d(${to}px,0,0) rotate(-90deg)` }
      ], { duration: reduced() ? 1200 : 2600, easing: 'linear' });
      later(() => { if (!talking) Friends.say('gugu', { clip: 'gugugaga' }); }, 450);
      later(() => puff('✨', W * 0.5, footY - S * 0.05, 0, -S * 0.3, 700), 1300);
      a.onfinish = () => { gugu.classList.remove('nuonuochase-on'); guguBusy = false; };
    }

    ctx.listen(scene, 'pointerdown', e => {
      if (e.button > 0) return;
      e.preventDefault();
      tap();
    });
    ctx.listen(goBtn, 'click', e => { if (e.detail === 0) tap(); });   // keyboard

    ctx.onRepeat(() => {
      const L = ctx.L;
      if (state === 'hide') { ctx.prompt(T[L].where); say(T[L].where); }
      else if (state === 'chase') { ctx.prompt(T[L].catch); say(T[L].catch, 150, () => Phoebe.say({ short: true })); }
    });

    /* ---------- one round ---------- */
    function setup() {
      const lvl = Math.max(1, Math.min(3, ctx.st.level || 1));
      cfg = CFG[lvl];
      N = cfg.N;
      k = 0;
      measure();
      written.clear();
      g0 = Math.max(0.5, Math.min(2.4, (W / S) * 0.86 - 1.05));
      pX = HOME; gE = g0; gMax = g0;
      rp = pX; rn = pX + CONTACT + gE; bp = 0; peekOff = 0;
      riding = false; camShift = 0; misses = 0; teases = 0; almostSaid = false;
      chubiUntil = 0; lastTap = performance.now();
      treeX = -99;
      tree.classList.add('nuonuochase-off');
      nuo.classList.remove('nuonuochase-hiding');
      tree.classList.remove('nuonuochase-glow', 'nuonuochase-wobble');
      show(pho); show(nuo); hide(hug); hide(ride);
      nuo.style.setProperty('--bob', cfg.bob + 's');
      nuoTurn.classList.remove('nuonuochase-back');
      nuoImg.classList.remove('nuonuochase-run');
      setPose('angry');
      buildWorld();
      obst.forEach(o => { if (rn >= o.x - 0.1) o.n = true; });   // already behind her at the start
      state = 'chase';
      camR = camTarget();
    }

    async function finale() {
      const L = ctx.L;
      await ctx.wait(380);
      hugX = (rp + rn) / 2;
      state = 'hug';
      hide(pho); hide(nuo); show(hug);
      written.delete(hug);
      Sound.sparkle();
      if (!reduced()) {
        hugIn.animate([
          { transform: 'rotateY(0deg) scale(1)' },
          { transform: 'rotateY(360deg) scale(1.12)', offset: 0.5 },
          { transform: 'rotateY(720deg) scale(1)' }
        ], { duration: 1500, easing: 'ease-in-out' });
      }
      const hx = () => screenX(hugX) + S * 0.1;
      hearts(hx(), 12);
      ctx.prompt(T[L].got);
      later(() => hearts(hx(), 8), 900);
      await say(T[L].got, 120, () => Friends.say('nuonuo', { clip: pick(['nunu', 'nuonuo']) }), 80,
        () => { hearts(hx(), 10); return Phoebe.say({ long: true }); });

      // Nuonuo climbs on Phoebe and they ride home
      rideX = hugX;
      state = 'ride';
      hide(hug); show(ride);
      written.delete(ride);
      rider.animate([
        { transform: 'translateY(-80%)', opacity: 0 },
        { transform: 'translateY(8%)', opacity: 1, offset: 0.7 },
        { transform: 'translateY(0)', opacity: 1 }
      ], { duration: 480, easing: 'ease-out' });
      Sound.pop(7);
      Friends.say('nuonuo', { clip: 'nunu' });
      await ctx.wait(650);
      ctx.prompt(T[L].home);
      rideFrom = rideX;
      rideDur = Math.min(2600, 1700 + Math.abs(rideFrom - HOME) * 90);
      rideT0 = performance.now();
      riding = true;
      const bounce = reduced() ? null : rideIn.animate([
        { transform: 'translateY(0) rotate(-3deg)' },
        { transform: 'translateY(-9%) rotate(3deg)', offset: 0.5 },
        { transform: 'translateY(0) rotate(-3deg)' }
      ], { duration: 340, iterations: Infinity });
      Sound.whoosh();
      await Promise.all([say(T[L].home), ctx.wait(rideDur + 80)]);
      riding = false;
      rideX = HOME; camShift = -0.45;
      state = 'home';
      if (bounce) bounce.cancel();
      Sound.correct();
      hearts(screenX(HOME), 12);
      await ctx.wait(700);
    }

    async function round() {
      setup();
      const L = ctx.L;
      ctx.prompt(T[L].catch);
      later(() => { if (state === 'chase') { setPose('happy'); nuoImg.classList.add('nuonuochase-run'); } }, 1500);
      say(() => Friends.say('nuonuo', { clip: 'nonono' }), 200, T[L].catch);
      await new Promise(res => { onCaught = res; });
      onCaught = null;
      await finale();
      await ctx.result(true);
      await Phoebe.reward(ctx);
      ctx.newRound();
    }

    measure();
    raf = requestAnimationFrame(frame);
    (async () => { while (ctx.alive()) await round(); })();
  }
});
})();
