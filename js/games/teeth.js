/* Brush teeth — scrub the little germs off Pompom's teeth. A playful routine he can do with you while brushing. */
App.register({
  id: 'teeth',
  color: '#4cc9f0',
  maxLevel: 3,
  icon: () => `<div class="icon-teeth">${Art2.pompom()}<span>${Art2.item('toothbrush')}</span></div>`,
  start(ctx) {
    const N = { 1: 4, 2: 7, 3: 10 };
    const HP = 14;
    const TOP = [52, 88, 124, 160, 196, 232].map(x => [x + 16, 62]);
    const BOT = [70, 106, 142, 178, 214].map(x => [x + 16, 146]);
    const SPOTS = [...TOP, ...BOT];
    const GERM_COLORS = ['#7bd389', '#ffb703', '#b388ff', '#4cc9f0', '#ff8fab'];

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const n = N[ctx.level];
      const wrap = h('div', 'th-wrap');
      const mouth = h('div', 'th-mouth', `<svg viewBox="-20 -100 340 310" class="th-svg"><g stroke="#22303f" stroke-width="4" stroke-linejoin="round">
        <path d="${Art2.fluff(150, 62, 152, 22, 16)}" fill="#a78bfa"/>
        <ellipse cx="104" cy="-34" rx="30" ry="34" fill="#fff"/><ellipse cx="196" cy="-34" rx="30" ry="34" fill="#fff"/>
        <circle cx="108" cy="-28" r="16" fill="#22303f" stroke="none"/><circle cx="200" cy="-28" r="16" fill="#22303f" stroke="none"/>
        <circle cx="114" cy="-34" r="6" fill="#fff" stroke="none"/><circle cx="206" cy="-34" r="6" fill="#fff" stroke="none"/>
        <ellipse cx="40" cy="20" rx="18" ry="11" fill="#ff8fab" opacity=".7" stroke="none"/><ellipse cx="260" cy="20" rx="18" ry="11" fill="#ff8fab" opacity=".7" stroke="none"/>
        <path d="M18 64 Q150 -6 282 64 Q292 176 150 194 Q8 176 18 64 Z" fill="#7a2840"/>
        <ellipse cx="150" cy="168" rx="80" ry="26" fill="#ff8fab" stroke="none"/>
        ${[52, 88, 124, 160, 196, 232].map((x, i) => `<rect class="tooth" x="${x}" y="${i === 2 || i === 3 ? 40 : 44}" width="32" height="${i === 2 || i === 3 ? 44 : 38}" rx="9" fill="#fff"/>`).join('')}
        ${[70, 106, 142, 178, 214].map(x => `<rect class="tooth" x="${x}" y="128" width="32" height="34" rx="9" fill="#fff"/>`).join('')}
      </g></svg>`);
      const brushEl = h('div', 'th-brush', Art2.item('toothbrush'));
      wrap.append(mouth);
      ctx.stage.append(wrap, brushEl);

      const size = () => {
        const W_ = wrap.clientWidth * 0.96, H_ = wrap.clientHeight * 0.9;
        const w = Math.min(W_, H_ * 340 / 310);
        mouth.style.width = w + 'px'; mouth.style.height = w * 310 / 340 + 'px';
      };
      size();
      if (window.ResizeObserver) { const ro = new ResizeObserver(size); ro.observe(wrap); ctx.cleanup(() => ro.disconnect()); }

      const spots = shuffle(SPOTS).slice(0, n);
      const germs = spots.map(([x, y], i) => {
        const g = h('div', 'germ', Art2.item('germ', GERM_COLORS[i % GERM_COLORS.length]));
        Object.assign(g.style, { left: ((x + 20) / 340 * 100) + '%', top: ((y + 100) / 310 * 100) + '%' });
        g._hp = HP;
        mouth.appendChild(g);
        return g;
      });

      ctx.prompt(P.teethHi[L]);
      ctx.onRepeat(() => ctx.speak(P.teethHi[L]));
      ctx.speak(P.teethHi[L]);

      let left = n, down = false, lastSfx = 0, lastBub = 0, finish;
      const done = new Promise(r => { finish = r; });
      const moveBrush = e => {
        const r = ctx.stage.getBoundingClientRect();
        brushEl.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px) translate(-86%, -58%)`;
      };
      function scrub(e) {
        moveBrush(e);
        const t = performance.now();
        if (t - lastSfx > 110) { Sound.scrub(); lastSfx = t; }
        const mr = mouth.getBoundingClientRect();
        if (t - lastBub > 70 && e.clientX > mr.left && e.clientX < mr.right && e.clientY > mr.top && e.clientY < mr.bottom) {
          lastBub = t;
          const b = h('div', 'bubble');
          const s = 10 + Math.random() * 18;
          Object.assign(b.style, { left: (e.clientX - mr.left - s / 2) + 'px', top: (e.clientY - mr.top - s / 2) + 'px', width: s + 'px', height: s + 'px' });
          mouth.appendChild(b);
          b.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: `translateY(-${30 + Math.random() * 40}px) scale(1)`, opacity: 0 }], { duration: 800 }).onfinish = () => b.remove();
        }
        for (const g of germs) {
          if (g._hp <= 0) continue;
          const gr = g.getBoundingClientRect();
          const cx = gr.left + gr.width / 2, cy = gr.top + gr.height / 2;
          if (Math.hypot(e.clientX - cx, e.clientY - cy) < Math.max(36, gr.width * 0.8)) {
            g._hp--;
            g.style.setProperty('--s', 0.35 + 0.65 * g._hp / HP);
            g.classList.add('wobble');
            if (g._hp <= 0) {
              g.classList.add('gone');
              Sound.pop2();
              ctx.burst(g, 5);
              left--;
              if (left > 0 && left % 3 === 0) ctx.speak(P.brush[L]);
              if (left === 0) finish();
            }
          }
        }
      }
      wrap.addEventListener('pointerdown', e => { e.preventDefault(); down = true; brushEl.classList.add('on'); try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* */ } scrub(e); });
      wrap.addEventListener('pointermove', e => { if (down) scrub(e); });
      const up = () => { down = false; brushEl.classList.remove('on'); };
      wrap.addEventListener('pointerup', up);
      wrap.addEventListener('pointercancel', up);

      await done;
      up();
      ctx.onRepeat(null);
      mouth.classList.add('shine');
      Sound.sparkle();
      ctx.burst(mouth, 16);
      await ctx.wait(500);
      wrap.innerHTML = `<div class="th-happy">${Art2.pompom({ mood: 'happy', cls: 'cheer' })}</div>`;
      await ctx.speak(`${ctx.praise()} ${P.teethDone[L]}`);
      await ctx.result(true);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
