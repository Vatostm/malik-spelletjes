/* Christmas tree — hang the baubles (colours), put the star on top, then open the present under the tree.
   Level 1: free decorating (each colour is named). Level 2–3: "Where is the red ball?" */
App.register({
  id: 'xmas',
  color: '#2a9d3f',
  maxLevel: 3,
  icon: () => `<div class="icon-xmas">${Art2.item('tree')}</div>`,
  start(ctx) {
    const SPOTS = [[50, 30], [38, 45], [62, 45], [30, 61], [50, 58], [70, 61], [24, 77], [44, 76], [64, 77], [80, 79]];
    const COLS = ['red', 'blue', 'yellow', 'purple', 'orange', 'pink'];

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const count = lvl === 1 ? 6 : lvl === 2 ? 5 : 7;
      const scene = h('div', 'xm-scene', `
        <div class="xm-tree">${Art2.item('tree').replace('<svg ', '<svg preserveAspectRatio="none" ')}<div class="xm-top"></div></div>
        <div class="xm-under"></div>
        <div class="xm-tray"></div>`);
      ctx.stage.appendChild(scene);
      const treeEl = scene.querySelector('.xm-tree'), tray = scene.querySelector('.xm-tray');
      const spots = SPOTS.slice(0, count);
      let filled = 0, wrongs = 0;

      ctx.prompt(P.xmasHi[L]);
      ctx.onRepeat(() => ctx.speak(P.xmasHi[L]));
      await ctx.speak(P.xmasHi[L]);

      function hang(btn, c) {
        const sp = spots[filled++];
        const o = h('div', 'xm-orn', Art2.item('ornament', COLORS[c].hex));
        Object.assign(o.style, { left: sp[0] + '%', top: sp[1] + '%' });
        const a = btn.getBoundingClientRect(), b = treeEl.getBoundingClientRect();
        treeEl.appendChild(o);
        const ox = b.left + b.width * sp[0] / 100, oy = b.top + b.height * sp[1] / 100;
        o.animate([{ transform: `translate(-50%,-50%) translate(${a.left + a.width / 2 - ox}px, ${a.top + a.height / 2 - oy}px)` }, { transform: 'translate(-50%,-50%)' }], { duration: 450, easing: 'ease-out' });
        btn.remove();
        Sound.ding(filled);
        ctx.burst(o, 5);
      }

      if (lvl === 1) {
        // free decorating: tap any bauble
        await new Promise(resolve => {
          const balls = Array.from({ length: count }, (_, i) => COLS[i % COLS.length]);
          balls.forEach(c => {
            const b = h('button', 'xm-ball', Art2.item('ornament', COLORS[c].hex));
            b.addEventListener('pointerdown', e => {
              e.preventDefault();
              hang(b, c);
              ctx.speak(cap(COLORS[c].word[L]) + '!');
              if (filled >= count) resolve();
            });
            tray.appendChild(b);
          });
        });
      } else {
        // "Where is the red ball?"
        while (filled < count) {
          const opts = sample(COLS, lvl === 2 ? 3 : 4);
          const target = pick(opts);
          tray.innerHTML = '';
          const q = P.whereBall[L](target);
          ctx.prompt(q);
          ctx.onRepeat(() => ctx.speak(q));
          let tries = 0;
          await new Promise(resolve => {
            opts.forEach(c => {
              const b = h('button', 'xm-ball', Art2.item('ornament', COLORS[c].hex));
              b.addEventListener('pointerdown', e => {
                e.preventDefault();
                if (c === target) { hang(b, c); ctx.speak(`${ctx.praise()} ${cap(COLORS[c].word[L])}!`); resolve(); return; }
                tries++; wrongs++;
                Sound.wrong();
                b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
                if (tries >= 2) tray.querySelectorAll('.xm-ball').forEach(x => { if (x !== b) x.classList.add('hint'); });
                ctx.speak(cap(COLORS[c].word[L]) + '.', 200, q);
              });
              tray.appendChild(b);
            });
            ctx.speak(q);
          });
          await ctx.wait(900);
        }
      }

      // the star on top
      tray.innerHTML = '';
      const star = h('button', 'xm-ball xm-star hint', Art2.item('star'));
      tray.appendChild(star);
      ctx.prompt(P.starTop[L]);
      ctx.speak(P.starTop[L]);
      await new Promise(resolve => star.addEventListener('pointerdown', e => { e.preventDefault(); resolve(); }, { once: true }));
      star.remove();
      scene.querySelector('.xm-top').innerHTML = Art2.item('star');
      treeEl.classList.add('lit');
      Sound.fanfare();
      ctx.burst(treeEl, 18);
      await ctx.speak(P.xmasDone[L]);

      // a present under the tree with something inside
      const prize = pick(Rewards.pool(ALL_VEHICLES.concat(ALL_ANIMALS), 4));
      const gift = h('button', 'xm-gift hint', Art2.item('present', '#e63946'));
      scene.querySelector('.xm-under').appendChild(gift);
      ctx.prompt(P.present[L]);
      ctx.speak(P.present[L]);
      await new Promise(resolve => gift.addEventListener('pointerdown', e => { e.preventDefault(); resolve(); }, { once: true }));
      gift.classList.remove('hint');
      gift.innerHTML = `<div class="gift-pop">${Art.svg(prize)}</div>`;
      Sound.correct();
      ctx.burst(gift, 14);
      ctx.heard(prize);
      await ctx.speak(() => Math.min(Sound.vehicle(prize), 1.3), cap(W.the(prize, L)) + '!');
      await ctx.result(wrongs === 0);
      await ctx.wait(500);
      round();
    }
    round();
  }
});
