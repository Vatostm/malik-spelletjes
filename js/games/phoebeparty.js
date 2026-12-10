/* Phoebe's party — a birthday party for Phoebe, in five little steps per round:
   1) candles: tap or drag candles onto the big cake (dashed spots show how many), each one counted aloud;
   2) light them: tap each candle, a flame pops up (the room slowly gets darker, the candles glow);
   3) song: a happy-birthday melody plays, Phoebe bobs, music notes float up, "Hooray! Happy birthday, Phoebe!";
   4) blow them out: tap each flame, whoosh, a little smoke puff (the lights come back on);
   5) present: tap the present three times (it shakes more and more), it opens with confetti and a surprise.
   Phoebe sits behind the cake the whole time and reacts to everything. The balloons can be tapped too.
   No losing: extra candles only wobble, tapping anywhere on the cake lights / blows out the nearest candle.
   Levels: 1–2 candles → 3 candles → 4–5 candles. */
(() => {
  // every sentence of this game (plain strings / arrays / objects of strings — tools/phrases.js collects them)
  const T = Phoebe.text('phoebeparty', {
    nl: {
      hi: ['Phoebe is jarig!', 'Feest voor Phoebe!', 'Hoera, Phoebe is jarig!'],
      place: ['Zet één kaarsje op de taart!', 'Zet twee kaarsjes op de taart!', 'Zet drie kaarsjes op de taart!', 'Zet vier kaarsjes op de taart!', 'Zet vijf kaarsjes op de taart!'],
      placed: ['Goed zo!', 'Wat mooi!', 'Knap gedaan!'],
      light: ['Steek het kaarsje aan!', 'Steek de kaarsjes aan!'],
      lit: 'Oooh, wat mooi!',
      sing: 'We zingen voor Phoebe!',
      hooray: 'Hoera! Gefeliciteerd, Phoebe!',
      blow: ['Blaas het kaarsje uit!', 'Blaas de kaarsjes uit!'],
      out: 'Pfff! Goed geblazen!',
      present: 'Een cadeautje voor Phoebe! Tik erop!',
      inside: 'Wat zit erin?',
      surprise: { balloon: 'Een ballon!', teddy: 'Een teddybeer!', gold: 'Een gouden tomaat!', phoebe: 'Kiekeboe! Nog een Phoebe!' }
    },
    pl: {
      hi: ['Phoebe ma urodziny!', 'Przyjęcie dla Phoebe!', 'Hura, Phoebe ma urodziny!'],
      place: ['Postaw jedną świeczkę na torcie!', 'Postaw dwie świeczki na torcie!', 'Postaw trzy świeczki na torcie!', 'Postaw cztery świeczki na torcie!', 'Postaw pięć świeczek na torcie!'],
      placed: ['Brawo!', 'Jak ładnie!', 'Świetnie!'],
      light: ['Zapal świeczkę!', 'Zapal świeczki!'],
      lit: 'Ooo, jak pięknie!',
      sing: 'Śpiewamy dla Phoebe!',
      hooray: 'Hura! Wszystkiego najlepszego, Phoebe!',
      blow: ['Zdmuchnij świeczkę!', 'Zdmuchnij świeczki!'],
      out: 'Fiuu! Brawo!',
      present: 'Prezent dla Phoebe! Postukaj w niego!',
      inside: 'Co jest w środku?',
      surprise: { balloon: 'Balonik!', teddy: 'Miś!', gold: 'Złoty pomidor!', phoebe: 'A kuku! Jeszcze jedna Phoebe!' }
    },
    en: {
      hi: ['It’s Phoebe’s birthday!', 'A party for Phoebe!', 'Hooray, it’s Phoebe’s birthday!'],
      place: ['Put one candle on the cake!', 'Put two candles on the cake!', 'Put three candles on the cake!', 'Put four candles on the cake!', 'Put five candles on the cake!'],
      placed: ['Well done!', 'So pretty!', 'Great job!'],
      light: ['Light the candle!', 'Light the candles!'],
      lit: 'Oooh, so pretty!',
      sing: 'Let’s sing for Phoebe!',
      hooray: 'Hooray! Happy birthday, Phoebe!',
      blow: ['Blow out the candle!', 'Blow out the candles!'],
      out: 'Whoosh! Well done!',
      present: 'A present for Phoebe! Tap it!',
      inside: 'What’s inside?',
      surprise: { balloon: 'A balloon!', teddy: 'A teddy bear!', gold: 'A golden tomato!', phoebe: 'Peekaboo! Another Phoebe!' }
    }
  });
  GAME_TITLES.phoebeparty = { nl: 'Phoebes feestje', pl: 'Przyjęcie Phoebe', en: 'Phoebe’s party' };

  /* ---------- little pictures ---------- */
  const CANDLE_COLORS = ['#ff5d8f', '#4cc9f0', '#ffd60a', '#62d27c', '#b46cff', '#ff9f1c'];
  const BALLOON_COLORS = ['#ff4d6d', '#ffd60a', '#4cc9f0', '#b46cff', '#62d27c', '#ff9f1c'];
  const FLAG_COLORS = ['#ff4d6d', '#ffd60a', '#4cc9f0', '#62d27c', '#b46cff', '#ff9f1c'];
  const GIFTS = [['#ff4d6d', '#ffd60a'], ['#4cc9f0', '#ff5d8f'], ['#b46cff', '#ffd60a'], ['#62d27c', '#ff4d6d'], ['#ffd60a', '#ff4d6d']];
  const candleHtml = c => `<span class="phoebeparty-candle" style="--c:${c}"><i class="phoebeparty-wick"></i><b class="phoebeparty-flame"></b></span>`;
  const TOMATO = `<svg class="phoebeparty-tom" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g stroke="#22303f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M50 30 C60 22 90 26 93 55 C95 80 75 95 50 95 C25 95 5 80 7 55 C10 26 40 22 50 30 Z" fill="#ff4b3a"/>
    <ellipse cx="30" cy="50" rx="6" ry="11" transform="rotate(22 30 50)" fill="#fff" opacity=".6" stroke="none"/>
    <path d="M50 28 Q50 16 57 10" fill="none" stroke="#3a9a4c" stroke-width="6"/>
    <path d="M50 22 L62 34 L50 31 L38 34 Z M50 22 L66 25 L56 30 Z M50 22 L34 25 L44 30 Z" fill="#45c35c"/>
  </g></svg>`;
  // happy-birthday melody (traditional, public domain): [note, beats]
  const HZ = { G: 392, A: 440, B: 493.88, C: 523.25, D: 587.33 };
  const SONG = [['G', 0.75], ['G', 0.25], ['A', 1], ['G', 1], ['C', 1], ['B', 2], ['G', 0.75], ['G', 0.25], ['A', 1], ['G', 1], ['D', 1], ['C', 2]];
  const BEAT = 420; // ms
  const RANGE = { 1: [1, 2], 2: [3, 3], 3: [4, 5] };
  const SURPRISES = ['balloon', 'teddy', 'gold', 'phoebe'];
  const CONFETTI = ['🎉', '🍅', '⭐', '💗', '✨', '🎈', '💜'];

  // candle spots on the top of the cake (% of the top tier), leaving the middle free for the tomato
  function slotX(n) {
    const a = Math.ceil(n / 2), b = n - a, out = [];
    for (let i = 0; i < a; i++) out.push(6 + (i + 0.5) * 32 / a);
    for (let i = 0; i < b; i++) out.push(62 + (i + 0.5) * 32 / b);
    return out;
  }
  // garland: flags hanging from two swags of string
  function bunting() {
    let flags = '';
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < 6; i++) {
        const t = (i + 0.5) / 6;
        flags += `<span class="pp-flag" style="left:${(s * 50 + t * 50).toFixed(2)}%;--k:${(4 * t * (1 - t)).toFixed(3)};--f:${FLAG_COLORS[(s * 6 + i) % FLAG_COLORS.length]}"></span>`;
      }
    }
    return `<div class="pp-bunting"><svg class="pp-string" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 0 Q25 20 50 0 Q75 20 100 0" fill="none" stroke="#c2185b" stroke-width="1.2" vector-effect="non-scaling-stroke"/></svg>${flags}</div>`;
  }

  App.register({
    id: 'phoebeparty',
    color: '#ff4d6d',
    maxLevel: 3,
    icon: () => `<div class="phoebeparty-icon">${Phoebe.icon('plain')}<svg class="phoebeparty-icon-cake" viewBox="0 0 10 10"><text x="5" y="8.6" font-size="8.4" text-anchor="middle">🎂</text></svg></div>`,
    start(ctx) {
      Phoebe.preload();
      const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const live = new Set(), timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (ctx.alive()) fn(); }, ms); timers.add(t); };
      let idleT = null, tiltT = null, aimNight = () => {};
      ctx.cleanup(() => { clearTimeout(idleT); clearTimeout(tiltT); timers.forEach(clearTimeout); live.forEach(el => el.remove()); live.clear(); });
      ctx.listen(window, 'resize', () => aimNight());
      const restart = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
      const squareOf = r => { const s = Math.min(r.width, r.height); return { left: r.left + (r.width - s) / 2, top: r.top + (r.height - s) / 2, width: s, height: s }; };
      let lastN = 0, lastLook = null, lastSurprise = null;

      // something that lives on document.body for a while (floating notes, confetti, flying candles)
      function onBody(el, ms) {
        document.body.appendChild(el);
        live.add(el);
        if (ms) later(() => { el.remove(); live.delete(el); }, ms);
        return el;
      }
      function floatUp(x, y, chars, n = 1) {
        if (still()) return;
        for (let i = 0; i < n; i++) {
          if (live.size > 70) return;
          const s = h('span', 'phoebeparty-float phoebe-anim', pick(chars));
          s.setAttribute('aria-hidden', 'true');
          s.style.left = (x + rand(40) - 20) + 'px';
          s.style.top = (y + rand(20) - 10) + 'px';
          s.style.setProperty('--dx', (rand(160) - 80) + 'px');
          s.style.color = pick(['#ff4d6d', '#b46cff', '#3a86ff', '#ff9f1c', '#2a9d3f']);
          s.style.animationDelay = (i * 90) + 'ms';
          onBody(s, 1700 + i * 90);
        }
      }
      function confetti(count = 30) {
        if (still()) return;
        for (let i = 0; i < count; i++) {
          const c = h('span', 'phoebeparty-confetti', pick(CONFETTI));
          c.setAttribute('aria-hidden', 'true');
          c.style.left = (Math.random() * 96 + 2) + 'vw';
          onBody(c);
          const a = c.animate([
            { transform: 'translateY(-12vh) rotate(0deg)', opacity: 1 },
            { transform: `translateY(112vh) translateX(${rand(120) - 60}px) rotate(${rand(540) - 270}deg)`, opacity: 1 }
          ], { duration: 1700 + rand(1300), delay: rand(450), easing: 'cubic-bezier(.3,.4,.6,1)' });
          a.onfinish = () => { c.remove(); live.delete(c); };
        }
      }
      // a candle flies from one rect to another (arc), then the promise resolves
      function fly(from, to, html, dur = 430) {
        return new Promise(res => {
          if (still() || !from.width || !ctx.alive()) { res(); return; }
          const g = onBody(h('div', 'phoebeparty-fly', html));
          Object.assign(g.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
          const dx = to.left + to.width / 2 - from.left - from.width / 2;
          const dy = to.top + to.height / 2 - from.top - from.height / 2;
          const s = to.height / from.height;
          const lift = Math.min(110, Math.abs(dx) * 0.3 + 40);
          const a = g.animate([
            { transform: 'translate(0px, 0px) scale(1) rotate(0deg)' },
            { transform: `translate(${dx / 2}px, ${dy / 2 - lift}px) scale(${(1 + s) / 2}) rotate(${dx > 0 ? 14 : -14}deg)`, offset: 0.5 },
            { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(0deg)` }
          ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
          a.onfinish = () => { g.remove(); live.delete(g); res(); };
        });
      }

      function round() {
        clearTimeout(idleT);
        ctx.stage.innerHTML = '';
        const L = ctx.newRound();
        const lvl = Math.min(Math.max(ctx.level, 1), 3);
        const [lo, hi] = RANGE[lvl];
        let n = randInt(lo, hi);
        if (n === lastN && lo !== hi) n = randInt(lo, hi);
        lastN = n;
        const total = Math.max(3, n + 1);                    // candles in the box (one more than needed)
        const look = pick(['plain', 'plain', 'hat'].filter(l => l !== lastLook || l === 'plain'));
        lastLook = look;
        const colors = shuffle(CANDLE_COLORS);
        const xs = slotX(n);
        const balloons = shuffle(BALLOON_COLORS);

        const scene = h('div', 'pp-scene', `
          <div class="pp-deco" aria-hidden="true">
            ${bunting()}
            ${[1, 2, 3, 4].map(i => `<span class="pp-balloon pp-b${i} phoebe-anim" style="--b:${balloons[i]}"></span>`).join('')}
          </div>
          <div class="pp-main">
            <div class="pp-partywrap">
              <div class="pp-party">
                <div class="pp-girl"><div class="pp-girl-in phoebe-anim">
                  <img src="${Phoebe.img(look)}" alt="" draggable="false">
                  ${look === 'plain' ? '<span class="pp-phat"></span>' : ''}
                </div></div>
                <div class="pp-cake">
                  <div class="pp-plate"></div>
                  <div class="pp-tier pp-tier1"></div>
                  <div class="pp-tier pp-tier2"></div>
                  <div class="pp-top">
                    <span class="pp-tomato phoebe-anim">${TOMATO}</span>
                    ${xs.map(x => `<div class="pp-slot" style="left:${x.toFixed(2)}%"></div>`).join('')}
                  </div>
                </div>
              </div>
            </div>
            <div class="pp-side"><div class="pp-tray"></div></div>
          </div>
          <div class="pp-night" aria-hidden="true"></div>`);
        ctx.stage.appendChild(scene);
        const party = scene.querySelector('.pp-party');
        const girl = scene.querySelector('.pp-girl'), gin = scene.querySelector('.pp-girl-in');
        const cake = scene.querySelector('.pp-cake'), top = scene.querySelector('.pp-top');
        const slots = [...scene.querySelectorAll('.pp-slot')];
        const side = scene.querySelector('.pp-side'), tray = scene.querySelector('.pp-tray');
        const night = scene.querySelector('.pp-night');
        let mode = 'place', placed = 0, landed = 0, lit = 0, blown = 0;
        let idleFn = null;

        /* ----- Phoebe reacts ----- */
        function lookAt(el) {
          const pr = party.getBoundingClientRect(), r = el.getBoundingClientRect();
          const dx = (r.left + r.width / 2 - (pr.left + pr.width / 2)) / Math.max(pr.width, 1);
          girl.style.setProperty('--tilt', Math.max(-8, Math.min(8, dx * 16)).toFixed(1) + 'deg');
          clearTimeout(tiltT);
          tiltT = setTimeout(() => girl.style.setProperty('--tilt', '0deg'), 1400);
        }
        function squish() { gin.classList.remove('pp-hop'); restart(gin, 'pp-squish'); }
        function hop() { gin.classList.remove('pp-squish'); restart(gin, 'pp-hop'); }
        function tapGirl(e) {
          squish();
          Phoebe.say({ short: true, stopSpeech: true });
          floatUp(e.clientX, e.clientY, ['💗', '🍅', '✨', '💖'], 2);
        }

        /* ----- question + idle hint ----- */
        function ask(text, first) {
          ctx.prompt(text);
          ctx.onRepeat(() => { ctx.prompt(text); ctx.speak(text); });
          return first ? ctx.speak(first, 150, text) : ctx.speak(text);
        }
        function armIdle(fn) {
          if (fn) idleFn = fn;
          clearTimeout(idleT);
          idleT = setTimeout(() => { if (!ctx.alive() || !idleFn) return; idleFn(); armIdle(); }, 9000);
        }
        function stopIdle() { idleFn = null; clearTimeout(idleT); }

        // the room gets darker while the candles burn; the hole of light is centred on the cake
        aimNight = () => {
          const s = scene.getBoundingClientRect(), c = top.getBoundingClientRect();
          night.style.setProperty('--nx', (c.left + c.width / 2 - s.left).toFixed(0) + 'px');
          night.style.setProperty('--ny', (c.top - s.top - c.width * 0.12).toFixed(0) + 'px');
          night.style.setProperty('--nr', (c.width * 0.62).toFixed(0) + 'px');
        };
        const setDark = f => { aimNight(); night.style.opacity = f.toFixed(2); };

        /* ===== 1) candles onto the cake ===== */
        const q = T[L].place[n - 1];
        const overCake = (x, y) => ctx.inZone(cake, x, y) || ctx.inZone(top, x, y) || ctx.inZone(girl, x, y);
        const cbtns = [];
        for (let i = 0; i < total; i++) {
          const c = colors[i % colors.length];
          const b = h('button', 'pp-cbtn', candleHtml(c));
          b.type = 'button';
          b.dataset.c = c;
          b.setAttribute('aria-label', String(i + 1));
          tray.appendChild(b);
          cbtns.push(b);
          const candleRect = () => b.querySelector('.phoebeparty-candle').getBoundingClientRect();
          ctx.dragify(b, {
            onTap: () => place(b, candleRect()),
            onDrop: (x, y) => {
              if (!overCake(x, y)) return false;
              const r = candleRect();
              return place(b, { left: x - r.width / 2, top: y - r.height / 2, width: r.width, height: r.height });
            },
            onOver: (x, y) => cake.classList.toggle('pp-over', overCake(x, y))
          });
        }
        ctx.fitGrid(tray, total, 0.8);
        slots[0].classList.add('pp-next');

        function place(b, from) {
          if (b.classList.contains('pp-used')) return false;
          if (mode !== 'place' || placed >= n) { restart(b, 'pp-wobble'); Sound.tap(); return false; }
          const k = ++placed;
          b.classList.add('pp-used');
          cbtns.forEach(o => o.classList.remove('pp-hint'));
          slots.forEach(s => s.classList.remove('pp-next'));
          if (k < n) { slots[k].classList.add('pp-next'); armIdle(); } else stopIdle();
          Sound.pop(k);
          const slot = slots[k - 1];
          fly(from, slot.getBoundingClientRect(), candleHtml(b.dataset.c)).then(() => land(slot, k, b.dataset.c));
          return true;
        }
        function land(slot, k, c) {
          if (!ctx.alive()) return;
          slot.innerHTML = candleHtml(c);
          slot.classList.add('pp-full');
          restart(slot, 'pp-plop');
          lookAt(slot);
          squish();
          Sound.ding(k * 2);
          const r = slot.getBoundingClientRect();
          floatUp(r.left + r.width / 2, r.top, ['✨', '⭐'], 1);
          landed++;
          const said = ctx.speak(cap(NUMBERS[L][k - 1]) + '!');
          if (landed === n) placeDone(said);
        }
        async function placeDone(said) {
          mode = 'wait';
          stopIdle();
          ctx.onRepeat(null);
          await said;
          hop();
          Sound.correct();
          ctx.burst(top, 12);
          await ctx.speak(pick(T[L].placed), 150, () => Phoebe.say({ short: true }));
          // the candle box goes away, the cake gets the whole room
          scene.classList.add('pp-noside');
          await ctx.wait(350);
          startLight();
        }

        /* ===== 2) light them ===== */
        function startLight() {
          mode = 'light';
          slots.forEach(s => s.classList.add('pp-want'));
          const lq = T[L].light[n > 1 ? 1 : 0];
          ask(lq);
          armIdle(() => { const s = slots.find(x => !x.classList.contains('pp-lit')); if (s) restart(s, 'pp-hint'); ctx.speak(lq); });
        }
        function nearest(x, want) {
          let best = null, bd = Infinity;
          slots.forEach(s => {
            if (s.classList.contains('pp-lit') !== want) return;
            const r = s.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x);
            if (d < bd) { bd = d; best = s; }
          });
          return best;
        }
        function lightOne(s) {
          s.classList.remove('pp-want', 'pp-hint');
          s.classList.add('pp-lit');
          restart(s, 'pp-plop');
          lit++;
          Sound.snap();
          Sound.sparkle();
          lookAt(s);
          squish();
          Phoebe.say({ short: true, stopSpeech: true });
          const r = s.getBoundingClientRect();
          floatUp(r.left + r.width / 2, r.top, ['✨', '⭐', '💛'], 2);
          setDark(0.25 + 0.75 * lit / n);
          if (lit === n) { mode = 'wait'; stopIdle(); sing(); } else armIdle();
        }

        /* ===== 3) the song ===== */
        async function sing() {
          ctx.onRepeat(null);
          await ctx.wait(700);
          ctx.prompt(T[L].lit);
          await ctx.speak(T[L].lit);
          ctx.prompt(T[L].sing);
          await ctx.speak(T[L].sing);
          gin.classList.remove('pp-squish', 'pp-hop');
          girl.classList.add('pp-sing');
          for (const [nt, beats] of SONG) {
            if (!ctx.alive()) return;
            Sound.note(HZ[nt], Math.min(beats * BEAT / 1000 * 0.95, 0.75));
            const r = top.getBoundingClientRect();
            floatUp(r.left + r.width * (0.15 + Math.random() * 0.7), r.top - r.width * 0.25, ['♪', '♫', '♬'], 1);
            await ctx.wait(beats * BEAT);
          }
          girl.classList.remove('pp-sing');
          hop();
          ctx.burst(party, 14);
          ctx.prompt(T[L].hooray);
          await ctx.speak(T[L].hooray, 200, () => Phoebe.say({ long: true }));
          await ctx.wait(250);
          startBlow();
        }

        /* ===== 4) blow them out ===== */
        function startBlow() {
          mode = 'blow';
          slots.forEach(s => s.classList.add('pp-want'));
          const bq = T[L].blow[n > 1 ? 1 : 0];
          ask(bq);
          armIdle(() => { const s = slots.find(x => x.classList.contains('pp-lit')); if (s) restart(s, 'pp-hint'); ctx.speak(bq); });
        }
        function blowOne(s) {
          s.classList.remove('pp-lit', 'pp-want', 'pp-hint');
          blown++;
          Sound.whoosh();
          lookAt(s);
          squish();
          later(() => Phoebe.say({ short: true, stopSpeech: true }), 250);
          if (!still()) {
            const puff = h('span', 'pp-smoke phoebe-anim');
            s.appendChild(puff);
            later(() => puff.remove(), 1500);
          }
          setDark(blown === n ? 0 : 0.25 + 0.75 * (n - blown) / n);
          if (blown === n) { mode = 'wait'; stopIdle(); blowDone(); } else armIdle();
        }
        async function blowDone() {
          ctx.onRepeat(null);
          await ctx.wait(500);
          hop();
          Sound.correct();
          confetti(18);
          ctx.prompt(T[L].out);
          await ctx.speak(T[L].out, 150, () => Phoebe.say({ short: true }));
          await ctx.wait(200);
          startPresent();
        }

        /* ===== 5) the present ===== */
        function startPresent() {
          mode = 'present';
          const sur = pick(SURPRISES.filter(s => s !== lastSurprise));
          lastSurprise = sur;
          const [g1, g2] = pick(GIFTS);
          const inside = {
            balloon: '<span class="pp-sur-emo">🎈</span>',
            teddy: '<span class="pp-sur-emo">🧸</span>',
            gold: `<span class="pp-sur-gold">${TOMATO}<i>✨</i><i>✨</i></span>`,
            phoebe: `<span class="pp-sur-girl"><img src="${Phoebe.img('santa')}" alt="" draggable="false"></span>`
          }[sur];
          tray.remove();
          side.insertAdjacentHTML('beforeend', `
            <button type="button" class="pp-gift" style="--g1:${g1};--g2:${g2}" aria-label="🎁">
              <span class="pp-gin phoebe-anim">
                <span class="pp-sur">${inside}</span>
                <span class="pp-gbox"></span>
                <span class="pp-glid"><span class="pp-gbow"></span></span>
              </span>
            </button>`);
          scene.classList.remove('pp-noside');
          const gift = side.querySelector('.pp-gift'), gbody = gift.querySelector('.pp-gin');
          restart(gift, 'pp-drop');
          Sound.whoosh();
          let taps = 0;
          later(() => { lookAt(gift); Phoebe.say({ short: true }); }, 450);
          const pq = T[L].present;
          ctx.prompt(pq);
          ctx.onRepeat(() => { ctx.prompt(pq); ctx.speak(pq); });
          later(() => ctx.speak(pq), 700);
          armIdle(() => { restart(gift, 'pp-hint'); ctx.speak(pq); });

          const tapGift = () => {
            if (mode !== 'present') return;
            taps++;
            gift.classList.remove('pp-hint', 'pp-drop');
            ['pp-shake1', 'pp-shake2'].forEach(c => gbody.classList.remove(c));
            restart(gbody, 'pp-shake' + Math.min(taps, 2));
            Sound.pop(taps * 3);
            lookAt(gift);
            squish();
            const r = gift.getBoundingClientRect();
            floatUp(r.left + r.width / 2, r.top + r.height * 0.3, ['❓', '✨', '💗'], taps);
            if (taps === 1) Phoebe.say({ short: true, stopSpeech: true });
            else if (taps === 2) ctx.speak(T[L].inside);
            else { mode = 'wait'; stopIdle(); open(sur, gift, gbody); return; }
            armIdle();
          };
          gift.addEventListener('pointerdown', e => { e.preventDefault(); tapGift(); });
          gift.addEventListener('click', e => { if (e.detail === 0) tapGift(); });
        }
        async function open(sur, gift, gbody) {
          ctx.onRepeat(null);
          gbody.classList.remove('pp-shake1', 'pp-shake2');
          restart(gbody, 'pp-shake3');
          await ctx.wait(still() ? 50 : 520);
          gift.classList.add('pp-open');
          Sound.pop(10);
          Sound.sparkle();
          if (sur === 'gold') later(() => Sound.ding(8), 300);
          ctx.burst(gift, 16);
          confetti(36);
          lookAt(gift);
          hop();
          await ctx.wait(700);
          const said = T[L].surprise[sur];
          ctx.prompt(said);
          await ctx.speak(said, 200, () => Phoebe.say({ long: true }));
          hop();
          await ctx.wait(300);
          await ctx.result(true);
          await Phoebe.reward(ctx);
          await ctx.wait(450);
          round();
        }

        /* ----- taps on the party: lower part = the candles / cake, upper part = Phoebe ----- */
        party.addEventListener('pointerdown', e => {
          e.preventDefault();
          const cr = cake.getBoundingClientRect();
          const onCake = e.clientY >= cr.top - cr.height * 0.55;
          if (onCake && mode === 'light') { const s = nearest(e.clientX, false); if (s) lightOne(s); return; }
          if (onCake && mode === 'blow') { const s = nearest(e.clientX, true); if (s) blowOne(s); return; }
          if (onCake && mode === 'place') {
            const nx = slots.find(s => s.classList.contains('pp-next'));
            if (nx) restart(nx, 'pp-hint');
            const free = cbtns.find(b => !b.classList.contains('pp-used'));
            if (free) restart(free, 'pp-hint');
            Sound.tap();
            return;
          }
          tapGirl(e);
        });

        /* ----- balloons: tap one and it floats away (a new one comes back) ----- */
        scene.querySelectorAll('.pp-balloon').forEach(bl => {
          bl.addEventListener('pointerdown', e => {
            e.preventDefault();
            if (bl.classList.contains('pp-away')) return;
            Sound.pop(7);
            Phoebe.say({ short: true });
            lookAt(bl);
            bl.classList.add('pp-away');
            later(() => {
              bl.classList.remove('pp-away');
              bl.style.setProperty('--b', pick(BALLOON_COLORS));
              restart(bl, 'pp-back');
            }, 2600);
          });
        });

        /* ----- start: hello + the question ----- */
        ask(q, pick(T[L].hi)).then(() => { if (mode === 'place') Phoebe.say({ short: true }); });
        later(hop, 300);
        armIdle(() => {
          if (mode !== 'place') return;
          const free = cbtns.filter(b => !b.classList.contains('pp-used'));
          if (free.length) restart(free[0], 'pp-hint');
          ctx.speak(q);
        });
      }
      round();
    }
  });
})();
