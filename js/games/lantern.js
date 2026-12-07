/* Ramadan — the sun sets behind the mosque, the crescent moon and stars come out, light the Ramadan lanterns (fanous),
   then it is iftar: count dates onto the plate and pour a glass of water. Ends with "Ramadan Mubarak!" (or "Eid Mubarak!" at Eid).
   Level 1: tap the lanterns (counting, colours). Level 2–3: "Where is the green lantern?" and more dates to count. */
App.register({
  id: 'lantern',
  color: '#3d348b',
  maxLevel: 3,
  icon: () => `<div class="icon-ramadan"><svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#2b2d6e"/>
    <path d="M72 10 A20 20 0 1 0 86 44 A16 16 0 1 1 72 10 Z" fill="#ffe680"/>
    <path d="M56 16 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0 z" fill="#ffe680"/>
    ${RamadanArt.mosque('#171a3d', 0, 56, 100, 44)}</svg><span>${Art2.item('lantern', '#ffb703')}</span></div>`,
  start(ctx) {
    const COLS = ['red', 'yellow', 'green', 'blue', 'purple', 'orange', 'pink'];

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const nLamps = lvl === 1 ? 4 : lvl === 2 ? 5 : 6;
      const nDates = lvl === 1 ? randInt(2, 3) : lvl === 2 ? randInt(3, 5) : randInt(4, 7);
      const cols = sample(COLS, nLamps);
      const eid = Season.isEid();
      const scene = h('div', 'rm-scene', `
        <div class="rm-sky"></div>
        <div class="la-stars">${Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 53) % 100}%;top:${(i * 29) % 45}%;animation-delay:-${i % 3}s"></i>`).join('')}</div>
        <button class="rm-sun"></button>
        <button class="rm-moon">${Art2.item('moon')}</button>
        <div class="rm-mosque"><svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax meet">${RamadanArt.mosque('#1b1f4a', 0, 0, 400, 120)}</svg></div>
        <div class="la-string"></div>
        <div class="la-row"></div>
        <div class="rm-table"></div>`);
      ctx.stage.appendChild(scene);
      const row = scene.querySelector('.la-row'), sun = scene.querySelector('.rm-sun'), table = scene.querySelector('.rm-table');
      scene.querySelector('.rm-moon').addEventListener('pointerdown', e => { e.preventDefault(); Sound.sparkle(); ctx.speak(P.moon[L]); });

      // 1. sunset
      ctx.prompt(P.rmSunset[L]);
      ctx.onRepeat(() => ctx.speak(P.rmSunset[L]));
      ctx.speak(P.rmSunset[L]);
      sun.classList.add('hint');
      await new Promise(res => sun.addEventListener('pointerdown', e => { e.preventDefault(); res(); }, { once: true }));
      sun.classList.remove('hint');
      scene.classList.add('night');
      Sound.whoosh();
      await ctx.wait(1300);
      Sound.sparkle();
      await ctx.speak(P.rmMoon[L]);

      // 2. Ramadan lanterns
      const lamps = cols.map((c, i) => {
        const b = h('button', 'la-lamp', Art2.item('lantern', COLORS[c].hex));
        b.style.setProperty('--glow', COLORS[c].hex);
        b.style.animationDelay = `-${i * 0.3}s`;
        b.dataset.c = c;
        row.appendChild(b);
        return b;
      });
      scene.classList.add('lamps');
      let lit = 0, wrongs = 0, lampsDone;
      const allLit = new Promise(r => { lampsDone = r; });
      const light = b => { b.classList.add('on'); lit++; Sound.ding(lit * 2); ctx.burst(b, 6); if (lit === nLamps) setTimeout(lampsDone, 900); };
      ctx.prompt(P.rmLanterns[L]);
      ctx.onRepeat(() => ctx.speak(P.rmLanterns[L]));
      await ctx.speak(P.rmLanterns[L]);
      if (lvl === 1) {
        lamps.forEach(b => b.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (b.classList.contains('on')) return;
          light(b);
          ctx.speak(cap(NUMBERS[L][lit - 1]) + '!', cap(COLORS[b.dataset.c].word[L]) + '!');
        }));
      } else {
        let target = null, tries = 0;
        const ask = () => {
          const off = lamps.filter(b => !b.classList.contains('on'));
          if (!off.length) return;
          target = pick(off).dataset.c; tries = 0;
          const q = P.whereLantern[L](target);
          ctx.prompt(q); ctx.onRepeat(() => ctx.speak(q)); ctx.speak(q);
        };
        lamps.forEach(b => b.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (b.classList.contains('on')) return;
          if (b.dataset.c === target) {
            lamps.forEach(x => x.classList.remove('hint'));
            light(b);
            ctx.speak(`${ctx.praise()} ${cap(COLORS[target].word[L])}!`);
            if (lit < nLamps) setTimeout(ask, 1300);
            return;
          }
          tries++; wrongs++;
          Sound.wrong();
          b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
          if (tries >= 2) lamps.find(x => x.dataset.c === target).classList.add('hint');
          ctx.speak(cap(COLORS[b.dataset.c].word[L]) + '.', 200, P.whereLantern[L](target));
        }));
        ask();
      }
      await allLit;

      // 3. iftar: count dates onto the plate, then a glass of water
      scene.classList.add('iftar');
      table.innerHTML = `<div class="rm-plate"><svg viewBox="0 0 200 70"><ellipse cx="100" cy="40" rx="96" ry="28" fill="#fff" stroke="#22303f" stroke-width="4"/><ellipse cx="100" cy="36" rx="70" ry="17" fill="#eef2f6" stroke="none"/></svg><div class="rm-on-plate"></div></div>
        <button class="rm-glass">${RamadanArt.glass(false)}</button>
        <div class="rm-bowl"></div>`;
      const onPlate = table.querySelector('.rm-on-plate'), bowl = table.querySelector('.rm-bowl'), glass = table.querySelector('.rm-glass');
      const q = P.rmDates[L](nDates);
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));
      ctx.speak(q);
      let c = 0;
      await new Promise(res => {
        for (let i = 0; i < nDates + 2; i++) {
          const d = h('button', 'rm-date', RamadanArt.date());
          d.addEventListener('pointerdown', e => {
            e.preventDefault();
            if (c >= nDates || d.classList.contains('used')) return;
            c++;
            d.classList.add('used');
            onPlate.insertAdjacentHTML('beforeend', `<span class="rm-pdate">${RamadanArt.date()}</span>`);
            Sound.pop(c);
            ctx.speak(cap(NUMBERS[L][c - 1]) + '!');
            if (c === nDates) setTimeout(res, 800);
          });
          bowl.appendChild(d);
        }
      });
      bowl.innerHTML = '';
      await ctx.speak(`${cap(NUMBERS[L][nDates - 1])}! ${ctx.praise()}`);
      glass.classList.add('hint');
      ctx.prompt(P.rmWater[L]);
      ctx.speak(P.rmWater[L]);
      await new Promise(res => glass.addEventListener('pointerdown', e => { e.preventDefault(); res(); }, { once: true }));
      glass.classList.remove('hint');
      glass.innerHTML = RamadanArt.glass(true);
      Sound.water(0.9);
      await ctx.wait(900);

      ctx.onRepeat(null);
      scene.classList.add('glow');
      const end = eid ? P.eidMubarak[L] : P.ramadanMubarak[L];
      ctx.prompt(end);
      Sound.fanfare();
      ctx.burst(table, 16);
      await ctx.speak(end);
      await ctx.result(wrongs === 0);
      await ctx.wait(500);
      round();
    }
    round();
  }
});
