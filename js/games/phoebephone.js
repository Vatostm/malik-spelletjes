/* Phoebe calls! (phoebephone) — pretend play with a big toy smartphone.
   The phone RINGS (it shakes, a happy ring tune, Phoebe's face as the caller picture): one huge green button answers.
   Video call: Phoebe big on the screen, she bobs whenever she talks / chubis, says "Hallo!".
   Then she asks 3 random things (wave, kiss, show a tomato, sing, peekaboo, dance), each with ONE big button,
   and she reacts to it (tilt + hearts, blush, munching, notes, dark screen + pop back, dancing) and ends with a chubi.
   "Dag dag!" + a big red hang-up button (or it hangs up by itself), a big heart, a tomato reward,
   and after a short pause the phone rings again — endless. While the phone is idle he can call Phoebe himself.
   Tapping Phoebe on the screen any time: squish + short chubi. No levels, no losing. */
(() => {
const T = Phoebe.text('phoebephone', {
  nl: {
    ringing: 'Phoebe belt!',
    answer: 'Druk op de groene knop!',
    call: 'Bel Phoebe!',
    calling: 'We bellen Phoebe!',
    hello: 'Hallo!',
    ask: {
      wave: 'Zwaai naar Phoebe!',
      kiss: 'Geef Phoebe een kusje!',
      tomato: 'Laat een tomaat zien!',
      sing: 'Zullen we zingen?',
      peek: 'Zullen we kiekeboe spelen?',
      dance: 'Dans met Phoebe!'
    },
    react: {
      wave: 'Hoi hoi!',
      kiss: 'Dank je wel!',
      tomato: 'Mmm, lekker!',
      sing: 'La la la!',
      peek: 'Kiekeboe!',
      dance: 'Wat leuk!'
    },
    bye: 'Dag dag!'
  },
  pl: {
    ringing: 'Phoebe dzwoni!',
    answer: 'Naciśnij zielony guzik!',
    call: 'Zadzwoń do Phoebe!',
    calling: 'Dzwonimy do Phoebe!',
    hello: 'Halo!',
    ask: {
      wave: 'Pomachaj Phoebe!',
      kiss: 'Daj Phoebe buziaka!',
      tomato: 'Pokaż pomidora!',
      sing: 'Pośpiewamy razem?',
      peek: 'Pobawimy się w a kuku?',
      dance: 'Zatańcz z Phoebe!'
    },
    react: {
      wave: 'Hej, hej!',
      kiss: 'Dziękuję!',
      tomato: 'Mniam, pyszne!',
      sing: 'La la la!',
      peek: 'A kuku!',
      dance: 'Ale fajnie!'
    },
    bye: 'Pa pa!'
  },
  en: {
    ringing: 'Phoebe is calling!',
    answer: 'Press the green button!',
    call: 'Call Phoebe!',
    calling: 'We are calling Phoebe!',
    hello: 'Hello!',
    ask: {
      wave: 'Wave to Phoebe!',
      kiss: 'Give Phoebe a kiss!',
      tomato: 'Show a tomato!',
      sing: 'Shall we sing?',
      peek: 'Shall we play peekaboo?',
      dance: 'Dance with Phoebe!'
    },
    react: {
      wave: 'Hi hi!',
      kiss: 'Thank you!',
      tomato: 'Mmm, yummy!',
      sing: 'La la la!',
      peek: 'Peekaboo!',
      dance: 'What fun!'
    },
    bye: 'Bye bye!'
  }
});
GAME_TITLES.phoebephone = { nl: 'Phoebe belt!', pl: 'Phoebe dzwoni!', en: 'Phoebe calls!' };

// the things Phoebe can ask, with the emoji on their big button
const ACTS = { wave: '👋', kiss: '💋', tomato: '🍅', sing: '🎵', peek: '🙈', dance: '💃' };
const LOOKS = ['plain', 'hat', 'santa'];
const SELF = '🐻';               // his own little "camera" picture
const PHONE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>';
// happy ring tune (Hz, ms from the start of one ring); one ring every RING_MS
const RING = [[1047, 0], [1319, 110], [1568, 220], [2093, 330], [1568, 520], [2093, 630]];
const RING_MS = 1700;
const TWINKLE = [523, 523, 784, 784, 880, 880, 784];

App.register({
  id: 'phoebephone',
  color: '#3a86ff',
  maxLevel: 0,
  icon: () => `<span class="phoebephone-icon"><span class="phoebephone-icon-scr">${Phoebe.icon('plain', 'phoebephone-icon-face')}</span><span class="phoebephone-icon-btn">${PHONE_SVG}</span></span>`,
  start(ctx) {
    Phoebe.preload();
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (ctx.alive()) fn(); }, ms); timers.add(t); };
    let clockIv = 0, timerIv = 0;
    ctx.cleanup(() => { timers.forEach(clearTimeout); clearInterval(clockIv); clearInterval(timerIv); ringing = false; });

    let look = pick(LOOKS);
    const face = () => `<img src="${Phoebe.img(look)}" alt="" draggable="false">`;

    const wrap = h('div', 'phoebephone-wrap', `
      <div class="phoebephone-phone" data-mode="idle" data-ctrl="dial">
        <div class="phoebephone-screen">
          <div class="phoebephone-status" aria-hidden="true"><b class="phoebephone-clock"></b><span class="phoebephone-notch"></span><span class="phoebephone-sig"><i></i><i></i><i></i><i></i><span class="phoebephone-batt"></span></span></div>
          <div class="phoebephone-main">
            <div class="phoebephone-view">
              <div class="phoebephone-layer phoebephone-home">
                <button type="button" class="phoebephone-contact" data-act="dial" aria-label="Phoebe">
                  <span class="phoebephone-contact-pic"><span class="phoebephone-face phoebephone-contact-face phoebe-anim">${face()}</span><span class="phoebephone-badge">${PHONE_SVG}</span></span>
                  <span class="phoebephone-label"></span>
                </button>
              </div>
              <div class="phoebephone-layer phoebephone-ring">
                <div class="phoebephone-name">Phoebe</div>
                <div class="phoebephone-sub"></div>
                <button type="button" class="phoebephone-caller phoebe-anim" aria-label="Phoebe"><span class="phoebephone-face phoebe-anim">${face()}</span></button>
              </div>
              <div class="phoebephone-layer phoebephone-video">
                <button type="button" class="phoebephone-her phoebe-anim" aria-label="Phoebe">
                  <span class="phoebephone-her-in phoebe-anim"><span class="phoebephone-her-sq phoebe-anim">
                    ${face()}<span class="phoebephone-cheek phoebephone-cheek-l"></span><span class="phoebephone-cheek phoebephone-cheek-r"></span>
                  </span></span>
                </button>
                <div class="phoebephone-top" aria-hidden="true"><b>Phoebe</b><span class="phoebephone-timer">0:00</span></div>
                <div class="phoebephone-self" aria-hidden="true"><span class="phoebephone-self-e phoebe-anim">${SELF}</span></div>
                <div class="phoebephone-dark" aria-hidden="true"><span class="phoebe-anim">🙈</span></div>
              </div>
              <div class="phoebephone-layer phoebephone-end" aria-hidden="true">
                <span class="phoebephone-heart phoebe-anim">💗</span><b>Phoebe</b>
              </div>
              <div class="phoebephone-fx" aria-hidden="true"></div>
            </div>
            <div class="phoebephone-ctrl">
              <button type="button" class="phoebephone-btn phoebephone-green phoebephone-dialbtn phoebe-anim" data-act="dial" aria-label="Phoebe">${PHONE_SVG}</button>
              <button type="button" class="phoebephone-btn phoebephone-green phoebephone-answer phoebe-anim" data-act="answer" aria-label="Phoebe">${PHONE_SVG}</button>
              <button type="button" class="phoebephone-actbtn phoebe-anim" data-act="" aria-label="Phoebe"><span></span></button>
              <button type="button" class="phoebephone-btn phoebephone-red phoebephone-hang phoebe-anim" data-act="hang" aria-label="Phoebe">${PHONE_SVG}</button>
            </div>
          </div>
        </div>
      </div>`);
    ctx.stage.appendChild(wrap);

    const $ = s => wrap.querySelector(s);
    const phone = $('.phoebephone-phone');
    const view = $('.phoebephone-view');
    const fxLayer = $('.phoebephone-fx');
    const her = $('.phoebephone-her');
    const herIn = $('.phoebephone-her-in');
    const herSq = $('.phoebephone-her-sq');
    const herImg = herSq.querySelector('img');
    const caller = $('.phoebephone-caller');
    const contactFace = $('.phoebephone-contact-face');
    const selfE = $('.phoebephone-self-e');
    const dark = $('.phoebephone-dark');
    const heart = $('.phoebephone-heart');
    const actBtn = $('.phoebephone-actbtn');
    const answerBtn = $('.phoebephone-answer');
    const hangBtn = $('.phoebephone-hang');
    const subEl = $('.phoebephone-sub');
    const timerEl = $('.phoebephone-timer');
    const labelEl = $('.phoebephone-label');
    const clockEl = $('.phoebephone-clock');

    const showClock = () => { const d = new Date(); clockEl.textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
    showClock();
    clockIv = setInterval(showClock, 20000);

    // (re)start a one-shot CSS animation class, even when it is still running; it removes itself when done
    function replay(el, cls) {
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
      const end = e => {
        if (e.target !== el || e.pseudoElement) return;
        el.removeEventListener('animationend', end);
        el.classList.remove(cls);
      };
      el.addEventListener('animationend', end);
    }
    function setLook(lk) { look = lk; wrap.querySelectorAll('.phoebephone-face img, .phoebephone-her-sq img').forEach(i => { i.src = Phoebe.img(lk); }); }
    function setMode(m) { phone.dataset.mode = m; }
    function setCtrl(c) { phone.dataset.ctrl = c; wrap.querySelectorAll('.phoebephone-glow').forEach(b => b.classList.remove('phoebephone-glow')); }

    /* ---------- words: she bobs while a sentence or her chubi plays ---------- */
    let talking = 0;
    async function talk(...parts) {
      talking++;
      herIn.classList.add('phoebephone-talking');
      caller.classList.add('phoebephone-talking');
      try { return await ctx.speak(...parts); }
      finally {
        talking = Math.max(0, talking - 1);
        if (!talking) { herIn.classList.remove('phoebephone-talking'); caller.classList.remove('phoebephone-talking'); }
      }
    }
    const chubi = (o = {}) => () => Phoebe.say(o);
    let sayNow = () => {};          // what the 🔊 button repeats
    function say(text, extra) { ctx.prompt(text); sayNow = () => { ctx.prompt(text); talk(text, ...(extra ? [200, extra] : [])); }; }
    ctx.onRepeat(() => sayNow());

    /* ---------- waiting for one of the big buttons ---------- */
    let want = null;
    function waitAct(acts, ms) {
      return new Promise(res => {
        const w = { acts: new Set(acts), res };
        want = w;
        if (ms) later(() => { if (want === w) { want = null; res('timeout'); } }, ms);
      });
    }
    function press(a, el) {
      if (el) replay(el, 'phoebephone-press');
      if (!want || !want.acts.has(a)) { Sound.tap(); return; }
      const w = want; want = null;
      Sound.pop(3);
      w.res(a);
    }

    /* ---------- little effects inside the screen ---------- */
    const vr = () => view.getBoundingClientRect();
    // a point on Phoebe's picture (fractions of the 500x500 image) in screen-view pixels
    function herAt(fx, fy) {
      const r = herImg.getBoundingClientRect(), v = vr();
      return { x: r.left - v.left + fx * r.width, y: r.top - v.top + fy * r.height };
    }
    function spawn(emoji, x, y, cls = '') {
      const s = h('span', 'phoebephone-fxe ' + cls, emoji);
      s.style.left = x + 'px'; s.style.top = y + 'px';
      fxLayer.appendChild(s);
      return s;
    }
    function floatUp(emoji, x, y, ms = 1300) {
      const s = spawn(emoji, x, y);
      if (reduced()) { later(() => s.remove(), 500); return; }
      const dx = Math.round(Math.random() * 90 - 45), up = Math.round(vr().height * (0.3 + Math.random() * 0.25));
      const a = s.animate([
        { transform: 'scale(.4)', opacity: 1 },
        { transform: `translate(${Math.round(dx * 0.5)}px, ${-Math.round(up * 0.4)}px) scale(1.15)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx}px, ${-up}px) scale(1)`, opacity: 0 }
      ], { duration: ms, easing: 'ease-out' });
      a.onfinish = () => s.remove();
    }
    function fly(emoji, from, to, ms, cls = '') {
      return new Promise(res => {
        const s = spawn(emoji, to.x, to.y, cls);
        if (reduced()) { later(() => { s.remove(); res(); }, 250); return; }
        const a = s.animate([
          { transform: `translate(${Math.round(from.x - to.x)}px, ${Math.round(from.y - to.y)}px) scale(1.3) rotate(-20deg)` },
          { transform: 'scale(.8) rotate(15deg)' }
        ], { duration: ms, easing: 'cubic-bezier(.35,.1,.4,1)', fill: 'forwards' });
        a.onfinish = () => { s.remove(); res(); };
      });
    }
    const selfAt = () => { const r = selfE.getBoundingClientRect(), v = vr(); return { x: r.left - v.left + r.width / 2, y: r.top - v.top + r.height / 2 }; };
    // his own little picture shows what he does for a moment
    function selfShow(e, ms = 2600) {
      selfE.textContent = e;
      replay(selfE, 'phoebephone-selfpop');
      later(() => { if (selfE.textContent === e) selfE.textContent = SELF; }, ms);
    }
    function sparkleAround(n = 6, list = ['💗', '✨', '💖', '⭐']) {
      for (let i = 0; i < n; i++) later(() => { const p = herAt(0.3 + Math.random() * 0.4, 0.45 + Math.random() * 0.3); floatUp(pick(list), p.x, p.y); }, i * 140);
    }

    /* ---------- tapping Phoebe: squish + a short chubi ---------- */
    function tapHer(x, y) {
      if (phone.dataset.mode !== 'call') return;
      replay(herSq, 'phoebephone-squish');
      const v = vr();
      floatUp(pick(['💗', '💖', '✨', '🍅']), x - v.left, y - v.top, 1100);
      if (talking) Sound.pop(5); else Phoebe.say({ short: true });
    }
    function tapCaller() {
      replay(caller.firstElementChild, 'phoebephone-squish');
      if (phone.dataset.mode === 'ring') {
        answerBtn.classList.add('phoebephone-glow');
        if (!talking) Phoebe.say({ short: true });
      } else Sound.pop(2);
    }

    wrap.addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-act]');
      if (b) { e.preventDefault(); press(b.dataset.act, b.classList.contains('phoebephone-contact') ? contactFace : b); return; }
      if (e.target.closest('.phoebephone-her')) { e.preventDefault(); tapHer(e.clientX, e.clientY); return; }
      if (e.target.closest('.phoebephone-caller')) { e.preventDefault(); tapCaller(); }
    });
    // keyboard (Enter / Space)
    wrap.addEventListener('click', e => {
      if (e.detail !== 0) return;
      const b = e.target.closest('[data-act]');
      if (b) press(b.dataset.act, b);
      else if (e.target.closest('.phoebephone-her')) { const r = her.getBoundingClientRect(); tapHer(r.left + r.width / 2, r.top + r.height / 2); }
      else if (e.target.closest('.phoebephone-caller')) tapCaller();
    });

    /* ---------- ringing ---------- */
    let ringing = false, ringQuiet = false;
    function ringTick() {
      if (!ringing || !ctx.alive()) return;
      if (!ringQuiet) RING.forEach(([f, t]) => later(() => { if (ringing && !ringQuiet) Sound.note(f, 0.16); }, t));
      later(ringTick, RING_MS);
    }

    async function idle(ms, sayIt) {
      setMode('idle'); setCtrl('dial');
      labelEl.textContent = T[ctx.L].call;
      say(T[ctx.L].call);
      if (sayIt) talk(T[ctx.L].call);
      return waitAct(['dial'], ms);
    }

    async function ring() {
      setMode('ring'); setCtrl('answer');
      subEl.textContent = T[ctx.L].ringing;
      say(T[ctx.L].ringing, chubi({ short: true }));
      phone.classList.add('phoebephone-ringing');
      ringing = true; ringQuiet = false;
      ringTick();
      const p = waitAct(['answer']);
      let done = false;
      p.then(() => { done = true; });
      // after the first ring: "Phoebe belt!" (the tune pauses for the words), later a gentle hint
      (async () => {
        await ctx.wait(1500);
        let n = 0;
        while (!done) {
          ringQuiet = true;
          await talk(n % 2 ? T[ctx.L].answer : T[ctx.L].ringing, 200, chubi({ short: true }));
          ringQuiet = false;
          if (done) break;
          if (n >= 1) answerBtn.classList.add('phoebephone-glow');
          n++;
          await ctx.wait(5200);
        }
      })();
      await p;
      ringing = false; ringQuiet = false;
      phone.classList.remove('phoebephone-ringing');
      Sound.ding(4);
    }

    async function dial() {
      setMode('dial'); setCtrl('');
      subEl.textContent = T[ctx.L].calling;
      say(T[ctx.L].calling);
      caller.classList.add('phoebephone-pulse');
      Sound.whoosh();
      await talk(T[ctx.L].calling);
      for (let i = 0; i < 2; i++) {
        Sound.note(440, 0.7);
        await ctx.wait(1250);
      }
      caller.classList.remove('phoebephone-pulse');
      Sound.ding(4);
    }

    /* ---------- the video call ---------- */
    let secs = 0;
    function startTimer() {
      secs = 0; timerEl.textContent = '0:00';
      clearInterval(timerIv);
      timerIv = setInterval(() => { secs++; timerEl.textContent = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'); }, 1000);
    }

    const REACT = {
      async wave() {
        selfShow('👋');
        Sound.whoosh();
        her.classList.add('phoebephone-wave');
        const p = herAt(0.8, 0.58);
        const hand = spawn('👋', Math.min(p.x, vr().width - 30), p.y, 'phoebephone-hand phoebe-anim');
        sparkleAround(7);
        await ctx.wait(500);
        await talk(T[ctx.L].react.wave, 150, chubi({ short: true }));
        await ctx.wait(500);
        hand.remove();
        her.classList.remove('phoebephone-wave');
      },
      async kiss() {
        selfShow('😘');
        const from = selfAt();
        for (let i = 0; i < 9; i++) {
          later(() => {
            const to = herAt(0.36 + Math.random() * 0.28, 0.55 + Math.random() * 0.22);
            Sound.pop(i);
            fly(pick(['💗', '💖', '💕', '💋']), from, to, 650).then(() => { if (Math.random() < 0.6) floatUp('✨', to.x, to.y, 800); });
          }, i * 120);
        }
        await ctx.wait(1500);
        herSq.classList.add('phoebephone-blush');
        replay(herSq, 'phoebephone-squish');
        Sound.sparkle();
        sparkleAround(5, ['💗', '💕']);
        await talk(T[ctx.L].react.kiss, 150, chubi({ short: true }));
        later(() => herSq.classList.remove('phoebephone-blush'), 2200);
      },
      async tomato() {
        selfShow('🍅', 1200);
        Sound.whoosh();
        const mouth = herAt(0.5, 0.73);
        await fly('🍅', selfAt(), mouth, 800, 'phoebephone-big');
        for (let i = 0; i < 3; i++) {
          Sound.munch();
          replay(herSq, 'phoebephone-munch');
          const m = herAt(0.5, 0.73);
          floatUp(i === 2 ? '💗' : '🍅', m.x + (i - 1) * 30, m.y, 900);
          await ctx.wait(420);
        }
        await talk(T[ctx.L].react.tomato, 150, chubi());
      },
      async sing() {
        selfShow('🎤', 3600);
        for (let i = 0; i < TWINKLE.length; i++) {
          const last = i === TWINKLE.length - 1;
          Sound.note(TWINKLE[i], last ? 0.8 : 0.32);
          replay(herIn, 'phoebephone-bob');
          const p = herAt(Math.random() < 0.5 ? 0.25 : 0.75, 0.5 + Math.random() * 0.2);
          floatUp(pick(['🎵', '🎶']), p.x, p.y, 1400);
          await ctx.wait(last ? 800 : 380);
        }
        await talk(T[ctx.L].react.sing, 150, chubi({ long: true }));
      },
      async peek() {
        selfShow('🙈', 2400);
        Sound.whoosh();
        dark.classList.add('on');
        await ctx.wait(1500);
        Sound.pop(6);
        dark.classList.remove('on');
        replay(her, 'phoebephone-popback');
        sparkleAround(6, ['✨', '⭐', '💗']);
        await talk(T[ctx.L].react.peek, 150, chubi({ short: true }));
      },
      async dance() {
        selfShow('💃', 3400);
        her.classList.add('phoebephone-dance');
        selfE.classList.add('phoebephone-dance-self');
        const BASS = [262, 392, 330, 392];
        for (let i = 0; i < 8; i++) {
          Sound.note(BASS[i % 4], 0.16);
          if (i % 2) later(() => Sound.note(784, 0.1), 165);
          if (i % 2 === 0) { const p = herAt(i % 4 ? 0.8 : 0.2, 0.5); floatUp(pick(['🎵', '✨', '⭐', '🎶']), p.x, p.y, 1100); }
          await ctx.wait(330);
        }
        her.classList.remove('phoebephone-dance');
        selfE.classList.remove('phoebephone-dance-self');
        await talk(T[ctx.L].react.dance, 150, chubi({ long: true }));
      }
    };

    async function call() {
      setMode('call'); setCtrl('');
      phone.classList.remove('phoebephone-ringing');
      herSq.classList.remove('phoebephone-blush');
      dark.classList.remove('on');
      selfE.textContent = SELF;
      startTimer();
      replay(her, 'phoebephone-popback');
      await ctx.wait(450);
      say(T[ctx.L].hello, chubi({ short: true }));
      await talk(T[ctx.L].hello, 200, chubi({ short: true }));
      await ctx.wait(300);

      for (const a of shuffle(Object.keys(ACTS)).slice(0, 3)) {
        actBtn.dataset.act = a;
        actBtn.firstElementChild.textContent = ACTS[a];
        setCtrl('act');
        replay(actBtn, 'phoebephone-popin');
        say(T[ctx.L].ask[a]);
        let p = waitAct([a], 9000);
        talk(T[ctx.L].ask[a]);
        while ((await p) === 'timeout') {
          p = waitAct([a], 11000);
          actBtn.classList.add('phoebephone-glow');
          talk(T[ctx.L].ask[a]);
        }
        setCtrl('');
        await REACT[a]();
        await ctx.wait(450);
      }
    }

    async function bye() {
      setMode('call'); setCtrl('hang');
      replay(hangBtn, 'phoebephone-popin');
      say(T[ctx.L].bye, chubi({ long: true }));
      her.classList.add('phoebephone-wave');
      const p = waitAct(['hang']);
      await Promise.race([p, talk(T[ctx.L].bye, 200, chubi({ long: true }))]);
      // he can press the red button, otherwise she hangs up by herself
      const w = want;
      later(() => { if (want === w && w) { want = null; w.res('auto'); } }, 4000);
      await p;
      her.classList.remove('phoebephone-wave');
      clearInterval(timerIv);
      setCtrl('');
      Sound.pop(1);
      setMode('end');
      replay(heart, 'phoebephone-heartin');
      await ctx.wait(350);
      Sound.sparkle();
      ctx.burst(heart, 12);
      ctx.st.rounds++;
      Store.save();
      await ctx.wait(500);
      await Phoebe.reward(ctx);
      await ctx.wait(1300);
    }

    /* ---------- endless: idle → ring (or he calls) → call → bye → heart → … ---------- */
    (async () => {
      let first = true;
      while (ctx.alive()) {
        const how = await idle(first ? 1100 : 6500, !first);
        first = false;
        setLook(pick(LOOKS));
        if (how === 'dial') await dial(); else await ring();
        await call();
        await bye();
        ctx.newRound();                       // mix mode: next call in the next language
      }
    })();
  }
});
})();
