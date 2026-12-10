/* Peekaboo Nuonuo — a gentle "whack-a-mole" without hitting.
   A sunny garden full of bushes, flower pots and clouds. Sleepy Nuonuo peeks out of one of them
   (head + hair + a little 💤). Tap her: she jumps right out, says "wuu~ nuonuo!", the 💤 turns into a ⭐
   that flies to the star counter, and big Phoebe at the side cheers with her "chubi" every two catches.
   Five catches = Nuonuo falls asleep against Phoebe (Zzz) and the round is done.
   Level 1: 3 spots, she stays up until he taps her (wiggles + "There she is!" after a while).
   Level 2: 5 spots, she stays ~3 s and pops up somewhere else (no penalty); sometimes cheeky Gugu Gaga
            peeks out instead — tapping Gugu is fun (she flips and says "gugu gaga") but doesn't count.
   Level 3: 6 spots, faster, more Gugu, sometimes both at once.
   Empty spot: a little leaf rustle. No losing; when she gets away twice she stays longer and glows. */
(() => {
  const T = Phoebe.text('nuonuopop', {
    nl: {
      where: 'Waar is Nuonuo?',
      peekaboo: 'Kiekeboe!',
      there: 'Daar is ze!',
      gugu: 'Dat is Gugu Gaga!',
      well: 'Goed gezocht!',
      tired: 'Nuonuo is moe.',
      sleep: 'Slaap lekker, Nuonuo!'
    },
    pl: {
      where: 'Gdzie jest Nuonuo?',
      peekaboo: 'A kuku!',
      there: 'Tu jest!',
      gugu: 'To jest Gugu Gaga!',
      well: 'Brawo, znalazłeś ją!',
      tired: 'Nuonuo jest śpiąca.',
      sleep: 'Śpij słodko, Nuonuo!'
    },
    en: {
      where: 'Where is Nuonuo?',
      peekaboo: 'Peekaboo!',
      there: 'There she is!',
      gugu: 'That\'s Gugu Gaga!',
      well: 'Well done!',
      tired: 'Nuonuo is sleepy.',
      sleep: 'Sleep tight, Nuonuo!'
    }
  });
  GAME_TITLES.nuonuopop = { nl: 'Kiekeboe Nuonuo', pl: 'A kuku Nuonuo', en: 'Peekaboo Nuonuo' };

  const GOAL = 5;
  // spots: how many hiding places; stay: ms she stays up (0 = until tapped); gugu: chance Gugu pops up alone;
  // both: chance Gugu pops up at the same time as Nuonuo; gap: pause between pops [min, max] ms; shake: rustle before she pops
  const LEVELS = {
    1: { spots: 3, stay: 0, gugu: 0, both: 0, gap: [500, 800], shake: 650 },
    2: { spots: 5, stay: 3000, gugu: 0.25, both: 0, gap: [500, 1100], shake: 450 },
    3: { spots: 6, stay: 2200, gugu: 0.35, both: 0.3, gap: [300, 800], shake: 250 }
  };

  // who peeks out: box width (fraction of the spot), aspect (h / w) and lines in the picture (fraction from the top):
  // top of the hair, where the cover edge is while peeking (just under the eyes), feet
  const WHO = {
    nuonuo: { w: 0.88, ar: 1, top: 0.05, peek: 0.57, feet: 0.93, peekPose: 'happy', outPose: 'wave' },
    gugu: { w: 0.62, ar: 412 / 322, top: 0.04, peek: 0.46, feet: 0.99, peekPose: 'walk', outPose: 'happy' }
  };

  // hiding spots, drawn in a 100x100 box, opaque from "top" down to the ground over the middle (x≈15–85);
  // face = lowest top edge where her face is (x≈35–65): the line just under her eyes while she peeks
  const COVERS = [
    {
      id: 'bush', top: 36, face: 27, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="42" width="88" height="58" rx="14" fill="#3f9a45"/>
      <g fill="#4caf50"><circle cx="16" cy="46" r="13"/><circle cx="36" cy="40" r="15"/><circle cx="58" cy="40" r="15"/><circle cx="80" cy="46" r="14"/>
        <circle cx="26" cy="68" r="16"/><circle cx="52" cy="64" r="18"/><circle cx="76" cy="70" r="16"/></g>
      <g fill="#6cc070"><circle cx="31" cy="35" r="5"/><circle cx="54" cy="34" r="5"/><circle cx="46" cy="60" r="5"/><circle cx="72" cy="64" r="4"/></g>
      <g fill="#ff8fc7"><circle cx="22" cy="58" r="3.4"/><circle cx="64" cy="52" r="3.4"/><circle cx="40" cy="82" r="3.4"/><circle cx="82" cy="84" r="3.4"/></g>
      <g fill="#fff3a6"><circle cx="22" cy="58" r="1.3"/><circle cx="64" cy="52" r="1.3"/><circle cx="40" cy="82" r="1.3"/><circle cx="82" cy="84" r="1.3"/></g>
      <rect x="6" y="94" width="88" height="6" fill="#2f7d36"/></svg>`
    },
    {
      id: 'pot', top: 44, face: 44, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <g fill="#58b85c"><ellipse cx="20" cy="30" rx="7" ry="17" transform="rotate(-22 20 30)"/><ellipse cx="80" cy="30" rx="7" ry="17" transform="rotate(22 80 30)"/>
        <ellipse cx="11" cy="40" rx="5" ry="12" transform="rotate(-50 11 40)"/><ellipse cx="89" cy="40" rx="5" ry="12" transform="rotate(50 89 40)"/></g>
      <circle cx="15" cy="15" r="7" fill="#ff7eb6"/><circle cx="15" cy="15" r="3" fill="#ffe066"/>
      <circle cx="85" cy="15" r="7" fill="#b18cff"/><circle cx="85" cy="15" r="3" fill="#ffe066"/>
      <path d="M10 54 H90 L82 100 H18 Z" fill="#d2693f"/>
      <path d="M12 66 H88 L87 72 H13 Z" fill="#e8895f"/>
      <rect x="5" y="44" width="90" height="13" rx="4" fill="#e57a4e"/>
      <rect x="5" y="44" width="90" height="4" rx="2" fill="#f19a72"/></svg>`
    },
    {
      id: 'cloud', top: 38, face: 29, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <g fill="#ffffff" stroke="#cfe3f5" stroke-width="2.5">
        <circle cx="28" cy="56" r="21"/><circle cx="52" cy="44" r="23"/><circle cx="75" cy="56" r="19"/>
        <rect x="6" y="54" width="88" height="46" rx="20"/></g>
      <g fill="#ffffff"><circle cx="28" cy="56" r="19.5"/><circle cx="52" cy="44" r="21.5"/><circle cx="75" cy="56" r="17.5"/><rect x="7.5" y="60" width="85" height="40" rx="18"/></g>
      <rect x="7" y="86" width="86" height="14" fill="#e6f1fb"/>
      <g fill="#ffd6ec" opacity=".8"><ellipse cx="30" cy="74" rx="6" ry="3.5"/><ellipse cx="70" cy="74" rx="6" ry="3.5"/></g>
      <g fill="#7a8aa8"><circle cx="38" cy="66" r="2.2"/><circle cx="62" cy="66" r="2.2"/></g>
      <path d="M45 72 Q50 76 55 72" stroke="#7a8aa8" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`
    },
    {
      id: 'berry', top: 40, face: 34, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="8" y="46" width="84" height="54" rx="22" fill="#2e8b57"/>
      <g fill="#3aa36a"><circle cx="22" cy="52" r="14"/><circle cx="44" cy="44" r="15"/><circle cx="66" cy="44" r="15"/><circle cx="82" cy="54" r="12"/>
        <circle cx="34" cy="74" r="16"/><circle cx="66" cy="74" r="16"/></g>
      <g fill="#e63946"><circle cx="26" cy="60" r="4"/><circle cx="48" cy="54" r="4"/><circle cx="70" cy="58" r="4"/><circle cx="40" cy="82" r="4"/><circle cx="76" cy="80" r="4"/><circle cx="58" cy="70" r="4"/></g>
      <g fill="#ffffff" opacity=".7"><circle cx="25" cy="59" r="1.2"/><circle cx="47" cy="53" r="1.2"/><circle cx="69" cy="57" r="1.2"/><circle cx="39" cy="81" r="1.2"/><circle cx="75" cy="79" r="1.2"/><circle cx="57" cy="69" r="1.2"/></g>
      <rect x="8" y="94" width="84" height="6" fill="#23704a"/></svg>`
    },
    {
      id: 'basket', top: 46, face: 46, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M7 52 H93 L85 100 H15 Z" fill="#d89a5b"/>
      <g stroke="#b9783f" stroke-width="2.5" fill="none"><path d="M9 64 H91"/><path d="M11 76 H89"/><path d="M13 88 H87"/>
        <path d="M28 52 V100"/><path d="M44 52 V100"/><path d="M56 52 V100"/><path d="M72 52 V100"/></g>
      <rect x="8" y="46" width="84" height="10" rx="5" fill="#c98648"/>
      <g fill="#ffd60a"><circle cx="20" cy="44" r="5"/><circle cx="80" cy="44" r="5"/></g>
      <g fill="#ff8fc7"><circle cx="30" cy="42" r="4"/><circle cx="70" cy="42" r="4"/></g></svg>`
    },
    {
      id: 'stump', top: 44, face: 42, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M9 50 H91 V92 Q95 98 99 100 H1 Q5 98 9 92 Z" fill="#9c6b3f"/>
      <g stroke="#7d5230" stroke-width="2.5" fill="none"><path d="M30 58 V96"/><path d="M50 60 V98"/><path d="M70 58 V96"/></g>
      <ellipse cx="50" cy="50" rx="41" ry="9" fill="#e5bf8c"/>
      <ellipse cx="50" cy="50" rx="27" ry="5.5" fill="none" stroke="#c99a62" stroke-width="2"/>
      <ellipse cx="50" cy="50" rx="10" ry="2.6" fill="none" stroke="#c99a62" stroke-width="2"/>
      <path d="M74 86 Q74 72 84 72 Q94 72 94 86 Z" fill="#ff5d73"/><rect x="81" y="86" width="6" height="10" rx="2" fill="#fff4e0"/>
      <g fill="#fff"><circle cx="80" cy="79" r="2"/><circle cx="88" cy="80" r="1.6"/></g></svg>`
    }
  ];

  const FLOATS = ['💗', '⭐', '✨', '🍅'];

  // spot layouts, in spot sizes (1 = one spot): positions of the top-left corners.
  // HEAD = free room above a spot for the peeking head; GX / ROW = distance between neighbours
  const HEAD = 0.2, GX = 1.08, ROW = 1 + HEAD + 0.04;
  const rows = pattern => {
    const m = Math.max(...pattern), pos = [];
    pattern.forEach((k, r) => { for (let j = 0; j < k; j++) pos.push([(m - k) * GX / 2 + j * GX, r * ROW]); });
    return { pos, w: (m - 1) * GX + 1, h: (pattern.length - 1) * ROW + 1 + HEAD };
  };
  // two staggered columns: left, right, left, ... each one a bit lower (uses tall portrait screens well)
  const zigzag = (n, step) => {
    const pos = Array.from({ length: n }, (_, i) => [(i % 2) * GX, i * step]);
    return { pos, w: n > 1 ? GX + 1 : 1, h: (n - 1) * step + 1 + HEAD, bonus: 1.06 };
  };
  const ARR = {
    3: () => [rows([3]), rows([2, 1]), rows([1, 2]), rows([1, 1, 1]), zigzag(3, 0.78)],
    5: () => [rows([5]), rows([3, 2]), rows([2, 3]), rows([2, 1, 2]), rows([2, 2, 1]), zigzag(5, 0.66)],
    6: () => [rows([6]), rows([3, 3]), rows([2, 2, 2]), zigzag(6, 0.62)]
  };
  const arrangements = n => (ARR[n] ? ARR[n]() : [rows([n])]);

  App.register({
    id: 'nuonuopop',
    color: '#7fa39a',
    maxLevel: 3,
    icon: () => Friends.tile('nuonuo', 'wave', '💤'),
    start(ctx) {
      Phoebe.preload();
      Friends.preload();
      const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
      const live = new Set();      // flying bits on document.body
      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
      const unlater = t => { clearTimeout(t); timers.delete(t); };
      let stopLayout = null, scene = null, first = true;
      ctx.cleanup(() => { timers.forEach(clearTimeout); live.forEach(el => el.remove()); live.clear(); if (stopLayout) stopLayout(); });

      function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
      const center = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
      // translateY (% of the box) that puts line `line` of the picture at height y (% of the spot)
      const tyAt = (who, line, y) => { const H = WHO[who].w * WHO[who].ar; return ((y - 100 + 100 * H * (1 - line)) / H).toFixed(1) + '%'; };

      function floatUp(x, y, items, n) {
        for (let i = 0; i < n; i++) {
          if (live.size > 50) return;
          const s = h('span', 'nuonuopop-float phoebe-anim', pick(items));
          s.setAttribute('aria-hidden', 'true');
          s.style.left = (x + (Math.random() * 40 - 20)) + 'px';
          s.style.top = (y + (Math.random() * 20 - 10)) + 'px';
          s.style.setProperty('--dx', (Math.random() * 120 - 60).toFixed(0) + 'px');
          s.style.animationDelay = (i * 80) + 'ms';
          document.body.appendChild(s);
          live.add(s);
          later(() => { s.remove(); live.delete(s); }, reduced() ? 400 : 1300 + i * 80);
        }
      }

      async function round() {
        const L = ctx.L;
        const lvl = Math.min(3, Math.max(1, ctx.st.level || 1));
        const cfg = LEVELS[lvl];
        const covers = sample(COVERS, cfg.spots);

        if (scene) { scene.classList.add('nuonuopop-hidden'); await ctx.wait(350); }
        ctx.stage.innerHTML = '';
        scene = h('div', 'nuonuopop-scene nuonuopop-hidden', `
          <div class="nuonuopop-sun phoebe-anim" aria-hidden="true"></div>
          <div class="nuonuopop-stars" aria-hidden="true">${Array.from({ length: GOAL }, () => '<span class="nuonuopop-star">⭐</span>').join('')}</div>
          <div class="nuonuopop-field"><div class="nuonuopop-spots"></div></div>
          <div class="nuonuopop-side">
            <button type="button" class="nuonuopop-phoebe" aria-label="Phoebe">
              <span class="nuonuopop-pbody phoebe-anim"><img class="nuonuopop-pimg phoebe-anim" src="${Phoebe.img('plain')}" alt="" draggable="false"></span>
            </button>
          </div>`);
        ctx.stage.appendChild(scene);
        const field = scene.querySelector('.nuonuopop-field');
        const row = scene.querySelector('.nuonuopop-spots');
        const stars = [...scene.querySelectorAll('.nuonuopop-star')];
        const pBtn = scene.querySelector('.nuonuopop-phoebe');
        const pBody = scene.querySelector('.nuonuopop-pbody');

        const spots = covers.map((cv, i) => {
          const s = h('button', 'nuonuopop-spot', `
            <div class="nuonuopop-back"><div class="nuonuopop-who"><div class="nuonuopop-inner"><img class="nuonuopop-pic" alt="" draggable="false"><span class="nuonuopop-zz">💤</span></div></div></div>
            <div class="nuonuopop-cover nuonuopop-c-${cv.id}">${cv.svg}</div>`);
          s.type = 'button';
          s.setAttribute('aria-label', 'Nuonuo ' + (i + 1));
          s.cv = cv;
          s.occ = null;
          s.whoEl = s.querySelector('.nuonuopop-who');
          s.pic = s.querySelector('.nuonuopop-pic');
          s.zz = s.querySelector('.nuonuopop-zz');
          row.appendChild(s);
          return s;
        });

        // biggest spots that fit: try a few arrangements (rows, pyramids, staggered zigzags) and keep the biggest;
        // every spot keeps HEAD (in spot sizes) of free room above it for the head that peeks out
        const layout = () => {
          const W = field.clientWidth, H = field.clientHeight;
          if (W <= 0 || H <= 0) return;
          let best = null;
          for (const c of arrangements(spots.length)) {
            const sz = Math.min(W / c.w, H / c.h);
            const score = sz * (c.bonus || 1);
            if (!best || score > best.score) best = { c, sz, score };
          }
          const sz = Math.floor(Math.min(best.sz, 460));
          const ox = (W - best.c.w * sz) / 2, oy = (H - best.c.h * sz) / 2 + HEAD * sz;
          row.style.setProperty('--s', sz + 'px');
          spots.forEach((sp, i) => {
            sp.style.left = Math.round(ox + best.c.pos[i][0] * sz) + 'px';
            sp.style.top = Math.round(oy + best.c.pos[i][1] * sz) + 'px';
          });
        };
        layout();
        if (stopLayout) stopLayout();
        if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe(field); stopLayout = () => ro.disconnect(); }
        else { window.addEventListener('resize', layout); stopLayout = () => window.removeEventListener('resize', layout); }
        void scene.offsetWidth;
        scene.classList.remove('nuonuopop-hidden');

        let caught = 0, guguTaps = 0, escapes = 0, wrongs = 0, nuoSpot = null, ending = false;

        // ---- popping up / hiding ----
        function place(s, who, state) {
          const w = WHO[who], top = s.cv.top;
          s.whoEl.style.setProperty('--bw', (w.w * 100) + '%');
          s.whoEl.style.setProperty('--ar', String(1 / w.ar));
          s.whoEl.style.setProperty('--hide', tyAt(who, w.top, top + 6));
          s.whoEl.style.setProperty('--peek', tyAt(who, w.peek, s.cv.face));
          s.whoEl.style.setProperty('--out', tyAt(who, w.feet, top + 9));
          s.whoEl.dataset.who = who;
          s.classList.remove('is-up', 'is-out');
          if (state) s.classList.add(state);
        }
        function hide(s, o) {
          if (o && s.occ !== o) return;
          if (s.occ) { s.occ.timers.forEach(unlater); s.occ.state = 'gone'; }
          s.occ = null;
          if (s === nuoSpot) nuoSpot = null;
          s.classList.remove('is-up', 'is-out', 'nuonuopop-wiggle', 'nuonuopop-hint', 'nuonuopop-flip');
        }

        // pops `who` up in spot s; resolves 'caught' (Nuonuo tapped), 'gugu' (Gugu tapped, after her little show) or 'away'
        function pop(s, who, stay) {
          return new Promise(resolve => {
            const o = { who, state: 'up', timers: [], resolve };
            s.occ = o;
            const w = WHO[who];
            s.pic.src = Friends.img(who, w.peekPose);
            s.pic.style.aspectRatio = String(1 / w.ar);
            place(s, who, null);
            void s.offsetWidth;
            s.classList.add('is-up');
            if (who === 'nuonuo') {
              nuoSpot = s;
              wrongs = 0;
              Sound.pop(3);
              if (escapes >= 2) s.classList.add('nuonuopop-hint');
              if (!stay) {
                // level 1: she waits for him; after a while she wiggles and calls
                o.timers.push(later(() => {
                  if (o.state !== 'up') return;
                  s.classList.add('nuonuopop-wiggle');
                  ctx.speak(T[ctx.L].there, 150, () => Friends.say('nuonuo', { clip: 'nuo' }));
                }, 3500));
                const call = () => {
                  if (o.state !== 'up') return;
                  Friends.say('nuonuo', { clip: pick(['nuo', 'nunu']), vol: 0.8 });
                  o.timers.push(later(call, 7000));
                };
                o.timers.push(later(call, 10000));
              }
            } else {
              Sound.bubble();
            }
            if (stay) {
              o.timers.push(later(() => {
                if (o.state !== 'up') return;
                if (who === 'nuonuo' && Math.random() < 0.4) Friends.say('nuonuo', { clip: 'no', vol: 0.6 });
                Sound.whoosh();
                hide(s, o);
                resolve('away');
              }, stay));
            }
          });
        }

        async function tapGugu(s, o) {
          o.state = 'tapped';
          o.timers.forEach(unlater);
          guguTaps++;
          wrongs++;
          if (nuoSpot && wrongs >= 2) nuoSpot.classList.add('nuonuopop-hint');
          s.pic.src = Friends.img('gugu', WHO.gugu.outPose);
          s.classList.remove('is-up');
          s.classList.add('is-out');
          later(() => { if (s.occ === o) replay(s, 'nuonuopop-flip'); }, 250);
          Sound.whoosh();
          Sound.giggle();
          const c = center(s.whoEl);
          floatUp(c.x, c.y - 20, ['🐧', '✨', '💫'], 3);
          await ctx.speak(() => Friends.say('gugu', { short: true }), 150, T[ctx.L].gugu, 150, T[ctx.L].where);
          if (s.occ === o) {
            s.pic.src = Friends.img('gugu', 'wink');
            await ctx.wait(500);
          }
          hide(s, o);
          o.resolve('gugu');
        }

        function rustle(s, e) {
          Sound.scrub();
          replay(s, 'nuonuopop-wobble');
          const x = e && e.clientX ? e.clientX : center(s).x, y = e && e.clientY ? e.clientY : center(s).y;
          floatUp(x, y, ['🍃', '🌿', '🍃', '🌸'], 2);
          wrongs++;
          if (nuoSpot && wrongs >= 2) nuoSpot.classList.add('nuonuopop-hint');
        }

        function onTap(s, e) {
          if (ending) return;
          const o = s.occ;
          if (o && o.state === 'up' && o.who === 'nuonuo') {
            o.state = 'caught';
            o.timers.forEach(unlater);
            o.resolve('caught');
          } else if (o && o.state === 'up' && o.who === 'gugu') {
            tapGugu(s, o);
          } else if (o && o.state !== 'gone') {
            Sound.tap();
            replay(s.whoEl.querySelector('.nuonuopop-inner'), 'nuonuopop-squish');
          } else {
            rustle(s, e);
          }
        }
        spots.forEach(s => {
          s.addEventListener('pointerdown', e => { e.preventDefault(); onTap(s, e); });
          s.addEventListener('click', e => { if (e.detail === 0) onTap(s, null); });
        });

        // Phoebe at the side: tap her for a squish + chubi
        const cheerPhoebe = () => {
          replay(pBody, 'nuonuopop-hop');
          const c = center(pBtn);
          floatUp(c.x, c.y - 30, FLOATS, 3);
        };
        const tapPhoebe = () => {
          replay(pBody, 'nuonuopop-squish');
          const c = center(pBtn);
          floatUp(c.x, c.y - 20, ['💗', '🍅'], 2);
          Phoebe.say({ short: true });
        };
        pBtn.addEventListener('pointerdown', e => { e.preventDefault(); if (!ending) tapPhoebe(); });
        pBtn.addEventListener('click', e => { if (e.detail === 0 && !ending) tapPhoebe(); });

        // 💤 turns into a ⭐ and flies to the counter
        function flyStar(s, n) {
          const slot = stars[n - 1];
          const a = center(s.zz), b = center(slot);
          s.zz.textContent = '⭐';
          replay(s.zz, 'nuonuopop-zzpop');
          const f = h('span', 'nuonuopop-fly', '⭐');
          f.setAttribute('aria-hidden', 'true');
          f.style.left = a.x + 'px';
          f.style.top = a.y + 'px';
          document.body.appendChild(f);
          live.add(f);
          const done = () => {
            f.remove(); live.delete(f);
            slot.classList.add('on');
            replay(slot, 'nuonuopop-bump');
            Sound.ding(n * 2);
          };
          if (reduced() || !f.animate) { done(); return; }
          const anim = f.animate([
            { transform: 'translate(-50%,-50%) scale(1)', offset: 0 },
            { transform: `translate(calc(-50% + ${(b.x - a.x) * 0.4}px), calc(-50% + ${(b.y - a.y) * 0.4 - 60}px)) scale(1.6)`, offset: 0.45 },
            { transform: `translate(calc(-50% + ${b.x - a.x}px), calc(-50% + ${b.y - a.y}px)) scale(1)`, offset: 1 }
          ], { duration: 750, delay: 250, easing: 'ease-in-out', fill: 'both' });
          anim.onfinish = done;
        }

        async function celebrateCatch(s) {
          caught++;
          escapes = 0;
          // Gugu (if she is up too) ducks away
          spots.forEach(o => { if (o !== s && o.occ) hide(o); });
          s.classList.remove('nuonuopop-hint', 'nuonuopop-wiggle');
          s.pic.src = Friends.img('nuonuo', WHO.nuonuo.outPose);
          s.classList.remove('is-up');
          s.classList.add('is-out');
          replay(s.whoEl.querySelector('.nuonuopop-inner'), 'nuonuopop-jump');
          Sound.whoosh();
          Sound.correct();
          ctx.burst(s.whoEl, 10);
          flyStar(s, caught);
          const Lc = ctx.L;
          const line = caught % 2 === 1 ? T[Lc].peekaboo : T[Lc].there;
          ctx.prompt(line);
          const parts = [line, 120, () => Friends.say('nuonuo', { clip: pick(['nuonuo', 'nunu']) }), 150, cap(NUMBERS[Lc][caught - 1]) + '!'];
          if (caught % 2 === 0 && caught < GOAL) parts.push(150, () => { cheerPhoebe(); return Phoebe.say({ short: true }); });
          await ctx.speak(...parts);
          await ctx.wait(250);
          hide(s);
          s.zz.textContent = '💤';
          ctx.prompt(T[ctx.L].where);
        }

        // ---- the round ----
        const ask = () => ctx.speak(T[ctx.L].where);
        ctx.prompt(T[L].where);
        ctx.onRepeat(() => { ctx.prompt(T[ctx.L].where); ask(); });
        if (first) {
          first = false;
          await ctx.speak(T[L].where, 150, () => Phoebe.say({ short: true }));
        } else {
          await ctx.speak(T[L].where);
        }
        await ctx.wait(300);

        let last = -1, guguRun = 0;
        const freeSpot = (not = []) => {
          const opts = spots.map((_, i) => i).filter(i => i !== last && !spots[i].occ && !not.includes(i));
          return opts.length ? pick(opts) : spots.findIndex(s => !s.occ);
        };
        while (caught < GOAL) {
          const i = freeSpot();
          last = i;
          const s = spots[i];
          // a little rustle first: something is coming!
          replay(s, 'nuonuopop-shake');
          await ctx.wait(cfg.shake);
          s.classList.remove('nuonuopop-shake');
          if (cfg.gugu && guguRun < 1 && caught > 0 && Math.random() < cfg.gugu) {
            guguRun++;
            await pop(s, 'gugu', Math.round((cfg.stay || 3000) * 0.9));
          } else {
            guguRun = 0;
            if (cfg.both && Math.random() < cfg.both) {
              const j = freeSpot([i]);
              if (j >= 0 && j !== i) later(() => { if (!spots[j].occ && !ending && s.occ && s.occ.state === 'up') pop(spots[j], 'gugu', cfg.stay + 300); }, 200);
            }
            const stay = cfg.stay ? Math.round(cfg.stay * (escapes >= 2 ? 1.6 : 1)) : 0;
            const res = await pop(s, 'nuonuo', stay);
            if (res === 'caught') await celebrateCatch(s);
            else escapes++;
          }
          await ctx.wait(cfg.gap[0] + rand(cfg.gap[1] - cfg.gap[0]));
        }

        // ---- round end: Nuonuo falls asleep against Phoebe ----
        ending = true;
        ctx.onRepeat(null);
        spots.forEach(o => hide(o));
        await ctx.wait(300);
        const lap = h('div', 'nuonuopop-lap', `
          <div class="nuonuopop-lapbox">
            <img class="nuonuopop-lapphoebe phoebe-anim" src="${Phoebe.img('plain')}" alt="" draggable="false">
            ${Friends.pic('nuonuo', 'sleepy', 'nuonuopop-lapnuo phoebe-anim')}
            <span class="nuonuopop-z nuonuopop-z1 phoebe-anim">Z</span><span class="nuonuopop-z nuonuopop-z2 phoebe-anim">z</span><span class="nuonuopop-z nuonuopop-z3 phoebe-anim">z</span>
          </div>`);
        lap.setAttribute('aria-hidden', 'true');
        scene.appendChild(lap);
        void lap.offsetWidth;
        lap.classList.add('on');
        Sound.sparkle();
        ctx.prompt(T[ctx.L].sleep);
        await ctx.wait(600);
        await ctx.speak(T[ctx.L].well, 150, () => Phoebe.say({ long: true }), 200, T[ctx.L].tired, 150,
          () => Friends.say('nuonuo', { clip: 'wuwu', vol: 0.8 }), 150, T[ctx.L].sleep);
        await ctx.wait(500);
        await ctx.result(guguTaps <= 2);
        await Phoebe.reward(ctx);
        ctx.newRound();
        round();
      }
      round();
    }
  });
})();
