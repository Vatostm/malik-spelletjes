/* Fireworks! Level 1: tap the sky, count five fireworks. Level 2: "Let the red rocket fly!" (colours).
   Level 3: count down 5-4-3-2-1 to the New Year. Every round ends with a big show and the year in the sky. */
(() => {
  const T = Phoebe.text('fireworks', {
    nl: { tap: 'Tik op de lucht! Maak vuurwerk!', count: 'We tellen af! Tik op vijf!', wow: ['Wauw! Wat mooi!', 'Ooo! Prachtig vuurwerk!'], happy: 'Gelukkig Nieuwjaar!', safe: 'Echt vuurwerk is alleen voor grote mensen!',
      fly: { red: 'Laat de rode vuurpijl vliegen!', yellow: 'Laat de gele vuurpijl vliegen!', green: 'Laat de groene vuurpijl vliegen!', blue: 'Laat de blauwe vuurpijl vliegen!', purple: 'Laat de paarse vuurpijl vliegen!' },
      nights: ['Nog één nachtje slapen!', 'Nog twee nachtjes slapen!', 'Nog drie nachtjes slapen!', 'Nog vier nachtjes slapen!', 'Nog vijf nachtjes slapen!'] },
    pl: { tap: 'Dotknij nieba! Zrób fajerwerki!', count: 'Odliczamy! Dotknij pięć!', wow: ['Wow! Jak pięknie!', 'Ooo! Piękne fajerwerki!'], happy: 'Szczęśliwego Nowego Roku!', safe: 'Prawdziwe fajerwerki są tylko dla dorosłych!',
      fly: { red: 'Niech leci czerwona rakieta!', yellow: 'Niech leci żółta rakieta!', green: 'Niech leci zielona rakieta!', blue: 'Niech leci niebieska rakieta!', purple: 'Niech leci fioletowa rakieta!' },
      nights: ['Jeszcze jedna noc!', 'Jeszcze dwie noce!', 'Jeszcze trzy noce!', 'Jeszcze cztery noce!', 'Jeszcze pięć nocy!'] },
    en: { tap: 'Tap the sky! Make fireworks!', count: 'Let’s count down! Tap five!', wow: ['Wow! How beautiful!', 'Ooh! Lovely fireworks!'], happy: 'Happy New Year!', safe: 'Real fireworks are only for grown-ups!',
      fly: { red: 'Let the red rocket fly!', yellow: 'Let the yellow rocket fly!', green: 'Let the green rocket fly!', blue: 'Let the blue rocket fly!', purple: 'Let the purple rocket fly!' },
      nights: ['One more sleep!', 'Two more sleeps!', 'Three more sleeps!', 'Four more sleeps!', 'Five more sleeps!'] }
  });
  GAME_TITLES.fireworks = { nl: 'Vuurwerk', pl: 'Fajerwerki', en: 'Fireworks' };
  const COLS = ['red', 'yellow', 'green', 'blue', 'purple'];
  const rocket = c => `<svg viewBox="0 0 60 120"><path d="M30 78v40" stroke="#c98b56" stroke-width="5" stroke-linecap="round"/><path d="M14 34h32v48H14z" fill="${c}" stroke="#22303f" stroke-width="4" stroke-linejoin="round"/><path d="M8 36 30 5l22 31z" fill="#fff" stroke="#22303f" stroke-width="4" stroke-linejoin="round"/><path d="M16 50h28M16 64h28" stroke="#fff" stroke-width="6"/></svg>`;
  const skyline = () => `<svg class="fwg-city" viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice"><path fill="#101538" d="M0 90V50h30V35h26v20h18V22l16-14 16 14v30h20V40h34v18h16V28h30v24h20V16h8V6h4v10h8v36h22V38h34v16h18V26l18-12 18 12v28h24V44h20v46z"/>${Array.from({ length: 30 }, (_, i) => `<rect x="${8 + i * 13.2}" y="${62 + (i * 7) % 18}" width="5" height="6" rx="1" fill="${i % 4 ? '#ffd97a' : '#39407a'}"/>`).join('')}</svg>`;

  App.register({
    id: 'fireworks',
    color: '#3a2f8f',
    maxLevel: 3,
    icon: () => `<div class="fwg-icon"><span>🎆</span><b>🚀</b></div>`,
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      ctx.stage.innerHTML = `<div class="fwg-scene">${skyline()}<div class="fwg-year"></div><div class="fwg-girls">${Fx.GIRLS.map(g => `<button type="button" data-id="${g}" aria-label="${g === 'phoebe' ? 'Phoebe' : Friends.name(g)}">${Fx.girl(g)}</button>`).join('')}</div><div class="fwg-row"></div></div>`;
      const scene = ctx.stage.querySelector('.fwg-scene'), row = scene.querySelector('.fwg-row'), yearEl = scene.querySelector('.fwg-year');
      const fw = Fx.fireworks(scene);
      ctx.cleanup(() => fw.stop());
      const girls = [...scene.querySelectorAll('.fwg-girls button')];
      girls.forEach(b => Fx.onTap(b, e => { e.stopPropagation(); Fx.replay(b, 'fx-hop'); Fx.say(b.dataset.id, { short: true }); }));
      let onSky = null, told = false;
      scene.addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        e.preventDefault();
        const r = scene.getBoundingClientRect();
        const x = e.clientX - r.left, y = Math.min(e.clientY - r.top, r.height * 0.6);
        const p = fw.launch(x, y);
        Fx.replay(pick(girls), 'fx-hop');
        if (onSky) onSky(p);
      });
      const ask = t => { ctx.prompt(t); ctx.onRepeat(() => ctx.speak(t)); return ctx.speak(t); };

      const sky = () => new Promise(done => {
        const L = ctx.L; let n = 0;
        ask(T[L].tap);
        onSky = () => {
          if (n >= 5) return;
          n++;
          ctx.speak(300, cap(NUMBERS[L][n - 1]) + '!');
          if (n === 5) { onSky = null; ctx.wait(1500).then(() => done(true)); }
        };
      });

      const colours = () => new Promise(done => {
        const L = ctx.L, cols = sample(COLS, 3); let left = [...cols], target, wrongs = 0, tries = 0, busy = false;
        const next = () => { target = pick(left); tries = 0; ask(T[L].fly[target]); };
        cols.forEach(c => {
          const b = h('button', 'fwg-rocket', rocket(COLORS[c].hex));
          b.type = 'button'; b.dataset.c = c; row.appendChild(b);
          Fx.onTap(b, async () => {
            if (busy || !left.includes(c)) return;
            if (c !== target) {
              wrongs++; tries++; Fx.replay(b, 'fx-no'); Sound.wrong();
              if (tries >= 2) row.querySelector(`[data-c=${target}]`).classList.add('hint');
              ctx.speak(T[L].fly[target]);
              return;
            }
            busy = true; left = left.filter(x => x !== c);
            b.classList.remove('hint'); b.classList.add('fwg-gone');
            const r = b.getBoundingClientRect(), s = scene.getBoundingClientRect();
            await fw.launch(r.left - s.left + r.width / 2, s.height * 0.28, COLORS[c].hex, pick(['ball', 'heart', 'star']));
            Fx.replay(pick(girls), 'fx-hop');
            await ctx.speak(cap(COLORS[c].word[L]) + '!');
            await ctx.wait(400);
            busy = false;
            if (left.length) next(); else done(wrongs === 0);
          });
        });
        next();
      });

      const countdown = () => new Promise(done => {
        const L = ctx.L; let now = 5, wrongs = 0, tries = 0;
        ask(T[L].count);
        shuffle([1, 2, 3, 4, 5]).forEach(n => {
          const b = h('button', 'fwg-num', String(n));
          b.type = 'button'; b.dataset.n = n; b.style.background = Fx.colors[n - 1]; row.appendChild(b);
          Fx.onTap(b, () => {
            if (b.classList.contains('fwg-gone') || now === 0) return;
            if (n !== now) {
              wrongs++; tries++; Fx.replay(b, 'fx-no'); Sound.wrong();
              if (tries >= 2) row.querySelector(`[data-n="${now}"]`).classList.add('hint');
              ctx.speak(cap(NUMBERS[L][now - 1]) + '!');
              return;
            }
            b.classList.remove('hint'); b.classList.add('fwg-gone');
            now--; tries = 0;
            yearEl.textContent = n; Fx.replay(yearEl, 'fwg-pop');
            Sound.ding(6 - n); ctx.speak(cap(NUMBERS[L][n - 1]) + '!');
            if (!now) ctx.wait(1000).then(() => done(wrongs === 0));
          });
        });
      });

      (async () => {
        for (;;) {
          const L = ctx.newRound();
          row.innerHTML = ''; yearEl.textContent = '';
          const ok = await [sky, colours, countdown][ctx.level - 1]();
          row.innerHTML = '';
          girls.forEach(b => b.classList.add('fx-dance'));
          fw.show(9000); fw.face(); // the biggest one: Phoebe's own face in sparks
          ctx.prompt(pick(T[L].wow)); ctx.onRepeat(() => ctx.speak(T[L].happy));
          const seen = ctx.wait(4000);
          await ctx.speak(pick(T[L].wow), 150, () => Phoebe.say({ long: true })); await seen;
          yearEl.textContent = Fx.year(); Fx.replay(yearEl, 'fwg-pop'); ctx.prompt(T[L].happy);
          await ctx.speak(T[L].happy);
          if (!told) { told = true; await ctx.speak(T[L].safe); }
          await ctx.wait(700);
          girls.forEach(b => b.classList.remove('fx-dance'));
          await ctx.result(ok);
          await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
