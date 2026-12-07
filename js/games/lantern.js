/* Lanterns (Ramadan / Eid) — it is evening: light all the lanterns. Level 1: tap them one by one (counting + colours).
   Level 2–3: "Where is the green lantern?" */
App.register({
  id: 'lantern',
  color: '#3d348b',
  maxLevel: 3,
  icon: () => `<div class="icon-lantern">${Art2.item('moon')}<span>${Art2.item('lantern', '#ffb703')}</span></div>`,
  start(ctx) {
    const COLS = ['red', 'yellow', 'green', 'blue', 'purple', 'orange', 'pink'];

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const n = lvl === 1 ? 4 : lvl === 2 ? 5 : 6;
      const cols = sample(COLS, n);
      const scene = h('div', 'la-scene', `
        <div class="la-stars">${Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 53) % 100}%;top:${(i * 29) % 45}%;animation-delay:-${i % 3}s"></i>`).join('')}</div>
        <button class="la-moon">${Art2.item('moon')}</button>
        <div class="la-string"></div>
        <div class="la-row"></div>
        <div class="la-pom">${Art2.pompom({ mood: 'wow' })}</div>`);
      ctx.stage.appendChild(scene);
      const row = scene.querySelector('.la-row');
      scene.querySelector('.la-moon').addEventListener('pointerdown', e => { e.preventDefault(); Sound.sparkle(); ctx.speak(P.moon[L]); });
      const lamps = cols.map((c, i) => {
        const b = h('button', 'la-lamp', Art2.item('lantern', COLORS[c].hex));
        b.style.setProperty('--glow', COLORS[c].hex);
        b.style.animationDelay = `-${i * 0.3}s`;
        b.dataset.c = c;
        row.appendChild(b);
        return b;
      });
      let lit = 0, wrongs = 0, finish;
      const done = new Promise(r => { finish = r; });
      const light = b => {
        b.classList.add('on');
        lit++;
        Sound.ding(lit * 2);
        ctx.burst(b, 6);
        if (lit === n) setTimeout(finish, 900);
      };

      const intro = P.lanternHi[L];
      ctx.prompt(intro);
      ctx.onRepeat(() => ctx.speak(intro));
      await ctx.speak(intro);

      if (lvl === 1) {
        lamps.forEach(b => b.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (b.classList.contains('on')) return;
          light(b);
          ctx.speak(cap(NUMBERS[L][lit - 1]) + '!', cap(COLORS[b.dataset.c].word[L]) + '!');
        }));
        await done;
      } else {
        let target = null, tries = 0;
        const ask = () => {
          const off = lamps.filter(b => !b.classList.contains('on'));
          if (!off.length) return;
          target = pick(off).dataset.c;
          tries = 0;
          const q = P.whereLantern[L](target);
          ctx.prompt(q);
          ctx.onRepeat(() => ctx.speak(q));
          ctx.speak(q);
        };
        lamps.forEach(b => b.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (b.classList.contains('on')) return;
          if (b.dataset.c === target) {
            lamps.forEach(x => x.classList.remove('hint'));
            light(b);
            ctx.speak(`${ctx.praise()} ${cap(COLORS[target].word[L])}!`);
            if (lit < n) setTimeout(ask, 1300);
            return;
          }
          tries++; wrongs++;
          Sound.wrong();
          b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
          if (tries >= 2) lamps.find(x => x.dataset.c === target).classList.add('hint');
          ctx.speak(cap(COLORS[b.dataset.c].word[L]) + '.', 200, P.whereLantern[L](target));
        }));
        ask();
        await done;
      }
      ctx.onRepeat(null);
      scene.classList.add('glow');
      scene.querySelector('.la-pom').innerHTML = Art2.pompom({ mood: 'happy', cls: 'cheer' });
      Sound.fanfare();
      await ctx.speak(P.lanternDone[L]);
      await ctx.result(wrongs === 0);
      await ctx.wait(400);
      round();
    }
    round();
  }
});
