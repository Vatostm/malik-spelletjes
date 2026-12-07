/* Who says moo? — animal words and sounds.
   Level 1: "Where is the cow?"  Level 2: "Who says moo?" (spoken + sound)  Level 3: sound only. */
App.register({
  id: 'moo',
  color: '#ff70a6',
  maxLevel: 3,
  icon: () => `<div class="icon-moo">${Art.svg('pig')}<b>?</b></div>`,
  start(ctx) {
    const N = { 1: 2, 2: 3, 3: 4 };
    let last = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const pool = Rewards.pool(ALL_ANIMALS, N[lvl] + 1);
      const target = pick(pool.filter(x => x !== last));
      last = target;
      const opts = shuffle([target, ...sample(pool.filter(x => x !== target), N[lvl] - 1)]);
      const play = () => Sound.vehicle(target);
      let q, ask;
      if (lvl === 1) { q = P.where[L](W.the(target, L)); ask = () => ctx.speak(q); }
      else if (lvl === 2) { q = P.whoSays[L](target); ask = () => ctx.speak(q, 200, play); }
      else { q = P.whatHear[L]; ask = () => ctx.speak(q, 200, play); }
      ctx.prompt(q);
      ctx.onRepeat(ask);

      const res = ctx.choices({
        container: ctx.stage,
        options: opts,
        render: id => Art.svg(id),
        cardClass: 'farm-card',
        isCorrect: id => id === target,
        onWrong: id => { ctx.heard(id); ctx.speak(P.thatIs[L](W.the(id, L)), 200, lvl === 1 ? q : P.listen[L], ...(lvl === 1 ? [] : [play])); }
      });
      ask();
      const r = await res;
      ctx.onRepeat(null);
      ctx.heard(target);
      r.card.querySelector('svg').classList.add('go-' + ANIMALS[target].motion);
      await ctx.speak(ctx.praise(), () => Math.min(Sound.vehicle(target), 1.5), P.animalSays[L](target));
      await ctx.result(r.firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
