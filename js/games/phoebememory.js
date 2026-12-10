/* Phoebe memory — find two the same. Cards with a tomato pattern on the back; on the front Phoebe
   (plain / hat / santa / a mirrored close-up of her face) or a tomato, a heart or a star.
   Two the same: both cards jump, the Phoebe on them squishes, she says "chubi" and the name is spoken;
   the pair stays face-up with a golden glow. Not the same: a gentle wobble, then they flip back (no fail sound).
   After every 3 misses one pair peeks up for a moment as a hint. All found: a big Phoebe hops in the middle.
   Levels: 1 = 2 pairs + long look first, 2 = 3 pairs + short look first, 3 = 4 pairs, no look. */
(() => {
  // every sentence of this game (plain strings / arrays of strings only — tools/phrases.js collects them)
  const T = Phoebe.text('phoebememory', {
    nl: {
      find: 'Zoek twee dezelfde!',
      look: 'Kijk goed!',
      names: { plain: 'Phoebe!', hat: 'Phoebe met een hoed!', santa: 'Phoebe met een kerstmuts!', face: 'Hallo Phoebe!', tomato: 'Een tomaat!', heart: 'Een hartje!', star: 'Een ster!' },
      done: ['Alles gevonden!', 'Hoera, alles gevonden!', 'Knap zo! Alles gevonden!']
    },
    pl: {
      find: 'Znajdź dwa takie same!',
      look: 'Patrz uważnie!',
      names: { plain: 'Phoebe!', hat: 'Phoebe w kapeluszu!', santa: 'Phoebe w czapce Mikołaja!', face: 'Cześć, Phoebe!', tomato: 'Pomidor!', heart: 'Serduszko!', star: 'Gwiazdka!' },
      done: ['Wszystko znalezione!', 'Hura, wszystko znalezione!', 'Brawo! Masz wszystkie pary!']
    },
    en: {
      find: 'Find two the same!',
      look: 'Look carefully!',
      names: { plain: 'Phoebe!', hat: 'Phoebe with a hat!', santa: 'Phoebe with a Santa hat!', face: 'Hello Phoebe!', tomato: 'A tomato!', heart: 'A heart!', star: 'A star!' },
      done: ['All found!', 'Hooray, all found!', 'Well done! You found all the pairs!']
    }
  });
  GAME_TITLES.phoebememory = { nl: 'Phoebe-memory', pl: 'Memory z Phoebe', en: 'Phoebe memory' };

  // card faces: Phoebe pictures (the most common) and three little things she loves
  const PHOEBES = ['plain', 'hat', 'santa', 'face'];
  const THINGS = { tomato: '🍅', heart: '💖', star: '⭐' };
  const PAIRS = { 1: 2, 2: 3, 3: 4 };
  const PREVIEW = { 1: 2500, 2: 1500, 3: 0 };
  const FLIP_MS = 450;
  const FLOATS = ['💗', '🍅', '✨', '💖', '⭐'];
  const CONFETTI = ['💗', '🍅', '⭐', '✨', '💜', '🌸'];

  App.register({
    id: 'phoebememory',
    color: '#e056fd',
    maxLevel: 3,
    icon: () => `<div class="phoebememory-icon"><span class="phoebememory-icard phoebememory-icard-a">${Phoebe.icon('plain')}</span><span class="phoebememory-icard phoebememory-icard-b">${Phoebe.icon('hat')}</span></div>`,
    start(ctx) {
      Phoebe.preload();
      const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const live = new Set();       // floating bits on document.body
      let idleT = null, lastDone = -1, lastSet = '';
      ctx.cleanup(() => { clearTimeout(idleT); live.forEach(el => el.remove()); live.clear(); });

      const restart = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

      function floatUp(el, n = 4) {
        if (reduced()) return;
        const r = el.getBoundingClientRect();
        for (let i = 0; i < n; i++) {
          if (live.size > 60) return;
          const s = h('span', 'phoebememory-float phoebe-anim', pick(FLOATS));
          s.setAttribute('aria-hidden', 'true');
          s.style.left = (r.left + r.width * (0.25 + Math.random() * 0.5)) + 'px';
          s.style.top = (r.top + r.height * (0.3 + Math.random() * 0.3)) + 'px';
          s.style.setProperty('--dx', (rand(120) - 60) + 'px');
          s.style.animationDelay = (i * 90) + 'ms';
          document.body.appendChild(s);
          live.add(s);
          setTimeout(() => { s.remove(); live.delete(s); }, 1400 + i * 90);
        }
      }

      function confetti() {
        if (reduced()) return;
        for (let i = 0; i < 30; i++) {
          const c = h('span', 'phoebememory-confetti', pick(CONFETTI));
          c.setAttribute('aria-hidden', 'true');
          c.style.left = (Math.random() * 96 + 2) + 'vw';
          document.body.appendChild(c);
          live.add(c);
          const a = c.animate([
            { transform: 'translateY(-12vh) rotate(0deg)', opacity: 1 },
            { transform: `translateY(112vh) translateX(${rand(120) - 60}px) rotate(${rand(540) - 270}deg)`, opacity: 1 }
          ], { duration: 1700 + Math.random() * 1300, delay: Math.random() * 450, easing: 'cubic-bezier(.3,.4,.6,1)' });
          a.onfinish = () => { c.remove(); live.delete(c); };
        }
      }

      // the faces for one round: mostly Phoebe, never the same set twice in a row
      function chooseFaces(p) {
        let faces;
        for (let tries = 0; tries < 6; tries++) {
          const nPhoebe = p === 2 ? randInt(1, 2) : p === 3 ? 2 : 3;
          faces = shuffle([...sample(PHOEBES, nPhoebe), ...sample(Object.keys(THINGS), p - nPhoebe)]);
          if (faces.slice().sort().join() !== lastSet) break;
        }
        lastSet = faces.slice().sort().join();
        return faces;
      }

      function faceHtml(id) {
        if (THINGS[id]) return `<span class="pm-thing phoebe-anim" aria-hidden="true">${THINGS[id]}</span>`;
        const look = id === 'face' ? 'plain' : id;
        return `<span class="pm-squ phoebe-anim"><img class="pm-img pm-img-${id}" src="${Phoebe.img(look)}" alt="" draggable="false"></span>`;
      }

      function round() {
        clearTimeout(idleT);
        ctx.stage.innerHTML = '';
        const L = ctx.newRound();
        const lvl = Math.min(Math.max(ctx.level, 1), 3);
        const p = PAIRS[lvl];
        const faces = chooseFaces(p);
        const deck = shuffle([...faces, ...faces]);

        const wrap = h('div', 'pm-wrap', `<div class="pm-board"></div>
          <div class="pm-peek phoebe-anim" aria-hidden="true"><img src="${Phoebe.img('plain')}" alt="" draggable="false"></div>`);
        ctx.stage.appendChild(wrap);
        const board = wrap.querySelector('.pm-board');
        const peekEl = wrap.querySelector('.pm-peek');
        const peekImg = peekEl.querySelector('img');

        const cards = deck.map((id, i) => {
          const slot = h('div', 'pm-slot phoebe-anim');
          slot.style.animationDelay = (i * 70) + 'ms';
          const el = h('button', 'pm-card phoebe-anim', `
            <span class="pm-inner phoebe-anim">
              <span class="pm-side pm-back"><span class="pm-back-q" aria-hidden="true">?</span></span>
              <span class="pm-side pm-front pm-f-${id}">${faceHtml(id)}</span>
            </span>`);
          el.type = 'button';
          el.setAttribute('aria-label', 'Phoebe');
          slot.appendChild(el);
          board.appendChild(slot);
          return { id, el, up: false, done: false };
        });
        ctx.fitGrid(board, cards.length, 1);

        let busy = true, open = [], misses = 0, found = 0, finished = false;

        const flip = (c, up) => { c.up = up; c.el.classList.toggle('pm-up', up); };

        // a little Phoebe pops up from the bottom edge, looks, and ducks away again
        function peek(look) {
          peekImg.src = Phoebe.img(look || pick(['plain', 'hat', 'santa']));
          const left = Math.random() < 0.5;
          peekEl.style.left = left ? (4 + rand(18)) + '%' : 'auto';
          peekEl.style.right = left ? 'auto' : (4 + rand(18)) + '%';
          peekEl.classList.toggle('pm-mirror', !left);
          restart(peekEl, 'pm-peeking');
        }

        const sayFind = () => ctx.speak(T[ctx.L].find);
        let idleCount = 0;
        function armIdle(fresh = true) {
          clearTimeout(idleT);
          if (fresh) idleCount = 0;
          if (idleCount >= 2) return;               // remind twice, then stay quiet until he taps again
          idleT = setTimeout(() => {
            if (!ctx.alive() || finished) return;
            idleCount++;
            if (!busy && open.length === 0) { peek(); sayFind(); }
            armIdle(false);
          }, 12000);
        }

        async function start() {
          ctx.prompt(T[L].find);
          ctx.onRepeat(() => { ctx.prompt(T[ctx.L].find); sayFind(); });
          await ctx.wait(cards.length * 70 + 450);      // cards are dealt
          const pv = PREVIEW[lvl];
          if (pv > 0) {
            ctx.prompt(T[L].look);
            Sound.whoosh();
            for (const c of cards) { flip(c, true); await ctx.wait(60); }
            peek();
            await Promise.all([ctx.speak(T[L].look), ctx.wait(pv)]);
            Sound.whoosh();
            cards.forEach(c => flip(c, false));
            await ctx.wait(FLIP_MS + 100);
            ctx.prompt(T[L].find);
          }
          busy = false;
          armIdle();
          await ctx.speak(T[L].find, 150, () => Phoebe.say({ short: true }));
        }

        function tap(c) {
          if (finished) return;
          if (c.done) {                               // a found card: Phoebe squishes again, just for fun
            restart(c.el, 'pm-jump');
            const s = c.el.querySelector('.pm-squ, .pm-thing');
            if (s) restart(s, 'pm-squish');
            Phoebe.say({ short: true, vol: 0.7 });
            return;
          }
          if (busy || c.up) return;
          armIdle();
          flip(c, true);
          open.push(c);
          Sound.pop(open.length);
          if (open.length === 1) {
            if (PHOEBES.includes(c.id)) Phoebe.say({ short: true, vol: 0.5 });
            return;
          }
          busy = true;
          const [a, b] = open;
          open = [];
          if (a.id === b.id) match(a, b); else miss(a, b);
        }

        async function match(a, b) {
          await ctx.wait(FLIP_MS);
          a.done = b.done = true;
          found++;
          for (const c of [a, b]) {
            c.el.classList.add('pm-found');
            restart(c.el, 'pm-jump');
            const s = c.el.querySelector('.pm-squ, .pm-thing');
            if (s) restart(s, 'pm-squish');
            ctx.burst(c.el, 8);
            floatUp(c.el, 3);
          }
          Sound.correct();
          peek(PHOEBES.includes(a.id) && a.id !== 'face' ? a.id : null);
          const all = found === p;
          if (all) finished = true;
          else setTimeout(() => { if (ctx.alive() && !finished) busy = false; }, 500);
          const said = ctx.speak(() => Phoebe.say({ short: true }), 120, T[ctx.L].names[a.id]);
          if (all) { await said; finish(); }
        }

        async function miss(a, b) {
          misses++;
          await ctx.wait(FLIP_MS);
          a.el.classList.add('pm-miss'); b.el.classList.add('pm-miss');
          restart(a.el, 'pm-wobble'); restart(b.el, 'pm-wobble');
          Sound.tap();
          await ctx.wait(1000);
          a.el.classList.remove('pm-miss'); b.el.classList.remove('pm-miss');
          flip(a, false); flip(b, false);
          await ctx.wait(FLIP_MS);
          if (misses % 3 === 0) await hint();
          busy = false;
        }

        // one pair peeks up for a moment
        async function hint() {
          const left = cards.filter(c => !c.done);
          if (!left.length) return;
          const id = pick(left).id;
          const pair = left.filter(c => c.id === id);
          peek();
          Phoebe.say({ short: true, vol: 0.7 });
          pair.forEach(c => { c.el.classList.add('pm-hint'); flip(c, true); });
          await ctx.wait(FLIP_MS + 800);
          pair.forEach(c => flip(c, false));
          await ctx.wait(FLIP_MS);
          pair.forEach(c => c.el.classList.remove('pm-hint'));
        }

        async function finish() {
          clearTimeout(idleT);
          ctx.onRepeat(null);
          await ctx.wait(250);
          cards.forEach((c, i) => setTimeout(() => { if (ctx.alive()) restart(c.el, 'pm-jump'); }, i * 70));
          const look = pick(['plain', 'hat', 'santa']);
          const star = h('div', 'pm-star', `<button type="button" class="pm-star-btn phoebe-anim" aria-label="Phoebe">
            <span class="pm-star-body phoebe-anim"><img class="pm-star-img phoebe-anim" src="${Phoebe.img(look)}" alt="" draggable="false"></span></button>`);
          wrap.appendChild(star);
          const starBtn = star.querySelector('.pm-star-btn');
          const starBody = star.querySelector('.pm-star-body');
          const starImg = star.querySelector('.pm-star-img');
          starBtn.addEventListener('pointerdown', e => {
            e.preventDefault();
            restart(starImg, 'pm-squish');
            floatUp(starBody, 2);
            Phoebe.say({ short: true });
          });
          Sound.sparkle();
          confetti();
          await ctx.wait(350);
          ctx.burst(starBtn, 14);
          floatUp(starBody, 5);
          let k = rand(T[ctx.L].done.length);
          if (k === lastDone) k = (k + 1) % T[ctx.L].done.length;
          lastDone = k;
          const line = T[ctx.L].done[k];
          ctx.prompt(line);
          await ctx.speak(line, 200, () => Phoebe.say({ long: true }));
          await ctx.result(misses <= p);
          await Phoebe.reward(ctx);
          await ctx.wait(500);
          star.classList.add('pm-star-out');
          await ctx.wait(300);
          round();
        }

        cards.forEach(c => {
          c.el.addEventListener('pointerdown', e => { e.preventDefault(); tap(c); });
          c.el.addEventListener('click', e => { if (e.detail === 0) tap(c); });   // keyboard
        });

        start();
      }
      round();
    }
  });
})();
