/* Phoebe drives the train. Friends wait on the platform, get in, toot toot, and off they go.
   Level 1: everybody in. Level 2: every friend has a coloured ticket, find the wagon. Level 3: "Three friends may come!" then start the train yourself. */
(() => {
  const T = Phoebe.text('phoebetrain', {
    nl: { board: 'Iedereen instappen!', go: 'Tik op de trein! Toet toet!', full: 'De trein is vol!', more: 'Er kan nog iemand mee!', there: 'We zijn er! Hoera!', wagon: { red: 'Naar de rode wagon!', yellow: 'Naar de gele wagon!', green: 'Naar de groene wagon!', blue: 'Naar de blauwe wagon!' }, n: ['Twee vriendjes mogen mee!', 'Drie vriendjes mogen mee!', 'Vier vriendjes mogen mee!', 'Vijf vriendjes mogen mee!'] },
    pl: { board: 'Wszyscy wsiadają!', go: 'Dotknij pociągu! Tu tuuu!', full: 'Pociąg jest pełny!', more: 'Jeszcze ktoś może wsiąść!', there: 'Jesteśmy na miejscu! Hura!', wagon: { red: 'Do czerwonego wagonu!', yellow: 'Do żółtego wagonu!', green: 'Do zielonego wagonu!', blue: 'Do niebieskiego wagonu!' }, n: ['Jedzie dwóch przyjaciół!', 'Jedzie trzech przyjaciół!', 'Jedzie czterech przyjaciół!', 'Jedzie pięciu przyjaciół!'] },
    en: { board: 'All aboard!', go: 'Tap the train! Toot toot!', full: 'The train is full!', more: 'There is room for one more!', there: 'We are there! Hooray!', wagon: { red: 'To the red wagon!', yellow: 'To the yellow wagon!', green: 'To the green wagon!', blue: 'To the blue wagon!' }, n: ['Two friends may come!', 'Three friends may come!', 'Four friends may come!', 'Five friends may come!'] }
  });
  GAME_TITLES.phoebetrain = { nl: 'Phoebes trein', pl: 'Pociąg Phoebe', en: 'Phoebe’s train' };
  const O = 'stroke="#22303f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const wheel = (x, r = 15) => `<g class="pxt-wh"><circle cx="${x}" cy="118" r="${r}" fill="#55606e" ${O}/><path d="M${x - r + 4} 118h${r * 2 - 8}M${x} ${118 - r + 4}v${r * 2 - 8}" stroke="#fff" stroke-width="3"/></g>`;
  const LOCO = `<svg viewBox="0 0 170 136"><path d="M10 22h66v80H10z" fill="#ff5fa2" ${O}/><path d="M2 12h82v12H2z" fill="#5a3fb0" ${O}/><path d="M22 32h42v36H22z" fill="#d6f1ff" ${O}/><path d="M76 50h66q16 0 16 26v26H76z" fill="#ff8fc4" ${O}/><path d="M112 50V22h-6V12h30v10h-6v28z" fill="#5a3fb0" ${O}/><circle cx="152" cy="72" r="8" fill="#ffd60a" ${O}/><path d="M6 100h154v10H6z" fill="#5a3fb0" ${O}/>${wheel(36, 17)}${wheel(92)}${wheel(134)}</svg>`;
  const WAGON = c => `<svg viewBox="0 0 130 136"><path d="M8 62h114v42H8z" fill="${c}" ${O}/><path d="M2 58h126v9H2z" fill="#fff" ${O}/><path d="M122 100h8M0 100h8" ${O}/>${wheel(36)}${wheel(94)}</svg>`;
  const WHO = ['gugu', 'nuonuo', '🐶', '🐱', '🐷', '🐸', '🐰', '🐻', '🐵'];
  const COLS = Object.keys(T.nl.wagon);
  const body = w => (w.length > 2 ? Fx.girl(w) : `<span class="pxt-emo">${w}</span>`);
  const hello = w => (w.length > 2 ? Friends.say(w, { short: true }) : Sound.giggle());

  App.register({
    id: 'phoebetrain', color: '#e0457b', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🚂'),
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      ctx.stage.innerHTML = `<div class="pxt-scene"><div class="pxt-sky"><i>☀️</i><i>☁️</i><i>☁️</i></div><div class="pxt-hills"></div><div class="pxt-trees pxt-low">${Array.from({ length: 10 }, (_, i) => `<i style="left:${i * 10}%">${['🌷', '🌼', '🐑', '🌻', '🐇'][i % 5]}</i>`).join('')}</div><div class="pxt-trees">${Array.from({ length: 12 }, (_, i) => `<i style="left:${i * 8.33}%">${['🌲', '🌳', '🏠', '🌲', '🌻', '🐄'][i % 6]}</i>`).join('')}</div>
        <div class="pxt-train"></div><div class="pxt-rail"></div><div class="pxt-wait"></div></div>`;
      const q = s => ctx.stage.querySelector(s), scene = q('.pxt-scene'), train = q('.pxt-train'), wait = q('.pxt-wait');
      const puff = () => { const l = train.querySelector('.pxt-loco'); if (!l) return; const p = h('i', 'pxt-puff', '💨'); l.appendChild(p); setTimeout(() => p.remove(), 1300); };
      const toot = () => { Sound.vehicle('train'); puff(); Fx.replay(train.querySelector('.pxt-loco'), 'fx-hop'); };

      const board = lvl => new Promise(done => {
        const L = ctx.L, cols = sample(COLS, 3), n = lvl === 3 ? randInt(2, 5) : 3, crowd = sample(WHO, lvl === 3 ? 6 : 3);
        let inn = 0, wrongs = 0, tries = 0, cur = null, ready = false, busy = false;
        train.className = 'pxt-train'; scene.classList.remove('pxt-ride');
        train.innerHTML = [...cols].map(c => `<button type="button" class="pxt-wagon" data-c="${c}"><span class="pxt-seat"></span>${WAGON(COLORS[c].hex)}</button>`).join('') + `<button type="button" class="pxt-loco" aria-label="🚂"><span class="pxt-driver">${Fx.girl('phoebe')}</span>${LOCO}</button>`;
        wait.innerHTML = '';
        const wagons = [...train.querySelectorAll('.pxt-wagon')];
        const people = crowd.map((w, i) => { const b = h('button', 'pxt-pas', body(w)); b.type = 'button'; b.dataset.w = w; wait.appendChild(b); return b; });
        let line = lvl === 3 ? T[L].n[n - 2] : T[L].board;
        const ask = t => { line = t; ctx.prompt(t); ctx.onRepeat(() => ctx.speak(line)); return ctx.speak(t); };
        const enter = (b, wg) => {
          b.classList.add('pxt-in'); b.disabled = true;
          wg.querySelector('.pxt-seat').insertAdjacentHTML('beforeend', `<span class="pxt-rider">${body(b.dataset.w)}</span>`);
          Sound.pop(inn * 2); Fx.replay(wg, 'fx-hop'); inn++; hello(b.dataset.w);
        };
        const goNow = () => { ready = true; const lo = train.querySelector('.pxt-loco'); lo.classList.add('hint'); ask(T[L].go); };
        const nextTicket = () => {
          cur = people.find(b => !b.disabled); if (!cur) { goNow(); return; }
          tries = 0; cur.classList.add('pxt-cur'); ask(T[L].wagon[cur.dataset.c]);
        };
        if (lvl === 2) { const o = shuffle(cols); people.forEach((b, i) => { b.dataset.c = o[i]; b.insertAdjacentHTML('beforeend', `<em style="background:${COLORS[o[i]].hex}"></em>`); }); }
        people.forEach(b => Fx.onTap(b, () => {
          if (b.disabled || ready && lvl !== 3) return;
          if (lvl === 2) { Fx.replay(b, 'fx-hop'); hello(b.dataset.w); if (cur) ctx.speak(600, T[L].wagon[cur.dataset.c]); return; }
          if (lvl === 3 && inn >= n) { wrongs++; Fx.replay(b, 'fx-no'); Sound.wrong(); ctx.speak(T[L].full, 100, T[L].go); return; }
          enter(b, wagons[inn % 3]);
          ctx.speak(450, cap(NUMBERS[L][inn - 1]) + '!');
          if (lvl === 1 && inn === n) ctx.wait(1700).then(goNow);
          if (lvl === 3) train.querySelector('.pxt-loco').classList.remove('hint');
        }));
        wagons.forEach(wg => Fx.onTap(wg, async () => {
          if (lvl !== 2 || !cur || busy) { Fx.replay(wg, 'fx-hop'); return; }
          if (wg.dataset.c !== cur.dataset.c) { wrongs++; tries++; Fx.replay(wg, 'fx-no'); Sound.wrong(); if (tries >= 2) train.querySelector(`[data-c=${cur.dataset.c}]`).classList.add('hint'); ctx.speak(line); return; }
          busy = true; wg.classList.remove('hint'); cur.classList.remove('pxt-cur'); enter(cur, wg); cur = null;
          await ctx.wait(1100); busy = false; nextTicket();
        }));
        let gone = false;
        Fx.onTap(train.querySelector('.pxt-loco'), async () => {
          if (gone) { toot(); return; }
          if (lvl === 3 && inn === n) ready = true;
          if (!ready) { toot(); if (lvl === 3) { tries++; if (inn) wrongs++; ctx.speak(700, T[L].more, 100, line); } else ctx.speak(800, line); return; }
          gone = true; train.querySelector('.pxt-loco').classList.remove('hint'); toot(); ctx.speak(() => Phoebe.say({ long: true }));
          done(wrongs === 0);
        });
        ask(line).then(() => { if (lvl === 2) nextTicket(); });
      });

      (async () => {
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const ok = await board(ctx.level), L = ctx.L;
          wait.classList.add('pxt-away'); scene.classList.add('pxt-ride');
          for (let i = 0; i < 9; i++) { await ctx.wait(600); puff(); if (i === 4) Sound.vehicle('train'); }
          scene.classList.remove('pxt-ride'); train.querySelectorAll('.pxt-rider,.pxt-driver').forEach(x => x.classList.add('fx-dance'));
          Sound.fanfare(); ctx.burst(train, 20); ctx.prompt(T[L].there);
          await ctx.speak(T[L].there, 100, () => Phoebe.say({ long: true })); await ctx.wait(600);
          await ctx.result(ok); await Phoebe.reward(ctx);
          train.classList.add('pxt-out'); await ctx.wait(700); wait.classList.remove('pxt-away');
        }
      })();
    }
  });
})();
