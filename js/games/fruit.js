/* Fruit — two rounds that take turns:
   1) Picnic: Pompom wants a fruit; open the baskets to find it and give it to him (searching + fruit words).
   2) Smoothie: put the named fruits in the blender, press the button, and Pompom drinks the smoothie.
   Levels: more baskets (3 → 4 → 5) and more fruits per smoothie (1 → 2 → 3). */
App.register({
  id: 'fruit',
  color: '#ff6f59',
  maxLevel: 3,
  icon: () => `<div class="icon-fruit">${FruitArt.fruit('banana')}${FruitArt.fruit('strawberry')}${FruitArt.fruit('apple')}</div>`,
  start(ctx) {
    const ALL = Object.keys(FRUITS);
    let mode = 0, lastFruit = null;
    const fly = (fromEl, toEl, html, scale = 0.5) => new Promise(res => {
      const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
      const g = h('div', 'fr-fly', html);
      Object.assign(g.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
      document.body.appendChild(g);
      ctx.cleanup(() => g.remove());
      g.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${scale})` }],
        { duration: 550, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { g.remove(); res(); };
    });

    async function picnic(L, lvl) {
      const n = lvl + 2;
      const target = pick(ALL.filter(f => f !== lastFruit));
      lastFruit = target;
      const fruits = shuffle([target, ...sample(ALL.filter(f => f !== target), n - 1)]);
      const scene = h('div', 'fr-scene fr-picnic', `
        <div class="fr-top"><div class="fr-pom">${Art2.pompom({ mood: 'wow' })}</div><div class="fr-wish">${FruitArt.fruit(target)}</div></div>
        <div class="fr-blanket"></div>`);
      ctx.stage.appendChild(scene);
      const pom = scene.querySelector('.fr-pom'), blanket = scene.querySelector('.fr-blanket');
      const q = P.pompomWants[L](target);
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));
      ctx.speak(q);
      let found, busy = false;
      const done = new Promise(r => { found = r; });
      fruits.forEach((f, i) => {
        const b = h('button', 'fr-basket', `<div class="fr-in">${FruitArt.fruit(f)}</div><div class="fr-lid"></div><div class="fr-weave"></div>`);
        b.style.setProperty('--bc', ['#f4a261', '#b388ff', '#7bd389', '#4cc9f0', '#ff8fab'][i % 5]);
        b.addEventListener('pointerdown', async e => {
          e.preventDefault();
          if (busy || b.classList.contains('open')) return;
          busy = true;
          b.classList.add('open');
          Sound.whoosh();
          if (f === target) { Sound.correct(); ctx.burst(b, 8); found(b); return; }
          await Promise.all([ctx.speak(P.keepLooking[L](f)), ctx.wait(1400)]);
          b.classList.remove('open');
          busy = false;
        });
        blanket.appendChild(b);
      });
      const basket = await done;
      const fruitEl = basket.querySelector('.fr-in');
      fruitEl.classList.add('hint');
      ctx.prompt(P.foundIt[L]);
      ctx.speak(`${ctx.praise()} ${cap(FRUITS[target].the[L])}!`, P.foundIt[L]);
      await new Promise(r => fruitEl.addEventListener('pointerdown', e => { e.preventDefault(); r(); }, { once: true }));
      fruitEl.classList.remove('hint');
      const html = fruitEl.innerHTML;
      fruitEl.style.visibility = 'hidden';
      await fly(fruitEl, pom, html, 0.4);
      pom.innerHTML = Art2.pompom({ mood: 'happy', cls: 'cheer' });
      scene.querySelector('.fr-wish').innerHTML = '❤';
      Sound.munch();
      ctx.burst(pom, 12);
      await ctx.wait(500);
      Sound.giggle();
      await ctx.speak(P.yumThanks[L]);
      return true;
    }

    async function smoothie(L, lvl) {
      const need = lvl;
      const opts = sample(ALL, need + (lvl === 1 ? 2 : lvl === 2 ? 2 : 3));
      const recipe = sample(opts, need);
      const scene = h('div', 'fr-scene fr-smoothie', `
        <div class="fr-top"><div class="fr-pom">${Art2.pompom({ mood: 'happy' })}</div>
          <div class="fr-blender">
            <svg viewBox="0 0 120 180"><g stroke="#22303f" stroke-width="4" stroke-linejoin="round">
              <path d="M22 12 H98 L88 116 H32 Z" fill="rgba(220,240,255,.55)"/>
              <path class="fr-juice" d="M30 116 L88 116 L88 116 L30 116 Z" fill="#fff" stroke="none"/>
              <rect x="14" y="4" width="92" height="12" rx="5" fill="#59606b"/>
              <path d="M26 116 H94 L104 170 H16 Z" fill="#8a96a3"/>
            </g></svg>
            <div class="fr-layers"></div>
            <button class="fr-go"></button>
          </div></div>
        <div class="fr-bowl"></div>`);
      ctx.stage.appendChild(scene);
      const pom = scene.querySelector('.fr-pom'), blender = scene.querySelector('.fr-blender'), layers = scene.querySelector('.fr-layers');
      const bowl = scene.querySelector('.fr-bowl'), go = scene.querySelector('.fr-go');
      let wrongs = 0;
      const btns = {};
      opts.forEach(f => {
        const b = h('button', 'fr-fruit card', FruitArt.fruit(f));
        bowl.appendChild(b);
        btns[f] = b;
      });
      for (const f of recipe) {
        const q = P.putBlender[L](f);
        ctx.prompt(q);
        ctx.onRepeat(() => ctx.speak(q));
        ctx.speak(q);
        let tries = 0;
        await new Promise(res => {
          const handlers = [];
          Object.entries(btns).forEach(([g, b]) => {
            const fn = async e => {
              e.preventDefault();
              if (b.classList.contains('used')) return;
              if (g === f) {
                handlers.forEach(([el, h2]) => el.removeEventListener('pointerdown', h2));
                Object.values(btns).forEach(x => x.classList.remove('hint'));
                b.classList.add('used');
                await fly(b, blender, FruitArt.fruit(f), 0.35);
                const layer = h('i');
                layer.style.background = FRUITS[f].color;
                layers.appendChild(layer);
                Sound.bubble();
                ctx.speak(`${ctx.praise()} ${cap(FRUITS[f].the[L])}!`);
                res();
                return;
              }
              tries++; wrongs++;
              Sound.wrong();
              b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
              if (tries >= 2) btns[f].classList.add('hint');
              ctx.speak(P.thatIs[L](FRUITS[g].the[L]), 200, q);
            };
            b.addEventListener('pointerdown', fn);
            handlers.push([b, fn]);
          });
        });
        await ctx.wait(700);
      }
      // blend!
      go.classList.add('hint');
      ctx.prompt(P.pressButton[L]);
      ctx.onRepeat(() => ctx.speak(P.pressButton[L]));
      ctx.speak(P.pressButton[L]);
      await new Promise(r => go.addEventListener('pointerdown', e => { e.preventDefault(); r(); }, { once: true }));
      go.classList.remove('hint');
      blender.classList.add('blending');
      Sound.blend();
      const mix = recipe.map(f => FRUITS[f].color);
      layers.innerHTML = `<i style="height:100%;background:linear-gradient(${mix.length > 1 ? mix.join(',') : mix[0] + ',' + mix[0]})"></i>`;
      await ctx.wait(1600);
      blender.classList.remove('blending');
      layers.firstChild.style.background = mix[0];
      layers.firstChild.classList.add('mixed');
      pom.innerHTML = Art2.pompom({ mood: 'happy', cls: 'cheer' });
      Sound.correct();
      ctx.burst(blender, 14);
      await ctx.wait(300);
      Sound.giggle();
      await ctx.speak(P.smoothieDone[L]);
      return wrongs === 0;
    }

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      ctx.onRepeat(null);
      const ok = mode++ % 2 === 0 ? await picnic(L, ctx.level) : await smoothie(L, ctx.level);
      ctx.onRepeat(null);
      await ctx.result(ok);
      await ctx.wait(400);
      round();
    }
    round();
  }
});
