/* 6. Sounds — listen to a vehicle sound and tap the vehicle that makes it. */
App.register({
  id: 'sounds',
  color: '#00b4d8',
  maxLevel: 3,
  icon: () => `<div class="icon-snd">${ICON.speakerWhite}</div>`,
  start(ctx) {
    const EASY = ['car', 'tractor', 'plane', 'train', 'firetruck', 'boat', 'helicopter'];
    const POOL = { 1: EASY, 2: ALL_VEHICLES, 3: ALL_VEHICLES };
    const N = { 1: 2, 2: 3, 3: 4 };
    let last = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const pool = Rewards.pool(POOL[lvl], N[lvl] + 1);
      const target = pick(pool.filter(x => x !== last));
      last = target;
      const opts = shuffle([target, ...sample(pool.filter(x => x !== target), N[lvl] - 1)]);

      const top = h('div', 'snd-top', `<button class="big-speaker">${ICON.speakerWhite}</button>`);
      ctx.stage.appendChild(top);
      const spk = top.querySelector('.big-speaker');
      const play = () => {
        spk.classList.add('playing');
        const d = Sound.vehicle(target);
        clearTimeout(spk._t);
        spk._t = setTimeout(() => spk.classList.remove('playing'), (d || 1) * 1000);
        return d;
      };
      spk.addEventListener('pointerdown', e => { e.preventDefault(); ctx.speak(play); });

      const q = P.whatHear[L];
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(play));

      const res = ctx.choices({
        container: ctx.stage,
        options: opts,
        render: id => Art.svg(id),
        isCorrect: id => id === target,
        onWrong: id => { ctx.heard(id); ctx.speak(P.thatIs[L](W.the(id, L)), 200, P.listen[L], play); }
      });
      ctx.speak(q, 200, play);
      const r = await res;
      ctx.onRepeat(null);
      ctx.heard(target);
      await ctx.speak(`${ctx.praise()} ${cap(W.the(target, L))}!`);
      r.card.querySelector('svg').classList.add('anim', 'go-' + VEHICLES[target].motion);
      await ctx.speak(() => Math.min(Sound.vehicle(target), 1.6));
      await ctx.result(r.firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
