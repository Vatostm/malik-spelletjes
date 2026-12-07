/* My body — "Where is the nose?" Tap the part on the child. Each part has its own little sound and a sentence
   about what you do with it ("You smell with your nose"). Tickling the belly makes him giggle.
   Level 1: face (eyes, nose, mouth, ears). Level 2: + hair, hands, feet, belly. Level 3: + head, arms, legs. */
App.register({
  id: 'body',
  color: '#ff8fab',
  maxLevel: 3,
  icon: () => `<div class="icon-body">${FruitArt.child()}</div>`,
  start(ctx) {
    const SETS = {
      1: ['eyes', 'nose', 'mouth', 'ears'],
      2: ['eyes', 'nose', 'mouth', 'ears', 'hair', 'hands', 'feet', 'belly'],
      3: Object.keys(BODY)
    };
    const SND = {
      nose: () => Sound.pop(8), mouth: () => Sound.munch(), ears: () => Sound.sparkle(), eyes: () => Sound.sparkle(),
      belly: () => Sound.giggle(), hands: () => { Sound.pop(2); setTimeout(() => Sound.pop(4), 180); }, feet: () => Sound.wrong(),
      hair: () => Sound.scrub(), head: () => Sound.bubble(), arms: () => Sound.whoosh(), legs: () => Sound.wrong()
    };
    let last = null, intro = true;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const set = SETS[ctx.level];
      const target = pick(set.filter(p => p !== last));
      last = target;
      const scene = h('div', 'bd-scene', `<div class="bd-child">${FruitArt.child()}</div>`);
      ctx.stage.appendChild(scene);
      const svg = scene.querySelector('svg');
      const partEls = p => [...svg.querySelectorAll(`[data-part="${p}"]`)];
      const flash = (p, cls) => partEls(p).forEach(el => { el.classList.remove(cls); void el.getBBox(); el.classList.add(cls); });

      if (intro) { intro = false; await ctx.speak(P.bodyHi[L]); }
      const q = BODY[target].q[L];
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));
      ctx.speak(q);

      let wrongs = 0, found;
      const done = new Promise(r => { found = r; });
      svg.addEventListener('pointerdown', e => {
        e.preventDefault();
        const el = e.target.closest('[data-part]');
        if (!el) return;
        const p = el.dataset.part;
        if (p === target) { found(); return; }
        // not the asked part: still name it (and its sound), then ask again
        if (!set.includes(p)) { SND[p] && SND[p](); flash(p, 'hl'); ctx.speak(BODY[p].is[L], 200, q); return; }
        wrongs++;
        Sound.wrong();
        flash(p, 'hl');
        if (wrongs >= 2) partEls(target).forEach(x => x.classList.add('hint'));
        ctx.speak(BODY[p].is[L], 200, q);
      });
      await done;
      ctx.onRepeat(null);
      svg.querySelectorAll('.hint').forEach(x => x.classList.remove('hint'));
      flash(target, 'hl-on');
      SND[target]();
      ctx.burst(partEls(target)[0], 10);
      if (target === 'belly') scene.querySelector('.bd-child').classList.add('tickle');
      await ctx.speak(`${ctx.praise()} ${cap(BODY[target].the[L])}!`, BODY[target].fact[L]);
      await ctx.result(wrongs === 0);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
