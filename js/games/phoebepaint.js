/* Magic paint: rub the paint away with a finger. What is underneath?
   Level 1: just rub. Level 2: guess from two pictures. Level 3: guess from four. */
(() => {
  const T = Phoebe.text('phoebepaint', {
    nl: { rub: 'Veeg met je vinger!', what: 'Wat zit eronder?', is: { phoebe: 'Het is Phoebe!', gugu: 'Het is Gugu Gaga!', nuonuo: 'Het is Nuonuo!' } },
    pl: { rub: 'Zetrzyj farbę palcem!', what: 'Co jest pod spodem?', is: { phoebe: 'To jest Phoebe!', gugu: 'To jest Gugu Gaga!', nuonuo: 'To jest Nuonuo!' } },
    en: { rub: 'Rub with your finger!', what: 'What is underneath?', is: { phoebe: 'It’s Phoebe!', gugu: 'It’s Gugu Gaga!', nuonuo: 'It’s Nuonuo!' } }
  });
  GAME_TITLES.phoebepaint = { nl: 'Toververf', pl: 'Magiczna farba', en: 'Magic paint' };
  const girl = id => Fx.GIRLS.includes(id);
  const art = id => (girl(id) ? Fx.girl(id) : Art.svg(id));
  const COLS = 12, ROWS = 9;

  App.register({
    id: 'phoebepaint', color: '#8e5bd6', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🖌️'),
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      ctx.stage.innerHTML = `<div class="pxv-scene"><button type="button" class="pxv-ph" aria-label="Phoebe">${Fx.girl('phoebe', 'hat')}<b>🖌️</b></button><div class="pxv-card"><div class="pxv-pic"></div><canvas></canvas></div><div class="pxv-row"></div></div>`;
      const q = s => ctx.stage.querySelector(s), ph = q('.pxv-ph'), card = q('.pxv-card'), pic = q('.pxv-pic'), cv = q('canvas'), row = q('.pxv-row'), g = cv.getContext('2d');
      Fx.onTap(ph, () => { Fx.replay(ph, 'fx-hop'); Phoebe.say({ short: true }); });
      let rub = null, prev = null, down = false, lx = 0, ly = 0;
      const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
      card.addEventListener('pointerdown', e => { e.preventDefault(); down = true; [lx, ly] = pos(e); if (rub) rub(lx, ly); });
      ctx.listen(window, 'pointermove', e => { if (down && rub) rub(...pos(e)); });
      ['pointerup', 'pointercancel'].forEach(ev => ctx.listen(window, ev, () => { down = false; }));
      const coat = () => {
        cv.width = 640; cv.height = 480; cv.style.opacity = 1; g.globalCompositeOperation = 'source-over';
        const lg = g.createLinearGradient(0, 0, 640, 480), start = rand(6), c = ['#ff5fa2', '#ff9f1c', '#ffd60a', '#80ed99', '#4cc9f0', '#c77dff'];
        c.forEach((_, i) => lg.addColorStop(i / 5, c[(i + start) % 6])); g.fillStyle = lg; g.fillRect(0, 0, 640, 480);
        g.fillStyle = '#ffffff66'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 97) % 640, (i * 61) % 480, 6 + (i % 4) * 5, 0, 7); g.fill(); }
      };
      const round = (id, lvl) => new Promise(done => {
        const L = ctx.L, cells = new Set(); let fin = false, wrongs = 0, lastS = 0;
        pic.className = 'pxv-pic' + (girl(id) ? ' pxv-girl' : ''); pic.style.setProperty('--b', pick(['#dff3ff', '#fff1c9', '#e2f7dc', '#ffe0ee'])); pic.innerHTML = art(id); coat(); row.innerHTML = '';
        const finish = async () => {
          if (fin) return; fin = true; rub = null; cv.style.opacity = 0; Sound.sparkle(); ctx.burst(card, 16); Fx.replay(pic, 'fx-hop');
          row.querySelectorAll('button').forEach(b => { if (b.dataset.id !== id) b.classList.add('pxv-off'); });
          const t = girl(id) ? T[L].is[id] : P.thatIs[L](W.the(id, L)); ctx.prompt(t); ph.classList.add('fx-dance');
          await ctx.speak(t, 100, () => (girl(id) ? Fx.say(id, { long: true }) : Math.min(Sound.vehicle(id), 1.8))); await ctx.wait(700);
          ph.classList.remove('fx-dance'); done(wrongs === 0);
        };
        rub = (x, y) => {
          g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 92; g.beginPath(); g.moveTo(lx, ly); g.lineTo(x, y + 0.1); g.stroke(); lx = x; ly = y;
          const cx = x / 640 * COLS, cy = y / 480 * ROWS;
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const i = Math.floor(cx + a * 0.7), j = Math.floor(cy + b * 0.7); if (i >= 0 && j >= 0 && i < COLS && j < ROWS) cells.add(j * COLS + i); }
          const now = performance.now(); if (now - lastS > 170) { lastS = now; Sound.scrub(); }
          if (cells.size > COLS * ROWS * (lvl === 1 ? 0.62 : 0.8)) { if (lvl === 1) finish(); else { cv.style.opacity = 0; rub = null; } }
        };
        const line = lvl === 1 ? [T[L].rub] : [T[L].rub, 100, T[L].what];
        ctx.prompt(lvl === 1 ? T[L].rub : T[L].what); ctx.onRepeat(() => ctx.speak(...line)); ctx.speak(...line);
        if (lvl > 1) {
          const pool = [...Fx.GIRLS, ...ALL_VEHICLES, ...ALL_ANIMALS].filter(x => x !== id);
          shuffle([id, ...sample(pool, lvl === 2 ? 1 : 3)]).forEach(o => {
            const b = h('button', 'pxv-pick', art(o)); b.type = 'button'; b.dataset.id = o; row.appendChild(b);
            Fx.onTap(b, () => {
              if (fin) return;
              if (o === id) { Sound.correct(); finish(); return; }
              wrongs++; Fx.replay(b, 'fx-no'); Sound.wrong(); if (wrongs >= 2) row.querySelector(`[data-id=${id}]`).classList.add('hint'); ctx.speak(T[L].what);
            });
          });
        }
      });
      (async () => {
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const id = pick((Math.random() < 0.45 ? Fx.GIRLS : [...ALL_VEHICLES, ...ALL_ANIMALS]).filter(x => x !== prev)); prev = id;
          const ok = await round(id, ctx.level);
          await ctx.result(ok); await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
