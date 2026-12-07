/* Drive — move the vehicle along a winding road with your finger and collect the stars on the way home.
   Fine motor control and following a path (pre-writing). Tapping further along the road also works. */
App.register({
  id: 'drive',
  color: '#43aa8b',
  maxLevel: 3,
  icon: () => `<div class="icon-drive"><svg viewBox="0 0 100 100"><path d="M10 80 C40 80 30 20 60 25 S90 60 92 30" fill="none" stroke="#5b6470" stroke-width="16" stroke-linecap="round"/><path d="M10 80 C40 80 30 20 60 25 S90 60 92 30" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 6"/></svg></div>`,
  start(ctx) {
    const TYPES = ['car', 'bus', 'tractor', 'truck', 'firetruck', 'police', 'excavator'];
    // control points in "landscape" space: u = along (0→1), v = across (0→1)
    const ROUTES = {
      1: [[[0.06, 0.5], [0.35, 0.35], [0.65, 0.65], [0.9, 0.5]], [[0.06, 0.4], [0.4, 0.6], [0.7, 0.35], [0.9, 0.55]]],
      2: [[[0.06, 0.75], [0.3, 0.25], [0.55, 0.75], [0.9, 0.3]], [[0.06, 0.25], [0.32, 0.75], [0.6, 0.25], [0.9, 0.7]]],
      3: [[[0.06, 0.2], [0.22, 0.8], [0.42, 0.2], [0.62, 0.8], [0.9, 0.35]], [[0.06, 0.8], [0.24, 0.2], [0.44, 0.8], [0.66, 0.2], [0.9, 0.65]]]
    };
    const M = 300;
    let lastType = null, raf = 0;
    ctx.cleanup(() => cancelAnimationFrame(raf));

    function catmull(ctrl, seg = 40) {
      const p = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]];
      const out = [];
      for (let i = 1; i < p.length - 2; i++) {
        for (let k = 0; k < seg; k++) {
          const t = k / seg, t2 = t * t, t3 = t2 * t;
          const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
          out.push([f(p[i - 1][0], p[i][0], p[i + 1][0], p[i + 2][0]), f(p[i - 1][1], p[i][1], p[i + 1][1], p[i + 2][1])]);
        }
      }
      out.push(ctrl[ctrl.length - 1]);
      return out;
    }
    function resample(pts) {
      const d = [0];
      for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const total = d[d.length - 1], out = [];
      let j = 0;
      for (let k = 0; k < M; k++) {
        const s = total * k / (M - 1);
        while (j < d.length - 2 && d[j + 1] < s) j++;
        const t = (s - d[j]) / ((d[j + 1] - d[j]) || 1);
        out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t]);
      }
      return out;
    }

    async function round() {
      cancelAnimationFrame(raf);
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const type = pick(Rewards.pool(TYPES, 3).filter(t => t !== lastType));
      lastType = type;
      const ctrl = pick(ROUTES[ctx.level]);

      const scene = h('div', 'dr-scene');
      ctx.stage.appendChild(scene);
      const roadSvg = h('div', 'dr-road');
      const home = h('div', 'dr-home', `<svg viewBox="0 0 100 100"><path d="M8 46 L50 10 L92 46 Z" fill="#e63946" stroke="#22303f" stroke-width="4" stroke-linejoin="round"/><rect x="16" y="44" width="68" height="50" fill="#fff3d6" stroke="#22303f" stroke-width="4"/><rect x="34" y="58" width="32" height="36" fill="#8d6e4f" stroke="#22303f" stroke-width="4"/><path d="M34 66 H66 M34 74 H66 M34 82 H66" stroke="#22303f" stroke-width="2"/></svg>`);
      const veh = h('div', 'dr-veh', Art.svg(type));
      const ring = h('div', 'dr-ring');
      scene.append(roadSvg, home, ring, veh);

      const starIdx = [0.25, 0.5, 0.75].map(f => Math.round(M * f));
      const stars = starIdx.map(() => { const s = h('div', 'dr-star', ICON.star); scene.appendChild(s); return s; });
      let pts = [], R = 40, cur = 0, target = 0, got = 0, facing = 1, moved = false, lastRev = 0, finish;
      const arrived = new Promise(r => { finish = r; });

      function layout() {
        const W_ = scene.clientWidth, H_ = scene.clientHeight;
        if (!W_ || !H_) return;
        const land = W_ >= H_;
        const norm = resample(catmull(ctrl));
        pts = norm.map(([u, v]) => land ? [u * W_, (0.12 + v * 0.76) * H_] : [(0.12 + v * 0.76) * W_, u * H_]);
        R = Math.min(W_, H_) * 0.13;
        const dpath = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
        roadSvg.innerHTML = `<svg width="${W_}" height="${H_}"><path d="${dpath}" fill="none" stroke="#3e4550" stroke-width="${R * 1.25 + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${dpath}" fill="none" stroke="#5b6470" stroke-width="${R * 1.25}" stroke-linecap="round" stroke-linejoin="round"/><path d="${dpath}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="16 14" stroke-linecap="round"/></svg>`;
        const end = pts[M - 1];
        Object.assign(home.style, { left: end[0] + 'px', top: end[1] + 'px', width: R * 2.2 + 'px', height: R * 2.2 + 'px' });
        veh.style.width = R * 2 + 'px';
        stars.forEach((s, k) => { const p = pts[starIdx[k]]; Object.assign(s.style, { left: p[0] + 'px', top: p[1] + 'px', width: R * 0.9 + 'px', height: R * 0.9 + 'px' }); });
        place();
      }
      function place() {
        const i = Math.round(cur);
        const p = pts[i];
        if (!p) return;
        const q = pts[Math.min(M - 1, i + 4)], o = pts[Math.max(0, i - 4)];
        const dx = q[0] - o[0];
        if (Math.abs(dx) > 2) facing = dx >= 0 ? 1 : -1;
        veh.style.transform = `translate(${p[0]}px, ${p[1]}px) translate(-50%, -62%) scaleX(${facing})`;
        ring.style.transform = `translate(${p[0]}px, ${p[1]}px) translate(-50%, -50%)`;
        ring.style.width = ring.style.height = R * 2.2 + 'px';
      }
      layout();
      if (window.ResizeObserver) { const ro = new ResizeObserver(layout); ro.observe(scene); ctx.cleanup(() => ro.disconnect()); }

      function aim(x, y) {
        const r = scene.getBoundingClientRect();
        x -= r.left; y -= r.top;
        let best = -1, bd = Infinity;
        const from = Math.round(cur), to = Math.min(M - 1, from + 60);
        for (let i = from; i <= to; i++) {
          const d = Math.hypot(pts[i][0] - x, pts[i][1] - y);
          if (d < bd) { bd = d; best = i; }
        }
        if (best >= 0 && bd < R * 1.5 && best > target) target = best;
      }
      let down = false;
      scene.addEventListener('pointerdown', e => { e.preventDefault(); down = true; try { scene.setPointerCapture(e.pointerId); } catch (er) { /* */ } aim(e.clientX, e.clientY); });
      scene.addEventListener('pointermove', e => { if (down) aim(e.clientX, e.clientY); });
      const up = () => { down = false; };
      scene.addEventListener('pointerup', up);
      scene.addEventListener('pointercancel', up);

      const tick = () => {
        if (cur < target) {
          const step = Math.min(target - cur, 2.4);
          cur += step;
          if (!moved) { moved = true; ring.classList.add('gone'); veh.querySelector('svg').classList.add('anim'); }
          const t = performance.now();
          if (t - lastRev > 170) { Sound.rev(Math.min(1, step / 2.4)); lastRev = t; }
          while (got < starIdx.length && cur >= starIdx[got]) {
            stars[got].classList.add('got');
            ctx.burst(stars[got], 8);
            Sound.ding(got * 4);
            got++;
          }
          place();
          if (cur >= M - 1) { finish(); return; }
        } else if (moved) {
          veh.querySelector('svg').classList.remove('anim');
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      const q = P.driveTo[L](type);
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));
      ctx.speak(q);
      await arrived;
      ctx.onRepeat(null);
      veh.querySelector('svg').classList.add('anim');
      home.classList.add('arrived');
      Sound.correct();
      ctx.burst(home, 16);
      ctx.heard(type);
      await ctx.speak(() => Math.min(Sound.vehicle(type), 1.2), P.home[L](type));
      await ctx.result(true);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
