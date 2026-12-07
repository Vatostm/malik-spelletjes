/* 7. Shadows — drag (or tap) the vehicle that fits the shadow. Shape recognition. */
function makeShadows(cfg) {
App.register({
  id: cfg.id,
  color: cfg.color,
  maxLevel: 3,
  icon: () => `<div class="sil">${Art.svg(cfg.iconId)}</div>`,
  start(ctx) {
    const POOL = { 1: cfg.easy, 2: cfg.all, 3: cfg.all };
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

      const wrap = h('div', 'sh-wrap');
      const zone = h('div', 'sh-target', `<div class="sil">${Art.svg(target)}</div>`);
      const choicesBox = h('div', 'sh-choices');
      wrap.append(zone, choicesBox);
      ctx.stage.appendChild(wrap);

      const q = P.whichFits[L];
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));

      const res = ctx.choices({
        container: choicesBox,
        options: opts,
        render: id => Art.svg(id),
        isCorrect: id => id === target,
        dropZone: zone,
        onWrong: id => { ctx.heard(id); ctx.speak(P.thatIs[L](W.the(id, L)), P.notFit[L]); }
      });
      ctx.speak(q);
      const r = await res;
      ctx.onRepeat(null);
      zone.classList.remove('over');

      // the vehicle "lands" in its shadow
      if (r.viaTap) {
        const from = r.card.getBoundingClientRect(), to = zone.getBoundingClientRect();
        const g = h('div', 'drag-ghost card', Art.svg(target));
        Object.assign(g.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
        document.body.appendChild(g);
        ctx.cleanup(() => g.remove());
        Sound.whoosh();
        const a = g.animate([
          { transform: 'translate(0,0)' },
          { transform: `translate(${to.left + to.width / 2 - (from.left + from.width / 2)}px, ${to.top + to.height / 2 - (from.top + from.height / 2)}px) scale(${Math.min(to.width / from.width, to.height / from.height) * 0.9})` }
        ], { duration: 450, easing: 'ease-in-out', fill: 'forwards' });
        await new Promise(res2 => { a.onfinish = res2; });
        g.remove();
      }
      r.card.style.visibility = 'hidden';
      zone.innerHTML = Art.svg(target, null, { cls: 'landed' });
      zone.classList.add('done');
      ctx.burst(zone, 14);
      ctx.heard(target);
      await ctx.speak(`${ctx.praise()} ${cap(W.the(target, L))}!`, () => Math.min(Sound.vehicle(target), 1.5));
      await ctx.result(r.firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
}

makeShadows({ id: 'shadows', color: '#5a6b7f', iconId: 'helicopter', easy: ['car', 'plane', 'tractor', 'boat', 'helicopter', 'train', 'excavator', 'bus'], all: ALL_VEHICLES });
makeShadows({ id: 'ashadows', color: '#6a994e', iconId: 'horse', easy: ['cow', 'chicken', 'duck', 'horse', 'sheep', 'cat'], all: ALL_ANIMALS });
