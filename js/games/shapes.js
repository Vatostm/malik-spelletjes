/* Shapes — load the truck: put each shape into its matching hole. Learns shape names in 3 languages.
   Levels: circle + square → + triangle → all five. */
App.register({
  id: 'shapes',
  color: '#ffb703',
  maxLevel: 3,
  icon: () => `<div class="icon-shapes">${Art.shape('circle')}${Art.shape('triangle')}${Art.shape('star')}</div>`,
  start(ctx) {
    const SETS = { 1: ['circle', 'square'], 2: ['circle', 'square', 'triangle'], 3: ['circle', 'square', 'triangle', 'star', 'heart'] };

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const set = shuffle(SETS[ctx.level]);
      const wrap = h('div', 'sp-wrap');
      const hand = h('div', 'sp-hand');
      const truck = h('div', 'sp-truck', `${Art.svg('truck', '#90a4ae')}<div class="sp-holes"></div>`);
      wrap.append(hand, truck);
      ctx.stage.appendChild(wrap);
      const holesEl = truck.querySelector('.sp-holes');
      const holes = {};
      shuffle(set).forEach(sid => {
        const hd = h('div', 'sp-hole', Art.shape(sid, null, true));
        hd.dataset.s = sid;
        holesEl.appendChild(hd);
        holes[sid] = hd;
      });
      holesEl.style.gridTemplateColumns = `repeat(${set.length > 3 ? Math.ceil(set.length / 2) : set.length}, 1fr)`;

      const sizeTruck = () => {
        const W_ = wrap.clientWidth, H_ = wrap.clientHeight;
        const land = W_ > H_ * 1.15;
        wrap.classList.toggle('land', land);
        const tw = land ? Math.min(W_ * 0.62, H_ * 0.9 * 200 / 130) : Math.min(W_ * 0.96, H_ * 0.55 * 200 / 130);
        truck.style.width = tw + 'px';
        truck.style.height = (tw * 130 / 200) + 'px';
      };
      sizeTruck();
      if (window.ResizeObserver) { const ro = new ResizeObserver(sizeTruck); ro.observe(wrap); ctx.cleanup(() => ro.disconnect()); }

      let wrongs = 0;
      for (const sid of set) {
        const S = SHAPES[sid];
        const piece = h('div', 'sp-piece', Art.shape(sid));
        hand.innerHTML = '';
        hand.appendChild(piece);
        piece.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'ease-out' });
        Sound.pop(3);
        const q = P.whereShape[L](S.the[L]);
        ctx.prompt(q);
        ctx.onRepeat(() => ctx.speak(q));
        let tries = 0, ok;
        const fitted = new Promise(r => { ok = r; });
        const answer = hid => {
          if (hid === sid) { ok(); return true; }
          tries++; wrongs++;
          const hd = holes[hid];
          hd.classList.remove('wrong'); void hd.offsetWidth; hd.classList.add('wrong');
          Sound.wrong();
          if (tries >= 2) holes[sid].classList.add('hint');
          ctx.speak(P.thatIs[L](SHAPES[hid].the[L]), 200, q);
          return false;
        };
        const holeAt = (x, y) => Object.keys(holes).find(k => {
          if (holes[k].classList.contains('filled')) return false;
          const r = holes[k].getBoundingClientRect();
          return x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12;
        });
        const onHole = e => {
          const hd = e.currentTarget;
          if (hd.classList.contains('filled')) return;
          e.preventDefault();
          answer(hd.dataset.s);
        };
        Object.values(holes).forEach(hd => hd.addEventListener('pointerdown', onHole));
        ctx.dragify(piece, {
          onTap: () => ctx.speak(cap(S.word[L]) + '!'),
          onDrop: (x, y) => { const k = holeAt(x, y); return k ? answer(k) : false; },
          onOver: (x, y) => { const k = holeAt(x, y); Object.entries(holes).forEach(([hk, hd]) => hd.classList.toggle('over', hk === k)); }
        });
        ctx.speak(`${cap(S.the[L])}!`, 150, q);
        await fitted;
        Object.values(holes).forEach(hd => { hd.removeEventListener('pointerdown', onHole); hd.classList.remove('hint', 'over'); });
        hand.innerHTML = '';
        const hole = holes[sid];
        hole.classList.add('filled');
        hole.innerHTML = Art.shape(sid);
        Sound.snap();
        ctx.burst(hole, 8);
        await ctx.speak(`${ctx.praise()} ${cap(S.word[L])}!`);
      }
      ctx.onRepeat(null);
      // truck drives away
      ctx.prompt(P.truckFull[L]);
      truck.querySelector('svg').classList.add('anim');
      truck.classList.add('drive-off');
      Sound.vehicle('truck');
      await ctx.speak(P.truckFull[L]);
      await ctx.wait(400);
      await ctx.result(wrongs === 0);
      await ctx.wait(200);
      round();
    }
    round();
  }
});
