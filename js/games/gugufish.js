/* Fish for Gugu Gaga — a snowy ice world. Gugu Gaga (the penguin girl) is hungry, her belly rumbles.
   Fish leap and bob in the ice hole: tap a fish (or drag it onto her) and it flies into her mouth:
   munch, "gugu gaga!", a happy flap and hearts. Phoebe sits on an ice block with a tomato and cheers.
   When Gugu is full, Gugu and Phoebe slide together across the ice to Gugu's song.
   Levels: 1 → three fish, one at a time, slowly (bubble with 3 fish to fill)
           2 → "Gugu wants 2 fish!" (1–4): numeral + fish icons; extra fish → "I'm full!" (cute, no fail)
           3 → colours: "Gugu wants the red fish!" (red / yellow / blue); wrong fish swims away with a splash,
               hint glow after 2 wrong. Two colour wishes per round. */
(() => {
  // every sentence of this game (plain strings only — tools/phrases.js collects them for the voice recordings)
  const T = Phoebe.text('gugufish', {
    nl: {
      hungry: 'Gugu Gaga heeft honger! Vang een visje!',
      want: ['', 'Gugu Gaga wil één visje!', 'Gugu Gaga wil twee visjes!', 'Gugu Gaga wil drie visjes!', 'Gugu Gaga wil vier visjes!'],
      wantColor: { red: 'Gugu Gaga wil de rode vis!', yellow: 'Gugu Gaga wil de gele vis!', blue: 'Gugu Gaga wil de blauwe vis!' },
      where: { red: 'Waar is de rode vis?', yellow: 'Waar is de gele vis?', blue: 'Waar is de blauwe vis?' },
      yes: { red: 'Ja! De rode vis!', yellow: 'Ja! De gele vis!', blue: 'Ja! De blauwe vis!' },
      full: 'Mmm! Gugu Gaga zit vol!',
      tooMuch: 'Ik zit vol! Gugu gaga!',
      slide: 'Wiee! Glijden over het ijs!'
    },
    pl: {
      hungry: 'Gugu Gaga jest głodna! Złap rybkę!',
      want: ['', 'Gugu Gaga chce jedną rybkę!', 'Gugu Gaga chce dwie rybki!', 'Gugu Gaga chce trzy rybki!', 'Gugu Gaga chce cztery rybki!'],
      wantColor: { red: 'Gugu Gaga chce czerwoną rybkę!', yellow: 'Gugu Gaga chce żółtą rybkę!', blue: 'Gugu Gaga chce niebieską rybkę!' },
      where: { red: 'Gdzie jest czerwona rybka?', yellow: 'Gdzie jest żółta rybka?', blue: 'Gdzie jest niebieska rybka?' },
      yes: { red: 'Tak! Czerwona rybka!', yellow: 'Tak! Żółta rybka!', blue: 'Tak! Niebieska rybka!' },
      full: 'Mniam! Gugu Gaga jest najedzona!',
      tooMuch: 'Jestem najedzona! Gugu gaga!',
      slide: 'Hura! Ślizgamy się po lodzie!'
    },
    en: {
      hungry: 'Gugu Gaga is hungry! Catch a fish!',
      want: ['', 'Gugu Gaga wants one fish!', 'Gugu Gaga wants two fish!', 'Gugu Gaga wants three fish!', 'Gugu Gaga wants four fish!'],
      wantColor: { red: 'Gugu Gaga wants the red fish!', yellow: 'Gugu Gaga wants the yellow fish!', blue: 'Gugu Gaga wants the blue fish!' },
      where: { red: 'Where is the red fish?', yellow: 'Where is the yellow fish?', blue: 'Where is the blue fish?' },
      yes: { red: 'Yes! The red fish!', yellow: 'Yes! The yellow fish!', blue: 'Yes! The blue fish!' },
      full: 'Yum! Gugu Gaga is full!',
      tooMuch: "I'm full! Gugu gaga!",
      slide: 'Wheee! Sliding on the ice!'
    }
  });
  GAME_TITLES.gugufish = { nl: 'Visjes voor Gugu Gaga', pl: 'Rybki dla Gugu Gagi', en: 'Fish for Gugu Gaga' };

  /* ---------- pictures ---------- */
  const OL = '#22303f';
  const COLORS = {
    red: ['#ff4d4d', '#d62839'],
    yellow: ['#ffd60a', '#f29e00'],
    blue: ['#4d96ff', '#2463c9'],
    orange: ['#ff9f1c', '#e07000'],
    pink: ['#ff8fc7', '#e0569b'],
    green: ['#5bd17a', '#2e9e50']
  };
  const MAIN = ['red', 'yellow', 'blue'];
  const FUN = ['orange', 'pink', 'green', 'blue', 'red', 'yellow'];
  const FINS = 'M84 40 L114 16 Q106 40 114 64 Z';
  const BODY = 'M8 42 C14 18 40 10 60 12 C80 14 92 28 94 40 C92 54 80 68 60 70 C38 72 14 64 8 42 Z';
  // a round cartoon fish facing left
  const FISH = c => {
    const [c1, c2] = COLORS[c];
    return `<svg class="gugufish-svg" viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><g stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path d="${FINS}" fill="${c2}"/>
      <path d="M44 14 Q58 -2 74 16 Z" fill="${c2}"/>
      <path d="M46 66 Q54 79 64 68 Z" fill="${c2}"/>
      <path d="${BODY}" fill="${c1}"/>
      <path d="M18 52 C34 66 66 68 84 54 C74 66 60 70 46 70 C34 70 22 64 18 52 Z" fill="#fff" opacity=".28" stroke="none"/>
      <ellipse cx="44" cy="26" rx="12" ry="5" fill="#fff" opacity=".45" stroke="none" transform="rotate(-12 44 26)"/>
      <path d="M68 26 Q76 41 68 56" fill="none" stroke-width="2.5"/>
      <circle cx="28" cy="34" r="8.5" fill="#fff"/><circle cx="25.5" cy="34.5" r="4.4" fill="${OL}" stroke="none"/><circle cx="24" cy="32.6" r="1.5" fill="#fff" stroke="none"/>
      <path d="M13 47 Q18 52 24 48" fill="none"/>
      <ellipse cx="36" cy="46" rx="4" ry="2.6" fill="#ff7aa8" opacity=".55" stroke="none"/>
    </g></svg>`;
  };
  // empty place in the bubble: a dashed fish outline (tinted when Gugu wants a colour)
  const OUTLINE = c => `<svg class="gugufish-svg" viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><g fill="${c ? COLORS[c][0] : '#9fc6dd'}" fill-opacity="${c ? '.3' : '.18'}" stroke="${c ? COLORS[c][1] : '#7aa9c6'}" stroke-width="4" stroke-dasharray="7 6" stroke-linejoin="round" stroke-linecap="round"><path d="${FINS}"/><path d="${BODY}"/></g></svg>`;
  const HEART = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z" fill="#ff5d8f" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/></svg>`;

  App.register({
    id: 'gugufish',
    color: '#4cc9f0',
    maxLevel: 3,
    icon: () => Friends.tile('gugu', 'happy', '🐟'),
    start(ctx) {
      Phoebe.preload();
      Friends.preload('gugu');
      const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const POS = [18, 50, 82];                 // fish places over the ice hole (% from the left)
      const live = new Set();                   // flying fish, hearts, drops on document.body
      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (ctx.alive()) fn(); }, ms); timers.add(t); return t; };
      let songOn = false, lastN = 0, lastLook = null, roundNo = 0, flapT = null;
      ctx.cleanup(() => {
        clearInterval(flapT);
        timers.forEach(clearTimeout); timers.clear();
        live.forEach(el => el.remove()); live.clear();
        if (songOn) Friends.say('gugu', { clip: 'gugu', vol: 0 });   // a silent solo clip stops the song
      });

      // restart a CSS animation (also when it is still running); other animation classes go off so this one wins
      const ANIMS = ['gf-squish', 'gf-chew', 'gf-flap', 'gf-rumbling', 'gf-no', 'gf-rub', 'gf-hop', 'gf-look'];
      const restart = (el, c) => { el.classList.remove(c, ...ANIMS); void el.offsetWidth; el.classList.add(c); };
      const squareOf = r => {
        const s = Math.min(r.width, r.height);
        return { left: r.left + (r.width - s) / 2, top: r.top + (r.height - s) / 2, width: s, height: s };
      };
      const track = (el, ms) => { document.body.appendChild(el); live.add(el); setTimeout(() => { el.remove(); live.delete(el); }, ms); };

      // something flies from one rect to another in an arc; resolves when it lands
      function fly(html, from, to, { dur = 520, shrink = 1, fade = false } = {}) {
        return new Promise(res => {
          if (still() || !from.width) { res(); return; }
          const g = h('div', 'gugufish-fly', html);
          Object.assign(g.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
          document.body.appendChild(g);
          live.add(g);
          const dx = to.left + to.width / 2 - from.left - from.width / 2;
          const dy = to.top + to.height / 2 - from.top - from.height / 2;
          const lift = Math.min(160, Math.abs(dx) * 0.25 + 70);
          const a = g.animate([
            { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
            { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - lift}px) rotate(${dx > 0 ? 200 : -200}deg) scale(${(1 + shrink) / 2})`, opacity: 1, offset: 0.55 },
            { transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? 360 : -360}deg) scale(${shrink})`, opacity: fade ? 0 : 1 }
          ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
          a.onfinish = () => { g.remove(); live.delete(g); res(); };
        });
      }

      function hearts(rect, n = 4) {
        if (still()) return;
        for (let i = 0; i < n; i++) {
          const s = h('div', 'gugufish-heart phoebe-anim', i % 3 === 2 ? '<b>✨</b>' : HEART);
          s.style.left = (rect.left + rect.width * (0.3 + Math.random() * 0.4)) + 'px';
          s.style.top = (rect.top + rect.height * 0.4) + 'px';
          s.style.setProperty('--dx', (rand(140) - 70) + 'px');
          s.style.animationDelay = (i * 120) + 'ms';
          track(s, 1800 + i * 120);
        }
      }

      // water drops jump up from a point (splash)
      function splash(x, y, n = 6) {
        if (still()) return;
        for (let i = 0; i < n; i++) {
          const d = h('div', 'gugufish-drop', '💧');
          d.style.left = x + 'px'; d.style.top = y + 'px';
          document.body.appendChild(d); live.add(d);
          const ang = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.2;
          const dist = 50 + Math.random() * 50;
          const a = d.animate([
            { transform: 'translate(-50%, -50%) scale(.5)', opacity: 1 },
            { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1)`, opacity: 1, offset: 0.55 },
            { transform: `translate(calc(-50% + ${Math.cos(ang) * dist * 1.3}px), calc(-50% + ${Math.sin(ang) * dist * 0.4 + 30}px)) scale(.7)`, opacity: 0 }
          ], { duration: 650, easing: 'ease-out', fill: 'forwards' });
          a.onfinish = () => { d.remove(); live.delete(d); };
        }
      }

      function round() {
        timers.forEach(clearTimeout); timers.clear();
        ctx.stage.innerHTML = '';
        const L = ctx.newRound();
        roundNo++;
        const lvl = Math.min(Math.max(ctx.level, 1), 3);
        const look = pick(['santa', 'santa', 'hat', 'plain'].filter(l => l !== lastLook));
        lastLook = look;

        // what Gugu wants this round
        let n = 3, seq = null;
        if (lvl === 2) {
          n = randInt(1, 4);
          if (n === lastN || (n === 1 && Math.random() < 0.5)) n = randInt(2, 4);
          lastN = n;
        } else if (lvl === 3) {
          seq = sample(MAIN, 2);
          n = 2;
        }
        const target = () => (seq ? seq[Math.min(eaten, n - 1)] : null);
        const request = () => (lvl === 1 ? T[L].hungry : lvl === 2 ? T[L].want[n] : T[L].wantColor[target()]);

        const flakes = Array.from({ length: 16 }, () =>
          `<i class="gf-flake phoebe-anim" style="left:${rand(100)}%;--d:${(6 + Math.random() * 6).toFixed(1)}s;--dl:-${(Math.random() * 12).toFixed(1)}s;--s:${(0.6 + Math.random() * 0.9).toFixed(2)};--x:${rand(60) - 30}px">❄</i>`).join('');
        const scene = h('div', 'gf-scene', `
          <div class="gf-snow" aria-hidden="true">${flakes}</div>
          <div class="gf-ice" aria-hidden="true"></div>
          <div class="gf-bubble lvl${lvl}" aria-hidden="true">
            ${lvl === 2 ? `<b class="gf-num">${n}</b>` : ''}
            <div class="gf-slots">${Array.from({ length: n }, (_, i) => `<span class="gf-slot">${OUTLINE(seq ? seq[i] : null)}</span>`).join('')}</div>
          </div>
          <div class="gf-gugu-spot">
            <button type="button" class="gf-gugu" aria-label="Gugu Gaga">
              <span class="gf-gugu-body phoebe-anim">${Friends.pic('gugu', 'walk', 'gf-gugu-img')}<span class="gf-rumble phoebe-anim">〰️</span></span>
            </button>
          </div>
          <div class="gf-phoebe-spot">
            <button type="button" class="gf-phoebe" aria-label="Phoebe">
              <span class="gf-phoebe-body phoebe-anim"><img class="gf-phoebe-img" src="${Phoebe.img(look)}" alt="" draggable="false"><span class="gf-tomato phoebe-anim">🍅</span></span>
            </button>
            <div class="gf-block"></div>
          </div>
          <div class="gf-pond">
            <div class="gf-hole" aria-hidden="true"><i></i><i></i></div>
            <div class="gf-lane"></div>
          </div>`);
        ctx.stage.appendChild(scene);
        const guguBtn = scene.querySelector('.gf-gugu'), guguBody = scene.querySelector('.gf-gugu-body');
        const guguImg = scene.querySelector('.gf-gugu-img');
        const phoebeBtn = scene.querySelector('.gf-phoebe'), phoebeBody = scene.querySelector('.gf-phoebe-body');
        const tomato = scene.querySelector('.gf-tomato');
        const lane = scene.querySelector('.gf-lane');
        const bubble = scene.querySelector('.gf-bubble');
        const slots = [...scene.querySelectorAll('.gf-slot')];

        let eaten = 0, busy = false, full = false, done = false, firstTry = true, wrongNow = 0;
        let idleT = null, tooPending = null;
        const fishes = [];

        const setPose = p => { guguImg.src = Friends.img('gugu', p); };
        const markNext = () => slots.forEach((s, i) => s.classList.toggle('gf-next', i === eaten && !full));
        markNext();

        // flapping: arms up / down a few times while she wiggles
        function flap(times = 6) {
          clearInterval(flapT);
          restart(guguBody, 'gf-flap');
          let k = 0;
          setPose('happy');
          flapT = setInterval(() => {
            if (!ctx.alive()) { clearInterval(flapT); return; }
            k++;
            setPose(k % 2 ? 'walk' : 'happy');
            if (k >= times) { clearInterval(flapT); setPose('happy'); }
          }, 170);
        }

        function phoebeCheer(voice) {
          restart(phoebeBody, 'gf-hop');
          restart(tomato, 'gf-wave');
          return voice ? Phoebe.say({ short: true }) : 0;
        }

        // her belly rumbles: wobble + squiggles + a low grumble
        function rumble() {
          restart(guguBody, 'gf-rumbling');
          Sound.note(82, 0.28);
          later(() => Sound.note(69, 0.34), 300);
          return 0.75;
        }

        function mouthRect() {
          const r = guguImg.getBoundingClientRect();
          const s = r.width * 0.16;
          return { left: r.left + r.width * 0.49 - s / 2, top: r.top + r.height * 0.465 - s / 2, width: s, height: s };
        }

        function clearHints() { fishes.forEach(f => f.el.classList.remove('gf-hint')); }
        function armIdle() {
          clearTimeout(idleT);
          idleT = later(() => {
            if (busy || full || done) { armIdle(); return; }
            const ready = fishes.filter(f => f.state === 'ready');
            const t = target();
            const pickF = t ? ready.find(f => f.color === t) : pick(ready);
            if (pickF) pickF.el.classList.add('gf-hint');
            restart(guguBody, 'gf-rumbling');
            ctx.speak(request());
            armIdle();
          }, 9000);
        }

        /* ---------- fish ---------- */
        function spawn(pos, color, delay = 0) {
          const f = { color, pos, state: 'hidden', el: null };
          const el = h('button', 'gf-fish' + (Math.random() < 0.5 ? ' gf-flip' : ''), `<span class="gf-swim phoebe-anim"><span class="gf-bob phoebe-anim">${FISH(color)}</span></span>`);
          el.type = 'button';
          el.setAttribute('aria-label', 'fish');
          el.style.left = POS[pos] + '%';
          el.style.setProperty('--sw', (lvl === 1 ? 0 : 1) + '');
          el.querySelector('.gf-swim').style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
          el.querySelector('.gf-bob').style.animationDelay = (-Math.random() * 2).toFixed(2) + 's';
          el.style.visibility = 'hidden';
          f.el = el;
          lane.appendChild(el);
          fishes.push(f);
          bindFish(f);
          later(() => emerge(f), delay);
          return f;
        }

        function emerge(f) {
          if (done || !f.el.isConnected) return;
          f.el.style.visibility = '';
          Sound.bubble();
          const slow = lvl === 1 ? 1200 : 750;
          if (!still()) {
            f.el.animate([
              { transform: 'translate(-50%, 70%) scale(.3) rotate(30deg)', opacity: 0 },
              { transform: 'translate(-50%, -55%) scale(1.05) rotate(-18deg)', opacity: 1, offset: 0.55 },
              { transform: 'translate(-50%, 0) scale(1) rotate(0deg)', opacity: 1 }
            ], { duration: slow, easing: 'ease-out' });
            later(() => { if (f.el.isConnected) { const q = f.el.getBoundingClientRect(); splash(q.left + q.width / 2, q.bottom - q.height * 0.15, 4); } }, 60);
          }
          later(() => { if (f.state === 'hidden') f.state = 'ready'; }, still() ? 0 : slow * 0.5);
        }

        // fish goes back into the water (sideways for "not this one", straight down at the end)
        function dive(f, away) {
          f.state = 'away';
          f.el.classList.remove('gf-hint');
          const r = f.el.getBoundingClientRect();
          splash(r.left + r.width / 2, r.bottom - r.height * 0.2, away ? 7 : 4);
          if (still()) { f.el.style.visibility = 'hidden'; return Promise.resolve(); }
          const side = f.el.classList.contains('gf-flip') ? 1 : -1;     // swims the way it looks
          const a = f.el.animate([
            { transform: 'translate(-50%, 0) rotate(0deg)', opacity: 1 },
            { transform: `translate(calc(-50% + ${side * (away ? 30 : 0)}%), -45%) rotate(${side * 25}deg)`, opacity: 1, offset: 0.35 },
            { transform: `translate(calc(-50% + ${side * (away ? 70 : 0)}%), 80%) rotate(${side * 70}deg) scale(.4)`, opacity: 0 }
          ], { duration: away ? 750 : 500, easing: 'ease-in', fill: 'forwards' });
          return new Promise(res => { a.onfinish = () => { f.el.style.visibility = 'hidden'; a.cancel(); res(); }; });
        }

        function wiggle(f) { restart(f.el, 'gf-wiggle'); Sound.tap(); }

        function removeFish(f) {
          f.state = 'gone';
          const i = fishes.indexOf(f);
          if (i >= 0) fishes.splice(i, 1);
          f.el.remove();
        }

        // tap or drag a fish; from = where the fish is now (the drag ghost)
        function catchFish(f, from) {
          if (done || f.state !== 'ready') return;
          if (full) { tooMuch(f); return; }
          if (busy) { wiggle(f); return; }
          if (lvl === 3 && f.color !== target()) { wrongFish(f); return; }
          eat(f, from);
        }

        async function eat(f, from) {
          busy = true;
          clearTimeout(idleT);
          clearHints();
          wrongNow = 0;
          const r = from || squareOf(f.el.getBoundingClientRect());
          const color = f.color, pos = f.pos;
          removeFish(f);
          Sound.bubble();
          Sound.whoosh();
          restart(phoebeBody, 'gf-look');
          await fly(FISH(color), r, mouthRect(), { dur: lvl === 1 ? 620 : 520, shrink: 0.35, fade: true });
          if (!ctx.alive()) return;
          // munch!
          setPose('blink');
          restart(guguBody, 'gf-chew');
          Sound.munch();
          const k = eaten++;
          const slot = slots[k];
          slot.innerHTML = FISH(color);
          slot.classList.add('gf-full');
          restart(slot, 'gf-plop');
          Sound.ding(k * 2);
          markNext();
          hearts(guguImg.getBoundingClientRect(), 3);
          await ctx.wait(520);
          flap();
          busy = false;
          if (eaten >= n) { finish(); return; }

          // a new fish comes up
          if (lvl === 1) spawn(randInt(0, 2), pick(FUN.filter(c => c !== color)), 700);
          else spawn(pos, lvl === 3 ? color : pick(FUN), 650);

          const cheer = Math.random() < 0.45;
          const extra = cheer ? [150, () => phoebeCheer(true)] : [];
          if (!cheer) phoebeCheer(false);
          if (lvl === 3) {
            const next = target();
            ctx.prompt(request());
            ctx.speak(T[L].yes[color], 120, () => Friends.say('gugu', { short: true }), ...extra, 250, T[L].wantColor[next]);
          } else {
            ctx.speak(cap(NUMBERS[L][k]) + '!', 120, () => Friends.say('gugu', { short: true }), ...extra);
          }
          armIdle();
        }

        async function wrongFish(f) {
          firstTry = false;
          wrongNow++;
          clearTimeout(idleT);
          const t = target();
          Sound.water(0.5);
          restart(guguBody, 'gf-no');
          dive(f, true).then(() => later(() => { f.state = 'hidden'; emerge(f); }, 900));
          if (wrongNow >= 2) {
            const right = fishes.find(x => x.color === t && x !== f);
            if (right) right.el.classList.add('gf-hint');
          }
          ctx.speak(() => Friends.say('gugu', { clip: 'gugu' }), 100, T[L].where[t]);
          armIdle();
        }

        // she is already full: the fish hops up, bounces off and splashes back; she rubs her belly
        function tooMuch(f) {
          if (tooPending) { wiggle(f); return; }
          setPose('blink');
          restart(guguBody, 'gf-rub');
          hearts(guguImg.getBoundingClientRect(), 2);
          dive(f, false).then(() => later(() => { if (!done) { f.state = 'hidden'; emerge(f); } }, 900));
          Sound.water(0.4);
          tooPending = ctx.speak(T[L].tooMuch, 120, () => Friends.say('gugu', { clip: 'gugugaga' }))
            .then(() => { tooPending = null; if (!done) setPose('happy'); });
        }

        async function finish() {
          full = true;
          markNext();
          clearTimeout(idleT);
          ctx.onRepeat(null);
          clearHints();
          bubble.classList.add('gf-done');
          ctx.prompt(T[L].full);
          await ctx.wait(250);
          Sound.correct();
          ctx.burst(guguBtn, 14);
          flap(8);
          phoebeCheer(false);
          hearts(guguImg.getBoundingClientRect(), 5);
          await ctx.speak(T[L].full, 150, () => Friends.say('gugu', { clip: 'gugugaga' }), 150, () => phoebeCheer(true));
          // a moment to feed her more (she says "I'm full!")
          await ctx.wait(1300);
          while (tooPending) await tooPending;
          done = true;
          await Promise.all(fishes.filter(f => f.state !== 'away' && f.el.style.visibility !== 'hidden').map(f => dive(f, false)));
          await slide();
          if (!ctx.alive()) return;
          await ctx.result(firstTry);
          await Phoebe.reward(ctx);
          await ctx.wait(300);
          round();
        }

        // Gugu and Phoebe slide together across the ice to Gugu's song
        async function slide() {
          ctx.prompt(T[L].slide);
          await ctx.speak(T[L].slide);
          const sr = scene.getBoundingClientRect();
          const gr = guguBtn.getBoundingClientRect();
          const pair = h('div', 'gf-slide', `
            <span class="gf-trail"></span>
            <span class="gf-slide-phoebe"><img src="${Phoebe.img(look)}" alt="" draggable="false"><b>🍅</b></span>
            <span class="gf-slide-gugu">${Friends.pic('gugu', 'happy')}</span>`);
          pair.style.setProperty('--gh', Math.max(90, gr.height * 0.8) + 'px');
          scene.appendChild(pair);
          scene.classList.add('gf-sliding');
          songOn = true;
          Friends.say('gugu', { clip: 'song' });
          const dur = 3300;
          if (still()) {
            pair.style.left = '50%'; pair.style.transform = 'translateX(-50%)';
            await ctx.wait(2200);
          } else {
            const pw = pair.getBoundingClientRect().width;
            const a = pair.animate([
              { transform: `translateX(${-pw - 20}px) translateY(0)` },
              { transform: `translateX(${sr.width * 0.25 - pw / 2}px) translateY(-6%)`, offset: 0.3 },
              { transform: `translateX(${sr.width * 0.55 - pw / 2}px) translateY(3%)`, offset: 0.6 },
              { transform: `translateX(${sr.width + 20}px) translateY(0)` }
            ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
            // sparkles and snow puffs behind them
            const sp = setInterval(() => {
              if (!ctx.alive() || !pair.isConnected) { clearInterval(sp); return; }
              const r = pair.getBoundingClientRect();
              const s = h('div', 'gugufish-heart phoebe-anim', `<b>${pick(['✨', '❄️', '✨', '💗'])}</b>`);
              s.style.left = (r.left + r.width * 0.1) + 'px';
              s.style.top = (r.bottom - r.height * 0.15) + 'px';
              s.style.setProperty('--dx', (rand(60) - 30) + 'px');
              track(s, 1700);
            }, 140);
            ctx.cleanup(() => clearInterval(sp));
            Sound.whoosh();
            later(() => Sound.whoosh(), dur * 0.55);
            await ctx.wait(dur);
            clearInterval(sp);
            a.cancel();
          }
          // the song stops (silent solo clip) and Phoebe ends it with a happy "chubi~"
          Friends.say('gugu', { clip: 'gugu', vol: 0 });
          songOn = false;
          await ctx.wait(Phoebe.say({ short: true }) * 1000 * 0.6);
          pair.remove();
          scene.classList.remove('gf-sliding');
          restart(guguBody, 'gf-flap');
          restart(phoebeBody, 'gf-hop');
        }

        /* ---------- input ---------- */
        function bindFish(f) {
          const el = f.el;
          let pid = null, sx = 0, sy = 0, ghost = null, gw = 0;
          const over = (x, y) => ctx.inZone(guguBtn, x, y);
          el.addEventListener('pointerdown', e => {
            if (pid !== null) return;
            e.preventDefault();
            pid = e.pointerId; sx = e.clientX; sy = e.clientY;
            try { el.setPointerCapture(pid); } catch (er) { /* ignore */ }
          });
          el.addEventListener('pointermove', e => {
            if (e.pointerId !== pid) return;
            if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) > 14 && f.state === 'ready' && !busy && !done) {
              const r = squareOf(el.getBoundingClientRect());
              gw = r.width;
              ghost = h('div', 'gugufish-fly gf-held', FISH(f.color));
              Object.assign(ghost.style, { width: gw + 'px', height: gw + 'px' });
              document.body.appendChild(ghost); live.add(ghost);
              el.classList.add('gf-ghosted');
              Sound.bubble();
            }
            if (ghost) {
              ghost.style.left = (e.clientX - gw / 2) + 'px';
              ghost.style.top = (e.clientY - gw / 2) + 'px';
              guguBtn.classList.toggle('gf-over', over(e.clientX, e.clientY));
            }
          });
          const up = (e, cancel) => {
            if (e.pointerId !== pid) return;
            pid = null;
            if (!ghost) { if (!cancel) catchFish(f); return; }
            const g = ghost; ghost = null;
            guguBtn.classList.remove('gf-over');
            const r = { left: e.clientX - gw / 2, top: e.clientY - gw / 2, width: gw, height: gw };
            if (!cancel && over(e.clientX, e.clientY) && f.state === 'ready') {
              g.remove(); live.delete(g);
              el.classList.remove('gf-ghosted');
              catchFish(f, r);
              return;
            }
            // not on Gugu: the fish swims back to its place
            const home = squareOf(el.getBoundingClientRect());
            const a = g.animate([{ transform: 'translate(0, 0)' }, { transform: `translate(${home.left - r.left}px, ${home.top - r.top}px)` }], { duration: 300, easing: 'ease-out', fill: 'forwards' });
            a.onfinish = () => { g.remove(); live.delete(g); el.classList.remove('gf-ghosted'); };
          };
          el.addEventListener('pointerup', e => up(e, false));
          el.addEventListener('pointercancel', e => up(e, true));
          el.addEventListener('click', e => { if (e.detail === 0) catchFish(f); });   // keyboard
        }

        guguBtn.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (busy || done) return;
          if (full) { restart(guguBody, 'gf-rub'); Friends.say('gugu', { short: true }); return; }
          restart(guguBody, 'gf-squish');
          Friends.say('gugu', { short: true });
          if (Math.random() < 0.5) later(rumble, 350);
        });
        phoebeBtn.addEventListener('pointerdown', e => {
          e.preventDefault();
          restart(phoebeBody, 'gf-squish');
          restart(tomato, 'gf-wave');
          if (!songOn) Phoebe.say({ short: true, stopSpeech: true });
        });

        /* ---------- start ---------- */
        ctx.prompt(request());
        ctx.onRepeat(() => { ctx.prompt(request()); restart(guguBody, 'gf-rumbling'); ctx.speak(request()); });
        if (lvl === 1) spawn(randInt(0, 2), pick(FUN), 1600);
        else if (lvl === 2) shuffle(FUN).slice(0, 3).forEach((c, i) => spawn(i, c, 900 + i * 350));
        else shuffle(MAIN.slice()).forEach((c, i) => spawn(i, c, 900 + i * 350));
        const intro = roundNo === 1 ? [() => phoebeCheer(true), 200] : [];
        ctx.speak(...intro, () => rumble(), 250, request(), 150, () => Friends.say('gugu', { short: true }));
        armIdle();
      }
      round();
    }
  });
})();
