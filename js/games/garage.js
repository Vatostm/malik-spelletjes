/* Garage (peekaboo) — the doors open to show who lives there, then close.
   "Where is the tractor?" — open the right door. Vocabulary + memory. */
App.register({
  id: 'garage',
  color: '#8338ec',
  maxLevel: 3,
  icon: () => `<div class="icon-gar"><div class="gar-roof"></div><div class="gar-hole"><div class="gar-door half"></div></div></div>`,
  start(ctx) {
    const POOL = ['car', 'bus', 'tractor', 'truck', 'helicopter', 'train', 'firetruck', 'police', 'excavator', 'plane'];
    const N = { 1: 2, 2: 3, 3: 4 };
    const ROOFS = ['#e63946', '#1e6fe5', '#2a9d3f', '#ff9f1c'];

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const n = N[ctx.level];
      const ids = sample(Rewards.pool(POOL, n + 1), n);
      const target = pick(ids);
      const grid = h('div', 'choices garages');
      ctx.stage.appendChild(grid);
      const gars = ids.map((id, i) => {
        const g = h('button', 'gar', `<div class="gar-roof"></div><div class="gar-hole"><div class="gar-veh">${Art.svg(id)}</div><div class="gar-door"></div></div>`);
        g.style.setProperty('--roof', ROOFS[i]);
        grid.appendChild(g);
        return g;
      });
      ctx.fitGrid(grid, n, 0.95);
      const open = (g, o) => { g.classList.toggle('open', o); Sound.shutter(o); };

      // 1. show who lives where
      ctx.prompt(P.lookGarage[L]);
      await ctx.speak(P.lookGarage[L]);
      for (let i = 0; i < n; i++) {
        open(gars[i], true);
        ctx.heard(ids[i]);
        await Promise.all([ctx.speak(cap(W.the(ids[i], L)) + '!', 350), ctx.wait(1100)]);
      }
      await ctx.wait(500);
      gars.forEach(g => g.classList.remove('open'));
      Sound.shutter(false);
      await ctx.wait(700);

      // 2. find it
      const q = P.where[L](W.the(target, L));
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));
      let wrongs = 0, busy = false, found;
      const done = new Promise(r => { found = r; });
      gars.forEach((g, i) => g.addEventListener('pointerdown', async e => {
        e.preventDefault();
        if (busy || g.classList.contains('open')) return;
        if (ids[i] === target) { busy = true; open(g, true); found(i); return; }
        busy = true;
        wrongs++;
        open(g, true);
        Sound.wrong();
        if (wrongs >= 2) gars[ids.indexOf(target)].classList.add('hint');
        await Promise.all([ctx.speak(P.thatIs[L](W.the(ids[i], L)), 200), ctx.wait(1600)]);
        open(g, false);
        busy = false;
        ctx.speak(q);
      }));
      ctx.speak(q);
      const i = await done;
      ctx.onRepeat(null);
      const g = gars[i];
      g.classList.remove('hint');
      Sound.correct();
      ctx.burst(g, 12);
      await ctx.wait(400);
      g.querySelector('.gar-veh').classList.add('drive-out');
      g.querySelector('svg').classList.add('anim');
      ctx.heard(target);
      await ctx.speak(() => Math.min(Sound.vehicle(target), 0.6), `${ctx.praise()} ${cap(W.the(target, L))}!`);
      await ctx.wait(600);
      await ctx.result(wrongs === 0);
      await ctx.wait(200);
      round();
    }
    round();
  }
});
