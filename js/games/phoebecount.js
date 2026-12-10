/* Counting tomatoes — Phoebe loves tomatoes. "Give Phoebe two tomatoes!": tap or drag tomatoes onto her plate.
   Every tomato that lands fills one outline on the plate and is counted aloud (one-to-one counting).
   There are always more tomatoes than she asks for, but once the plate is full the extra ones only wobble,
   so he can't get it wrong. Then Phoebe eats them and says thank you.
   Levels: 1–2 → 1–3 → 2–5 tomatoes. */
(() => {
  // every sentence of this game (plain strings / arrays of strings only — tools/phrases.js collects them)
  const T = Phoebe.text('phoebecount', {
    nl: {
      give: ['', 'Geef Phoebe één tomaat!', 'Geef Phoebe twee tomaten!', 'Geef Phoebe drie tomaten!', 'Geef Phoebe vier tomaten!', 'Geef Phoebe vijf tomaten!'],
      thanks: 'Mmm, lekker! Dank je!'
    },
    pl: {
      give: ['', 'Daj Phoebe jeden pomidor!', 'Daj Phoebe dwa pomidory!', 'Daj Phoebe trzy pomidory!', 'Daj Phoebe cztery pomidory!', 'Daj Phoebe pięć pomidorów!'],
      thanks: 'Mmm, pycha! Dziękuję!'
    },
    en: {
      give: ['', 'Give Phoebe one tomato!', 'Give Phoebe two tomatoes!', 'Give Phoebe three tomatoes!', 'Give Phoebe four tomatoes!', 'Give Phoebe five tomatoes!'],
      thanks: 'Mmm, yummy! Thank you!'
    }
  });
  GAME_TITLES.phoebecount = { nl: 'Tomaatjes tellen', pl: 'Liczymy pomidorki', en: 'Counting tomatoes' };

  /* ---------- pictures ---------- */
  const OL = '#22303f';
  const BODY = 'M50 30 C60 22 90 26 93 55 C95 80 75 95 50 95 C25 95 5 80 7 55 C10 26 40 22 50 30 Z';
  // leafy green star on top (flattened so the leaves spread sideways)
  const CALYX = (() => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.5 : 15;
      pts.push((50 + Math.cos(a) * r * 1.3).toFixed(1) + ' ' + (30 + Math.sin(a) * r * 0.62).toFixed(1));
    }
    return 'M' + pts.join(' L') + ' Z';
  })();
  const TOMATO = `<svg class="phoebecount-tom" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="${BODY}" fill="#ff4b3a"/>
    <path d="M15 68 C27 87 73 87 85 68 C81 83 67 91 50 91 C33 91 19 83 15 68 Z" fill="#e2352b" stroke="none"/>
    <ellipse cx="29" cy="50" rx="6" ry="11" transform="rotate(22 29 50)" fill="#fff" opacity=".6" stroke="none"/>
    <circle cx="35" cy="67" r="3" fill="#fff" opacity=".45" stroke="none"/>
    <path d="M50 27 Q50 17 56 11" fill="none" stroke-width="8"/>
    <path d="M50 27 Q50 17 56 11" fill="none" stroke="#3a9a4c" stroke-width="3.5"/>
    <path d="${CALYX}" fill="#45c35c"/>
  </g></svg>`;
  // empty place on the plate: dashed tomato outline
  const OUTLINE = `<svg class="phoebecount-slotsvg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="${BODY}" fill="rgba(255,90,70,.10)" stroke="#ff7a6a" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/></svg>`;
  const HEART = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z" fill="#ff5d8f" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/></svg>`;

  App.register({
    id: 'phoebecount',
    color: '#ff6b4a',
    maxLevel: 3,
    icon: () => `<div class="phoebecount-icon">${Phoebe.icon('plain')}${TOMATO}</div>`,
    start(ctx) {
      Phoebe.preload();
      const RANGE = { 1: [1, 2], 2: [1, 3], 3: [2, 5] };
      const TOTAL = { 1: 4, 2: 5, 3: 7 };          // tomatoes in the basket (always more than needed)
      const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const flyers = new Set();
      let idleT = null, lastN = 0, lastLook = null;
      ctx.cleanup(() => { clearTimeout(idleT); flyers.forEach(f => f.remove()); });

      const restart = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
      const squareOf = r => {
        const s = Math.min(r.width, r.height);
        return { left: r.left + (r.width - s) / 2, top: r.top + (r.height - s) / 2, width: s, height: s };
      };

      // a tomato flies from one rect to another (arc), then the promise resolves
      function fly(from, to, html, { dur = 420, fade = false, arc = true } = {}) {
        return new Promise(res => {
          if (still || !from.width) { res(); return; }
          const g = h('div', 'phoebecount-fly', html);
          Object.assign(g.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
          document.body.appendChild(g);
          flyers.add(g);
          const dx = to.left + to.width / 2 - from.left - from.width / 2;
          const dy = to.top + to.height / 2 - from.top - from.height / 2;
          const s = to.width / from.width;
          const lift = arc ? Math.min(90, Math.abs(dx) * 0.3 + 30) : 0;
          const a = g.animate([
            { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
            { transform: `translate(${dx / 2}px, ${dy / 2 - lift}px) scale(${(1 + s) / 2})`, opacity: 1, offset: 0.5 },
            { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: fade ? 0 : 1 }
          ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' });
          a.onfinish = () => { g.remove(); flyers.delete(g); res(); };
        });
      }

      function hearts(el) {
        if (still) return;
        const r = el.getBoundingClientRect();
        for (let i = 0; i < 5; i++) {
          const s = h('div', 'phoebecount-heart phoebe-anim', HEART);
          s.style.left = (r.left + r.width * (0.3 + Math.random() * 0.4)) + 'px';
          s.style.top = (r.top + r.height * 0.55) + 'px';
          s.style.setProperty('--dx', (rand(140) - 70) + 'px');
          s.style.animationDelay = (i * 130) + 'ms';
          document.body.appendChild(s);
          flyers.add(s);
          setTimeout(() => { s.remove(); flyers.delete(s); }, 1900 + i * 130);
        }
      }

      function round() {
        ctx.stage.innerHTML = '';
        clearTimeout(idleT);
        const L = ctx.newRound();
        const lvl = Math.min(Math.max(ctx.level, 1), 3);
        const [lo, hi] = RANGE[lvl];
        let n = randInt(lo, hi);
        if (n === lastN) n = randInt(lo, hi);
        lastN = n;
        const total = Math.max(TOTAL[lvl], n + 2);
        const look = pick(['plain', 'plain', 'hat', 'santa'].filter(l => l !== lastLook));
        lastLook = look;

        const scene = h('div', 'pc-scene', `
          <div class="pc-table">
            <button type="button" class="pc-phoebe" aria-label="Phoebe">
              <img class="phoebe-anim" src="${Phoebe.img(look)}" alt="" draggable="false">
              <div class="pc-bubble" aria-hidden="true"><b>${n}</b>${TOMATO}</div>
            </button>
            <div class="pc-plate" data-n="${n}">${`<div class="pc-slot">${OUTLINE}</div>`.repeat(n)}</div>
          </div>
          <div class="pc-tray"></div>`);
        ctx.stage.appendChild(scene);
        const phoebeEl = scene.querySelector('.pc-phoebe'), img = phoebeEl.querySelector('img');
        const plate = scene.querySelector('.pc-plate'), tray = scene.querySelector('.pc-tray');
        const slots = [...plate.querySelectorAll('.pc-slot')];
        slots[0].classList.add('pc-next');
        const toms = [];
        let given = 0, landed = 0, eating = false;

        const q = T[L].give[n];
        ctx.prompt(q);
        ctx.onRepeat(() => ctx.speak(q));

        // no tomato for a while: one tomato glows and the question comes again
        function armIdle() {
          clearTimeout(idleT);
          idleT = setTimeout(() => {
            if (!ctx.alive() || eating || given >= n) return;
            const left = toms.filter(t => !t.classList.contains('pc-used'));
            if (left.length && !left.some(t => t.classList.contains('pc-hint'))) pick(left).classList.add('pc-hint');
            ctx.speak(q);
            armIdle();
          }, 8000);
        }

        const overTarget = (x, y) => ctx.inZone(plate, x, y) || ctx.inZone(phoebeEl, x, y);

        function give(el, from) {
          if (el.classList.contains('pc-used')) return false;
          if (eating || given >= n) {              // plate is full: the extra tomato just wobbles
            restart(el, 'pc-wobble');
            Sound.tap();
            return false;
          }
          const k = ++given;
          el.classList.add('pc-used');
          toms.forEach(t => t.classList.remove('pc-hint'));
          slots.forEach(s => s.classList.remove('pc-next'));
          if (k < n) slots[k].classList.add('pc-next');
          const slot = slots[k - 1];
          Sound.pop(k);
          if (k < n) armIdle(); else clearTimeout(idleT);
          fly(from, squareOf(slot.getBoundingClientRect()), TOMATO).then(() => land(slot, k));
          return true;
        }

        function land(slot, k) {
          if (!ctx.alive()) return;
          slot.innerHTML = TOMATO + `<b class="pc-num">${k}</b>`;
          slot.classList.add('pc-full');
          restart(slot, 'pc-plop');
          restart(phoebeEl, 'pc-squish');
          Sound.ding(k * 2);
          landed++;
          const said = ctx.speak(cap(NUMBERS[L][k - 1]) + '!');
          if (landed === n) eat(said);
        }

        async function eat(said) {
          eating = true;
          clearTimeout(idleT);
          ctx.onRepeat(null);
          toms.forEach(t => t.classList.remove('pc-hint'));
          await said;
          await ctx.wait(250);
          // she eats them one by one
          phoebeEl.classList.remove('pc-squish', 'pc-hop');
          phoebeEl.classList.add('pc-chew');
          Sound.munch();
          const ir = img.getBoundingClientRect();
          const mw = ir.width * 0.1;
          const mouth = { left: ir.left + ir.width * 0.5 - mw / 2, top: ir.top + ir.height * 0.72 - mw / 2, width: mw, height: mw };
          await Promise.all(slots.map((s, i) => ctx.wait(i * 190).then(() => {
            const r = squareOf(s.getBoundingClientRect());
            s.classList.remove('pc-full', 'pc-plop');
            s.innerHTML = '';
            return fly(r, mouth, TOMATO, { dur: 380, fade: true, arc: false });
          })));
          if (n > 2) Sound.munch();
          await ctx.wait(450);
          phoebeEl.classList.remove('pc-chew');
          restart(phoebeEl, 'pc-hop');
          Sound.correct();
          ctx.burst(phoebeEl, 14);
          hearts(img);
          ctx.prompt(T[L].thanks);
          await ctx.speak(T[L].thanks, 200, () => Phoebe.say({ long: true }));
          await ctx.result(true);
          await Phoebe.reward(ctx);
          await ctx.wait(400);
          round();
        }

        // the basket of tomatoes: tap one, or drag it onto the plate / Phoebe
        for (let i = 0; i < total; i++) {
          const el = h('button', 'pc-tom', TOMATO);
          el.type = 'button';
          tray.appendChild(el);
          toms.push(el);
          ctx.dragify(el, {
            onTap: () => give(el, squareOf(el.getBoundingClientRect())),
            onDrop: (x, y) => {
              if (!overTarget(x, y)) return false;
              const r = squareOf(el.getBoundingClientRect());
              return give(el, { left: x - r.width / 2, top: y - r.height / 2, width: r.width, height: r.height });
            },
            onOver: (x, y) => plate.classList.toggle('over', overTarget(x, y))
          });
        }
        ctx.fitGrid(tray, total, 1);

        // tapping Phoebe: she squishes and says "chubi"
        phoebeEl.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (eating) return;
          restart(phoebeEl, 'pc-squish');
          Phoebe.say({ short: true, stopSpeech: true });
        });

        ctx.speak(() => Phoebe.say({ short: true }), 150, q);
        armIdle();
      }
      round();
    }
  });
})();
