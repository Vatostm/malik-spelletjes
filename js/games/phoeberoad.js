/* Drive with Phoebe: put a finger on the car and follow the road (first step to writing).
   Level 1: one bend. Level 2: a winding road with more tomatoes. Level 3: a long road with a traffic light. */
(() => {
  const T = Phoebe.text('phoeberoad', {
    nl: { how: 'Pak de auto! Volg de weg!', to: { gugu: 'We rijden naar Gugu Gaga!', nuonuo: 'We rijden naar Nuonuo!', home: 'We rijden naar huis!', farm: 'We rijden naar de boerderij!' } },
    pl: { how: 'Złap auto! Jedź po drodze!', to: { gugu: 'Jedziemy do Gugu Gagi!', nuonuo: 'Jedziemy do Nuonuo!', home: 'Jedziemy do domu!', farm: 'Jedziemy na farmę!' } },
    en: { how: 'Hold the car! Follow the road!', to: { gugu: 'We are driving to Gugu Gaga!', nuonuo: 'We are driving to Nuonuo!', home: 'We are driving home!', farm: 'We are driving to the farm!' } }
  });
  GAME_TITLES.phoeberoad = { nl: 'Rijden met Phoebe', pl: 'Jedziemy z Phoebe', en: 'Drive with Phoebe' };
  // points in a 100x100 box
  const ROADS = [
    [[[10, 20], [50, 22], [86, 40], [70, 70], [88, 88]], [[12, 86], [20, 40], [52, 22], [80, 40], [88, 84]], [[10, 50], [34, 20], [58, 50], [88, 60]], [[88, 14], [50, 26], [18, 52], [50, 80], [88, 86]]],
    [[[10, 14], [86, 16], [84, 48], [16, 50], [14, 84], [88, 86]], [[12, 88], [14, 16], [46, 16], [48, 84], [84, 82], [86, 14]], [[88, 12], [14, 24], [84, 48], [16, 68], [88, 88]]],
    [[[8, 12], [90, 10], [90, 36], [12, 36], [10, 62], [88, 60], [90, 90], [12, 90]], [[50, 48], [70, 32], [84, 60], [48, 86], [12, 60], [22, 18], [62, 8], [92, 14]], [[10, 90], [10, 12], [34, 12], [36, 84], [62, 86], [62, 14], [90, 14], [90, 88]]]
  ];
  const END = { gugu: () => Fx.girl('gugu'), nuonuo: () => Fx.girl('nuonuo'), home: () => '🏠', farm: () => '🐮' };
  const smooth = p => p.reduce((d, a, i) => {
    if (!i) return `M${a}`;
    if (i === p.length - 1) return `${d}L${a}`;
    const b = p[i + 1], pr = p[i - 1], cut = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]), k = Math.min(0.5, 70 / l); return [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k]; };
    return `${d}L${cut(a, pr)}Q${a} ${cut(a, b)}`;
  }, '');

  App.register({
    id: 'phoeberoad', color: '#4caf50', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🚗'),
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      ctx.stage.innerHTML = `<div class="pxm-field">${Array.from({ length: 9 }, (_, i) => `<i class="pxm-deco" style="left:${(i * 41 + 4) % 97}%;top:${(i * 23 + 6) % 95}%">${['🌳', '🌼', '🌲', '🌷'][i % 4]}</i>`).join('')}<div class="pxm-box"></div></div>`;
      const field = ctx.stage.querySelector('.pxm-field'), box = ctx.stage.querySelector('.pxm-box');
      let move = null, start = null, up = null;
      field.addEventListener('pointerdown', e => { e.preventDefault(); if (start) start(e); });
      ctx.listen(window, 'pointermove', e => move && move(e));
      ['pointerup', 'pointercancel'].forEach(ev => ctx.listen(window, ev, () => up && up()));

      const drive = (lvl, end) => new Promise(done => {
        const L = ctx.L, w = box.clientWidth, hh = box.clientHeight, pts = pick(ROADS[lvl - 1]).map(p => [p[0] * w / 100, p[1] * hh / 100]);
        const d = smooth(pts), rw = Math.min(w, hh) * [0.2, 0.17, 0.14][lvl - 1], n = [2, 4, 5][lvl - 1];
        box.innerHTML = `<svg viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none"><path d="${d}" stroke="#eef3e6" stroke-width="${rw * 1.16}"/><path class="pxm-road" d="${d}" stroke="#5b6470" stroke-width="${rw}"/><path d="${d}" stroke="#ffd60a" stroke-width="${rw * 0.07}" stroke-dasharray="${rw * 0.3} ${rw * 0.28}"/></svg>`;
        const path = box.querySelector('.pxm-road'), len = path.getTotalLength(), at = l => path.getPointAtLength(l);
        const put = (cls, l, html) => { const e = h('i', cls, html), p = at(l); e.style.left = p.x / w * 100 + '%'; e.style.top = p.y / hh * 100 + '%'; box.appendChild(e); return e; };
        const goal = put('pxm-end', len, END[end]());
        const toms = Array.from({ length: n }, (_, i) => { const l = len * (i + 1) / (n + 1); return { l, el: put('pxm-tom', l, '🍅') }; });
        let light = lvl === 3 ? { l: len * 0.45, el: put('pxm-light', len * 0.45, '🔴'), stop: true } : null;
        const car = h('button', 'pxm-car', `<span>${Fx.girl('phoebe')}</span>${Art.svg('car', '#ff5fa2')}`); car.type = 'button'; car.setAttribute('aria-label', 'Phoebe'); box.appendChild(car);
        let cur = 0, hold = false, eaten = 0, fin = false, lastRev = 0, flip = 1;
        const place = () => {
          const p = at(cur), q = at(Math.min(len, cur + 12)), o = at(Math.max(0, cur - 12)), dx = q.x - o.x;
          if (Math.abs(dx) > 6) flip = dx < 0 ? -1 : 1;
          car.style.left = p.x / w * 100 + '%'; car.style.top = p.y / hh * 100 + '%'; car.style.setProperty('--f', flip);
        };
        place(); car.classList.add('pxm-hint');
        const local = e => { const r = box.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * hh / r.height]; };
        const line = T[L].how; ctx.prompt(line); ctx.onRepeat(() => ctx.speak(line));
        start = e => {
          const [x, y] = local(e), p = at(cur);
          if (Math.hypot(x - p.x, y - p.y) < Math.max(rw * 1.3, 70)) { hold = true; car.classList.remove('pxm-hint'); Sound.rev(0.5); }
          else { Fx.replay(car, 'fx-hop'); car.classList.add('pxm-hint'); Sound.tap(); }
        };
        up = () => { hold = false; if (!fin) car.classList.add('pxm-hint'); };
        move = e => {
          if (!hold || fin) return;
          const [x, y] = local(e); let best = cur, bd = 1e9;
          const top = Math.min(len, cur + rw * 1.6, light && light.stop ? light.l - rw * 0.55 : len);
          for (let l = cur; l <= top; l += 4) { const p = at(l), dd = Math.hypot(p.x - x, p.y - y); if (dd < bd) { bd = dd; best = l; } }
          if (top === len && Math.hypot(at(len).x - x, at(len).y - y) < rw) best = len;
          if (bd > rw * 1.6 || best <= cur) return;
          cur = best; place();
          const now = performance.now(); if (now - lastRev > 900) { lastRev = now; Sound.rev(0.4 + Math.random() * 0.4); }
          toms.forEach(t => { if (!t.gone && cur >= t.l - rw * 0.4) { t.gone = true; t.el.remove(); eaten++; Sound.munch(); ctx.speak(cap(NUMBERS[L][eaten - 1]) + '!'); } });
          if (light && light.stop && !light.on && cur >= light.l - rw * 0.75) {
            light.on = true; Sound.brake();
            ctx.speak(P.red[L]).then(() => ctx.wait(700)).then(() => { light.stop = false; light.el.textContent = '🟢'; Sound.correct(); ctx.speak(P.green[L]); });
          }
          if (cur >= len - rw * 0.35) { fin = true; hold = false; start = move = up = null; Sound.honk(); goal.classList.add('fx-dance'); ctx.burst(goal, 18); done(); }
        };
      });
      let prev = null;
      (async () => {
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const L = ctx.L, end = pick(Object.keys(END).filter(x => x !== prev)); prev = end;
          const p = drive(ctx.level, end);
          ctx.speak(T[L].to[end], 100, T[L].how);
          await p;
          const there = Phoebe.TEXT.phoebetrain[L].there; ctx.prompt(there);
          Sound.fanfare();
          await ctx.speak(there, 100, () => (END[end] && end.length > 4 && Friends.ids.includes(end) ? Friends.say(end, { long: true }) : end === 'farm' ? Sound.vehicle('cow') : Phoebe.say({ long: true })));
          await ctx.wait(400);
          await ctx.result(true); await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
