/* 2. Where is…? — hear a vehicle name, tap the right one. More choices as he gets better. */
App.register({
  id: 'find',
  color: '#3a86ff',
  maxLevel: 4,
  icon: () => Art.svg('bus'),
  start(ctx) {
    const CORE = ['car', 'bus', 'tractor', 'truck', 'plane'];
    const MORE = ['car', 'bus', 'tractor', 'truck', 'plane', 'helicopter', 'train', 'boat'];
    const POOL = { 1: CORE, 2: MORE, 3: ALL_VEHICLES, 4: ALL_VEHICLES };
    const N = { 1: 2, 2: 3, 3: 4, 4: 6 };
    let last = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const pool = Rewards.pool(POOL[lvl], N[lvl] + 1);
      const target = pick(pool.filter(x => x !== last));
      last = target;
      const opts = shuffle([target, ...sample(pool.filter(x => x !== target), N[lvl] - 1)]);
      const q = P.where[L](W.the(target, L));
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));

      const res = ctx.choices({
        container: ctx.stage,
        options: opts,
        render: id => Art.svg(id),
        isCorrect: id => id === target,
        onWrong: id => { ctx.heard(id); ctx.speak(P.thatIs[L](W.the(id, L)), 200, q); }
      });
      ctx.speak(q);
      const r = await res;
      ctx.onRepeat(null);
      ctx.heard(target);
      const svg = r.card.querySelector('svg');
      await ctx.speak(`${ctx.praise()} ${cap(W.the(target, L))}!`);
      svg.classList.add('anim', 'go-' + VEHICLES[target].motion);
      await ctx.speak(() => Math.min(Sound.vehicle(target), 1.8));
      await ctx.result(r.firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
