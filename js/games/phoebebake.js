/* Phoebe bakes oliebollen (New Year's treat): fill the bowl, stir, fry, powder sugar, hand them out.
   Level 1: anything goes. Level 2: she asks for one ingredient at a time. Level 3: more oliebollen and he chooses who gets one. */
(() => {
  const T = Phoebe.text('phoebebake', {
    nl: { hi: 'Phoebe gaat oliebollen bakken!', bowl: 'Doe alles in de kom!', want: { flour: 'Waar is het meel?', milk: 'Waar is de melk?', egg: 'Waar is het ei?', raisin: 'Waar zijn de druiven?' },
      name: { flour: 'Daar gaat het meel!', milk: 'Een beetje melk erbij!', egg: 'Een ei!', raisin: 'Druiven!' }, stir: 'Roeren maar! Draai rond en rond!', fry: 'Tik op de pan! Maak de oliebollen!', wait: 'Even bakken, ze worden bruin!', sugar: 'Nu poedersuiker erop!',
      give: 'Wie wil een oliebol?', to: { phoebe: 'Geef Phoebe een oliebol!', gugu: 'Geef Gugu Gaga een oliebol!', nuonuo: 'Geef Nuonuo een oliebol!' }, done: 'Mmm, lekkere oliebollen!' },
    pl: { hi: 'Phoebe smaży pączki!', bowl: 'Włóż wszystko do miski!', want: { flour: 'Gdzie jest mąka?', milk: 'Gdzie jest mleko?', egg: 'Gdzie jest jajko?', raisin: 'Gdzie są winogrona?' },
      name: { flour: 'Mąka!', milk: 'Mleko!', egg: 'Jajko!', raisin: 'Winogrona!' }, stir: 'Mieszamy! Kręć w kółko!', fry: 'Dotknij garnka! Zrób pączki!', wait: 'Smażą się, już są złote!', sugar: 'Teraz cukier puder!',
      give: 'Kto chce pączka?', to: { phoebe: 'Phoebe chce pączka!', gugu: 'Gugu Gaga chce pączka!', nuonuo: 'Nuonuo chce pączka!' }, done: 'Mniam, pyszne pączki!' },
    en: { hi: 'Phoebe is baking doughnuts!', bowl: 'Put everything in the bowl!', want: { flour: 'Where is the flour?', milk: 'Where is the milk?', egg: 'Where is the egg?', raisin: 'Where are the grapes?' },
      name: { flour: 'Flour!', milk: 'Milk!', egg: 'An egg!', raisin: 'Grapes!' }, stir: 'Stir it! Round and round!', fry: 'Tap the pan! Make the doughnuts!', wait: 'They are turning golden brown!', sugar: 'Now the powdered sugar!',
      give: 'Who wants a doughnut?', to: { phoebe: 'Give a doughnut to Phoebe!', gugu: 'Give a doughnut to Gugu Gaga!', nuonuo: 'Give a doughnut to Nuonuo!' }, done: 'Yum, delicious doughnuts!' }
  });
  GAME_TITLES.phoebebake = { nl: 'Oliebollen bakken', pl: 'Phoebe smaży pączki', en: 'Phoebe bakes' };
  const BAG = '<svg viewBox="0 0 100 100"><path d="M22 26q-10 34-6 64h68q4-30-6-64z" fill="#f3e3c3" stroke="#22303f" stroke-width="4" stroke-linejoin="round"/><path d="M20 12h60l-2 16H22z" fill="#e2c999" stroke="#22303f" stroke-width="4" stroke-linejoin="round"/><path d="M50 78V46M50 58q-14-2-14-14 14 0 14 14zM50 58q14-2 14-14-14 0-14 14zM50 74q-14-2-14-14 14 0 14 14zM50 74q14-2 14-14-14 0-14 14z" fill="#e0a030" stroke="#b97a18" stroke-width="2"/></svg>';
  const FOOD = { flour: BAG, milk: '🥛', egg: '🥚', raisin: '🍇' };
  const ball = () => '<svg viewBox="0 0 100 100"><path class="pb-dough" d="M50 8c20-2 40 14 42 38 2 28-16 46-42 46S6 74 8 47C10 24 28 9 50 8z" stroke="#7a4a1e" stroke-width="4"/><g fill="#4a2c17"><circle cx="34" cy="58" r="4"/><circle cx="62" cy="70" r="4"/><circle cx="70" cy="46" r="4"/></g><path class="pb-sugar" d="M16 38C22 20 36 12 50 12s30 8 35 27c-6 8-11-2-17 5s-11-4-18 3-12-5-18 1-10-3-16-10z" fill="#fff"/></svg>';

  App.register({
    id: 'phoebebake', color: '#e08e3c', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🍩'),
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      ctx.stage.innerHTML = `<div class="pb-kitchen"><div class="pb-top"><button type="button" class="pb-cook" aria-label="Phoebe">${Fx.girl('phoebe')}</button></div><div class="pb-work"></div><div class="pb-tray"></div></div>`;
      const cook = ctx.stage.querySelector('.pb-cook'), work = ctx.stage.querySelector('.pb-work'), tray = ctx.stage.querySelector('.pb-tray'), top = ctx.stage.querySelector('.pb-top');
      Fx.onTap(cook, () => { Fx.replay(cook, 'fx-hop'); Phoebe.say({ short: true }); });
      const btn = (cls, html) => { const b = h('button', cls, html); b.type = 'button'; return b; };
      const ask = t => { ctx.prompt(t); ctx.onRepeat(() => ctx.speak(t)); return ctx.speak(t); };

      const fill = lvl => new Promise(done => {
        const L = ctx.L; let wrongs = 0, tries = 0, target = null, left = Object.keys(FOOD);
        work.innerHTML = '<div class="pb-bowl"><div class="pb-mix"></div></div>';
        const mix = work.querySelector('.pb-mix'), bowl = work.firstChild;
        const next = () => { tries = 0; if (lvl === 1 || !left.length) return; target = pick(left); ask(T[L].want[target]); };
        shuffle(left).forEach(id => {
          const b = btn('pb-food', FOOD[id]); b.dataset.id = id; tray.appendChild(b);
          Fx.onTap(b, async () => {
            if (!left.includes(id)) return;
            if (target && id !== target) {
              wrongs++; tries++; Fx.replay(b, 'fx-no'); Sound.wrong();
              if (tries >= 2) tray.querySelector(`[data-id=${target}]`).classList.add('hint');
              ctx.speak(T[L].name[id], 150, T[L].want[target]); return;
            }
            left = left.filter(x => x !== id); target = null; b.classList.remove('hint');
            const a = b.getBoundingClientRect(), z = bowl.getBoundingClientRect();
            b.classList.add('pb-used');
            b.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${z.x + z.width / 2 - a.x - a.width / 2}px, ${z.y - a.y}px) scale(.5) rotate(200deg)`, opacity: 1 }], { duration: 420, easing: 'ease-in' });
            Sound.pop(4 - left.length);
            mix.style.height = (4 - left.length) * 17 + '%';
            Fx.replay(bowl, 'fx-hop');
            const last = !left.length;
            await ctx.speak(T[L].name[id]);
            if (last) ctx.wait(300).then(() => done(wrongs === 0));
            else if (!target) next();
          });
        });
        if (lvl === 1) ask(T[L].bowl); else next();
      });

      const stir = () => new Promise(done => {
        const L = ctx.L, bowl = work.firstChild; tray.innerHTML = '';
        const spoon = h('div', 'pb-spoon', '🥄'); bowl.appendChild(spoon);
        ask(T[L].stir);
        let turned = 0, fin = false, sfx = 0, lx = null, ly = null;
        const move = d => {
          if (fin) return;
          turned += d; spoon.style.setProperty('--a', turned + 'deg');
          if (turned - sfx > 150) { sfx = turned; Sound.scrub(); Fx.replay(cook, 'fx-hop'); }
          if (turned > 1080) { fin = true; Sound.sparkle(); Phoebe.say({ short: true }); ctx.wait(700).then(done); }
        };
        ctx.listen(work, 'pointerdown', e => { e.preventDefault(); lx = e.clientX; ly = e.clientY; move(70); });
        ctx.listen(work, 'pointermove', e => {
          if (lx === null) return;
          const d = Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; move(Math.min(d * 0.7, 40));
        });
        ctx.listen(window, 'pointerup', () => { lx = null; });
      });

      const fry = n => new Promise(done => {
        const L = ctx.L; let c = 0;
        work.innerHTML = '';
        const pan = btn('pb-pan', '<span class="pb-oil"></span><span class="pb-balls"></span>'); pan.setAttribute('aria-label', '🍳'); work.appendChild(pan);
        const box = pan.querySelector('.pb-balls');
        ask(T[L].fry);
        Fx.onTap(pan, async () => {
          if (c >= n) return;
          c++;
          box.insertAdjacentHTML('beforeend', `<i class="pb-ball">${ball()}</i>`);
          Sound.bubble();
          const last = c === n;
          await ctx.speak(cap(NUMBERS[L][c - 1]) + '!');
          if (!last) return;
          pan.classList.add('pb-hot'); Sound.water(1.4);
          await ask(T[L].wait);
          await ctx.wait(1200);
          Sound.ding(5); done();
        });
      });

      const sugar = n => new Promise(done => {
        const L = ctx.L; let c = 0;
        work.innerHTML = '<div class="pb-plate"></div>'; const plate = work.firstChild;
        ask(T[L].sugar);
        for (let i = 0; i < n; i++) {
          const b = btn('pb-ball pb-brown', ball()); b.setAttribute('aria-label', '🍩'); plate.appendChild(b);
          Fx.onTap(b, () => {
            if (b.classList.contains('pb-white')) return;
            b.classList.add('pb-white'); c++; Sound.ding(c); ctx.burst(b, 6);
            if (c === n) ctx.wait(900).then(done);
          });
        }
      });

      const give = (n, lvl) => new Promise(done => {
        const L = ctx.L, plate = work.firstChild; let left = n, target = null, wrongs = 0, tries = 0, busy = false;
        tray.innerHTML = ''; top.classList.add('pb-gone');
        const next = () => { tries = 0; if (lvl < 3) { ask(T[L].give); return; } target = pick(Fx.GIRLS.filter(g => g !== target)); ask(T[L].to[target]); };
        Fx.GIRLS.forEach(g => {
          const b = btn('pb-guest', Fx.girl(g)); b.dataset.id = g; tray.appendChild(b);
          Fx.onTap(b, async () => {
            if (busy || !left) return;
            if (target && g !== target) {
              wrongs++; tries++; Fx.replay(b, 'fx-no');
              if (tries >= 2) tray.querySelector(`[data-id=${target}]`).classList.add('hint');
              ctx.speak(() => Fx.say(g, { short: true }), T[L].to[target]); return;
            }
            busy = true; left--; b.classList.remove('hint');
            const it = plate.querySelector('.pb-ball:not(.pb-eaten)'), a = it.getBoundingClientRect(), z = b.getBoundingClientRect();
            it.classList.add('pb-eaten');
            it.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${z.x + z.width / 2 - a.x - a.width / 2}px, ${z.y + z.height * 0.45 - a.y - a.height / 2}px) scale(.35)`, opacity: 1 }], { duration: 430, easing: 'ease-in-out' });
            await ctx.wait(430);
            Sound.munch(); Fx.replay(b, 'fx-hop'); ctx.burst(b, 8);
            await ctx.speak(350, () => Fx.say(g, { long: true }));
            busy = false;
            if (!left) done(wrongs === 0); else if (lvl >= 3) next();
          });
        });
        next();
      });

      (async () => {
        await ctx.speak(T[ctx.L].hi, 100, () => Phoebe.say({ short: true }));
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const L = ctx.L, lvl = ctx.level, n = lvl + 2;
          tray.innerHTML = ''; top.classList.remove('pb-gone');
          const a = await fill(lvl); await stir(); await fry(n); await sugar(n);
          const b = await give(n, lvl);
          tray.querySelectorAll('.pb-guest').forEach(x => x.classList.add('fx-dance'));
          ctx.prompt(T[L].done); Sound.fanfare();
          await ctx.speak(T[L].done, 100, () => Phoebe.say({ long: true }));
          await ctx.result(a && b);
          await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
