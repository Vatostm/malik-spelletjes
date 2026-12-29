/* Phoebe on her sled: tap anywhere to jump over the snow and grab the tomatoes. Bumping is only funny, never "game over".
   Level 1: the world waits for his tap at every bump. Level 2: a bit faster, slows down before a bump. Level 3: fast, no help. */
(() => {
  const T = Phoebe.text('phoebesled', {
    nl: { hi: 'Tik! Dan springt Phoebe!', jump: 'Spring!', oops: 'Oeps! Boem in de sneeuw!', done: 'Hoera! Wat een sprong!' },
    pl: { hi: 'Dotknij! Phoebe skoczy!', jump: 'Skacz!', oops: 'Ojej! Bum w śnieg!', done: 'Hura! Ale skok!' },
    en: { hi: 'Tap! And Phoebe jumps!', jump: 'Jump!', oops: 'Oops! Boom in the snow!', done: 'Hooray! What a jump!' }
  });
  GAME_TITLES.phoebesled = { nl: 'Sleetje springen', pl: 'Skoki na sankach', en: 'Sled jump' };
  const BUMP = [['⛄', '🎁'], ['⛄', '🌲', '🎁'], ['⛄', '🌲', '🪵', '🐧']];

  App.register({
    id: 'phoebesled', color: '#3f8efc', maxLevel: 3,
    icon: () => Phoebe.tile('hat', '🛷'),
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      ctx.stage.innerHTML = `<div class="pxj-scene">${Season.snow()}<div class="pxj-mount"></div><div class="pxj-ground"></div><div class="pxj-world"></div><div class="pxj-me"><div class="pxj-spin">${Fx.girl('phoebe', 'hat')}<b>🛷</b></div></div><div class="pxj-hand">👆</div><div class="pxj-count"></div></div>`;
      const q = s => ctx.stage.querySelector(s), scene = q('.pxj-scene'), world = q('.pxj-world'), me = q('.pxj-me'), spin = q('.pxj-spin'), hand = q('.pxj-hand'), counter = q('.pxj-count'), ground = q('.pxj-ground'), mount = q('.pxj-mount');
      let onTap = null, raf = 0;
      Fx.onTap(scene, () => onTap && onTap());
      ctx.cleanup(() => cancelAnimationFrame(raf));

      const run = lvl => new Promise(done => {
        const L = ctx.L, goal = [5, 7, 9][lvl - 1], SP = [0.34, 0.42, 0.52][lvl - 1], AIR = [1.05, 1, 0.92][lvl - 1];
        let things = [], got = 0, bumps = 0, t = -1, last = performance.now(), dist = 0, nextAt = 0.9, over = false, told = 0;
        world.innerHTML = ''; hand.classList.remove('on');
        const show = () => { counter.textContent = '🍅'.repeat(got) + '◌'.repeat(goal - got); };
        show();
        const add = (x, kind, e) => { const el = h('i', 'pxj-' + kind, e); world.appendChild(el); things.push({ x, kind, el }); };
        onTap = () => { if (over || t >= 0) return; t = 0; Sound.whoosh(); if (Math.random() < 0.35) Phoebe.say({ short: true, vol: 0.7 }); };
        const frame = now => {
          if (!ctx.alive()) return;
          const dt = Math.min((now - last) / 1000, 0.05); last = now;
          const wide = scene.clientWidth > scene.clientHeight, W = scene.clientWidth, H = scene.clientHeight;
          const mx = 0.26; // Phoebe's place, in screen widths
          const ahead = things.find(o => o.kind === 'bump' && !o.hit && o.x > mx - 0.02 && o.x < mx + (wide ? 0.17 : 0.3));
          let k = 1;
          if (ahead && t < 0 && lvl < 3) { k = lvl === 1 ? 0.02 : 0.45; if (lvl === 1 && !told) { told = 1; ctx.speak(T[L].jump); } }
          hand.classList.toggle('on', !!(ahead && t < 0 && lvl === 1));
          const v = SP * (wide ? 0.72 : 1) * k * dt;
          dist += v;
          if (t >= 0) { t += dt / AIR; if (t >= 1) { t = -1; Sound.scrub(); } }
          const y = t >= 0 ? 4 * t * (1 - t) : 0; // 0..1
          me.style.transform = `translateY(${-y * H * 0.4}px) rotate(${t >= 0 ? (t - 0.5) * 24 : 0}deg)`;
          ground.style.backgroundPositionX = -dist * W + 'px'; mount.style.backgroundPositionX = -dist * W * 0.25 + 'px';
          if (dist > nextAt && !over) {
            nextAt = dist + (wide ? 0.62 : 0.95) + Math.random() * 0.25;
            add(1.1, 'bump', pick(BUMP[lvl - 1])); add(1.1 + (wide ? 0.05 : 0.09), 'tom', '🍅');
            if (Math.random() < 0.35) add(1.1 + (wide ? 0.33 : 0.5), 'low', '🍅');
          }
          things = things.filter(o => {
            o.x -= v; o.el.style.transform = `translateX(${o.x * W}px)`;
            const near = Math.abs(o.x - mx) < (wide ? 0.045 : 0.08);
            if (o.kind === 'bump') {
              if (near && y < 0.28 && !o.hit) {
                o.hit = true; bumps++; o.el.classList.add('pxj-poof'); Fx.replay(spin, 'pxj-roll'); Sound.boom(); Sound.giggle();
                if (bumps < 3) ctx.speak(T[L].oops);
              }
            } else if (near && !o.eaten && !over && (o.kind === 'low' ? y < 0.4 : y > 0.35)) {
              o.eaten = true; o.el.remove(); got++; Sound.munch(); Sound.ding(got); show(); ctx.speak(cap(NUMBERS[L][got - 1]) + '!');
              if (got >= goal) { over = true; hand.classList.remove('on'); ctx.wait(1300).then(() => { cancelAnimationFrame(raf); onTap = null; done(bumps <= 3); }); }
              return false;
            }
            if (o.x < -0.25) { o.el.remove(); return false; }
            return true;
          });
          raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      });
      (async () => {
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const L = ctx.L;
          ctx.prompt(T[L].hi); ctx.onRepeat(() => ctx.speak(T[L].hi)); if (!r) await ctx.speak(T[L].hi);
          const ok = await run(ctx.level);
          me.style.transform = ''; world.innerHTML = ''; me.classList.add('fx-dance'); Sound.fanfare(); ctx.burst(me, 20); ctx.prompt(T[L].done);
          await ctx.speak(T[L].done, 100, () => Phoebe.say({ long: true })); me.classList.remove('fx-dance');
          await ctx.result(ok); await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
