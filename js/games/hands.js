/* Wash hands — the real routine step by step: tap on → soap → rub → rinse → dry. */
App.register({
  id: 'hands',
  color: '#3a86ff',
  maxLevel: 0,
  icon: () => `<div class="icon-hands">${Art2.item('soap')}<i></i><i></i><i></i></div>`,
  start(ctx) {
    const hand = (x, flip) => `<g transform="translate(${x} 0) ${flip ? 'translate(80 0) scale(-1 1)' : ''}">
      <rect x="14" y="58" width="56" height="58" rx="22" fill="#b9a6ff"/>
      ${[[16, 14, 46], [30, 6, 52], [44, 8, 50], [58, 18, 42]].map(([fx, fy, fh]) => `<rect x="${fx}" y="${fy}" width="13" height="${fh}" rx="6.5" fill="#b9a6ff"/>`).join('')}
      <rect x="62" y="60" width="13" height="36" rx="6.5" fill="#b9a6ff" transform="rotate(-38 68 78)"/>
      <rect x="18" y="66" width="48" height="40" rx="18" fill="#b9a6ff" stroke="none"/>
    </g>`;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const scene = h('div', 'hw-scene', `
        <button class="hw-tap">${Art2.item('tap')}<div class="hw-water"></div></button>
        <div class="hw-hands"><svg viewBox="0 0 200 120"><g stroke="#22303f" stroke-width="3" stroke-linejoin="round">${hand(10, false)}${hand(110, true)}</g>
          <g class="hw-dirt">${Array.from({ length: 12 }, (_, i) => `<circle cx="${20 + (i * 37) % 160}" cy="${40 + (i * 23) % 70}" r="${4 + (i % 3) * 2}" fill="#8d6e4f" opacity=".85"/>`).join('')}</g>
          <g class="hw-foam">${Array.from({ length: 16 }, (_, i) => `<circle cx="${18 + (i * 29) % 170}" cy="${30 + (i * 31) % 80}" r="${8 + (i % 4) * 3}" fill="#fff" stroke="#cfe9ff" stroke-width="2"/>`).join('')}</g>
        </svg></div>
        <button class="hw-soap">${Art2.item('soap')}</button>
        <button class="hw-towel">${Art2.item('towel')}</button>
        <div class="hw-sink"></div>`);
      ctx.stage.appendChild(scene);
      const tap = scene.querySelector('.hw-tap'), soap = scene.querySelector('.hw-soap'), towel = scene.querySelector('.hw-towel');
      const handsEl = scene.querySelector('.hw-hands'), water = scene.querySelector('.hw-water');
      const dirt = scene.querySelector('.hw-dirt'), foam = scene.querySelector('.hw-foam');
      foam.style.opacity = 0;

      const STEPS = [
        { say: P.handsTap, el: tap }, { say: P.handsSoap, el: soap }, { say: P.handsRub, el: handsEl },
        { say: P.handsRinse, el: tap }, { say: P.handsDry, el: towel }
      ];
      let step = -1, busy = false, rub = 0, finish;
      const done = new Promise(r => { finish = r; });
      function go(i) {
        step = i;
        STEPS.forEach((s, k) => s.el.classList.toggle('glow', k === i));
        ctx.prompt(STEPS[i].say[L]);
        ctx.onRepeat(() => ctx.speak(STEPS[i].say[L]));
        ctx.speak(STEPS[i].say[L]);
      }
      const wrongTap = el => { el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong'); Sound.tap(); ctx.speak(STEPS[step].say[L]); };
      async function runWater() {
        busy = true;
        water.classList.add('on');
        Sound.water(1.4);
        await ctx.wait(1400);
        water.classList.remove('on');
        busy = false;
      }
      tap.addEventListener('pointerdown', async e => {
        e.preventDefault();
        if (busy) return;
        if (step === 0) { await runWater(); Sound.correct(); go(1); }
        else if (step === 3) {
          water.classList.add('on'); Sound.water(1.6); busy = true;
          foam.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, fill: 'forwards' });
          await ctx.wait(1500); water.classList.remove('on'); busy = false;
          foam.style.opacity = 0; Sound.correct(); go(4);
        } else wrongTap(tap);
      });
      soap.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (busy) return;
        if (step === 1) {
          soap.classList.add('used');
          Sound.bubble(); Sound.bubble();
          foam.style.opacity = 0.35;
          Sound.correct(); go(2);
        } else wrongTap(soap);
      });
      let down = false, lastS = 0;
      handsEl.addEventListener('pointerdown', e => { e.preventDefault(); if (step === 2) { down = true; try { handsEl.setPointerCapture(e.pointerId); } catch (er) { /* */ } } else if (!busy) wrongTap(handsEl); });
      handsEl.addEventListener('pointermove', () => {
        if (!down || step !== 2) return;
        rub++;
        const t = performance.now();
        if (t - lastS > 120) { Sound.scrub(); if (Math.random() < 0.4) Sound.bubble(); lastS = t; }
        foam.style.opacity = Math.min(1, 0.35 + rub / 60);
        dirt.style.opacity = Math.max(0, 1 - rub / 50);
        handsEl.classList.add('rubbing');
        if (rub >= 55) { down = false; handsEl.classList.remove('rubbing'); dirt.style.opacity = 0; Sound.correct(); go(3); }
      });
      handsEl.addEventListener('pointerup', () => { down = false; handsEl.classList.remove('rubbing'); });
      towel.addEventListener('pointerdown', async e => {
        e.preventDefault();
        if (busy) return;
        if (step === 4) {
          busy = true;
          towel.classList.add('wipe');
          Sound.whoosh();
          await ctx.wait(900);
          towel.classList.remove('wipe');
          STEPS.forEach(s => s.el.classList.remove('glow'));
          handsEl.classList.add('clean');
          finish();
        } else wrongTap(towel);
      });

      go(0);
      await done;
      ctx.onRepeat(null);
      Sound.sparkle();
      ctx.burst(handsEl, 16);
      await ctx.speak(`${ctx.praise()} ${P.handsDone[L]}`);
      await ctx.result(true);
      await ctx.wait(500);
      round();
    }
    round();
  }
});
