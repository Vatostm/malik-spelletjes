/* 1. Explore — tap a vehicle: it moves, makes its sound, and its name + a sentence are spoken.
      Flags let you hear the word in all three languages. */
App.register({
  id: 'explore',
  color: '#ff9f1c',
  maxLevel: 0,
  icon: () => Art.svg('tractor'),
  start(ctx) {
    const ids = ['car', 'bus', 'tractor', 'truck', 'plane', 'helicopter', 'train', 'boat', 'firetruck', 'police', 'excavator', 'ship'];
    ctx.stage.innerHTML = `<div class="ex-wrap"></div><div class="wordbar"><div class="word">👆</div><div class="flags">${LANGS.map(L => `<button class="flag-btn" data-l="${L}">${FLAG[L]}</button>`).join('')}</div></div>`;
    const wrap = ctx.stage.querySelector('.ex-wrap');
    const grid = h('div', 'choices ex-grid');
    wrap.appendChild(grid);
    const wordEl = ctx.stage.querySelector('.word');
    const flagBtns = [...ctx.stage.querySelectorAll('.flag-btn')];
    let cur = null;

    ids.forEach(id => {
      const c = h('button', 'card ex-card', Art.svg(id));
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
      svg.classList.remove('anim', 'go-drive', 'go-fly', 'go-hover', 'go-float', 'go-dig');
      void svg.offsetWidth;
      svg.classList.add('anim', 'go-' + VEHICLES[id].motion);
      clearTimeout(card._t);
      card._t = setTimeout(() => svg.classList.remove('anim', 'go-' + VEHICLES[id].motion), 2400);
    }

    async function tap(id, card) {
      const L = ctx.newRound();
      cur = id;
      card.classList.remove('correct'); void card.offsetWidth; card.classList.add('correct');
      setTimeout(() => card.classList.remove('correct'), 700);
      animate(card, id);
      showWord(id, L);
      ctx.heard(id, L);
      ctx.prompt(VEHICLES[id].say[L]);
      ctx.st.rounds++;
      await ctx.speak(cap(W.name(id, L)) + '!', () => Sound.vehicle(id), 150, VEHICLES[id].say[L]);
    }

    flagBtns.forEach(b => b.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!cur) return;
      const L = b.dataset.l;
      showWord(cur, L);
      ctx.heard(cur, L);
      ctx.speak({ t: cap(W.name(cur, L)) + '!', L });
    }));

    ctx.onRepeat(() => { if (cur) ctx.speak(cap(W.name(cur, ctx.L)) + '!', VEHICLES[cur].say[ctx.L]); });
    ctx.prompt(P.explore[ctx.L]);
    ctx.speak(P.explore[ctx.L]);
  }
});
