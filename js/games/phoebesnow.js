/* Phoebe builds a snowman: roll the snowballs, dress him, and he comes alive.
   Level 1: one ball at a time, any order. Level 2: "Which ball is the biggest?" and she asks for each thing. Level 3: silly things in between. */
(() => {
  const T = Phoebe.text('phoebesnow', {
    nl: { hi: 'We maken een sneeuwpop!', roll: 'Rol de sneeuwbal! Tik tik tik!', big: 'Pak de grootste sneeuwbal!', dress: 'Maak de sneeuwpop mooi!', alive: 'Kijk! De sneeuwpop danst!', silly: 'Nee hoor, dat is gek!',
      want: { carrot: 'Waar is de wortel?', eyes: 'Waar zijn de ogen?', hat: 'Waar is de hoed?', scarf: 'Waar is de sjaal?', buttons: 'Waar zijn de knopen?' }, name: { carrot: 'Een neus!', eyes: 'Twee ogen!', hat: 'Een hoed!', scarf: 'Lekker warm, die sjaal!', buttons: 'Mooie knopen!' } },
    pl: { hi: 'Lepimy bałwana!', roll: 'Tocz śnieżkę! Stuk, stuk, stuk!', big: 'Weź największą kulę!', dress: 'Ubierz bałwana!', alive: 'Patrz! Bałwan tańczy!', silly: 'Nie, to śmieszne!',
      want: { carrot: 'Gdzie jest marchewka?', eyes: 'Gdzie są oczy?', hat: 'Gdzie jest kapelusz?', scarf: 'Gdzie jest szalik?', buttons: 'Gdzie są guziki?' }, name: { carrot: 'To jest nos!', eyes: 'Dwoje oczu!', hat: 'Kapelusz!', scarf: 'Ciepły szalik!', buttons: 'Ładne guziki!' } },
    en: { hi: 'Let’s build a snowman!', roll: 'Roll the snowball! Tap tap tap!', big: 'Take the biggest snowball!', dress: 'Dress up the snowman!', alive: 'Look! The snowman is dancing!', silly: 'No, that’s silly!',
      want: { carrot: 'Where is the carrot?', eyes: 'Where are the eyes?', hat: 'Where is the hat?', scarf: 'Where is the scarf?', buttons: 'Where are the buttons?' }, name: { carrot: 'A nose!', eyes: 'Two eyes!', hat: 'A hat!', scarf: 'A warm scarf!', buttons: 'Nice buttons!' } }
  });
  GAME_TITLES.phoebesnow = { nl: 'Sneeuwpop maken', pl: 'Bałwan z Phoebe', en: 'Build a snowman' };
  const O = 'stroke="#22303f" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  // everything is drawn in the snowman's own 200x300 space, so it lands in the right place
  const PART = {
    carrot: `<path d="M98 78l44 10-44 9q-8-9 0-19z" fill="#ff8c1a" ${O}/>`,
    eyes: `<g fill="#22303f"><circle cx="84" cy="66" r="7"/><circle cx="116" cy="66" r="7"/></g><g fill="#fff"><circle cx="86" cy="64" r="2.4"/><circle cx="118" cy="64" r="2.4"/></g><path d="M80 104q20 14 40 0" fill="none" ${O}/>`,
    hat: `<path d="M66 44V6h68v38z" fill="#5a3fb0" ${O}/><path d="M67 31h66v12H67z" fill="#ffd60a"/><path d="M48 43h104v9H48z" fill="#5a3fb0" ${O}/>`,
    scarf: `<path d="M62 112q38 20 76 0l4 15q-42 22-84 0z" fill="#e63946" ${O}/><path d="M120 128l20 44-20 8-16-46z" fill="#e63946" ${O}/><path d="M116 170l20-8" stroke="#fff" stroke-width="5"/>`,
    buttons: `<g fill="#2a9d3f" ${O}><circle cx="94" cy="150" r="6"/><circle cx="94" cy="174" r="6"/><circle cx="96" cy="222" r="7"/></g>`
  };
  const BOX = { carrot: '88 58 64 58', eyes: '70 50 60 66', hat: '44 0 112 56', scarf: '52 104 96 82', buttons: '58 138 76 96' };
  const BALLS = [[100, 236, 60], [100, 156, 46], [100, 80, 38]];
  const snow = (r, x = 100, y = 100) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#8fbbe0" stroke-width="4"/><path d="M${x - r * 0.5} ${y + r * 0.55}q${r * 0.5} ${r * 0.35} ${r} 0" fill="none" stroke="#d5e8f7" stroke-width="7" stroke-linecap="round"/>`;

  App.register({
    id: 'phoebesnow', color: '#4ea8de', maxLevel: 3,
    icon: () => Phoebe.tile('hat', '⛄'),
    start(ctx) {
      Phoebe.preload();
      ctx.stage.innerHTML = `<div class="ps-scene">${Season.snow()}
        <div class="ps-ground"></div><div class="ps-play"><button type="button" class="ps-ph" aria-label="Phoebe">${Fx.girl('phoebe', 'hat')}</button>
        <button type="button" class="ps-man" aria-label="⛄"><svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMax meet"></svg></button></div><div class="ps-tray"></div></div>`;
      const q = s => ctx.stage.querySelector(s), ph = q('.ps-ph'), man = q('.ps-man'), svg = man.querySelector('svg'), tray = q('.ps-tray');
      Fx.onTap(ph, () => { Fx.replay(ph, 'fx-hop'); Phoebe.say({ short: true }); });
      Fx.onTap(man, () => { if (svg.childElementCount) { Fx.replay(man, 'fx-hop'); Sound.giggle(); } });
      const ask = t => { ctx.prompt(t); ctx.onRepeat(() => ctx.speak(t)); return ctx.speak(t); };
      const add = html => svg.insertAdjacentHTML('beforeend', `<g class="ps-in">${html}</g>`);
      const stack = i => { add(snow(BALLS[i][2], BALLS[i][0], BALLS[i][1])); Sound.pop(i * 3); Fx.replay(ph, 'fx-hop'); };
      const btn = (cls, html) => { const b = h('button', cls, html); b.type = 'button'; tray.appendChild(b); return b; };

      const rollOne = i => new Promise(done => {
        let k = 0; tray.innerHTML = '';
        const b = btn('ps-ball', `<svg viewBox="0 0 200 200">${snow(92)}</svg>`); b.style.setProperty('--k', 0.4);
        Fx.onTap(b, () => {
          if (k >= 4) return;
          k++; Sound.scrub(); b.style.setProperty('--k', 0.4 + k * (0.6 - i * 0.12) / 4); b.style.setProperty('--r', k * 100 + 'deg');
          if (k === 4) ctx.wait(450).then(() => { tray.innerHTML = ''; stack(i); return ctx.wait(500); }).then(done);
        });
      });
      const bySize = () => new Promise(done => {
        const L = ctx.L; let i = 0, wrongs = 0; tray.innerHTML = '';
        ask(T[L].big);
        shuffle([0, 1, 2]).forEach(s => {
          const b = btn('ps-ball', `<svg viewBox="0 0 200 200">${snow(92)}</svg>`); b.dataset.s = s; b.style.setProperty('--k', [1, 0.72, 0.48][s]);
          Fx.onTap(b, () => {
            if (b.classList.contains('ps-used')) return;
            if (s !== i) { wrongs++; Fx.replay(b, 'fx-no'); Sound.wrong(); tray.querySelector(`[data-s="${i}"]`).classList.add('hint'); ctx.speak(T[L].big); return; }
            b.classList.remove('hint'); b.classList.add('ps-used'); stack(i); i++;
            if (i === 3) ctx.wait(600).then(() => done(wrongs === 0)); else ctx.speak(300, T[L].big);
          });
        });
      });
      const dress = lvl => new Promise(done => {
        const L = ctx.L; let left = Object.keys(PART), target = null, wrongs = 0, tries = 0; tray.innerHTML = '';
        const next = () => { tries = 0; if (lvl === 1 || !left.length) return; target = pick(left); ask(T[L].want[target]); };
        const extra = lvl === 3 ? sample(['🍌', '🐟', '🚗', '🍅'], 2) : [];
        shuffle([...left, ...extra]).forEach(id => {
          const b = btn('ps-item', PART[id] ? `<svg viewBox="${BOX[id]}">${PART[id]}</svg>` : `<span>${id}</span>`); b.dataset.id = id;
          Fx.onTap(b, async () => {
            if (b.classList.contains('ps-used')) return;
            if (!PART[id] || (target && id !== target)) {
              wrongs++; tries++; Fx.replay(b, 'fx-no'); Sound[PART[id] ? 'wrong' : 'giggle']();
              if (!target) next();
              if (tries >= 2) tray.querySelector(`[data-id=${target}]`).classList.add('hint');
              ctx.speak(PART[id] ? T[L].name[id] : T[L].silly, 150, T[L].want[target]); return;
            }
            left = left.filter(x => x !== id); target = null; b.classList.remove('hint'); b.classList.add('ps-used');
            add(PART[id]); Sound.sparkle(); ctx.burst(b, 6); Fx.replay(man, 'fx-hop');
            const last = !left.length;
            await ctx.speak(T[L].name[id]);
            if (last) done(wrongs === 0); else if (!target) next();
          });
        });
        if (lvl === 1) ask(T[L].dress); else next();
      });

      (async () => {
        await ctx.speak(T[ctx.L].hi, 100, () => Phoebe.say({ short: true }));
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const L = ctx.L, lvl = ctx.level; let ok = true;
          svg.innerHTML = ''; man.classList.remove('fx-dance'); ph.classList.remove('fx-dance');
          if (lvl === 1) { ask(T[L].roll); for (let i = 0; i < 3; i++) await rollOne(i); } else ok = await bySize();
          ok = (await dress(lvl)) && ok;
          tray.innerHTML = '';
          man.classList.add('fx-dance'); ph.classList.add('fx-dance');
          ctx.prompt(T[L].alive); Sound.fanfare(); ctx.burst(man, 16);
          await ctx.speak(T[L].alive, 150, () => Phoebe.say({ long: true }));
          await ctx.wait(1200);
          await ctx.result(ok);
          await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
