/* 5. Big & small — same vehicle in different sizes. Level 3: three sizes, "biggest / smallest". */
App.register({
  id: 'size',
  color: '#b46cff',
  maxLevel: 3,
  icon: () => `<div class="icon-size">${Art.svg('truck')}${Art.svg('truck')}</div>`,
  start(ctx) {
    const SCALES = { 1: [1, 0.45], 2: [1, 0.7], 3: [1, 0.72, 0.45] };
    const TYPES = ['car', 'bus', 'tractor', 'truck', 'plane', 'train', 'helicopter', 'excavator', 'firetruck', 'boat'];
    let lastType = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const type = pick(Rewards.pool(TYPES, 4).filter(t => t !== lastType));
      lastType = type;
      const scales = SCALES[lvl];
      const askBig = Math.random() < 0.5;
      const three = scales.length === 3;
      const word = three ? (askBig ? SIZES.biggest : SIZES.smallest) : (askBig ? SIZES.big : SIZES.small);
      const target = askBig ? Math.max(...scales) : Math.min(...scales);
      const q = P.where[L](W.adj(type, L, word));
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));

      const res = ctx.choices({
        container: ctx.stage,
        options: shuffle(scales),
        render: s => `<div class="sz" style="--s:${s}">${Art.svg(type)}</div>`,
        isCorrect: s => s === target,
        onWrong: s => {
          if (three && s !== Math.max(...scales) && s !== Math.min(...scales)) ctx.speak(P.tryAgain[L], q);
          else {
            const other = three ? (askBig ? SIZES.smallest : SIZES.biggest) : (askBig ? SIZES.small : SIZES.big);
            ctx.speak(P.thatIs[L](W.adj(type, L, other)), 200, q);
          }
        }
      });
      ctx.speak(q);
      const r = await res;
      ctx.onRepeat(null);
      ctx.heard(type);
      await ctx.speak(`${ctx.praise()} ${cap(W.adj(type, L, word))}!`);
      await ctx.result(r.firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
