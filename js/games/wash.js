/* 9. Car wash — scrub the mud off with a finger, then find a part: wheel, window, light, door. */
App.register({
  id: 'wash',
  color: '#06a77d',
  maxLevel: 3,
  icon: () => `<div class="icon-wash">${Art.svg('truck')}<i></i><i></i><i></i></div>`,
  start(ctx) {
    const TYPES = ['car', 'bus', 'truck', 'tractor', 'firetruck', 'police', 'excavator'];
    const PART_SETS = { 1: ['wheel'], 2: ['wheel', 'window'], 3: ['wheel', 'window', 'light', 'door'] };
    let lastType = null, lastPart = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const type = pick(Rewards.pool(TYPES, 3).filter(t => t !== lastType));
      lastType = type;

      const wash = h('div', 'wash');
      const box = h('div', 'wash-veh', Art.svg(type));
      const canvas = document.createElement('canvas');
      box.appendChild(canvas);
      wash.appendChild(box);
      ctx.stage.appendChild(wash);

      const sizeBox = () => {
        const W_ = wash.clientWidth * 0.94, H_ = wash.clientHeight * 0.8;
        const w = Math.min(W_, H_ * 200 / 130);
        box.style.width = w + 'px';
        box.style.height = (w * 130 / 200) + 'px';
      };
      sizeBox();
      if (window.ResizeObserver) { const ro = new ResizeObserver(sizeBox); ro.observe(wash); ctx.cleanup(() => ro.disconnect()); }

      const intro = P.dirty[L](type) + ' ' + P.scrub[L];
      ctx.prompt(intro);
      ctx.onRepeat(() => ctx.speak(P.scrub[L]));

      // --- paint the mud: the vehicle's own shape, covered in brown ---
      const cw = Math.max(200, Math.round(box.clientWidth)), chh = Math.round(cw * 130 / 200);
      canvas.width = cw; canvas.height = chh;
      const g = canvas.getContext('2d');
      await new Promise(res => {
        const img = new Image();
        img.onload = res; img.onerror = res;
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Art.svg(type).replace(/<ellipse class="gshadow"[^>]*\/>/g, ''));
        g._img = img;
      });
      if (!ctx.alive()) return;
      try { g.drawImage(g._img, 0, 0, cw, chh); } catch (e) { /* ignore */ }
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#7a5230';
      g.fillRect(0, 0, cw, chh);
      const browns = ['#5c3b1e', '#8b6239', '#6b4423', '#9a7148', '#4e3117'];
      for (let i = 0; i < 70; i++) {
        g.fillStyle = pick(browns);
        g.beginPath();
        g.arc(Math.random() * cw, Math.random() * chh, (4 + Math.random() * 16) * cw / 400, 0, Math.PI * 2);
        g.fill();
      }
      // if the SVG image could not be drawn, fall back to mud blobs over the vehicle area
      const countMud = () => {
        const data = g.getImageData(0, 0, cw, chh).data;
        let n = 0;
        for (let i = 3; i < data.length; i += 4 * 6) if (data[i] > 40) n++;
        return n;
      };
      let total = countMud();
      if (total < 50) {
        g.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 120; i++) {
          g.fillStyle = pick(browns);
          g.beginPath();
          g.arc(cw * (0.1 + Math.random() * 0.8), chh * (0.2 + Math.random() * 0.65), (14 + Math.random() * 18) * cw / 400, 0, Math.PI * 2);
          g.fill();
        }
        total = countMud();
      }
      g.globalCompositeOperation = 'destination-out';
      g.lineCap = 'round'; g.lineJoin = 'round';

      ctx.speak(P.dirty[L](type), P.scrub[L]);

      // --- scrubbing ---
      const pts = {};
      let lastSfx = 0, lastBubble = 0, lastCheck = 0, clean = false, resolveClean;
      const cleaned = new Promise(r => { resolveClean = r; });
      const toCanvas = e => {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) * cw / r.width, y: (e.clientY - r.top) * chh / r.height, cx: e.clientX - wash.getBoundingClientRect().left, cy: e.clientY - wash.getBoundingClientRect().top };
      };
      const brush = () => cw * 0.075;
      function scrubAt(e) {
        const p = toCanvas(e), prev = pts[e.pointerId];
        g.lineWidth = brush() * 2;
        g.beginPath();
        if (prev) { g.moveTo(prev.x, prev.y); g.lineTo(p.x, p.y); g.stroke(); }
        else { g.arc(p.x, p.y, brush(), 0, Math.PI * 2); g.fill(); }
        pts[e.pointerId] = p;
        const t = performance.now();
        if (t - lastSfx > 120) { Sound.scrub(); lastSfx = t; }
        if (t - lastBubble > 60) { bubble(p.cx, p.cy); lastBubble = t; }
        if (t - lastCheck > 250) { lastCheck = t; check(); }
      }
      function check() {
        if (clean) return;
        if (countMud() / total < 0.28) { clean = true; resolveClean(); }
      }
      function bubble(x, y) {
        if (wash.querySelectorAll('.bubble').length > 30) return;
        const s = 14 + Math.random() * 26;
        const b = h('div', 'bubble');
        Object.assign(b.style, { left: (x - s / 2 + (Math.random() * 30 - 15)) + 'px', top: (y - s / 2) + 'px', width: s + 'px', height: s + 'px' });
        wash.appendChild(b);
        const a = b.animate([
          { transform: 'translateY(0) scale(.4)', opacity: 1 },
          { transform: `translateY(-${60 + Math.random() * 80}px) scale(1)`, opacity: 0 }
        ], { duration: 900 + Math.random() * 500, easing: 'ease-out' });
        a.onfinish = () => b.remove();
      }
      canvas.addEventListener('pointerdown', e => { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ } scrubAt(e); });
      canvas.addEventListener('pointermove', e => { if (pts[e.pointerId]) scrubAt(e); });
      const end = e => { delete pts[e.pointerId]; check(); };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);

      await cleaned;
      canvas.classList.add('gone');
      Sound.sparkle();
      ctx.burst(box, 16);
      setTimeout(() => canvas.remove(), 600);
      ctx.heard(type);
      await ctx.speak(`${ctx.praise()} ${P.clean[L](type)}`);

      // --- find a part ---
      const svg = box.querySelector('svg');
      const avail = PART_SETS[ctx.level].filter(p => svg.querySelector(`[data-part="${p}"]`));
      let part = pick(avail.filter(p => p !== lastPart).length ? avail.filter(p => p !== lastPart) : avail);
      lastPart = part;
      const q = PARTS[part].q[L];
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));
      let wrongs = 0, found;
      const foundP = new Promise(r => { found = r; });
      const flash = (p, cls = 'hl') => svg.querySelectorAll(`[data-part="${p}"]`).forEach(el => {
        el.classList.remove(cls); void el.getBBox(); el.classList.add(cls);
      });
      svg.addEventListener('pointerdown', e => {
        e.preventDefault();
        const el = e.target.closest('[data-part]');
        if (!el) { Sound.tap(); return; }
        const p = el.dataset.part;
        if (p === part) { found(wrongs === 0); return; }
        wrongs++;
        Sound.wrong();
        flash(p);
        if (wrongs >= 2) flash(part, 'hint');
        ctx.speak(PARTS[p].is[L], 200, q);
      });
      ctx.speak(q);
      const firstTry = await foundP;
      ctx.onRepeat(null);
      svg.querySelectorAll('.hint').forEach(el => el.classList.remove('hint'));
      flash(part, 'hl-on');
      Sound.correct();
      ctx.burst(box, 10);
      svg.classList.add('anim', 'go-drive');
      await ctx.speak(`${ctx.praise()} ${cap(PARTS[part].the[L])}!`, () => Math.min(Sound.vehicle(type), 1.5));
      await ctx.result(firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
