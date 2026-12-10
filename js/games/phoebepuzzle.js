/* Phoebe puzzle — a jigsaw of a Phoebe picture. Every round a new card: Phoebe (random look,
   sometimes mirrored) in a colourful little scene (sky, sun / rainbow, hill, tomatoes, hearts).
   The whole picture is shown first, then it pops apart into pieces. Drag a piece onto its place,
   or tap a piece and then tap its place. A faint ghost of the picture sits in the frame.
   Every placed piece: pop + Phoebe's part of the picture wiggles + a short "chubi".
   Wrong place: the piece flies back gently and wobbles (no fail sound); after 2 misses the right
   place glows. Complete: Phoebe jumps out of the frame, hops, long "chubi~", sparkles.
   Levels: 1 = 2 halves, 2 = 3 strips, 3 = 4 pieces (2x2), 4 = 6 pieces (3x2). */
(() => {
// all words of this game (tools/phrases.js reads Phoebe.TEXT for the voice recordings)
const T = Phoebe.text('phoebepuzzle', {
  nl: { hi: 'Maak de puzzel van Phoebe!', done: ['Klaar! Phoebe is heel!', 'Hoera! Phoebe is weer heel!', 'Goed zo! Daar is Phoebe!'] },
  pl: { hi: 'Ułóż puzzle z Phoebe!', done: ['Gotowe! Phoebe jest cała!', 'Hura! Phoebe jest znowu cała!', 'Brawo! Jest Phoebe!'] },
  en: { hi: 'Make the Phoebe puzzle!', done: ['Done! Phoebe is in one piece!', 'Hooray! Phoebe is whole again!', 'Well done! There is Phoebe!'] }
});
GAME_TITLES.phoebepuzzle = { nl: 'Phoebe-puzzel', pl: 'Puzzle z Phoebe', en: 'Phoebe puzzle' };

// little scenes behind Phoebe: [emoji, x %, y %, size (% of picture width)].
// Props sit in the corners / above her head so every piece shows something different.
const SCENES = [
  { id: 'sun', sun: true, props: [['☁️', 80, 13, 16], ['💗', 50, 10, 9], ['🦋', 89, 48, 11], ['🌷', 10, 52, 11], ['🍅', 11, 86, 13], ['🍅', 89, 87, 12]] },
  { id: 'love', bow: true, props: [['💖', 12, 12, 13], ['💗', 87, 12, 12], ['💕', 50, 8, 9], ['🎀', 10, 50, 11], ['🍅', 12, 86, 13], ['🌸', 88, 86, 12]] },
  { id: 'dusk', props: [['🌙', 14, 14, 15], ['⭐', 85, 12, 11], ['✨', 50, 9, 9], ['⭐', 90, 50, 8], ['🍄', 10, 52, 10], ['🍅', 11, 86, 13], ['🌼', 89, 87, 11]] },
  { id: 'garden', sun: true, bow: true, props: [['🐝', 85, 13, 11], ['💗', 50, 9, 8], ['🌻', 10, 52, 12], ['🦋', 90, 50, 10], ['🍅', 11, 86, 13], ['🧺', 88, 86, 13]] },
  { id: 'sea', sun: true, props: [['☁️', 82, 12, 15], ['🎈', 50, 10, 10], ['🐠', 89, 50, 10], ['🐚', 10, 52, 10], ['🍅', 11, 86, 13], ['🍅', 89, 87, 12]] }
];
const LOOKS = ['plain', 'hat', 'santa'];
const GRID = { 1: [2, 1], 2: [1, 3], 3: [2, 2], 4: [3, 2] }; // cols, rows
const GHOST = { 1: 0.42, 2: 0.36, 3: 0.3, 4: 0.24 };            // the ghost picture fades as he grows
const CONFETTI = ['💗', '🍅', '⭐', '✨', '💜', '🌸', '🍅'];

// the whole picture (square), the same html for ghost, pieces and the finished card
function picHtml(sc, look, flip) {
  const props = sc.props.map(([e, x, y, s]) =>
    `<span class="phoebepuzzle-prop" style="left:${x}%;top:${y}%;font-size:${s}cqw">${e}</span>`).join('');
  return `<div class="phoebepuzzle-scene phoebepuzzle-sc-${sc.id}">
    ${sc.sun ? '<i class="phoebepuzzle-sun"></i>' : ''}${sc.bow ? '<i class="phoebepuzzle-bow"></i>' : ''}
    <i class="phoebepuzzle-hill"></i>${props}
    <div class="phoebepuzzle-girl${flip ? ' phoebepuzzle-flip' : ''}"><img src="${Phoebe.img(look)}" alt="" draggable="false"></div>
  </div>`;
}
// one piece = a window on the same picture, moved so piece (c, r) shows
function cutHtml(pic, cols, rows, c, r) {
  return `<div class="phoebepuzzle-cut"><div class="phoebepuzzle-pic" style="width:${cols * 100}%;height:${rows * 100}%;left:${-c * 100}%;top:${-r * 100}%">${pic}</div></div>`;
}

App.register({
  id: 'phoebepuzzle',
  color: '#ff9f1c',
  maxLevel: 4,
  icon: () => `<div class="phoebepuzzle-icon">${Phoebe.icon('hat')}<i class="phoebepuzzle-icon-hole"></i><span class="phoebepuzzle-icon-piece">${Phoebe.icon('hat')}</span></div>`,
  start(ctx) {
    Phoebe.preload();
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const live = new Set();
    ctx.cleanup(() => { live.forEach(el => el.remove()); live.clear(); });
    let lastScene = null, lastLook = null;

    function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

    function confetti() {
      if (reduced()) return;
      for (let i = 0; i < 26; i++) {
        const c = h('span', 'phoebepuzzle-confetti', pick(CONFETTI));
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
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const level = Math.min(4, Math.max(1, ctx.st.level || 1));
      const sc = pick(SCENES.filter(s => s.id !== lastScene));
      lastScene = sc.id;
      const look = pick(LOOKS.filter(l => l !== lastLook));
      lastLook = look;
      const flip = Math.random() < 0.4;
      const pic = picHtml(sc, look, flip);
      const [cols, rows] = GRID[level];
      const n = cols * rows;

      const wrap = h('div', 'phoebepuzzle-wrap');
      const board = h('div', 'phoebepuzzle-board');
      const frame = h('div', 'phoebepuzzle-frame', `<div class="phoebepuzzle-ghost" style="opacity:${GHOST[level]}">${pic}</div>`);
      const whole = h('div', 'phoebepuzzle-whole', pic);   // full picture: shown at the start and at the end
      frame.appendChild(whole);
      board.appendChild(frame);
      const tray = h('div', 'phoebepuzzle-tray phoebepuzzle-wait');
      wrap.append(board, tray);
      ctx.stage.appendChild(wrap);

      const slots = [], pieces = [];
      for (let i = 0; i < n; i++) {
        const c = i % cols, r = Math.floor(i / cols);
        const s = h('div', 'phoebepuzzle-slot');
        Object.assign(s.style, { left: (c * 100 / cols) + '%', top: (r * 100 / rows) + '%', width: (100 / cols) + '%', height: (100 / rows) + '%' });
        frame.insertBefore(s, whole);
        slots.push(s);
        const p = h('button', 'phoebepuzzle-piece', cutHtml(pic, cols, rows, c, r));
        p.type = 'button';
        p.setAttribute('aria-label', 'Phoebe ' + (i + 1));
        p.dataset.i = i;
        p.style.setProperty('--rot', (Math.random() * 8 - 4).toFixed(1) + 'deg');
        p.style.setProperty('--d', (i * 70) + 'ms');
        pieces.push(p);
      }
      shuffle(pieces).forEach(p => tray.appendChild(p));

      function layout() {
        const W_ = wrap.clientWidth, H_ = wrap.clientHeight;
        if (!W_ || !H_) return;
        const land = W_ > H_ * 1.15;
        wrap.classList.toggle('land', land);
        const bw = Math.max(120, land ? Math.min(W_ * 0.54, H_ * 0.9) : Math.min(W_ * 0.9, H_ * 0.54));
        board.style.width = board.style.height = bw + 'px';
        const sw = bw / cols, sh = bw / rows;
        // free room for the tray (minus the wrap padding and the gap next to the board)
        const tw = land ? W_ - bw - 62 : W_ - 28, th = land ? H_ - 28 : H_ - bw - 52;
        const left = pieces.filter(p => !p.classList.contains('placed')).length || 1;
        let best = 0.2;
        for (let r = 1; r <= 3; r++) {
          const k = Math.ceil(left / r);
          const sc_ = Math.min(1, (tw - (k - 1) * 14) / (k * sw), (th - (r - 1) * 14) / (r * sh));
          best = Math.max(best, sc_);
        }
        pieces.forEach(p => { p.style.width = (sw * best) + 'px'; p.style.height = (sh * best) + 'px'; });
      }
      layout();
      if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe(wrap); ctx.cleanup(() => ro.disconnect()); }

      // the whole picture first: Phoebe says hi ... then it pops apart into pieces
      ctx.prompt(T[L].hi);
      ctx.onRepeat(null);
      await ctx.wait(350);
      replay(whole.querySelector('.phoebepuzzle-girl'), 'phoebepuzzle-wig');
      await ctx.speak(() => Phoebe.say({ short: true }), 350);
      Sound.whoosh();
      whole.classList.add('phoebepuzzle-gone');
      tray.classList.remove('phoebepuzzle-wait');
      tray.classList.add('phoebepuzzle-in');
      const sayHi = () => ctx.speak(T[ctx.L].hi);
      ctx.onRepeat(() => { ctx.prompt(T[ctx.L].hi); sayHi(); });
      sayHi();

      let wrongs = 0, placed = 0, selected = null, finish;
      const complete = new Promise(r => { finish = r; });
      const slotAt = (x, y) => {
        const r = frame.getBoundingClientRect();
        if (x < r.left || x > r.right || y < r.top || y > r.bottom) return -1;
        const c = Math.min(cols - 1, Math.floor((x - r.left) / r.width * cols));
        const rr = Math.min(rows - 1, Math.floor((y - r.top) / r.height * rows));
        return rr * cols + c;
      };
      // a forgiving drop: on the board → the cell under the finger; just outside it → the nearest cell
      const dropSlot = (x, y) => {
        const si = slotAt(x, y);
        if (si >= 0) return si;
        if (!ctx.inZone(frame, x, y)) return -1;
        const r = frame.getBoundingClientRect();
        return slotAt(Math.min(r.right - 1, Math.max(r.left + 1, x)), Math.min(r.bottom - 1, Math.max(r.top + 1, y)));
      };
      const wiggleAll = () => slots.forEach(s => {
        const g = s.querySelector('.phoebepuzzle-girl');
        if (g) replay(g, 'phoebepuzzle-wig');
      });

      function tryPlace(p, si) {
        const i = +p.dataset.i;
        if (si === i && !slots[si].classList.contains('filled')) {
          const s = slots[si];
          s.classList.add('filled');
          s.classList.remove('hint', 'over');
          s.innerHTML = cutHtml(pic, cols, rows, i % cols, Math.floor(i / cols));
          p.classList.add('placed');
          p.classList.remove('sel');
          selected = null;
          placed++;
          Sound.pop(placed);
          replay(s, 'phoebepuzzle-snap');
          wiggleAll();
          ctx.burst(s, 6);
          if (placed < n) Phoebe.say({ short: true, vol: 0.85 });
          layout();
          if (placed === n) finish();
          return true;
        }
        // not here: no fail sound, the piece just wobbles back
        wrongs++;
        replay(p, 'phoebepuzzle-no');
        if (wrongs >= 2) slots[i].classList.add('hint');
        return false;
      }

      pieces.forEach(p => ctx.dragify(p, {
        onTap: () => {
          if (p.classList.contains('placed')) return;
          Sound.tap();
          pieces.forEach(o => o.classList.toggle('sel', o === p));
          selected = p;
          const g = p.querySelector('.phoebepuzzle-girl');
          if (g) replay(g, 'phoebepuzzle-wig');
        },
        onDrop: (x, y) => {
          const si = dropSlot(x, y);
          if (si < 0) return false;
          const ok = tryPlace(p, si);
          if (ok && selected === p) selected = null;
          return ok;
        },
        onOver: (x, y) => { const si = dropSlot(x, y); slots.forEach((s, k) => s.classList.toggle('over', k === si && !s.classList.contains('filled'))); }
      }));
      board.addEventListener('pointerdown', e => {
        if (!selected || placed === n) return;
        e.preventDefault();
        const si = slotAt(e.clientX, e.clientY);
        if (si >= 0) tryPlace(selected, si);
      });

      await complete;
      ctx.onRepeat(null);
      await ctx.wait(450);

      // the picture comes alive: Phoebe jumps out of the frame
      whole.classList.remove('phoebepuzzle-gone');
      whole.classList.add('phoebepuzzle-out');
      slots.forEach(s => { s.innerHTML = ''; s.classList.add('phoebepuzzle-done'); });
      const pop = h('button', 'phoebepuzzle-pop phoebe-anim',
        `<span class="phoebepuzzle-pop-body phoebe-anim${flip ? ' phoebepuzzle-flip' : ''}"><img src="${Phoebe.img(look)}" alt="" draggable="false"></span>`);
      pop.type = 'button';
      pop.setAttribute('aria-label', 'Phoebe');
      board.appendChild(pop);
      const popBody = pop.querySelector('.phoebepuzzle-pop-body');
      pop.addEventListener('pointerdown', e => {
        e.preventDefault();
        replay(popBody, 'phoebepuzzle-squish');
        Sound.pop(Math.floor(Math.random() * 6));
        ctx.burst(pop, 5);
      });
      Sound.whoosh();
      Sound.sparkle();
      ctx.burst(board, 18);
      confetti();
      await ctx.wait(450);
      popBody.classList.add('phoebepuzzle-hop');
      await ctx.speak(() => Phoebe.say({ long: true }), 250, pick(T[L].done));
      await ctx.wait(400);
      await ctx.result(wrongs === 0);
      await Phoebe.reward(ctx);
      await ctx.wait(250);
      round();
    }
    round();
  }
});
})();
