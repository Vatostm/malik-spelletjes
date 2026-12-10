/* Phoebe's bedtime — a little bedtime story he drives himself, one new interaction per step:
   1 bath (rub the foam off her with the sponge, squeaky duck), 2 dry (tap the towel),
   3 teeth (rub the toothbrush over her mouth, close-up), 4 pyjamas (pick blue stars or pink hearts, + nightcap),
   5 story (tap the book, pages flip, she dreams of the pictures), 6 lights out (tap the lamp: night, moon,
   stars, blanket, Zzz and a soft lullaby), 7 morning (sun rises, she hops awake). Then a tomato and ↻ again.
   The row of step icons at the top fills up. No levels, no losing. */
(() => {
const T = Phoebe.text('phoebebath', {
  nl: {
    steps: { bath: 'Was Phoebe!', dry: 'Droog Phoebe af!', teeth: 'Poets haar tandjes!', pj: 'Kies een pyjama!', story: 'Lees een verhaaltje!', lamp: 'Doe het licht uit!' },
    done: { bath: 'Lekker schoon!', dry: 'Lekker droog!', teeth: 'Wat een witte tandjes!', story: 'Wat een mooi verhaal!' },
    pj: { blue: 'Blauw met sterretjes!', pink: 'Roze met hartjes!' },
    night: 'Welterusten, Phoebe!',
    sleep: 'Sst, Phoebe slaapt.',
    morning: 'Goedemorgen, Phoebe!',
    again: 'Nog een keer?'
  },
  pl: {
    steps: { bath: 'Umyj Phoebe!', dry: 'Wytrzyj Phoebe!', teeth: 'Umyj jej ząbki!', pj: 'Wybierz piżamkę!', story: 'Przeczytaj bajkę!', lamp: 'Zgaś światło!' },
    done: { bath: 'Czyściutka!', dry: 'Suchutka!', teeth: 'Jakie białe ząbki!', story: 'Jaka piękna bajka!' },
    pj: { blue: 'Niebieska w gwiazdki!', pink: 'Różowa w serduszka!' },
    night: 'Dobranoc, Phoebe!',
    sleep: 'Ciii, Phoebe śpi.',
    morning: 'Dzień dobry, Phoebe!',
    again: 'Jeszcze raz?'
  },
  en: {
    steps: { bath: 'Wash Phoebe!', dry: 'Dry Phoebe!', teeth: 'Brush her teeth!', pj: 'Pick some pyjamas!', story: 'Read a story!', lamp: 'Turn off the light!' },
    done: { bath: 'Nice and clean!', dry: 'Nice and dry!', teeth: 'Such shiny teeth!', story: 'What a lovely story!' },
    pj: { blue: 'Blue with stars!', pink: 'Pink with hearts!' },
    night: 'Good night, Phoebe!',
    sleep: 'Shh, Phoebe is sleeping.',
    morning: 'Good morning, Phoebe!',
    again: 'Once more?'
  }
});
GAME_TITLES.phoebebath = { nl: 'Phoebe gaat slapen', pl: 'Phoebe idzie spać', en: 'Phoebe’s bedtime' };

const STEPS = ['bath', 'dry', 'teeth', 'pj', 'story', 'lamp', 'morning'];
const STEP_ICON = ['🛁', '🧖', '🪥', '👕', '📖', '💡', '☀️'];
// foam blobs on her (% of the Phoebe box: x, y) — head, hair, cheeks, forehead
const FOAM = [[50, 22], [24, 36], [77, 34], [40, 46], [20, 62], [80, 62]];
const FOAM_HP = 12;
const TEETH_NEED = 80;
const STORY_PICS = ['🐑', '🐻', '🦄', '🍅', '🌈', '🐰', '⭐', '🐳', '🦋', '🐢'];
const SHELF = ['teddy', 'plant', 'balloon', 'cake', 'train', 'rainbow', 'fish', 'piano', 'car', 'unicorn', 'castle', 'rocket', 'crown'];
// Brahms' Lullaby (public domain), first two phrases, in C: [frequency, beats]
const N = { D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, B: 493.88, C5: 523.25 };
const LULLABY = [
  ['E', .5], ['E', .5], ['G', 2], ['E', .5], ['E', .5], ['G', 2],
  ['E', .5], ['G', .5], ['C5', 1], ['B', 1.5], ['A', .5], ['A', 1], ['G', 2],
  ['D', .5], ['E', .5], ['F', 1], ['D', 1], ['D', .5], ['E', .5], ['F', 2],
  ['D', .5], ['F', .5], ['B', .5], ['A', .5], ['G', 1], ['B', 1], ['C5', 2.5]
];
const BEAT = 0.46;

App.register({
  id: 'phoebebath',
  color: '#5e60ce',
  maxLevel: 0,
  icon: () => `<div class="phoebebath-icon">${Phoebe.icon('plain')}<span class="phoebebath-icon-moon">🌙</span><span class="phoebebath-icon-z">💤</span></div>`,
  start(ctx) {
    Phoebe.preload();
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timers = new Set(), tunes = new Set(), loops = new Set();
    const later = (fn, ms, set = timers) => { const t = setTimeout(() => { set.delete(t); if (ctx.alive()) fn(); }, ms); set.add(t); return t; };
    const every = (fn, ms) => { const t = setInterval(() => { if (ctx.alive()) fn(); }, ms); loops.add(t); return t; };
    const stopLoop = t => { clearInterval(t); loops.delete(t); };
    ctx.cleanup(() => { timers.forEach(clearTimeout); tunes.forEach(clearTimeout); loops.forEach(clearInterval); });

    const wrap = h('div', 'phoebebath-wrap pb-eve');
    ctx.stage.appendChild(wrap);
    const tool = h('div', 'pb-tool phoebe-anim');
    tool.setAttribute('aria-hidden', 'true');
    const hand = h('div', 'pb-hand phoebe-anim', '👆');
    hand.setAttribute('aria-hidden', 'true');

    // ---------- state ----------
    let step = 0, mode = null, rubDone = null, busy = false;
    let armed = null, armRes = null;
    let lastAct = performance.now(), hinted = false, spokenAgain = false;
    let lastChub = 0, lastSfx = 0, lastBub = 0, lastX = 0, lastY = 0, rubbing = false;
    let blobs = [], teethProg = 0, zzzLoop = null, autoAgain = null;
    let el = {};

    const replay = (e, cls) => { if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
    const chub = (opts = { short: true }) => {
      const t = performance.now();
      if (t - lastChub < 1400) return;
      lastChub = t;
      Phoebe.say(opts);
    };
    const squish = () => replay(el.body, 'pb-squish');
    const hop = () => replay(el.body, 'pb-hop');

    function build() {
      const shelf = Phoebe.unlockedRoom().filter(r => SHELF.includes(r.id)).slice(-3).map(r => `<span>${r.e}</span>`).join('');
      wrap.className = 'phoebebath-wrap pb-eve';
      delete wrap.dataset.pj;
      wrap.innerHTML = `
        <div class="pb-steps" aria-hidden="true">${STEP_ICON.map((s, i) => `<span class="pb-step" data-i="${i}">${s}</span>`).join('')}</div>
        <div class="pb-main">
          <div class="pb-room">
            <div class="pb-glow"></div>
            <div class="pb-rug"></div>
            ${shelf ? `<div class="pb-shelf" aria-hidden="true">${shelf}</div>` : ''}
            <div class="pb-dark" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37 + 7) % 96}%;top:${(i * 53 + 5) % 70}%;animation-delay:${(i % 5) * 0.4}s">${i % 3 ? '✦' : '⭐'}</i>`).join('')}</div>
            <button type="button" class="pb-window" data-act="window" aria-label="Window">
              <span class="pb-sky pb-sky-eve"></span><span class="pb-sky pb-sky-night"></span><span class="pb-sky pb-sky-day"></span>
              <span class="pb-sun phoebe-anim">☀️</span><span class="pb-moon phoebe-anim">🌙</span>
              <span class="pb-wstars phoebe-anim">✨</span><span class="pb-cloud">☁️</span>
            </button>
            <div class="pb-girlbox" data-act="girl">
              <div class="pb-think" aria-hidden="true"><span></span></div>
              <div class="pb-girl">
                <div class="pb-body phoebe-anim">
                  <img class="pb-img" src="${Phoebe.img('plain')}" alt="" draggable="false">
                  <div class="pb-mouth"></div>
                  <div class="pb-pj"></div>
                  <div class="pb-cap"><span class="pb-cap-cone"></span><span class="pb-cap-brim"></span><span class="pb-cap-ball"></span></div>
                  <div class="pb-towel"></div>
                </div>
                <div class="pb-blanket"></div>
                <div class="pb-tub"><button type="button" class="pb-duck phoebe-anim" data-act="duck" aria-label="Duck">🦆</button></div>
              </div>
            </div>
            <div class="pb-fx"></div>
          </div>
          <div class="pb-tray"></div>
        </div>`;
      wrap.append(tool, hand);
      const q = s => wrap.querySelector(s);
      el = {
        steps: [...wrap.querySelectorAll('.pb-step')], room: q('.pb-room'), girlbox: q('.pb-girlbox'), girl: q('.pb-girl'), body: q('.pb-body'),
        mouth: q('.pb-mouth'), pj: q('.pb-pj'), cap: q('.pb-cap'), towel: q('.pb-towel'), blanket: q('.pb-blanket'), tub: q('.pb-tub'),
        duck: q('.pb-duck'), think: q('.pb-think'), fx: q('.pb-fx'), tray: q('.pb-tray'), window: q('.pb-window')
      };
    }

    function setStep(i) {
      step = i;
      el.steps.forEach((s, j) => { s.classList.toggle('done', j < i); s.classList.toggle('now', j === i); });
    }
    function stepDone(i) {
      const s = el.steps[i];
      s.classList.remove('now');
      s.classList.add('done');
      replay(s, 'pb-pop');
      Sound.ding(i * 2);
    }

    function lineFor() {
      const L = ctx.L, k = STEPS[step];
      if (T[L].steps[k]) return T[L].steps[k];
      if (wrap.classList.contains('pb-night')) return T[L].sleep;
      if (mode === 'again') return T[L].again;
      return T[L].morning;
    }
    async function instruct() {
      const line = lineFor();
      ctx.prompt(line);
      busy = true;
      await ctx.speak(line);
      busy = false;
    }
    ctx.onRepeat(() => { act(); instruct(); });

    // ---------- tray props ----------
    function tray(html) {
      el.tray.innerHTML = html;
      el.tray.querySelectorAll('.pb-prop').forEach((p, i) => { p.style.animationDelay = (i * 0.08) + 's'; });
      return el.tray.querySelector('.pb-prop');
    }
    const PROP = {
      towel: '<button type="button" class="pb-prop pb-towelprop phoebe-anim" data-act="towel" aria-label="Towel"><span class="pb-towelfold"></span></button>',
      brush: '<div class="pb-prop pb-brushprop phoebe-anim" aria-hidden="true"><span>🪥</span></div>',
      pj: `<button type="button" class="pb-prop pb-pjbtn pb-blue phoebe-anim" data-act="blue" aria-label="Blue"><span class="pb-shirt">⭐<i>⭐</i></span></button>
           <button type="button" class="pb-prop pb-pjbtn pb-pink phoebe-anim" data-act="pink" aria-label="Pink"><span class="pb-shirt">💗<i>💗</i></span></button>`,
      book: '<button type="button" class="pb-prop pb-book phoebe-anim" data-act="book" aria-label="Book"><span class="pb-bookpic">📖</span><span class="pb-leaf"></span></button>',
      lamp: '<button type="button" class="pb-prop pb-lamp phoebe-anim" data-act="lamp" aria-label="Lamp"><span class="pb-lampglow"></span><span class="pb-shade"></span><span class="pb-stem"></span><span class="pb-base"></span></button>',
      again: '<button type="button" class="pb-prop pb-again phoebe-anim" data-act="again" aria-label="Again">↻</button>'
    };

    // ---------- input ----------
    function waitTap(...acts) { armed = acts; return new Promise(r => { armRes = r; }); }
    function act() {
      lastAct = performance.now();
      if (hinted) { hinted = false; hand.classList.remove('on'); wrap.querySelectorAll('.pb-hint').forEach(x => x.classList.remove('pb-hint')); }
    }
    function handle(a, target, e) {
      if (armed && armed.includes(a)) {
        const r = armRes;
        armed = null; armRes = null;
        r(a);
        return;
      }
      if (a === 'duck') quack(target);
      else if (a === 'girl' && !busy) tapGirl(e);
      else if (a === 'window') { Sound.pop(3); floatAt(target, pick(['☁️', '✨', '🌸', '⭐'])); }
    }
    function quack(d) {
      Sound.pop(9);
      replay(d, 'pb-squeak');
      floatAt(d, pick(['💛', '🫧', '💦']));
      el.girl.classList.add('pb-look');
      later(() => el.girl.classList.remove('pb-look'), 900);
      chub();
    }
    function tapGirl(e) {
      squish();
      chub();
      if (e) floatXY(e.clientX, e.clientY, pick(['💗', '✨', '💜']));
    }

    wrap.addEventListener('pointerdown', e => {
      e.preventDefault();
      act();
      const t = e.target.closest('[data-act]');
      if (mode === 'bath' || mode === 'teeth') {
        if (t && t.dataset.act === 'duck') quack(t);
        rubbing = true;
        try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        tool.textContent = mode === 'bath' ? '🧽' : '🪥';
        tool.classList.add('on');
        lastX = e.clientX; lastY = e.clientY;
        moveTool(e);
        rub(e, true);
        return;
      }
      if (t) handle(t.dataset.act, t, e);
    });
    wrap.addEventListener('pointermove', e => { if (rubbing) { act(); moveTool(e); rub(e); } });
    const up = () => { rubbing = false; tool.classList.remove('on'); };
    wrap.addEventListener('pointerup', up);
    wrap.addEventListener('pointercancel', up);
    // keyboard (Enter / Space on the buttons)
    wrap.addEventListener('click', e => {
      if (e.detail !== 0) return;
      const t = e.target.closest('[data-act]');
      if (t) { act(); handle(t.dataset.act, t, null); }
    });

    function moveTool(e) {
      const r = wrap.getBoundingClientRect();
      tool.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px) translate(-50%, -55%)`;
    }
    const center = x => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };

    function rub(e, first) {
      const d = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (!first && d < 4) return;
      lastX = e.clientX; lastY = e.clientY;
      const t = performance.now();
      if (t - lastSfx > 120) { Sound.scrub(); lastSfx = t; }
      if (mode === 'bath') {
        if (t - lastBub > 110) { lastBub = t; soapBubble(e.clientX, e.clientY); }
        for (const b of blobs) {
          if (b._hp <= 0) continue;
          const [cx, cy, r] = center(b);
          if (Math.hypot(e.clientX - cx, e.clientY - cy) > Math.max(46, r.width * 0.8)) continue;
          b._hp--;
          b.style.setProperty('--s', (0.3 + 0.7 * b._hp / FOAM_HP).toFixed(2));
          replay(b, 'pb-wob');
          if (b._hp <= 0) popFoam(b);
        }
      } else if (mode === 'teeth') {
        const [cx, cy, r] = center(el.mouth);
        const pad = Math.max(40, r.width * 0.35);
        if (Math.abs(e.clientX - cx) < r.width / 2 + pad && Math.abs(e.clientY - cy) < r.height / 2 + pad) {
          teethProg++;
          if (t - lastBub > 60) { lastBub = t; toothFoam(); }
          if (teethProg === Math.round(TEETH_NEED / 3) || teethProg === Math.round(TEETH_NEED * 2 / 3)) { squish(); chub(); Sound.sparkle(); }
          if (teethProg >= TEETH_NEED && rubDone) { const f = rubDone; rubDone = null; f(); }
        }
      }
    }
    function popFoam(b) {
      b.classList.add('gone');
      Sound.bubble();
      Sound.pop(6 - blobs.filter(x => x._hp > 0).length);
      ctx.burst(b, 6);
      squish();
      const left = blobs.filter(x => x._hp > 0).length;
      if (left % 2 === 1 || left === 0) chub();
      else Sound.giggle();
      if (left === 0 && rubDone) { const f = rubDone; rubDone = null; f(); }
    }

    // ---------- little effects ----------
    function fxPos(x, y) { const r = el.fx.getBoundingClientRect(); return [x - r.left, y - r.top]; }
    function floatXY(x, y, txt, cls = 'pb-float') {
      if (el.fx.childElementCount > 40) return;
      const [fx, fy] = fxPos(x, y);
      const s = h('span', cls + ' phoebe-anim', txt);
      s.style.left = fx + 'px'; s.style.top = fy + 'px';
      s.style.setProperty('--dx', Math.round(Math.random() * 80 - 40) + 'px');
      el.fx.appendChild(s);
      later(() => s.remove(), reduced() ? 400 : 1600);
    }
    function floatAt(node, txt, cls) { const [x, y] = center(node); floatXY(x, y, txt, cls); }
    function soapBubble(x, y) {
      if (el.fx.childElementCount > 40) return;
      const [fx, fy] = fxPos(x, y);
      const b = h('span', 'pb-soap');
      const s = 14 + Math.random() * 26;
      Object.assign(b.style, { left: fx + 'px', top: fy + 'px', width: s + 'px', height: s + 'px' });
      el.fx.appendChild(b);
      if (reduced()) { later(() => b.remove(), 400); return; }
      b.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.round(Math.random() * 60 - 30)}px), calc(-50% - ${60 + Math.round(Math.random() * 80)}px)) scale(1)`, opacity: 0 }],
      { duration: 1100 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => b.remove();
      if (Math.random() < 0.25) Sound.bubble();
    }
    function toothFoam() {
      const f = h('span', 'pb-tfoam');
      const s = 4 + Math.random() * 5;
      Object.assign(f.style, { left: (50 + (Math.random() * 22 - 11)) + '%', top: (66 + (Math.random() * 10 - 5)) + '%', width: s + '%' });
      el.body.appendChild(f);
      if (reduced()) { later(() => f.remove(), 500); return; }
      f.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: 0.4 },
        { transform: `translate(-50%, calc(-50% + ${Math.round(Math.random() * 10)}px)) scale(.3)`, opacity: 0 }], { duration: 900 }).onfinish = () => f.remove();
    }
    function confetti() {
      if (reduced()) return;
      for (let i = 0; i < 24; i++) {
        const c = h('span', 'pb-confetti', pick(['☀️', '💗', '🍅', '⭐', '🌸', '💜']));
        c.style.left = (Math.random() * 96 + 2) + '%';
        el.fx.appendChild(c);
        c.animate([{ transform: 'translateY(-10%) rotate(0deg)', opacity: 1 },
          { transform: `translateY(110cqh) translateX(${Math.round(Math.random() * 100 - 50)}px) rotate(${Math.round(Math.random() * 500 - 250)}deg)`, opacity: 1 }],
        { duration: 1700 + Math.random() * 1200, delay: Math.random() * 400, easing: 'cubic-bezier(.3,.4,.6,1)' }).onfinish = () => c.remove();
      }
    }
    function zzz() {
      const [x, y] = center(el.mouth);
      const r = el.girlbox.getBoundingClientRect();
      floatXY(x + r.width * 0.28, y - r.height * 0.35, pick(['Z', 'z', 'Z', '💤']), 'pb-z');
    }

    // ---------- idle hint: after 6 s without touching, the thing to use glows; after 14 s the instruction again ----------
    function hintTarget() {
      if (mode === 'bath') return blobs.find(b => b._hp > 0);
      if (mode === 'teeth') return el.mouth;
      if (armed) return el.tray.querySelector('.pb-prop') || (armed.includes('window') ? el.window : null);
      return null;
    }
    every(() => {
      const idle = performance.now() - lastAct;
      if (idle > 6000 && !hinted) {
        const tgt = hintTarget();
        if (!tgt) return;
        hinted = true;
        if (mode === 'bath' || mode === 'teeth') {
          const [x, y] = center(tgt), r = wrap.getBoundingClientRect();
          hand.style.left = (x - r.left) + 'px'; hand.style.top = (y - r.top) + 'px';
          hand.classList.add('on');
        } else {
          tgt.classList.add('pb-hint');
          el.tray.querySelectorAll('.pb-prop').forEach(p => p.classList.add('pb-hint'));
        }
      }
      if (idle > 14000 && !spokenAgain && STEPS[step] !== 'morning') { spokenAgain = true; instruct(); }
    }, 1000);
    const newStep = i => { setStep(i); lastAct = performance.now(); spokenAgain = false; act(); };

    // ---------- the steps ----------
    async function bath() {
      newStep(0);
      blobs = FOAM.map(([x, y], i) => {
        const b = h('div', 'pb-foam phoebe-anim');
        b.style.left = x + '%'; b.style.top = y + '%';
        b.style.animationDelay = (i * 0.07) + 's';
        b._hp = FOAM_HP;
        el.body.appendChild(b);
        return b;
      });
      tray('');
      Sound.water(1.6);
      await ctx.wait(500);
      mode = 'bath';
      const done = new Promise(r => { rubDone = r; });
      instruct();
      await done;
      mode = null; up();
      el.body.classList.add('pb-shine');
      Sound.sparkle();
      ctx.burst(el.girlbox, 12);
      stepDone(0);
      busy = true;
      await ctx.speak(() => Phoebe.say(), 150, T[ctx.L].done.bath);
      busy = false;
      el.body.classList.remove('pb-shine');
    }

    async function dry() {
      newStep(1);
      el.tub.classList.add('out');
      Sound.water(0.8);
      // a few drops on her
      [[30, 40], [68, 44], [50, 30], [24, 70], [76, 72]].forEach(([x, y], i) => {
        const d = h('span', 'pb-drop phoebe-anim', '💧');
        d.style.left = x + '%'; d.style.top = y + '%'; d.style.animationDelay = (i * 0.2) + 's';
        el.body.appendChild(d);
      });
      tray(PROP.towel);
      instruct();
      await waitTap('towel');
      el.tray.innerHTML = '';
      Sound.whoosh();
      el.towel.classList.add('on');
      await ctx.wait(450);
      el.towel.classList.add('rub');
      for (let i = 0; i < 4; i++) { Sound.scrub(); if (i === 1) squish(); await ctx.wait(220); }
      el.body.querySelectorAll('.pb-drop').forEach(d => d.remove());
      el.towel.classList.remove('rub');
      el.towel.classList.add('off');
      Sound.whoosh();
      Sound.sparkle();
      el.body.classList.add('pb-shine');
      ctx.burst(el.girlbox, 14);
      hop();
      stepDone(1);
      busy = true;
      await ctx.speak(() => Phoebe.say(), 150, T[ctx.L].done.dry);
      busy = false;
      el.body.classList.remove('pb-shine');
    }

    async function teeth() {
      newStep(2);
      el.towel.className = 'pb-towel';
      el.girl.classList.add('pb-close');
      tray(PROP.brush);
      teethProg = 0;
      await ctx.wait(400);
      mode = 'teeth';
      const done = new Promise(r => { rubDone = r; });
      instruct();
      await done;
      mode = null; up();
      el.tray.innerHTML = '';
      Sound.sparkle();
      floatAt(el.mouth, '✨', 'pb-float pb-big');
      ctx.burst(el.mouth, 10);
      squish();
      stepDone(2);
      busy = true;
      await ctx.speak(() => Phoebe.say(), 150, T[ctx.L].done.teeth);
      busy = false;
      el.girl.classList.remove('pb-close');
      await ctx.wait(400);
    }

    async function pyjama() {
      newStep(3);
      tray(PROP.pj);
      instruct();
      const c = await waitTap('blue', 'pink');
      const btn = el.tray.querySelector('.pb-' + c);
      el.tray.querySelectorAll('.pb-pjbtn').forEach(b => b.classList.add(b === btn ? 'chosen' : 'away'));
      wrap.dataset.pj = c;
      Sound.whoosh();
      await ctx.wait(250);
      const e = c === 'blue' ? '⭐' : '💗';
      el.pj.innerHTML = `<i>${e}</i><i>${e}</i><i>${e}</i><i>${e}</i>`;
      el.pj.classList.add('on');
      el.cap.classList.add('on');
      Sound.sparkle();
      ctx.burst(el.girlbox, 12);
      hop();
      floatAt(el.girlbox, e);
      stepDone(3);
      busy = true;
      await ctx.speak(() => Phoebe.say(), 150, T[ctx.L].pj[c]);
      busy = false;
      el.tray.innerHTML = '';
    }

    async function story() {
      newStep(4);
      const book = tray(PROP.book);
      const pics = sample(STORY_PICS, 3);
      instruct();
      for (let p = 0; p < 3; p++) {
        await waitTap('book');
        replay(book.querySelector('.pb-leaf'), 'flip');
        Sound.whoosh();
        Sound.tap();
        await ctx.wait(300);
        el.think.querySelector('span').textContent = pics[p];
        el.think.classList.add('on');
        replay(el.think, 'pb-pop');
        replay(el.girl, 'pb-listen');
        Sound.ding(4 + p * 2);
        ctx.burst(el.think, 5);
        chub();
      }
      await ctx.wait(500);
      el.think.classList.remove('on');
      el.tray.innerHTML = '';
      Sound.sparkle();
      stepDone(4);
      busy = true;
      await ctx.speak(T[ctx.L].done.story, 150, () => Phoebe.say({ short: true }));
      busy = false;
    }

    function lullaby() {
      let t = 0;
      LULLABY.forEach(([n, b]) => {
        later(() => Sound.note(N[n], Math.min(b * BEAT * 0.95, 0.9)), t * 1000, tunes);
        t += b * BEAT;
      });
      return t;
    }
    const stopLullaby = () => { tunes.forEach(clearTimeout); tunes.clear(); };

    async function lightsOut() {
      newStep(5);
      tray(PROP.lamp);
      instruct();
      await waitTap('lamp');
      Sound.snap();
      el.tray.querySelector('.pb-lamp').classList.add('off');
      wrap.classList.remove('pb-eve');
      wrap.classList.add('pb-night');
      el.blanket.classList.add('on');
      el.girl.classList.add('pb-sleep');
      stepDone(5);
      ctx.prompt(T[ctx.L].night);
      await ctx.wait(900);
      el.tray.innerHTML = '';
      busy = true;
      await ctx.speak(T[ctx.L].night);
      busy = false;
      ctx.prompt(T[ctx.L].sleep);
      zzzLoop = every(zzz, 1200);
      zzz();
      const len = lullaby();
      setStep(6);
      armed = null;
      // morning comes by itself after the lullaby, or earlier when he taps the window
      await Promise.race([waitTap('window'), ctx.wait(len * 1000 + 1200)]);
      armed = null; armRes = null;
      stopLullaby();
    }

    async function morning() {
      stopLoop(zzzLoop);
      wrap.classList.remove('pb-night');
      wrap.classList.add('pb-morning');
      el.blanket.classList.remove('on');
      el.girl.classList.remove('pb-sleep');
      Sound.sparkle();
      ctx.prompt(T[ctx.L].morning);
      await ctx.wait(900);
      hop();
      Sound.fanfare();
      confetti();
      ctx.burst(el.girlbox, 16);
      stepDone(6);
      busy = true;
      await ctx.speak(() => Phoebe.say({ long: true }), 150, T[ctx.L].morning);
      busy = false;
      ctx.st.rounds++;
      Store.save();
      await Phoebe.reward(ctx);
    }

    async function routine() {
      mode = null; armed = null; armRes = null; rubDone = null; busy = false;
      build();
      setStep(0);
      ctx.prompt(T[ctx.L].steps.bath);
      await ctx.wait(300);
      await bath();
      await dry();
      await teeth();
      await pyjama();
      await story();
      await lightsOut();
      await morning();
      // again?
      mode = 'again';
      tray(PROP.again);
      ctx.prompt(T[ctx.L].again);
      busy = true;
      ctx.speak(T[ctx.L].again).then(() => { busy = false; });
      await Promise.race([waitTap('again'), new Promise(r => { autoAgain = later(r, 12000); })]);
      clearTimeout(autoAgain); timers.delete(autoAgain);
      armed = null; armRes = null;
      Sound.pop(4);
      ctx.newRound();          // mix mode: next language
      routine();
    }
    routine();
  }
});
})();
