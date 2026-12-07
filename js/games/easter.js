/* Easter eggs — look behind the bushes, flowers and stones and collect all the eggs in the basket (searching, colours, counting). */
App.register({
  id: 'easter',
  color: '#ff6fb5',
  maxLevel: 3,
  icon: () => `<div class="icon-easter">${Art2.item('basket')}<span>${Art2.item('egg', '#4cc9f0')}</span><span>${Art2.item('egg', '#ffd60a')}</span></div>`,
  start(ctx) {
    const CFG = { 1: [3, 5], 2: [4, 7], 3: [5, 9] }; // eggs, hiding spots
    const SPOT_POS = [[10, 12], [40, 6], [70, 12], [22, 40], [54, 36], [82, 40], [8, 66], [40, 64], [70, 68]];
    const HIDERS = ['bush', 'flower', 'rock', 'bush', 'flower', 'bush', 'rock', 'flower', 'bush'];
    const ECOL = ['red', 'blue', 'yellow', 'green', 'pink', 'purple', 'orange'];

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const [nEggs, nSpots] = CFG[ctx.level];
      const scene = h('div', 'ea-scene', `<div class="ea-garden"></div><div class="ea-basket">${Art2.item('basket')}<b>0</b></div>`);
      ctx.stage.appendChild(scene);
      const garden = scene.querySelector('.ea-garden'), basket = scene.querySelector('.ea-basket'), countEl = basket.querySelector('b');
      const pos = shuffle(SPOT_POS).slice(0, nSpots);
      const eggAt = new Set(sample([...Array(nSpots).keys()], nEggs));
      const cols = sample(ECOL, nEggs);
      let found = 0, ci = 0, finish;
      const done = new Promise(r => { finish = r; });

      pos.forEach(([x, y], i) => {
        const s = h('button', 'ea-spot', `<div class="ea-hider">${Art2.item(HIDERS[i % HIDERS.length])}</div>`);
        Object.assign(s.style, { left: x + '%', top: (22 + y * 0.72) + '%' });
        garden.appendChild(s);
        s.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (s.classList.contains('open')) return;
          s.classList.add('open');
          Sound.whoosh();
          if (!eggAt.has(i)) { s.classList.add('empty'); ctx.speak(P.notHere[L]); return; }
          const c = cols[ci++];
          const egg = h('div', 'ea-egg', Art2.item('egg', COLORS[c].hex));
          s.appendChild(egg);
          Sound.correct();
          ctx.burst(egg, 6);
          found++;
          setTimeout(() => {
            const a = egg.getBoundingClientRect(), b = basket.getBoundingClientRect();
            egg.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 3 - a.top - a.height / 2}px) scale(.5)` }], { duration: 500, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
              egg.remove();
              countEl.textContent = found;
              basket.classList.remove('gulp'); void basket.offsetWidth; basket.classList.add('gulp');
              Sound.pop(found);
            };
          }, 600);
          ctx.speak(P.foundEgg[L](c), cap(NUMBERS[L][found - 1]) + '!');
          if (found === nEggs) setTimeout(finish, 1400);
        });
      });

      const q = P.easterHi[L](nEggs);
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));
      ctx.speak(q);
      await done;
      ctx.onRepeat(null);
      garden.innerHTML = `<div class="ea-bunny">${Art2.pompom({ cls: 'cheer' })}</div>`;
      Sound.fanfare();
      ctx.burst(basket, 16);
      await ctx.speak(P.easterDone[L]);
      await ctx.result(true);
      await ctx.wait(400);
      round();
    }
    round();
  }
});
