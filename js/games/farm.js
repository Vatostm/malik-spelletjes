/* Farm — explore the animals: tap one to hear its name, its sound and "the cow says moo!".
   Flags let you hear the name in all three languages. */
App.register({
  id: 'farm',
  color: '#80b918',
  maxLevel: 0,
  icon: () => Art.svg('cow'),
  start(ctx) {
    const items = [...ALL_ANIMALS.filter(Rewards.unlocked).map(id => ({ id })), ...Rewards.specials().filter(e => ANIMALS[e.id]), ...ALL_ANIMALS.filter(id => !Rewards.unlocked(id)).map(id => ({ id, locked: true }))];
    ctx.stage.innerHTML = `<div class="ex-wrap"></div><div class="wordbar"><div class="word">👆</div><div class="flags">${LANGS.map(L => `<button class="flag-btn" data-l="${L}">${FLAG[L]}</button>`).join('')}</div></div>`;
    const wrap = ctx.stage.querySelector('.ex-wrap');
    const grid = h('div', 'choices ex-grid');
    wrap.appendChild(grid);
    const wordEl = ctx.stage.querySelector('.word');
    const flagBtns = [...ctx.stage.querySelectorAll('.flag-btn')];
    let cur = null;

    items.forEach(it => {
      const c = h('button', 'card ex-card farm-card' + (it.locked ? ' locked' : ''), it.locked ? `<div class="sil">${Art.svg(it.id)}</div><b class="q">?</b>` : Rewards.art(it));
      c.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (it.locked) { c.classList.remove('wrong'); void c.offsetWidth; c.classList.add('wrong'); Sound.tap(); return; }
        tap(it, c);
      });
      grid.appendChild(c);
    });
    ctx.fitGrid(grid, items.length);

    function showWord(it, L) {
      wordEl.textContent = it.sp ? Rewards.name(it, L) : (L === 'pl' ? W.name(it.id, L) : W.the(it.id, L));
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
    async function tap(it, card) {
      const id = it.id;
      const L = ctx.newRound();
      cur = it;
      card.classList.remove('correct'); void card.offsetWidth; card.classList.add('correct');
      setTimeout(() => card.classList.remove('correct'), 700);
      animate(card, id);
      showWord(it, L);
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
      ctx.heard(cur.id, L);
      ctx.speak({ t: P.animalSays[L](cur.id), L });
    }));
    ctx.onRepeat(() => { if (cur) ctx.speak(P.animalSays[ctx.L](cur.id)); });
    ctx.prompt(P.farmHi[ctx.L]);
    ctx.speak(P.farmHi[ctx.L]);
  }
});
