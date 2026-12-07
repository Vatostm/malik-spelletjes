/* Tidy up — put the toys away. Level 1: everything in the toy box. Level 2: cars & trains in the garage.
   Level 3: books & blocks on the shelf too (sorting into groups). Drag a toy, or tap the toy and then its place. */
App.register({
  id: 'tidy',
  color: '#ff9f1c',
  maxLevel: 3,
  icon: () => `<div class="icon-tidy">${Art2.toy('teddy')}${Art2.toy('ball')}</div>`,
  start(ctx) {
    const PLACE_ART = {
      box: `<svg viewBox="0 0 100 80"><g stroke="#22303f" stroke-width="3" stroke-linejoin="round"><path d="M10 30 L22 6 H78 L90 30 Z" fill="#f4bd7c"/><rect x="8" y="30" width="84" height="46" rx="6" fill="#e9a35b"/><path d="M8 46 H92 M8 60 H92" stroke="#c97f3a" stroke-width="3"/><circle cx="50" cy="52" r="6" fill="#ffd60a"/></g></svg>`,
      shelf: `<svg viewBox="0 0 100 80"><g stroke="#22303f" stroke-width="3" stroke-linejoin="round"><rect x="10" y="4" width="80" height="72" rx="4" fill="#c98b4e"/><rect x="18" y="10" width="64" height="26" fill="#f1e3c8"/><rect x="18" y="44" width="64" height="26" fill="#f1e3c8"/><rect x="24" y="16" width="8" height="20" fill="#e63946"/><rect x="34" y="14" width="8" height="22" fill="#1e6fe5"/><rect x="44" y="18" width="8" height="18" fill="#2a9d3f"/></g></svg>`,
      garage: `<svg viewBox="0 0 100 80"><g stroke="#22303f" stroke-width="3" stroke-linejoin="round"><path d="M6 32 L50 4 L94 32 Z" fill="#8338ec"/><rect x="12" y="30" width="76" height="46" fill="#f1e3c8"/><rect x="24" y="40" width="52" height="36" fill="#d7dee6"/><path d="M24 48 H76 M24 56 H76 M24 64 H76" stroke="#a9b5c1" stroke-width="3"/></g></svg>`
    };
    const TOY_ART = t => TOYS[t].vehicle ? Art.svg(t) : Art2.toy(t);
    const placeFor = (t, lvl) => lvl === 1 ? 'box' : TOYS[t].vehicle ? 'garage' : (lvl >= 3 && (t === 'book' || t === 'blocks')) ? 'shelf' : 'box';
    const PLACES = { 1: ['box'], 2: ['box', 'garage'], 3: ['box', 'shelf', 'garage'] };
    const COUNT = { 1: 4, 2: 5, 3: 6 };

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      let toys = sample(Object.keys(TOYS), COUNT[lvl]);
      if (lvl >= 2 && !toys.some(t => TOYS[t].vehicle)) toys[0] = 'car';
      if (lvl >= 3 && !toys.some(t => t === 'book' || t === 'blocks')) toys[1] = 'book';
      const scene = h('div', 'td-scene', `<div class="td-floor"></div><div class="td-places"></div>`);
      ctx.stage.appendChild(scene);
      const floor = scene.querySelector('.td-floor'), placesEl = scene.querySelector('.td-places');
      const placeEls = {};
      PLACES[lvl].forEach(p => {
        const pe = h('button', 'td-place', PLACE_ART[p]);
        pe.dataset.p = p;
        placesEl.appendChild(pe);
        placeEls[p] = pe;
      });
      // scatter toys on the floor (simple non-overlapping slots)
      const slots = shuffle([[8, 8], [38, 4], [68, 10], [14, 46], [44, 40], [72, 48], [26, 24], [58, 26]]);
      const toyEls = toys.map((t, i) => {
        const te = h('button', 'td-toy' + (TOYS[t].vehicle ? ' wide' : ''), TOY_ART(t));
        te.dataset.t = t;
        Object.assign(te.style, { left: slots[i][0] + '%', top: slots[i][1] + '%', transform: `rotate(${rand(30) - 15}deg)` });
        floor.appendChild(te);
        return te;
      });

      const intro = lvl === 1 ? P.tidyAll[L] : P.tidySort[L];
      ctx.prompt(intro);
      ctx.onRepeat(() => ctx.speak(intro));
      ctx.speak(intro);

      let left = toys.length, wrongs = 0, selected = null, finish;
      const done = new Promise(r => { finish = r; });
      const tries = new Map();
      async function putAway(te, p, fly) {
        const t = te.dataset.t;
        if (placeFor(t, lvl) !== p) {
          wrongs++;
          tries.set(te, (tries.get(te) || 0) + 1);
          Sound.wrong();
          const pe = placeEls[p];
          pe.classList.remove('wrong'); void pe.offsetWidth; pe.classList.add('wrong');
          if (tries.get(te) >= 2) placeEls[placeFor(t, lvl)].classList.add('hint');
          ctx.speak(P.notThere[L]);
          return false;
        }
        te.classList.add('done');
        selected = null;
        Object.values(placeEls).forEach(x => x.classList.remove('hint', 'over'));
        const pe = placeEls[p];
        if (fly) {
          const a = te.getBoundingClientRect(), b = pe.getBoundingClientRect();
          te.animate([{ transform: te.style.transform }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 3 - a.top - a.height / 2}px) scale(.3)` }], { duration: 450, easing: 'ease-in', fill: 'forwards' });
          await ctx.wait(420);
        }
        te.style.visibility = 'hidden';
        pe.classList.remove('gulp'); void pe.offsetWidth; pe.classList.add('gulp');
        Sound.snap();
        ctx.burst(pe, 6);
        left--;
        ctx.speak(P.toyGoes[L](t, p));
        if (left === 0) finish();
        return true;
      }
      const placeAt = (x, y) => Object.keys(placeEls).find(p => {
        const r = placeEls[p].getBoundingClientRect();
        return x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 10 && y <= r.bottom + 10;
      });
      toyEls.forEach(te => ctx.dragify(te, {
        onTap: () => {
          if (te.classList.contains('done')) return;
          Sound.tap();
          if (lvl === 1) { putAway(te, 'box', true); return; }
          toyEls.forEach(o => o.classList.toggle('sel', o === te));
          selected = te;
          ctx.speak(cap(TOYS[te.dataset.t].the[L]) + '!');
        },
        onDrop: (x, y) => { const p = placeAt(x, y); if (!p) return false; putAway(te, p, false); return placeFor(te.dataset.t, lvl) === p; },
        onOver: (x, y) => { const p = placeAt(x, y); Object.entries(placeEls).forEach(([k, el]) => el.classList.toggle('over', k === p)); }
      }));
      Object.entries(placeEls).forEach(([p, pe]) => pe.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (selected && !selected.classList.contains('done')) putAway(selected, p, true);
      }));

      await done;
      ctx.onRepeat(null);
      floor.innerHTML = `<div class="td-pom">${Art2.pompom({ cls: 'cheer' })}</div>`;
      Sound.correct();
      await ctx.speak(P.tidyDone[L]);
      await ctx.result(wrongs === 0);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
