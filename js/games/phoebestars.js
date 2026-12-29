/* Connect the stars: Phoebe flies on her rocket from star 1 to 2 to 3... and a picture appears in the sky.
   Level 1: 3–4 stars, the next one twinkles. Level 2: 5–6 stars. Level 3: 7–8 stars, only a hint after two wrong taps. */
(() => {
  const T = Phoebe.text('phoebestars', {
    nl: { hi: 'Vlieg met Phoebe naar de sterren!', start: 'Tik op één! En dan twee!', what: 'Kijk! Wat is het?', pic: { roof: 'Een tent!', kite: 'Een vlieger!', house: 'Een huis!', diamond: 'Een diamant!', heart: 'Een hart!', boat: 'Een boot!', fish: 'Een vis!', rocket: 'Een raket!' } },
    pl: { hi: 'Leć z Phoebe do gwiazd!', start: 'Dotknij jeden! A potem dwa!', what: 'Patrz! Co to jest?', pic: { roof: 'Namiot!', kite: 'Latawiec!', house: 'Dom!', diamond: 'Diament!', heart: 'Serce!', boat: 'Łódka!', fish: 'Ryba!', rocket: 'Rakieta!' } },
    en: { hi: 'Fly to the stars with Phoebe!', start: 'Tap one! And then two!', what: 'Look! What is it?', pic: { roof: 'A tent!', kite: 'A kite!', house: 'A house!', diamond: 'A diamond!', heart: 'A heart!', boat: 'A boat!', fish: 'A fish!', rocket: 'A rocket!' } }
  });
  GAME_TITLES.phoebestars = { nl: 'Sterren verbinden', pl: 'Połącz gwiazdy', en: 'Connect the stars' };
  // points in a 100x100 box, in the order he taps them
  const PIC = {
    roof: ['⛺', '#ff9f1c', [[50, 14], [88, 84], [12, 84]]],
    kite: ['🪁', '#4cc9f0', [[50, 8], [84, 40], [50, 92], [16, 40]]],
    house: ['🏠', '#ff6b6b', [[50, 10], [86, 42], [86, 90], [14, 90], [14, 42]]],
    diamond: ['💎', '#7bdff2', [[28, 18], [72, 18], [92, 44], [50, 92], [8, 44]]],
    heart: ['❤️', '#ff4d6d', [[50, 30], [74, 10], [92, 38], [50, 90], [8, 38], [26, 10]]],
    boat: ['⛵', '#80ed99', [[52, 8], [82, 48], [94, 68], [72, 90], [28, 90], [6, 68], [38, 56]]],
    fish: ['🐟', '#4895ef', [[8, 50], [32, 22], [62, 32], [92, 12], [80, 50], [92, 88], [62, 68], [32, 78]]],
    rocket: ['🚀', '#c77dff', [[50, 6], [72, 32], [72, 60], [92, 88], [50, 78], [8, 88], [28, 60], [28, 32]]]
  };
  const BY = [['roof', 'kite'], ['house', 'diamond', 'heart'], ['boat', 'fish', 'rocket']];
  const STAR = '<svg viewBox="0 0 50 50"><path d="M25 3l6.5 14.5L47 19 35 29.5l4 16L25 37l-14 8.5 4-16L3 19l15.5-1.5z" fill="currentColor" stroke="#22303f" stroke-width="2.5" stroke-linejoin="round"/></svg>';

  App.register({
    id: 'phoebestars', color: '#3d3aa8', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🌟', true),
    start(ctx) {
      Phoebe.preload();
      let lastPic = null;
      ctx.stage.innerHTML = `<div class="pst-sky">${Array.from({ length: 26 }, (_, i) => `<i class="pst-dot" style="left:${(i * 53) % 100}%;top:${(i * 29) % 100}%;animation-delay:-${(i % 5) * 0.6}s"></i>`).join('')}<div class="pst-box"></div></div>`;
      const box = ctx.stage.querySelector('.pst-box');

      const play = (id, lvl) => new Promise(done => {
        const L = ctx.L, [emoji, color, pts] = PIC[id]; let i = 0, wrongs = 0, tries = 0, fin = false;
        const poly = list => list.map(p => p.join()).join(' ');
        box.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="${poly(pts)}" fill="${color}"/><polyline fill="none" stroke="#fff3b0" stroke-width="6" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg><div class="pst-emoji">${emoji}</div>`;
        const line = box.querySelector('polyline');
        const ship = h('button', 'pst-ship', `${Fx.girl('phoebe')}<b>🚀</b>`); ship.type = 'button'; ship.setAttribute('aria-label', 'Phoebe');
        const go = p => { ship.style.left = p[0] + '%'; ship.style.top = p[1] + '%'; };
        const stars = pts.map((p, k) => {
          const b = h('button', 'pst-star', `${STAR}<b>${k + 1}</b>`);
          b.type = 'button'; b.style.left = p[0] + '%'; b.style.top = p[1] + '%'; box.appendChild(b);
          return b;
        });
        const mark = () => stars.forEach((s, k) => s.classList.toggle('next', k === i && (lvl === 1 || tries >= 2 || (lvl === 2 && i === 0))));
        stars.forEach((b, k) => Fx.onTap(b, async () => {
          if (fin || k < i) return;
          if (k !== i) { wrongs++; tries++; Fx.replay(b, 'no'); Sound.wrong(); mark(); ctx.speak(cap(NUMBERS[L][k]) + '.', 150, cap(NUMBERS[L][i]) + '!'); return; }
          i++; tries = 0; b.classList.add('on'); go(pts[k]); Sound.ding(i);
          line.setAttribute('points', poly(pts.slice(0, i)));
          mark();
          if (i === pts.length) { fin = true; line.setAttribute('points', poly([...pts, pts[0]])); }
          await ctx.speak(cap(NUMBERS[L][k]) + '!');
          if (k !== pts.length - 1) return;
          await ctx.wait(250);
          box.classList.add('done'); go([50, 50]); ship.classList.add('away'); Sound.sparkle(); ctx.burst(box, 16);
          ctx.prompt(T[L].what);
          await ctx.speak(T[L].what, 350, T[L].pic[id], 100, () => Phoebe.say({ long: true }));
          await ctx.wait(500); done(wrongs === 0);
        }));
        go([50, 50]); box.appendChild(ship);
        Fx.onTap(ship, () => { if (fin) return; Fx.replay(ship.firstElementChild, 'fx-hop'); Phoebe.say({ short: true }); });
        mark();
        ctx.prompt(T[L].start); ctx.onRepeat(() => ctx.speak(i ? cap(NUMBERS[L][Math.min(i, pts.length - 1)]) + '!' : T[L].start));
      });

      (async () => {
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const L = ctx.L, id = pick(BY[ctx.level - 1].filter(x => x !== lastPic)); lastPic = id;
          box.classList.remove('done');
          const p = play(id, ctx.level);
          if (r) ctx.speak(T[L].start); else ctx.speak(T[L].hi, 150, T[L].start);
          const ok = await p;
          await ctx.result(ok);
          await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
