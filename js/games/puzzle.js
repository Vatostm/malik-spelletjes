/* Puzzle — put the pieces back. Drag a piece onto its place, or tap a piece and then tap its place.
   Levels: 2 → 3 → 4 → 6 pieces. Registered twice: vehicles and animals. */
function makePuzzle(cfg) {
  App.register({
    id: cfg.id,
    color: cfg.color,
    maxLevel: 4,
    icon: () => `<div class="icon-pz">${Art.svg(cfg.iconId)}<i></i></div>`,
    start(ctx) {
      const GRID = { 1: [2, 1], 2: [3, 1], 3: [2, 2], 4: [3, 2] }; // cols, rows
      let last = null;

      async function round() {
        ctx.stage.innerHTML = '';
        const L = ctx.newRound();
        const id = pick(Rewards.pool(cfg.pool, 3).filter(x => x !== last));
        last = id;
        const [cols, rows] = GRID[ctx.level];
        const pw = 200 / cols, ph = 130 / rows;
        const n = cols * rows;

        const wrap = h('div', 'pz-wrap');
        const board = h('div', 'pz-board', `<div class="pz-ghost">${Art.svg(id)}</div>`);
        const tray = h('div', 'pz-tray');
        wrap.append(board, tray);
        ctx.stage.appendChild(wrap);

        const slots = [], pieces = [];
        for (let i = 0; i < n; i++) {
          const c = i % cols, r = Math.floor(i / cols);
          const s = h('div', 'pz-slot');
          Object.assign(s.style, { left: (c * 100 / cols) + '%', top: (r * 100 / rows) + '%', width: (100 / cols) + '%', height: (100 / rows) + '%' });
          board.appendChild(s);
          slots.push(s);
          const p = h('button', 'pz-piece', Art.piece(id, c * pw, r * ph, pw, ph));
          p.dataset.i = i;
          pieces.push(p);
        }
        shuffle(pieces).forEach(p => tray.appendChild(p));

        function layout() {
          const W_ = wrap.clientWidth, H_ = wrap.clientHeight;
          const land = W_ > H_ * 1.15;
          wrap.classList.toggle('land', land);
          const bw = land ? Math.min(W_ * 0.56, H_ * 0.86 * 200 / 130) : Math.min(W_ * 0.92, H_ * 0.52 * 200 / 130);
          board.style.width = bw + 'px';
          board.style.height = (bw * 130 / 200) + 'px';
          const sw = bw / cols, sh = bw * 130 / 200 / rows;
          const tw = land ? W_ - bw - 40 : W_ - 24, th = land ? H_ - 20 : H_ - bw * 130 / 200 - 40;
          const left = pieces.filter(p => !p.classList.contains('placed')).length || 1;
          let best = 0;
          for (let r = 1; r <= 3; r++) {
            const k = Math.ceil(left / r);
            const sc = Math.min(1.1, (tw - (k - 1) * 12) / (k * sw), (th - (r - 1) * 12) / (r * sh));
            best = Math.max(best, sc);
          }
          pieces.forEach(p => { p.style.width = (sw * best) + 'px'; p.style.height = (sh * best) + 'px'; });
        }
        layout();
        if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe(wrap); ctx.cleanup(() => ro.disconnect()); }

        const q = P.makePuzzle[L];
        ctx.prompt(q);
        ctx.onRepeat(() => ctx.speak(q));
        ctx.speak(q);

        let wrongs = 0, placed = 0, selected = null, finish;
        const complete = new Promise(r => { finish = r; });
        const slotAt = (x, y) => {
          const r = board.getBoundingClientRect();
          if (x < r.left || x > r.right || y < r.top || y > r.bottom) return -1;
          const c = Math.min(cols - 1, Math.floor((x - r.left) / r.width * cols));
          const rr = Math.min(rows - 1, Math.floor((y - r.top) / r.height * rows));
          return rr * cols + c;
        };
        function tryPlace(p, si) {
          const i = +p.dataset.i;
          if (si === i && !slots[si].classList.contains('filled')) {
            slots[si].classList.add('filled');
            slots[si].innerHTML = Art.piece(id, (i % cols) * pw, Math.floor(i / cols) * ph, pw, ph);
            p.classList.add('placed');
            p.classList.remove('sel');
            slots.forEach(s => s.classList.remove('hint'));
            selected = null;
            Sound.snap();
            ctx.burst(slots[si], 6);
            placed++;
            layout();
            if (placed === n) finish();
            return true;
          }
          wrongs++;
          Sound.wrong();
          p.classList.remove('wrong'); void p.offsetWidth; p.classList.add('wrong');
          if (wrongs >= 2) slots[i].classList.add('hint');
          return false;
        }
        pieces.forEach(p => ctx.dragify(p, {
          onTap: () => {
            Sound.tap();
            pieces.forEach(o => o.classList.toggle('sel', o === p));
            selected = p;
          },
          onDrop: (x, y) => { const si = slotAt(x, y); return si >= 0 ? tryPlace(p, si) : false; },
          onOver: (x, y) => { const si = slotAt(x, y); slots.forEach((s, k) => s.classList.toggle('over', k === si)); }
        }));
        board.addEventListener('pointerdown', e => {
          if (!selected) return;
          e.preventDefault();
          const si = slotAt(e.clientX, e.clientY);
          if (si >= 0) tryPlace(selected, si);
        });

        await complete;
        ctx.onRepeat(null);
        await ctx.wait(250);
        board.innerHTML = `<div class="pz-done">${Art.svg(id)}</div>`;
        const svg = board.querySelector('svg');
        svg.classList.add('anim', 'go-' + (NOUNS[id].motion || 'drive'));
        Sound.correct();
        ctx.burst(board, 16);
        ctx.heard(id);
        await ctx.speak(`${ctx.praise()} ${cap(W.the(id, L))}!`, () => Math.min(Sound.vehicle(id), 1.6));
        await ctx.result(wrongs === 0);
        await ctx.wait(300);
        round();
      }
      round();
    }
  });
}

makePuzzle({ id: 'puzzle', color: '#f15bb5', iconId: 'bus', pool: ['car', 'bus', 'tractor', 'truck', 'plane', 'helicopter', 'train', 'firetruck', 'police', 'excavator'] });
makePuzzle({ id: 'apuzzle', color: '#f3722c', iconId: 'pig', pool: ALL_ANIMALS });
