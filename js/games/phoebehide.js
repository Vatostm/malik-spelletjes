/* Peekaboo Phoebe — hide-and-seek.
   Phoebe hides behind one of the hiding spots (bush, flower pot, cloud, present, sheet on the washing line).
   Tap the right spot: the spot slides away and Phoebe pops up ("Kiekeboe!" + her own "chubi").
   Wrong spot: a gentle wobble and a little animal/toy peeks out instead; after 2 wrong taps the right spot glows.
   Levels: 2 spots + a clear peek of her hair → 3 spots + a tiny peek → 4 spots, no peek.
   She only moves between rounds, while the scene is faded out. */
(() => {
  const T = Phoebe.text('phoebehide', {
    nl: {
      hiding: 'Phoebe verstopt zich!',
      where: 'Waar is Phoebe?',
      peekaboo: 'Kiekeboe!',
      found: 'Je hebt Phoebe gevonden!',
      notHere: 'Hier niet!',
      pets: ['Een poes!', 'Een bal!', 'Een eendje!', 'Een beertje!', 'Een konijntje!', 'Een hondje!']
    },
    pl: {
      hiding: 'Phoebe się chowa!',
      where: 'Gdzie jest Phoebe?',
      peekaboo: 'A kuku!',
      found: 'Znalazłeś Phoebe!',
      notHere: 'Nie tutaj!',
      pets: ['Kotek!', 'Piłka!', 'Kaczuszka!', 'Miś!', 'Króliczek!', 'Piesek!']
    },
    en: {
      hiding: 'Phoebe is hiding!',
      where: 'Where is Phoebe?',
      peekaboo: 'Peekaboo!',
      found: 'You found Phoebe!',
      notHere: 'Not here!',
      pets: ['A kitty!', 'A ball!', 'A duck!', 'A teddy!', 'A bunny!', 'A doggy!']
    }
  });
  GAME_TITLES.phoebehide = { nl: 'Kiekeboe Phoebe', pl: 'A kuku, Phoebe!', en: 'Peekaboo Phoebe' };

  // same order as T.*.pets
  const PETS = ['🐱', '⚽', '🦆', '🧸', '🐰', '🐶'];

  // where the top of her hair/hat is in the 500x500 picture (% from the top)
  const HEAD = { plain: 37, hat: 30, santa: 23 };
  // how far her hair sticks out above the hiding spot (% of the spot), per level; negative = fully hidden
  const PEEK = { 1: 14, 2: 6, 3: -7 };

  // hiding spots, drawn in a 100x100 box; every one is opaque from "top" down to the ground (y=100)
  // over the middle (x≈25–75) so she is really hidden. top = lowest point of the top edge in that band.
  const BUSH = `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="42" width="88" height="58" rx="14" fill="#3f9a45"/>
      <g fill="#4caf50"><circle cx="16" cy="46" r="13"/><circle cx="36" cy="40" r="15"/><circle cx="58" cy="40" r="15"/><circle cx="80" cy="46" r="14"/>
        <circle cx="26" cy="68" r="16"/><circle cx="52" cy="64" r="18"/><circle cx="76" cy="70" r="16"/></g>
      <g fill="#6cc070"><circle cx="31" cy="35" r="5"/><circle cx="54" cy="34" r="5"/><circle cx="46" cy="60" r="5"/><circle cx="72" cy="64" r="4"/></g>
      <g fill="#ff8fc7"><circle cx="22" cy="58" r="3.4"/><circle cx="64" cy="52" r="3.4"/><circle cx="40" cy="82" r="3.4"/><circle cx="82" cy="84" r="3.4"/></g>
      <g fill="#fff3a6"><circle cx="22" cy="58" r="1.3"/><circle cx="64" cy="52" r="1.3"/><circle cx="40" cy="82" r="1.3"/><circle cx="82" cy="84" r="1.3"/></g>
      <rect x="6" y="94" width="88" height="6" fill="#2f7d36"/>
    </svg>`;
  const COVERS = [
    { id: 'bush', top: 36, svg: BUSH },
    {
      id: 'pot', top: 44, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <g fill="#58b85c"><ellipse cx="20" cy="30" rx="7" ry="17" transform="rotate(-22 20 30)"/><ellipse cx="80" cy="30" rx="7" ry="17" transform="rotate(22 80 30)"/>
        <ellipse cx="11" cy="40" rx="5" ry="12" transform="rotate(-50 11 40)"/><ellipse cx="89" cy="40" rx="5" ry="12" transform="rotate(50 89 40)"/></g>
      <circle cx="15" cy="15" r="7" fill="#ff7eb6"/><circle cx="15" cy="15" r="3" fill="#ffe066"/>
      <circle cx="85" cy="15" r="7" fill="#b18cff"/><circle cx="85" cy="15" r="3" fill="#ffe066"/>
      <path d="M20 54 H80 L73 100 H27 Z" fill="#d2693f"/>
      <path d="M22 66 H78 L77 72 H23 Z" fill="#e8895f"/>
      <rect x="13" y="44" width="74" height="13" rx="4" fill="#e57a4e"/>
      <rect x="13" y="44" width="74" height="4" rx="2" fill="#f19a72"/>
    </svg>`
    },
    {
      id: 'cloud', top: 38, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <g fill="#ffffff" stroke="#d9cdfb" stroke-width="2.5">
        <circle cx="28" cy="56" r="21"/><circle cx="52" cy="44" r="23"/><circle cx="75" cy="56" r="19"/>
        <rect x="6" y="54" width="88" height="46" rx="20"/></g>
      <g fill="#ffffff"><circle cx="28" cy="56" r="19.5"/><circle cx="52" cy="44" r="21.5"/><circle cx="75" cy="56" r="17.5"/><rect x="7.5" y="60" width="85" height="40" rx="18"/></g>
      <rect x="7" y="86" width="86" height="14" fill="#ece6ff"/>
      <g fill="#ffd6ec" opacity=".8"><ellipse cx="30" cy="74" rx="6" ry="3.5"/><ellipse cx="70" cy="74" rx="6" ry="3.5"/></g>
    </svg>`
    },
    {
      id: 'gift', top: 40, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="14" y="52" width="72" height="48" fill="#ff8fbf"/>
      <rect x="45" y="52" width="10" height="48" fill="#ffd23f"/>
      <rect x="9" y="40" width="82" height="15" rx="3" fill="#ff6fa8"/>
      <rect x="45" y="40" width="10" height="15" fill="#ffc300"/>
      <path d="M22 41 C10 28 16 20 26 28 C30 31 31 36 30 41 Z" fill="#ffc300"/>
      <path d="M30 41 C34 26 44 26 42 34 C41 38 36 40 30 41 Z" fill="#ffc300"/>
      <circle cx="30" cy="40" r="3.5" fill="#f0a500"/>
      <g fill="#ffffff" opacity=".55"><circle cx="26" cy="68" r="3"/><circle cx="70" cy="64" r="3"/><circle cx="34" cy="88" r="3"/><circle cx="74" cy="86" r="3"/></g>
    </svg>`
    },
    {
      id: 'sheet', top: 36, svg: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="3" y="20" width="5" height="80" rx="2" fill="#a0693f"/><rect x="92" y="20" width="5" height="80" rx="2" fill="#a0693f"/>
      <path d="M5 30 Q50 36 95 30" stroke="#7a5a44" stroke-width="1.5" fill="none"/>
      <path d="M12 34 Q50 39 88 34 L88 100 L12 100 Z" fill="#c9b6ff"/>
      <g fill="#b39cf5"><rect x="22" y="36" width="8" height="64"/><rect x="46" y="37" width="8" height="63"/><rect x="70" y="36" width="8" height="64"/></g>
      <g fill="#ffffff" opacity=".6"><circle cx="38" cy="56" r="3"/><circle cx="62" cy="72" r="3"/><circle cx="38" cy="86" r="3"/><circle cx="62" cy="48" r="3"/></g>
      <g fill="#ff8fbf"><rect x="20" y="30" width="4" height="9" rx="1.5"/><rect x="48" y="32" width="4" height="9" rx="1.5"/><rect x="76" y="30" width="4" height="9" rx="1.5"/></g>
    </svg>`
    }
  ];

  // Phoebe sits in a box 70% of the spot wide, standing on the spot's floor: its top is at 30% of the spot.
  // translateY (in % of that box) that puts the top of her head at headY (% of the spot)
  const whoY = (headY, look) => (headY - 30) / 0.7 - HEAD[look];

  App.register({
    id: 'phoebehide',
    color: '#4cc38a',
    maxLevel: 3,
    icon: () => `<div class="phoebehide-icon">${Phoebe.icon('plain')}${BUSH}</div>`,
    start(ctx) {
      Phoebe.preload();
      let lastIdx = -1, lastLook = null, first = true, scene = null, stopLayout = null;
      ctx.cleanup(() => { if (stopLayout) stopLayout(); });

      async function round() {
        const L = ctx.newRound();
        const lvl = Math.min(3, Math.max(1, ctx.st.level || 1));
        const n = lvl + 1;
        const covers = sample(COVERS, n);
        let idx = rand(n);
        if (idx === lastIdx && n > 1) idx = (idx + 1 + rand(n - 1)) % n;
        lastIdx = idx;
        const look = pick(Phoebe.looks.filter(l => l !== lastLook && HEAD[l] != null)) || 'plain';
        lastLook = look;
        const pets = sample(PETS.map((_, i) => i), n);

        // fade out the old scene before building the new one (she never moves while he watches)
        if (scene) {
          scene.classList.add('phoebehide-hidden');
          await ctx.wait(380);
        }
        ctx.stage.innerHTML = '';
        scene = h('div', 'phoebehide-scene phoebehide-hidden', '<div class="phoebehide-wrap"><div class="phoebehide-spots"></div></div>');
        ctx.stage.appendChild(scene);
        const wrap = scene.querySelector('.phoebehide-wrap');
        const row = scene.querySelector('.phoebehide-spots');

        const spots = covers.map((cv, i) => {
          const isHer = i === idx;
          const s = h('button', 'phoebehide-spot', `
            <div class="phoebehide-back">${isHer
              ? `<div class="phoebehide-who"><img class="phoebehide-pic${lvl === 1 ? ' phoebehide-bob phoebe-anim' : ''}" src="${Phoebe.img(look)}" alt="" draggable="false"></div>`
              : `<div class="phoebehide-pet"><svg viewBox="0 0 100 100"><text x="50" y="82" font-size="72" text-anchor="middle">${PETS[pets[i]]}</text></svg></div>`}
            </div>
            <div class="phoebehide-cover phoebehide-${cv.id}">${cv.svg}</div>`);
          s.type = 'button';
          s.style.setProperty('--dir', i < (n - 1) / 2 ? -1 : 1);
          if (isHer) {
            s.style.setProperty('--hide', whoY(cv.top - PEEK[lvl], look).toFixed(1) + '%');
          } else {
            s.style.setProperty('--hide', (2 * (cv.top + 4 - 50)).toFixed(1) + '%');
            s.style.setProperty('--show', (2 * (cv.top - 40 - 50)).toFixed(1) + '%');
          }
          row.appendChild(s);
          return s;
        });
        const target = spots[idx];

        // biggest square spots that fit (prefer a 2x2 block over one long row/column)
        const layout = () => {
          const W = wrap.clientWidth, H = wrap.clientHeight;
          if (W <= 0 || H <= 0) return;
          const g = Math.max(10, Math.min(W, H) * 0.04);
          let best = null;
          for (let c = 1; c <= n; c++) {
            const r = Math.ceil(n / c);
            const sz = Math.min((W - g * (c - 1)) / c, (H - g * (r - 1)) / r);
            const score = sz * (c > 1 && r > 1 ? 1.06 : 1);
            if (!best || score > best.score) best = { c, sz, score };
          }
          const sz = Math.floor(Math.min(best.sz, 520));
          row.style.setProperty('--s', sz + 'px');
          row.style.setProperty('--g', g + 'px');
          row.style.maxWidth = (best.c * sz + (best.c - 1) * g + 1) + 'px';
        };
        layout();
        if (stopLayout) stopLayout();
        if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe(wrap); stopLayout = () => ro.disconnect(); }
        else { window.addEventListener('resize', layout); stopLayout = () => window.removeEventListener('resize', layout); }

        void scene.offsetWidth;
        scene.classList.remove('phoebehide-hidden');

        let wrongs = 0, done = false, finish;
        const over = new Promise(r => { finish = r; });
        const ask = () => ctx.speak(T[ctx.L].where);
        ctx.prompt(T[L].where);
        ctx.onRepeat(ask);
        if (first) { first = false; ctx.speak(T[L].hiding, 300, T[L].where); }
        else ask();

        spots.forEach((s, i) => {
          let busy = false;
          s.addEventListener('pointerdown', async e => {
            e.preventDefault();
            if (s === target) {
              if (done) { // tickle her once she's out
                const img = s.querySelector('.phoebehide-pic');
                img.classList.remove('phoebehide-squish', 'phoebehide-hop'); void img.offsetWidth; img.classList.add('phoebehide-squish');
                Phoebe.say({ short: true });
                return;
              }
              done = true;
              finish();
              return;
            }
            if (done || busy) return;
            busy = true;
            wrongs++;
            Sound.tap();
            s.classList.remove('phoebehide-wobble'); void s.offsetWidth;
            s.classList.add('phoebehide-wobble', 'phoebehide-pop');
            if (wrongs >= 2) target.classList.add('phoebehide-hint');
            ctx.speak(T[ctx.L].pets[pets[i]], 150, T[ctx.L].notHere);
            await ctx.wait(1500);
            s.classList.remove('phoebehide-pop');
            await ctx.wait(350);
            s.classList.remove('phoebehide-wobble');
            busy = false;
          });
        });

        await over;
        // peekaboo!
        const img = target.querySelector('.phoebehide-pic');
        target.classList.remove('phoebehide-hint');
        target.classList.add('phoebehide-found');
        img.classList.remove('phoebehide-bob');
        spots.forEach(s => { if (s !== target) s.classList.add('phoebehide-rest'); });
        Sound.whoosh();
        Sound.correct();
        ctx.burst(target, 12);
        ctx.prompt(T[L].peekaboo);
        ctx.wait(420).then(() => img.classList.add('phoebehide-hop', 'phoebe-anim'));
        await ctx.speak(T[ctx.L].peekaboo, 150, () => Phoebe.say({ long: true }), 200, T[ctx.L].found);
        await ctx.wait(400);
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
