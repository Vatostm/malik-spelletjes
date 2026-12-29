/* Fireworks on a canvas (home screen at New Year + games) and small helpers for the New Year / winter games.
   const fw = Fx.fireworks(host, { auto: true })  ->  fw.launch(x, y, color, shape), fw.show(ms), fw.stop()
   Coordinates are pixels inside host. The loop stops by itself when the canvas leaves the page. */
const Fx = (() => {
  const COLORS_FW = ['#ff4d6d', '#ffd60a', '#4cc9f0', '#80ed99', '#c77dff', '#ff9f1c', '#ff8fd8', '#ffffff'];
  const SHAPES = ['ball', 'ring', 'heart', 'star', 'palm'];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const any = a => a[Math.floor(Math.random() * a.length)];

  function fireworks(host, o = {}) {
    const cv = document.createElement('canvas');
    cv.className = 'fx-canvas';
    host.prepend(cv);
    const g = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, parts = [], rockets = [], faces = [], raf = 0, last = 0, auto = !!o.auto, nextAuto = 0, showUntil = 0;
    function size() {
      const w = host.clientWidth, hh = host.clientHeight;
      if (w === W && hh === H) return;
      W = w; H = hh; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // direction (unit-ish) for particle i of n
    function dir(shape, i, n) {
      const a = (i / n) * Math.PI * 2;
      if (shape === 'ring') return [Math.cos(a), Math.sin(a)];
      if (shape === 'heart') return [Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16];
      if (shape === 'star') {
        const k = (i / n) * 10, j = Math.floor(k), f = k - j;
        const p = q => { const r = q % 2 ? 0.42 : 1, b = q * Math.PI / 5 - Math.PI / 2; return [Math.cos(b) * r, Math.sin(b) * r]; };
        const s = p(j), e = p(j + 1);
        return [s[0] + (e[0] - s[0]) * f, s[1] + (e[1] - s[1]) * f];
      }
      const r = Math.sqrt(Math.random());
      return [Math.cos(a) * r, Math.sin(a) * r];
    }
    function burst(x, y, c, shape) {
      const n = calm() ? 24 : shape === 'ball' ? 64 : 52;
      const v = Math.min(W, H) * (0.4 + Math.random() * 0.14);
      for (let i = 0; i < n; i++) {
        const [dx, dy] = dir(shape, i, n);
        const life = shape === 'palm' ? 1.9 : 1.3 + Math.random() * 0.4;
        parts.push({ x, y, vx: dx * v, vy: dy * v, t: 0, life, c: Math.random() < 0.15 ? '#fff' : c, s: 2.1 + Math.random() * 1.9, gr: shape === 'palm' ? 110 : 45 });
      }
      if (parts.length > 900) parts.splice(0, parts.length - 900);
    }
    function launch(x, y, color, shape, quiet) {
      size();
      const c = color || any(COLORS_FW), sh = shape || any(SHAPES);
      return new Promise(res => {
        rockets.push({ x, y: H, x0: x + (Math.random() * 60 - 30), y1: y, t: 0, d: 0.45, c, sh, quiet, res });
        if (!quiet) Sound.whoosh();
        run();
      });
    }
    // a firework in the shape of Phoebe: her picture as a grid of coloured sparks
    function face(x, y) {
      size();
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => {
        const n = 58, c = document.createElement('canvas'); c.width = c.height = n;
        const k = c.getContext('2d'); k.drawImage(im, 0, 0, n, n);
        let d; try { d = k.getImageData(0, 0, n, n).data; } catch (e) { return; }
        const px = Math.min(W * 1.15, H * 0.95) / n, dots = [];
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const o = (j * n + i) * 4; if (d[o + 3] < 140 || d[o] + d[o + 1] + d[o + 2] < 170) continue;
          dots.push({ dx: (i - n / 2) * px, dy: (j - n * 0.6) * px, c: `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`, r: Math.random() });
        }
        faces.push({ x: x ?? W / 2, y: y ?? H * 0.37, px, dots, t: 0 }); Sound.boom(); run();
      };
      im.src = Phoebe.img('plain');
    }
    function frame(now) {
      raf = 0;
      if (!cv.isConnected) return;
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (cv.offsetParent !== null || cv.getClientRects().length) {
        size();
        g.clearRect(0, 0, W, H); // tails are drawn per spark: fading the canvas leaves dark smudges
        g.globalCompositeOperation = 'lighter';
        const showing = now < showUntil;
        if ((auto || showing) && now > nextAuto && !document.hidden) {
          nextAuto = now + (showing ? 260 : calm() ? 5000 : 1500) * (0.7 + Math.random() * 0.8);
          launch(W * (0.1 + Math.random() * 0.8), H * (0.1 + Math.random() * (showing ? 0.4 : 0.55)), null, null, !showing || Math.random() < 0.4);
        }
        rockets = rockets.filter(r => {
          r.t += dt / r.d;
          const k = Math.min(r.t, 1), e = 1 - (1 - k) * (1 - k);
          const x = r.x0 + (r.x - r.x0) * e, y = H + (r.y1 - H) * e;
          g.globalAlpha = 1; g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
          g.globalAlpha = 0.45; g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, Math.min(H, y + 34)); g.stroke();
          if (k < 1) return true;
          burst(r.x, r.y1, r.c, r.sh);
          if (!r.quiet) Sound.boom();
          r.res();
          return false;
        });
        parts = parts.filter(p => {
          p.t += dt;
          if (p.t > p.life) return false;
          const drag = Math.pow(0.12, dt);
          p.vx *= drag; p.vy = p.vy * drag + p.gr * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.c;
          g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill();
          g.strokeStyle = p.c; g.lineWidth = p.s; g.globalAlpha *= 0.4;
          g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.12, p.y - p.vy * 0.12); g.stroke();
          return true;
        });
        g.globalCompositeOperation = 'source-over';
        faces = faces.filter(f => {
          f.t += dt; if (f.t > 4.4) return false;
          const e = 1 - Math.pow(1 - Math.min(f.t / 0.7, 1), 3), out = Math.max(0, f.t - 2.9);
          const R = f.px * 36, bg = g.createRadialGradient(f.x, f.y, R * 0.55, f.x, f.y, R); // a piece of night sky behind her
          bg.addColorStop(0, '#14173f'); bg.addColorStop(1, '#14173f00');
          g.globalAlpha = 0.95 * e * Math.max(0, 1 - out); g.fillStyle = bg; g.fillRect(f.x - R, f.y - R, R * 2, R * 2);
          f.dots.forEach(p => {
            g.globalAlpha = Math.max(0, 1 - out / (0.7 + p.r * 0.8)) * (0.78 + 0.22 * Math.sin(f.t * 9 + p.r * 40)); g.fillStyle = p.c;
            g.beginPath(); g.arc(f.x + p.dx * e, f.y + p.dy * e + out * out * (30 + p.r * 60), f.px * 0.46, 0, 7); g.fill();
          });
          return true;
        });
      }
      run();
    }
    function run() { if (!raf) { last = last || performance.now(); raf = requestAnimationFrame(frame); } }
    size(); run();
    return {
      launch, face,
      show(ms) { showUntil = performance.now() + ms; run(); },
      set auto(v) { auto = v; run(); },
      stop() { cancelAnimationFrame(raf); cv.remove(); }
    };
  }

  // tap with finger/mouse at once, keyboard through click
  function onTap(el, fn) {
    el.addEventListener('pointerdown', e => { e.preventDefault(); fn(e); });
    el.addEventListener('click', e => { if (e.detail === 0) fn(e); });
  }
  function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  // Phoebe, Gugu Gaga and Nuonuo in equally tall boxes; the box is exactly as big as the figure
  const girl = (id, pose) => `<span class="fx-girl fx-${id}"><img src="${id === 'phoebe' ? Phoebe.img(pose || 'plain') : Friends.img(id, pose || 'happy')}" alt="" draggable="false"></span>`;
  const say = (id, opts) => (id === 'phoebe' ? Phoebe.say(opts) : Friends.say(id, opts));
  const GIRLS = ['phoebe', 'gugu', 'nuonuo'];
  // the New Year we are celebrating
  const year = (d = new Date()) => d.getFullYear() + (d.getMonth() === 11 ? 1 : 0);
  return { fireworks, onTap, replay, girl, say, GIRLS, year, colors: COLORS_FW };
})();
