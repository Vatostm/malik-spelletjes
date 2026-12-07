/* Farm — explore the animals: tap one to hear its name, its sound and "the cow says moo!".
   Flags let you hear the name in all three languages. */
App.register({
  id: 'farm',
  color: '#80b918',
  maxLevel: 0,
  icon: () => Art.svg('cow'),
  start(ctx) {
    const ids = ALL_ANIMALS;
    ctx.stage.innerHTML = `<div class="ex-wrap"></div><div class="wordbar"><div class="word">👆</div><div class="flags">${LANGS.map(L => `<button class="flag-btn" data-l="${L}">${FLAG[L]}</button>`).join('')}</div></div>`;
    const wrap = ctx.stage.querySelector('.ex-wrap');
    const grid = h('div', 'choices ex-grid');
    wrap.appendChild(grid);
    const wordEl = ctx.stage.querySelector('.word');
    const flagBtns = [...ctx.stage.querySelectorAll('.flag-btn')];
    let cur = null;

    ids.forEach(id => {
      const c = h('button', 'card ex-card farm-card', Art.svg(id));
      c.addEventListener('pointerdown', e => { e.preventDefault(); tap(id, c); });
      grid.appendChild(c);
    });
    ctx.fitGrid(grid, ids.length);

    function showWord(id, L) {
      wordEl.textContent = L === 'pl' ? W.name(id, L) : W.the(id, L);
      wordEl.classList.remove('pop'); void wordEl.offsetWidth; wordEl.classList.add('pop');
      flagBtns.forEach(b => b.classList.toggle('on', b.dataset.l === L));
    }
    function animate(card, id) {
      const svg = card.querySelector('svg');
      const cls = 'go-' + ANIMALS[id].motion;
      svg.classList.remove('go-hop', 'go-float'); void svg.offsetWidth; svg.classList.add(cls);
      clearTimeout(card._t);
      card._t = setTimeout(() => svg.classList.remove(cls), 1600);
    }
    async function tap(id, card) {
      const L = ctx.newRound();
      cur = id;
      card.classList.remove('correct'); void card.offsetWidth; card.classList.add('correct');
      setTimeout(() => card.classList.remove('correct'), 700);
      animate(card, id);
      showWord(id, L);
      ctx.heard(id, L);
      ctx.prompt(P.animalSays[L](id));
      ctx.st.rounds++;
      await ctx.speak(cap(W.name(id, L)) + '!', () => Sound.vehicle(id), 150, P.animalSays[L](id));
    }
    flagBtns.forEach(b => b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!cur) return;
      const L = b.dataset.l;
      showWord(cur, L);
      ctx.heard(cur, L);
      ctx.speak({ t: P.animalSays[L](cur), L });
    }));
    ctx.onRepeat(() => { if (cur) ctx.speak(P.animalSays[ctx.L](cur)); });
    ctx.prompt(P.farmHi[ctx.L]);
    ctx.speak(P.farmHi[ctx.L]);
  }
});
