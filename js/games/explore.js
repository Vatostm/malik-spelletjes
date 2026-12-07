/* 1. Explore — tap a vehicle: it moves, makes its sound, and its name + a sentence are spoken.
      Flags let you hear the word in all three languages. */
App.register({
  id: 'explore',
  color: '#ff9f1c',
  maxLevel: 0,
  icon: () => Art.svg('tractor'),
  start(ctx) {
    const ALLV = ['car', 'bus', 'tractor', 'truck', 'plane', 'helicopter', 'train', 'boat', 'firetruck', 'police', 'excavator', 'ship'];
    const items = [...ALLV.filter(Rewards.unlocked).map(id => ({ id })), ...Rewards.specials().filter(e => VEHICLES[e.id]), ...ALLV.filter(id => !Rewards.unlocked(id)).map(id => ({ id, locked: true }))];
    ctx.stage.innerHTML = `<div class="ex-wrap"></div><div class="wordbar"><div class="word">👆</div><div class="flags">${LANGS.map(L => `<button class="flag-btn" data-l="${L}">${FLAG[L]}</button>`).join('')}</div></div>`;
    const wrap = ctx.stage.querySelector('.ex-wrap');
    const grid = h('div', 'choices ex-grid');
    wrap.appendChild(grid);
    const wordEl = ctx.stage.querySelector('.word');
    const flagBtns = [...ctx.stage.querySelectorAll('.flag-btn')];
    let cur = null;

    items.forEach(it => {
      const c = h('button', 'card ex-card' + (it.locked ? ' locked' : ''), it.locked ? `<div class="sil">${Art.svg(it.id)}</div><b class="q">?</b>` : Rewards.art(it));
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
      svg.classList.remove('anim', 'go-drive', 'go-fly', 'go-hover', 'go-float', 'go-dig');
      void svg.offsetWidth;
      svg.classList.add('anim', 'go-' + VEHICLES[id].motion);
      clearTimeout(card._t);
      card._t = setTimeout(() => svg.classList.remove('anim', 'go-' + VEHICLES[id].motion), 2400);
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
      ctx.prompt(VEHICLES[id].say[L]);
      ctx.st.rounds++;
      await ctx.speak(cap(it.sp ? Rewards.name(it, L) : W.name(id, L)) + '!', () => Sound.vehicle(id), 150, VEHICLES[id].say[L]);
    }

    flagBtns.forEach(b => b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!cur) return;
      const L = b.dataset.l;
      showWord(cur, L);
      ctx.heard(cur.id, L);
      ctx.speak({ t: cap(cur.sp ? Rewards.name(cur, L) : W.name(cur.id, L)) + '!', L });
    }));

    ctx.onRepeat(() => { if (cur) ctx.speak(cap(W.name(cur.id, ctx.L)) + '!', VEHICLES[cur.id].say[ctx.L]); });
    ctx.prompt(P.explore[ctx.L]);
    ctx.speak(P.explore[ctx.L]);
  }
});
