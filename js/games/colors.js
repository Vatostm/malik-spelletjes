/* 3. Colours — "Where is the red car?" All choices are the same vehicle, only the colour differs. */
App.register({
  id: 'colors',
  color: '#ff4d6d',
  maxLevel: 3,
  icon: () => Art.svg('car', '#ff4d6d'),
  start(ctx) {
    const SETS = {
      1: ['red', 'blue', 'yellow', 'green'],
      2: ['red', 'blue', 'yellow', 'green', 'orange', 'purple'],
      3: Object.keys(COLORS)
    };
    const N = { 1: 2, 2: 3, 3: 4 };
    const TYPES = ['car', 'bus', 'truck', 'tractor', 'helicopter', 'boat', 'plane', 'excavator'];
    let last = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const type = pick(Rewards.pool(TYPES, 3));
      const set = SETS[lvl];
      const target = pick(set.filter(c => c !== last));
      last = target;
      const opts = shuffle([target, ...sample(set.filter(c => c !== target), N[lvl] - 1)]);
      const q = P.where[L](W.adj(type, L, COLORS[target].adj));
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));

      const res = ctx.choices({
        container: ctx.stage,
        options: opts,
        render: c => Art.svg(type, COLORS[c].hex),
        isCorrect: c => c === target,
        onWrong: c => ctx.speak(`${cap(COLORS[c].word[L])}.`, P.thatIs[L](W.adj(type, L, COLORS[c].adj)), 200, q)
      });
      ctx.speak(q);
      const r = await res;
      ctx.onRepeat(null);
      ctx.heard(type);
      await ctx.speak(`${ctx.praise()} ${cap(COLORS[target].word[L])}!`, cap(W.adj(type, L, COLORS[target].adj)) + '!');
      await ctx.result(r.firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
