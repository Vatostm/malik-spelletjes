/* Feeding — the animal is hungry: give it the right food (drag the food to the animal, or tap it).
   Animal + food words, "the cow eats grass". Levels: 2 → 3 → 4 foods. */
App.register({
  id: 'feed',
  color: '#f9a03f',
  maxLevel: 3,
  icon: () => `<div class="icon-feed">${Art.svg('horse')}${Art.food('carrot')}</div>`,
  start(ctx) {
    const N = { 1: 2, 2: 3, 3: 4 };
    let last = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const a = pick(Rewards.pool(ALL_ANIMALS, 3).filter(x => x !== last));
      last = a;
      const food = ANIMALS[a].food;
      const opts = shuffle([food, ...sample(Object.keys(FOODS).filter(f => f !== food), N[ctx.level] - 1)]);

      const wrap = h('div', 'fd-wrap');
      const zone = h('div', 'fd-animal card farm-card', `${Art.svg(a)}<div class="fd-bubble">?</div>`);
      const box = h('div', 'fd-foods');
      wrap.append(zone, box);
      ctx.stage.appendChild(wrap);

      const q = P.whatEats[L](a);
      ctx.prompt(`${P.hungry[L](a)} ${q}`);
      ctx.onRepeat(() => ctx.speak(q));
      zone.addEventListener('pointerdown', e => { e.preventDefault(); Sound.vehicle(a); });

      const res = ctx.choices({
        container: box,
        options: opts,
        aspect: 1,
        cardClass: 'fd-food',
        render: f => Art.food(f),
        isCorrect: f => f === food,
        dropZone: zone,
        onWrong: f => {
          zone.querySelector('svg').classList.remove('go-no'); void zone.offsetWidth;
          zone.querySelector('svg').classList.add('go-no');
          ctx.speak(cap(FOODS[f].word[L]) + '?', P.yuck[L](a), 200, q);
        }
      });
      ctx.speak(P.hungry[L](a), 150, q);
      const r = await res;
      ctx.onRepeat(null);
      zone.classList.remove('over');

      if (r.viaTap) {
        const from = r.card.getBoundingClientRect(), to = zone.getBoundingClientRect();
        const g = h('div', 'drag-ghost card', Art.food(food));
        Object.assign(g.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
        document.body.appendChild(g);
        ctx.cleanup(() => g.remove());
        const an = g.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${to.left + to.width * 0.65 - from.left - from.width / 2}px, ${to.top + to.height * 0.45 - from.top - from.height / 2}px) scale(.5)`, opacity: 0.2 }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
        await new Promise(res2 => { an.onfinish = res2; });
        g.remove();
      }
      r.card.style.visibility = 'hidden';
      zone.querySelector('.fd-bubble').innerHTML = '❤';
      zone.classList.add('fed');
      zone.querySelector('svg').classList.add('go-munch');
      Sound.munch();
      ctx.burst(zone, 12);
      ctx.heard(a);
      await ctx.wait(700);
      await ctx.speak(P.eats[L](a, food), () => Math.min(Sound.vehicle(a), 1.4));
      await ctx.result(r.firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
