/* Catch tomatoes — Phoebe stands on the grass with a big picnic basket balanced on her head and
   tomatoes fall from the sky. Drag anywhere (or just tap somewhere) and she slides there.
   Every catch plops into the basket (rising pop), the basket fills up visibly and the counter goes up;
   every 2–3 catches she says "chubi". Missed tomatoes just bounce on the grass and roll away (no fail sound).
   Sometimes a golden tomato ✨ falls: big sparkle + long chubi. When the basket is full she sits down,
   eats them all, hops and cheers.
   Levels: 1 → 5 catches, slow, one at a time, wide basket, falling near Phoebe (and gently pulled in);
           2 → 7 catches, faster, sometimes two at once, strawberries 🍓 count too;
           3 → 9 catches, faster still, up to three at once, from anywhere. */
(() => {
// every sentence of this game (plain strings / arrays of strings only — tools/phrases.js collects them)
const T = Phoebe.text('phoebecatch', {
  nl: {
    go: 'Vang de tomaten!',
    move: 'Schuif Phoebe met je vinger!',
    golden: 'Wauw, een gouden tomaat!',
    berry: 'Een aardbei! Lekker!',
    done: ['Wat heb je veel gevangen!', 'Hoera, een mand vol tomaten!', 'Goed gevangen! Phoebe smult ervan!']
  },
  pl: {
    go: 'Łap pomidory!',
    move: 'Przesuwaj Phoebe paluszkiem!',
    golden: 'Ojej, złoty pomidor!',
    berry: 'Truskawka! Pycha!',
    done: ['Ale dużo złapałeś!', 'Hura, pełny koszyk pomidorów!', 'Brawo! Phoebe zajada pomidory!']
  },
  en: {
    go: 'Catch the tomatoes!',
    move: 'Move Phoebe with your finger!',
    golden: 'Wow, a golden tomato!',
    berry: 'A strawberry! Yummy!',
    done: ['You caught so many!', 'Hooray, a basket full of tomatoes!', 'Good catching! Phoebe loves them!']
  }
});
GAME_TITLES.phoebecatch = { nl: 'Tomaten vangen', pl: 'Łap pomidory', en: 'Catch tomatoes' };

/* picnic basket: back half (inside + far rim + handle) and front half (body + near rim);
   the caught tomatoes sit between the two layers. Both share viewBox 0 -24 100 80 (rim centre y = 14). */
const BASKET_BACK = `<svg class="pcat-bk" viewBox="0 -24 100 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M14 14 C12 -24 88 -24 86 14" fill="none" stroke="#8a5424" stroke-width="7" stroke-linecap="round"/>
  <path d="M14 14 C12 -24 88 -24 86 14" fill="none" stroke="#d08a42" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="50" cy="14" rx="46" ry="10" fill="#6e3f1a"/>
  <ellipse cx="50" cy="14" rx="46" ry="10" fill="none" stroke="#c47a35" stroke-width="5"/>
</svg>`;
const BASKET_FRONT = `<svg class="pcat-bk" viewBox="0 -24 100 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M4 14 A46 10 0 0 0 96 14 L86 49 Q84 55 76 55 L24 55 Q16 55 14 49 Z" fill="#e3a25a" stroke="#8a5424" stroke-width="3" stroke-linejoin="round"/>
  <path d="M9 31 Q50 40 91 31 L88 41 Q50 50 12 41 Z" fill="#ff5d6c"/>
  <path d="M21 33.5 L21 44 M33 35.5 L33 46 M45 36.3 L45 47 M57 36.3 L57 47 M69 35.5 L69 46 M81 33.5 L81 44" stroke="#fff" stroke-width="5" opacity=".75"/>
  <path d="M10 26 Q50 33 90 26 M15 50 Q50 54 85 50" fill="none" stroke="#b9732f" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M4 14 A46 10 0 0 0 96 14" fill="none" stroke="#c47a35" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M10 18 A42 8 0 0 0 40 23.6" fill="none" stroke="#f3c387" stroke-width="2" stroke-linecap="round"/>
</svg>`;

App.register({
  id: 'phoebecatch',
  color: '#2ec4b6',
  maxLevel: 3,
  icon: () => `<div class="phoebecatch-icon">${Phoebe.icon('plain')}<span class="phoebecatch-icon-tom phoebe-anim" aria-hidden="true">🍅</span></div>`,
  start(ctx) {
    Phoebe.preload();
    const LOOKS = ['plain', 'hat', 'santa'];
    const HEAD = { plain: 21, hat: 12.5, santa: 4 };        // top of her head / hat in the picture box (%)
    const NEED = { 1: 5, 2: 7, 3: 9 };                       // catches per round
    const FALL = { 1: 4.6, 2: 3.5, 3: 2.7 };                 // seconds from the sky to the basket
    const ZONE = { 1: 0.8, 2: 0.62, 3: 0.54 };               // half catch width, as part of the basket width
    const MAXF = { 1: 1, 2: 2, 3: 3 };                       // things falling at the same time
    const GAP = { 1: 0.8, 2: 1.7, 3: 1.15 };                 // seconds between new ones
    // places in the basket (centre x %, bottom %): bottom row first, middle first, so it fills up into a heap
    const SLOTS = [[38, 32], [62, 32], [14, 30], [86, 30], [50, 47], [26, 45], [74, 45], [38, 61], [62, 61]];
    const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (ctx.alive()) fn(); }, ms); timers.add(t); };
    let raf = 0, ro = null;
    ctx.cleanup(() => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); if (ro) ro.disconnect(); });

    const wrap = h('div', 'pcat-wrap', `
      <div class="pcat-sky" aria-hidden="true"><i class="pcat-sun phoebe-anim"></i><i class="pcat-cloud pcat-c1 phoebe-anim"></i><i class="pcat-cloud pcat-c2 phoebe-anim"></i></div>
      <div class="pcat-grass" aria-hidden="true"><span>🌼</span><span>🌷</span><span>🌼</span><span>🌸</span><span>🌷</span></div>
      <div class="pcat-shadows" aria-hidden="true"></div>
      <div class="pcat-girl" role="img" aria-label="Phoebe">
        <div class="pcat-body phoebe-anim">
          <img class="pcat-img" alt="" draggable="false">
          <div class="pcat-basket">${BASKET_BACK}<div class="pcat-pile"></div>${BASKET_FRONT}</div>
        </div>
        <div class="pcat-hand phoebe-anim" aria-hidden="true">👆</div>
      </div>
      <div class="pcat-items" aria-hidden="true"></div>
      <div class="pcat-count" aria-live="polite"><span aria-hidden="true">🍅</span><b class="pcat-got">0</b><i>/</i><b class="pcat-need">5</b></div>`);
    ctx.stage.appendChild(wrap);
    const girl = wrap.querySelector('.pcat-girl');
    const body = wrap.querySelector('.pcat-body');
    const img = wrap.querySelector('.pcat-img');
    const basket = wrap.querySelector('.pcat-basket');
    const pile = wrap.querySelector('.pcat-pile');
    const hand = wrap.querySelector('.pcat-hand');
    const itemsEl = wrap.querySelector('.pcat-items');
    const shadowsEl = wrap.querySelector('.pcat-shadows');
    const countEl = wrap.querySelector('.pcat-count');
    const gotEl = wrap.querySelector('.pcat-got');
    const needEl = wrap.querySelector('.pcat-need');

    const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    /* ---------- sizes (re-measured on every resize) ---------- */
    let W = 0, H = 0, S = 50, gW = 100, restY = 0, lineY = 0, bW = 60, bH = 48;
    let phX = 0, tx = 0, tilt = 0;
    const clampX = x => clamp(x, gW * 0.45, Math.max(gW * 0.45, W - gW * 0.45));
    function measure() {
      W = wrap.clientWidth; H = wrap.clientHeight;
      if (!W || !H) return;
      gW = Math.round(clamp(Math.min(W * 0.36, H * 0.3), 78, 230));
      S = Math.round(clamp(Math.min(W, H) * 0.12, 44, 88));
      const grass = Math.round(Math.max(26, H * 0.11));
      wrap.style.setProperty('--pcat-gw', gW + 'px');
      wrap.style.setProperty('--pcat-s', S + 'px');
      wrap.style.setProperty('--pcat-grass', grass + 'px');
      bW = basket.offsetWidth; bH = basket.offsetHeight;
      wrap.style.setProperty('--pcat-bw', bW + 'px');
      lineY = girl.offsetTop + body.offsetTop + basket.offsetTop + bH * 0.46;   // the basket's rim
      restY = H - grass * 0.42 - S * 0.4;                                     // a tomato lying on the grass
      phX = clampX(phX || W / 2);
      tx = clampX(tx || W / 2);
    }

    /* ---------- round state ---------- */
    let lvl = 1, need = 5, caught = 0, misses = 0, missStreak = 0, spawned = 0;
    let goldUsed = false, berrySaid = false, hintGiven = false, talking = false;
    let phase = 'idle', clock = 0, nextAt = 0, nextChubi = 2, lastInput = 0, lastLook = null, lastDone = -1, lastPoke = 0;
    let items = [];

    // say something without a chubi clip over it (catch chubis wait until she's done talking)
    let talkSeq = 0;
    function talk(...parts) {
      const me = ++talkSeq;
      talking = true;
      const my = ctx.speak(...parts);
      my.then(() => { if (me === talkSeq) talking = false; });
      return my;
    }

    function float(x, y, chars, n = 1) {
      if (still) return;
      for (let i = 0; i < n; i++) {
        const s = h('span', 'pcat-float phoebe-anim', pick(chars));
        s.style.left = (x + rand(40) - 20) + 'px';
        s.style.top = (y + rand(20) - 10) + 'px';
        s.style.setProperty('--dx', (rand(120) - 60) + 'px');
        s.style.animationDelay = (i * 90) + 'ms';
        wrap.appendChild(s);
        later(() => s.remove(), 1300 + i * 90);
      }
    }

    function removeItem(it) {
      it.el.remove();
      it.sh.remove();
      items = items.filter(o => o !== it);
    }

    function spawn(kind, x) {
      const el = h('div', 'pcat-item' + (kind === 'gold' ? ' pcat-gold' : ''),
        kind === 'berry' ? '🍓' : kind === 'gold' ? '🍅<i class="pcat-glint phoebe-anim">✨</i>' : '🍅');
      const sh = h('div', 'pcat-shadow');
      itemsEl.appendChild(el);
      shadowsEl.appendChild(sh);
      const speed = (lineY + S * 0.6) / FALL[lvl] * (lvl === 3 ? 0.9 + Math.random() * 0.25 : 1);
      items.push({ el, sh, kind, x, y: -S * 0.6, vx: 0, vy: speed, rot: rand(40) - 20, spin: rand(90) - 45, state: 'fall', bounces: 0, age: 0 });
      spawned++;
    }

    function spawnX() {
      const lo = S * 0.7, hi = W - S * 0.7;
      if (lvl === 1) return clamp(missStreak >= 2 ? phX : phX + (Math.random() * 2 - 1) * W * 0.28, lo, hi);
      if (lvl === 2 && Math.random() < 0.5) return clamp(phX + (Math.random() * 2 - 1) * W * 0.35, lo, hi);
      return lo + Math.random() * (hi - lo);
    }

    function nextKind() {
      if (!goldUsed && spawned >= 2 && Math.random() < 0.16) { goldUsed = true; return 'gold'; }
      if (lvl >= 2 && Math.random() < 0.25) return 'berry';
      return 'tomato';
    }

    function maybeSpawn() {
      const falling = items.filter(it => it.state === 'fall').length;
      if (clock < nextAt || falling >= MAXF[lvl] || caught + falling >= need) return;
      const x1 = spawnX();
      spawn(nextKind(), x1);
      // sometimes two at once (level 2 and 3), well apart
      if (lvl >= 2 && Math.random() < 0.3 && falling + 2 <= MAXF[lvl] && caught + falling + 2 <= need) {
        let x2 = x1;
        for (let k = 0; k < 8 && Math.abs(x2 - x1) < W * 0.28; k++) x2 = S * 0.7 + Math.random() * (W - S * 1.4);
        if (Math.abs(x2 - x1) >= W * 0.28) spawn(nextKind(), x2);
      }
      nextAt = clock + GAP[lvl] * (0.85 + Math.random() * 0.3);
    }

    /* ---------- catching ---------- */
    function catchIt(it) {
      it.state = 'caught';
      items = items.filter(o => o !== it);
      it.sh.remove();
      caught = Math.min(caught + 1, SLOTS.length);
      missStreak = 0;
      if (lvl === 1) nextAt = Math.max(nextAt, clock + 0.6);
      const [cx, cb] = SLOTS[caught - 1];
      const p = h('span', 'pcat-piece pcat-wait' + (it.kind === 'gold' ? ' pcat-gold' : ''), it.kind === 'berry' ? '🍓' : '🍅');
      p.style.left = cx + '%';
      p.style.bottom = cb + '%';
      pile.appendChild(p);
      const land = () => { it.el.remove(); p.classList.remove('pcat-wait'); replay(p, 'pcat-plop'); };
      if (still) land();
      else {
        const wr = wrap.getBoundingClientRect(), pr = p.getBoundingClientRect();
        const toX = pr.left - wr.left + pr.width / 2 - S / 2, toY = pr.top - wr.top + pr.height / 2 - S / 2;
        const a = it.el.animate([
          { transform: it.el.style.transform },
          { transform: `translate3d(${toX.toFixed(1)}px, ${toY.toFixed(1)}px, 0) scale(${(pr.width / S).toFixed(2)})` }
        ], { duration: 170, easing: 'ease-in', fill: 'forwards' });
        a.onfinish = land;
      }

      Sound.pop(caught + 1);
      gotEl.textContent = caught;
      replay(countEl, 'pcat-bump');
      replay(body, 'pcat-squish');
      const fx = phX, fy = lineY - bH * 0.2;
      float(fx, fy, ['💗', '✨', '💖', '⭐']);

      if (it.kind === 'gold') {
        Sound.sparkle();
        ctx.burst(basket, 16);
        float(fx, fy, ['✨', '⭐', '🌟', '✨'], 6);
        replay(body, 'pcat-hop');
        if (caught < need) talk(() => Phoebe.say({ long: true }), 150, T[ctx.L].golden);
        nextChubi = caught + randInt(2, 3);
      } else if (it.kind === 'berry' && !berrySaid && caught < need) {
        berrySaid = true;
        Sound.ding(caught);
        talk(T[ctx.L].berry);
        nextChubi = caught + randInt(2, 3);
      } else if (caught >= nextChubi && caught < need) {
        if (!talking) Phoebe.say({ short: true });
        nextChubi = caught + randInt(2, 3);
      }
      if (caught >= need) finish();
    }

    function missed(it) {
      it.state = 'miss';
      misses++;
      missStreak++;
      // it rolls away from Phoebe, never into her
      it.vx = (it.x < phX ? -1 : 1) * W * (0.18 + Math.random() * 0.1);
      if (lvl === 1) nextAt = Math.max(nextAt, clock + 0.6);
    }

    /* ---------- the end of a round: she sits, eats, hops, cheers ---------- */
    async function finish() {
      phase = 'done';
      ctx.onRepeat(null);
      hand.classList.remove('on');
      items.forEach(it => {
        it.sh.remove();
        if (still) { it.el.remove(); return; }
        const a = it.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
        a.onfinish = () => it.el.remove();
      });
      items = [];
      await ctx.wait(450);
      tx = clampX(W / 2);                       // she walks to the middle and sits down
      await ctx.wait(450);
      girl.classList.add('pcat-sit');
      await ctx.wait(350);
      const pieces = [...pile.children].reverse();
      for (let i = 0; i < pieces.length; i++) {
        const pc = pieces[i];
        const wr = wrap.getBoundingClientRect(), pr = pc.getBoundingClientRect(), gr = girl.getBoundingClientRect();
        const mx = gr.left - wr.left + gr.width * 0.5, my = gr.top - wr.top + gr.height * 0.66;
        if (!still) {
          const f = h('span', 'pcat-fly' + (pc.classList.contains('pcat-gold') ? ' pcat-gold' : ''), pc.textContent);
          Object.assign(f.style, { width: pr.width + 'px', height: pr.height + 'px', fontSize: getComputedStyle(pc).fontSize });
          const fx = pr.left - wr.left, fy = pr.top - wr.top;
          wrap.appendChild(f);
          const a = f.animate([
            { transform: `translate3d(${fx}px, ${fy}px, 0) scale(1)`, opacity: 1 },
            { transform: `translate3d(${mx - pr.width / 2}px, ${my - pr.height / 2}px, 0) scale(.35)`, opacity: 0.2 }
          ], { duration: 300, easing: 'ease-in', fill: 'forwards' });
          a.onfinish = () => f.remove();
        }
        pc.remove();
        if (i % 2 === 0) Sound.munch();
        later(() => replay(body, 'pcat-chew'), 260);
        await ctx.wait(still ? 120 : 230);
      }
      await ctx.wait(450);
      girl.classList.remove('pcat-sit');
      replay(body, 'pcat-hop');
      Sound.sparkle();
      ctx.burst(girl, 14);
      const gr = girl.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      float(gr.left - wr.left + gr.width / 2, gr.top - wr.top + gr.height * 0.4, ['💗', '🍅', '💖', '✨'], 6);
      const L = ctx.L;
      let k = rand(T[L].done.length);
      if (k === lastDone) k = (k + 1) % T[L].done.length;
      lastDone = k;
      ctx.prompt(T[L].done[k]);
      await ctx.speak(() => Phoebe.say({ long: true }), 200, T[L].done[k]);
      await ctx.result(misses <= need);
      await Phoebe.reward(ctx);
      await ctx.wait(350);
      round();
    }

    /* ---------- a new round ---------- */
    function sayGo() {
      ctx.prompt(T[ctx.L].go);
      talk(() => Phoebe.say({ short: true }), 150, T[ctx.L].go);
    }

    function round() {
      ctx.newRound();
      lvl = clamp(ctx.st.level || 1, 1, 3);
      need = NEED[lvl];
      caught = 0; misses = 0; missStreak = 0; spawned = 0;
      goldUsed = false; berrySaid = false; hintGiven = false;
      clock = 0; nextAt = 1.4; nextChubi = randInt(2, 3);
      items.forEach(it => { it.el.remove(); it.sh.remove(); });
      items = [];
      pile.innerHTML = '';
      const look = pick(LOOKS.filter(l => l !== lastLook));
      lastLook = look;
      img.src = Phoebe.img(look);
      girl.style.setProperty('--pcat-head', HEAD[look] + '%');
      measure();
      gotEl.textContent = '0';
      needEl.textContent = need;
      lastInput = performance.now();
      phase = 'play';
      ctx.onRepeat(sayGo);
      sayGo();
    }

    /* ---------- the animation loop ---------- */
    let lastT = performance.now(), dragId = null, wrapLeft = 0;
    function frame(t) {
      if (!ctx.alive()) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (t - lastT) / 1000));
      lastT = t;
      if (!W) { measure(); if (!W) return; }

      // Phoebe slides towards the finger and leans into it
      const prev = phX;
      phX += (tx - phX) * Math.min(1, dt * (dragId !== null ? 16 : 7));
      const vel = dt ? (phX - prev) / dt : 0;
      tilt += (clamp(vel / W * 14, -9, 9) - tilt) * Math.min(1, dt * 10);
      girl.style.transform = `translate3d(${(phX - gW / 2).toFixed(1)}px, 0, 0) rotate(${tilt.toFixed(2)}deg)`;

      if (phase === 'play') {
        clock += dt;
        maybeSpawn();
        // no finger for a while and things fall past: show how to move her (once per round)
        if (!hintGiven && misses >= 2 && performance.now() - lastInput > 8000) {
          hintGiven = true;
          hand.classList.add('on');
          later(() => hand.classList.remove('on'), 4000);
          talk(T[ctx.L].move);
        }
      }

      const zone = bW * ZONE[lvl] + S * 0.3;
      for (const it of items.slice()) {
        it.age += dt;
        if (it.state === 'fall') {
          it.y += it.vy * dt;
          it.rot += it.spin * dt;
          // level 1: a tomato close to the basket is gently pulled in
          if (lvl === 1 && it.y > lineY * 0.6 && Math.abs(it.x - phX) < zone * 1.8) it.x += (phX - it.x) * Math.min(1, dt * 2.2);
          if (phase === 'play' && it.y >= lineY - S * 0.35 && it.y <= lineY + bH * 0.3 && Math.abs(it.x - phX) < zone) { catchIt(it); continue; }
          if (it.y > lineY + bH * 0.3) missed(it);
        } else if (it.state === 'miss') {
          it.vy += H * 2.4 * dt;
          it.y += it.vy * dt;
          it.x += it.vx * dt;
          it.rot += it.vx * dt * 1.6;
          if (it.y >= restY) {
            it.y = restY;
            if (it.bounces < 2 && it.vy > H * 0.25) {
              it.vy = -it.vy * 0.42;
              if (it.bounces === 0) Sound.bubble();
              it.bounces++;
            } else { it.state = 'roll'; it.vy = 0; }
          }
        } else if (it.state === 'roll') {
          it.x += it.vx * dt;
          it.rot += it.vx * dt / (S * 0.5) * 57.3;
        }
        if (it.x < -S || it.x > W + S || it.age > 12) { removeItem(it); continue; }
        it.el.style.transform = `translate3d(${(it.x - S / 2).toFixed(1)}px, ${(it.y - S / 2).toFixed(1)}px, 0) rotate(${it.rot.toFixed(1)}deg)`;
        const near = clamp((it.y + S) / (restY + S), 0, 1);
        it.sh.style.transform = `translate3d(${(it.x - S / 2).toFixed(1)}px, 0, 0) scale(${(0.35 + near * 0.65).toFixed(2)})`;
        it.sh.style.opacity = (0.25 + near * 0.75).toFixed(2);
      }
    }

    /* ---------- input: drag anywhere, or tap where she should go ---------- */
    const setTarget = clientX => { tx = clampX(clientX - wrapLeft); lastInput = performance.now(); };
    ctx.listen(wrap, 'pointerdown', e => {
      e.preventDefault();
      dragId = e.pointerId;
      try { wrap.setPointerCapture(dragId); } catch (er) { /* ignore */ }
      wrapLeft = wrap.getBoundingClientRect().left;
      setTarget(e.clientX);
      if (hand.classList.contains('on')) hand.classList.remove('on');
      // poking Phoebe herself: squish + chubi
      const r = girl.getBoundingClientRect();
      if (phase === 'play' && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && performance.now() - lastPoke > 700) {
        lastPoke = performance.now();
        replay(body, 'pcat-squish');
        if (!talking) Phoebe.say({ short: true });
      }
    });
    ctx.listen(wrap, 'pointermove', e => { if (e.pointerId === dragId) setTarget(e.clientX); });
    const up = e => { if (e.pointerId === dragId) dragId = null; };
    ctx.listen(wrap, 'pointerup', up);
    ctx.listen(wrap, 'pointercancel', up);
    ctx.listen(wrap, 'lostpointercapture', up);
    // keyboard: arrow keys move her too
    ctx.listen(document, 'keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      tx = clampX(tx + (e.key === 'ArrowLeft' ? -1 : 1) * W * 0.16);
      lastInput = performance.now();
    });

    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measure());
      ro.observe(wrap);
    } else ctx.listen(window, 'resize', measure);

    round();
    raf = requestAnimationFrame(t => { lastT = t; frame(t); });
  }
});
})();
