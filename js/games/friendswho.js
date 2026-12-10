/* Who says that? — a listening game with Phoebe and her friends.
   Someone knocks behind the big purple door and makes her own sound (Phoebe "chubi~", Gugu Gaga "gugu gaga!",
   Nuonuo "wuu~ nuonuo"), with sound waves around the door. He taps the friend who made the sound.
   Right: the door swings open, she jumps out, says her sound again, confetti, and the others clap.
   Wrong: that friend shakes her head and says her OWN sound (so he hears the difference), then the door plays
   the mystery sound again. No fail sound; the right one glows after 2 wrong taps.
   Tapping the door (or the 🔊 button) plays the sound again.
   Levels: 1 = Phoebe + one friend, the sound plays twice → 2 = all three → 3 = all three, and sometimes
   the door is already open and only her dark shadow is inside. */
(() => {
  const T = Phoebe.text('friendswho', {
    nl: {
      listen: 'Luister!',
      who: 'Wie zegt dat?',
      shadow: 'Kijk! Wie is dat?',
      yes: { phoebe: 'Ja! Dat is Phoebe!', gugu: 'Ja! Dat is Gugu Gaga!', nuonuo: 'Ja! Dat is Nuonuo!' }
    },
    pl: {
      listen: 'Posłuchaj!',
      who: 'Kto to mówi?',
      shadow: 'Popatrz! Kto to jest?',
      yes: { phoebe: 'Tak! To Phoebe!', gugu: 'Tak! To Gugu Gaga!', nuonuo: 'Tak! To Nuonuo!' }
    },
    en: {
      listen: 'Listen!',
      who: 'Who says that?',
      shadow: 'Look! Who is that?',
      yes: { phoebe: 'Yes! That is Phoebe!', gugu: 'Yes! That is Gugu Gaga!', nuonuo: 'Yes! That is Nuonuo!' }
    }
  });
  GAME_TITLES.friendswho = { nl: 'Wie zegt dat?', pl: 'Kto to mówi?', en: 'Who says that?' };

  // Phoebe's own "chubi" clips only: the extra "wuu~ Phoebe chubi" clips are by the same voice as Nuonuo's
  // "wuu~ nuonuo", which would make telling them apart unfair. Falls back to Phoebe.say if anything is missing.
  let lastPh = null;
  const phoebeSay = (o = {}) => {
    if (o.short) return Phoebe.say(o);
    const pool = (Phoebe.clips || []).filter(c => !c.startsWith('wu_') && c !== lastPh && Sound.hasExtra('phoebe:' + c));
    if (!pool.length) return Phoebe.say({ short: true });
    lastPh = pick(pool);
    return Sound.playExtra('phoebe:' + lastPh, { vol: 0.95, solo: true }) || Phoebe.say({ short: true });
  };
  // each girl's own voice
  const SAY = {
    phoebe: o => phoebeSay(o),
    gugu: o => Friends.say('gugu', o),
    nuonuo: o => Friends.say('nuonuo', o)
  };
  // poses used in a round (the same one on the button and behind the door, so the shadow matches)
  const POSES = { phoebe: ['plain', 'hat'], gugu: ['happy', 'wink', 'walk'], nuonuo: ['happy', 'wave'] };
  // "no, not me" face while she shakes her head
  const NOPE = { phoebe: null, gugu: 'blink', nuonuo: 'angry' };
  const CONFETTI = {
    phoebe: ['🍅', '💗', '✨', '⭐', '🍅'],
    gugu: ['🐧', '🐟', '❄️', '⭐', '🐧'],
    nuonuo: ['🎀', '💤', '🌙', '✨', '🎀']
  };
  const NAMES = { phoebe: 'Phoebe', gugu: 'Gugu Gaga', nuonuo: 'Nuonuo' };

  const imgHtml = (id, pose) => id === 'phoebe'
    ? `<img class="friendswho-img friendswho-img-phoebe" src="${Phoebe.img(pose)}" alt="" draggable="false">`
    : Friends.pic(id, pose, `friendswho-img friendswho-img-${id}`);
  const setPose = (box, id, pose) => {
    const im = box.querySelector('.friendswho-img');
    if (im) im.src = id === 'phoebe' ? Phoebe.img(pose) : Friends.img(id, pose);
  };
  // little sound-wave arcs (right side; the left one is mirrored in CSS)
  const WAVES = '<svg viewBox="0 0 40 100" aria-hidden="true"><path d="M6 34 Q18 50 6 66"/><path d="M16 20 Q34 50 16 80"/><path d="M26 6 Q50 50 26 94"/></svg>';

  App.register({
    id: 'friendswho',
    color: '#9b5de5',
    maxLevel: 3,
    icon: () => `<div class="phoebe-tile friendswho-icon">${Phoebe.icon('plain')}<img class="friendswho-icon-g" src="${Friends.img('gugu', 'happy')}" alt="" draggable="false"><img class="friendswho-icon-n" src="${Friends.img('nuonuo', 'happy')}" alt="" draggable="false"><b>❓</b></div>`,
    start(ctx) {
      Phoebe.preload();
      Friends.preload();
      const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

      let scene = null, stopLayout = null, lastAns = null, sameAns = 0;
      const live = new Set();
      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (ctx.alive()) fn(); }, ms); timers.add(t); return t; };
      ctx.cleanup(() => { timers.forEach(clearTimeout); live.forEach(el => el.remove()); live.clear(); if (stopLayout) stopLayout(); });

      // restart a CSS animation class
      function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

      function confetti(id) {
        if (reduced()) return;
        for (let i = 0; i < 26; i++) {
          const c = h('span', 'friendswho-confetti', pick(CONFETTI[id]));
          c.setAttribute('aria-hidden', 'true');
          c.style.left = (Math.random() * 96 + 2) + 'vw';
          document.body.appendChild(c);
          live.add(c);
          const a = c.animate([
            { transform: 'translateY(-12vh) rotate(0deg)', opacity: 1 },
            { transform: `translateY(112vh) translateX(${Math.round(Math.random() * 120 - 60)}px) rotate(${Math.round(Math.random() * 540 - 270)}deg)`, opacity: 1 }
          ], { duration: 1700 + Math.random() * 1300, delay: Math.random() * 450, easing: 'cubic-bezier(.3,.4,.6,1)' });
          a.onfinish = () => { c.remove(); live.delete(c); };
        }
      }

      async function round() {
        const L = ctx.newRound();
        const lvl = Math.min(3, Math.max(1, ctx.st.level || 1));
        const ids = shuffle(lvl === 1 ? ['phoebe', pick(['gugu', 'nuonuo'])] : ['phoebe', 'gugu', 'nuonuo']);
        const n = ids.length;
        // who is behind the door (not the same girl three times in a row)
        let ans = pick(ids);
        if (ans === lastAns && sameAns >= 1) ans = pick(ids.filter(i => i !== ans));
        sameAns = ans === lastAns ? sameAns + 1 : 0;
        lastAns = ans;
        const shadow = lvl >= 3 && Math.random() < 0.5;
        const pose = {}, flip = {};
        ids.forEach(id => { pose[id] = pick(POSES[id]); flip[id] = Math.random() < 0.4; });

        if (scene) {
          scene.classList.add('friendswho-hidden');
          await ctx.wait(350);
        }
        ctx.stage.innerHTML = '';
        if (stopLayout) { stopLayout(); stopLayout = null; }

        const picBox = (id, cls) => `<span class="friendswho-pic${flip[id] ? ' friendswho-flip' : ''}${cls ? ' ' + cls : ''}">${imgHtml(id, pose[id])}</span>`;
        scene = h('div', 'friendswho-scene friendswho-hidden', `
          <div class="friendswho-doorbox">
            <button type="button" class="friendswho-door${shadow ? ' friendswho-shadow' : ''}" aria-label="?">
              <span class="friendswho-waves friendswho-waves-l">${WAVES}</span>
              <span class="friendswho-waves friendswho-waves-r">${WAVES}</span>
              <span class="friendswho-frame">
                <span class="friendswho-inside"></span>
                <span class="friendswho-who">${picBox(ans)}</span>
                <span class="friendswho-leaf friendswho-leaf-l"><i class="friendswho-deco">⭐</i><i class="friendswho-knob"></i></span>
                <span class="friendswho-leaf friendswho-leaf-r"><i class="friendswho-deco">💗</i><i class="friendswho-knob"></i></span>
                <span class="friendswho-q">?</span>
              </span>
              <span class="friendswho-spk" aria-hidden="true">🔊</span>
            </button>
          </div>
          <div class="friendswho-row"></div>`);
        ctx.stage.appendChild(scene);
        const door = scene.querySelector('.friendswho-door');
        const whoPic = scene.querySelector('.friendswho-who .friendswho-pic');
        const row = scene.querySelector('.friendswho-row');
        const btns = ids.map(id => {
          const b = h('button', 'friendswho-btn', `${picBox(id)}<span class="friendswho-clap" aria-hidden="true">👏</span><span class="friendswho-note" aria-hidden="true">🎵</span>`);
          b.type = 'button';
          b.dataset.id = id;
          b.setAttribute('aria-label', NAMES[id]);
          row.appendChild(b);
          return b;
        });
        const target = btns[ids.indexOf(ans)];

        // biggest door + buttons that fit: door above the buttons, or next to them (landscape).
        // The door box (css .friendswho-doorbox) is DOOR_W x DOOR_H door-widths: the door itself is 1 x 1.25,
        // plus room for the "?" badge on top, the frame ring + 🔊 badge below and the sound waves on the sides.
        const DOOR_W = 1.3, DOOR_H = 1.48;
        const layout = () => {
          const W = scene.clientWidth, H = scene.clientHeight;
          if (W <= 0 || H <= 0) return;
          const g = Math.max(10, Math.min(W, H) * 0.03);
          let best = null;
          for (const side of [false, true]) {
            for (const cols of [...new Set([n, Math.ceil(n / 2)])]) {
              const rows = Math.ceil(n / cols);
              let b, dw;
              if (side) {
                dw = Math.min((H - 2 * g) / DOOR_H, W * 0.42);
                const rest = W - dw * DOOR_W - 3 * g;
                b = Math.min((rest - g * (cols - 1)) / cols, (H - 2 * g - g * (rows - 1)) / rows, 260);
              } else {
                b = Math.min((W - 2 * g - g * (cols - 1)) / cols, 260);
                b = Math.min(b, (H * 0.55 - g * (rows - 1)) / rows);
                dw = Math.min((H - rows * b - (rows - 1) * g - 3 * g) / DOOR_H, (W - 2 * g) / DOOR_W);
              }
              if (b <= 0 || dw <= 0) continue;
              const score = dw * b;
              if (!best || score > best.score) best = { side, cols, b, dw, score };
            }
          }
          if (!best) return;
          scene.classList.toggle('friendswho-side', best.side);
          scene.style.setProperty('--g', g.toFixed(1) + 'px');
          scene.style.setProperty('--b', Math.floor(best.b) + 'px');
          scene.style.setProperty('--dw', Math.floor(best.dw) + 'px');
          scene.style.setProperty('--rw', Math.ceil(best.cols * Math.floor(best.b) + (best.cols - 1) * g + 1) + 'px');
        };
        layout();
        if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe(scene); stopLayout = () => ro.disconnect(); }
        else { window.addEventListener('resize', layout); stopLayout = () => window.removeEventListener('resize', layout); }

        void scene.offsetWidth;
        scene.classList.remove('friendswho-hidden');

        // the mystery sound, with waves around the door while it plays
        let waveT = null, heard = false;
        const mystery = () => {
          heard = true;
          const d = SAY[ans]({});
          door.classList.add('friendswho-sounding');
          door.classList.remove('friendswho-knock');
          replay(door, 'friendswho-rattle');
          if (waveT) { clearTimeout(waveT); timers.delete(waveT); }
          waveT = later(() => door.classList.remove('friendswho-sounding'), Math.max(0.7, d || 0) * 1000 + 150);
          return d;
        };
        const question = () => (shadow ? T[ctx.L].shadow : T[ctx.L].who);

        let wrongs = 0, done = false, party = false, busy = false, finish;
        const over = new Promise(r => { finish = r; });
        ctx.prompt(question());
        // 🔊 plays the mystery sound again (and asks the question)
        ctx.onRepeat(() => { if (!done) { Speech.stop(); ctx.speak(mystery, 350, question()); } });

        door.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (party) { // tickle her once she is out
            replay(whoPic, 'friendswho-squish');
            SAY[ans]({ short: true });
            return;
          }
          if (done) return;
          replay(door, 'friendswho-push');
          Speech.stop();
          ctx.speak(mystery);
        });

        btns.forEach(b => {
          const id = b.dataset.id;
          const pic = b.querySelector('.friendswho-pic');
          b.addEventListener('pointerdown', e => {
            e.preventDefault();
            if (done) {
              if (party) { replay(pic, 'friendswho-squish'); SAY[id]({ short: true }); }
              return;
            }
            if (b === target) { done = true; finish(); return; }
            if (busy) return;
            busy = true;
            if (heard) wrongs++; // taps before the first sound don't count
            Sound.tap();
            if (wrongs >= 2) target.classList.add('friendswho-hint');
            Speech.stop();
            // "not me!" — she shakes her head and says her own sound, then the door plays the mystery sound again
            ctx.speak(() => {
              replay(pic, 'friendswho-no');
              replay(b, 'friendswho-talk');
              if (NOPE[id]) setPose(pic, id, NOPE[id]);
              return SAY[id]({ short: true });
            }, 250, () => {
              if (NOPE[id]) setPose(pic, id, pose[id]);
              return 0;
            }, 300, () => (done ? 0 : mystery())).then(() => {
              if (NOPE[id]) setPose(pic, id, pose[id]);
              b.classList.remove('friendswho-talk');
              busy = false;
            });
            later(() => { busy = false; }, 2600); // never stays locked
          });
        });

        // knock knock… then the sound
        if (shadow) {
          await ctx.wait(350);
          door.classList.add('friendswho-open');
          Sound.whoosh();
          await ctx.wait(550);
          if (!done) ctx.speak(T[L].shadow, 250, mystery);
        } else {
          await ctx.wait(300);
          if (!done) { replay(door, 'friendswho-knock'); Sound.tap(); }
          await ctx.wait(260);
          if (!done) Sound.tap();
          await ctx.wait(450);
          if (!done) {
            const twice = lvl === 1 ? [800, mystery] : [];
            ctx.speak(T[L].listen, 250, mystery, ...twice, 450, T[L].who);
          }
        }

        await over;
        // yes! the door opens and she jumps out
        Speech.stop();
        ctx.speak(); // cancel any running sentence/sound sequence
        btns.forEach(b => b.classList.remove('friendswho-hint', 'friendswho-talk'));
        target.classList.add('friendswho-yes');
        door.classList.remove('friendswho-sounding');
        Sound.correct();
        const wasOpen = door.classList.contains('friendswho-open');
        door.classList.add('friendswho-open');
        if (!wasOpen) Sound.whoosh();
        ctx.prompt(T[L].yes[ans]);
        await ctx.wait(wasOpen ? 120 : 380);
        door.classList.add('friendswho-out');
        ctx.burst(door, 14);
        confetti(ans);
        btns.forEach((b, i) => {
          if (b === target) return;
          later(() => { b.classList.add('friendswho-clapping'); }, 250 + i * 120);
        });
        [300, 480, 660, 840].forEach(ms => later(() => Sound.tap(), ms));
        await ctx.speak(() => SAY[ans]({ long: true }), 300, T[ctx.L].yes[ans]);
        party = true;
        await ctx.wait(900);
        party = false;
        ctx.onRepeat(null);
        await ctx.result(wrongs === 0);
        await Phoebe.reward(ctx);
        await ctx.wait(300);
        round();
      }
      round();
    }
  });
})();
