/* =========================================================
   App core: storage, screens, game context, shared helpers
   ========================================================= */
const rand = n => Math.floor(Math.random() * n);
const randInt = (a, b) => a + rand(b - a + 1);
const pick = a => a[rand(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

/* ---------------- storage ---------------- */
const Store = (() => {
  const KEY = 'malik-games-v1';
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
  d = Object.assign({ mode: 'nl', rate: 0.9, sfx: true, stars: 0, setup: false, games: {}, heard: {} }, d);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } };
  return {
    get d() { return d; },
    save,
    game(id) {
      if (!d.games[id]) d.games[id] = { level: 1, pts: 0, miss: 0, rounds: 0, correct: 0 };
      return d.games[id];
    },
    reset() { d.games = {}; d.heard = {}; d.stars = 0; save(); }
  };
})();
Speech.rate = Store.d.rate;
Sound.enabled = Store.d.sfx;

const PTS_PER_LEVEL = 5;

/* ---------------- App ---------------- */
const App = (() => {
  const games = [];
  let root, homeEl, current = null;
  let curLang = Store.d.mode === 'mix' ? 'nl' : Store.d.mode;
  let mixIdx = 0;

  function uiLang() { return Store.d.mode === 'mix' ? 'nl' : Store.d.mode; }
  function beginRound() {
    curLang = Store.d.mode === 'mix' ? LANGS[mixIdx++ % LANGS.length] : Store.d.mode;
    return curLang;
  }
  function praise(L) { return pick(P.praise[L]); }
  function heard(id, L) {
    const k = id + ':' + L;
    Store.d.heard[k] = (Store.d.heard[k] || 0) + 1;
  }

  /* ---------- grid layout that keeps cards as big as possible ---------- */
  function fitGrid(wrap, n, aspect = 200 / 130) {
    const apply = () => {
      const cs = getComputedStyle(wrap);
      const gap = parseFloat(cs.columnGap) || 12;
      const W = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const H = wrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (W <= 0 || H <= 0) return;
      let best = 1, bestS = -1;
      for (let c = 1; c <= n; c++) {
        const r = Math.ceil(n / c);
        const cw = (W - gap * (c - 1)) / c, ch = (H - gap * (r - 1)) / r;
        const s = Math.min(cw, ch * aspect);
        if (s > bestS + 0.5) { bestS = s; best = c; }
      }
      wrap.style.gridTemplateColumns = `repeat(${best}, 1fr)`;
      wrap.style.gridTemplateRows = `repeat(${Math.ceil(n / best)}, 1fr)`;
    };
    apply();
    if (window.ResizeObserver) new ResizeObserver(apply).observe(wrap);
    else window.addEventListener('resize', apply);
  }

  /* ---------- little star burst ---------- */
  function burst(el, count = 10) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < count; i++) {
      const s = h('div', 'spark', ICON.star);
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      document.body.appendChild(s);
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = 70 + Math.random() * 90;
      const a = s.animate([
        { transform: 'translate(-50%,-50%) scale(.3) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist}px)) scale(1.1) rotate(${rand(360)}deg)`, opacity: 0 }
      ], { duration: 800 + rand(300), easing: 'cubic-bezier(.2,.7,.3,1)' });
      a.onfinish = () => s.remove();
    }
  }

  function confetti() {
    const colors = ['#ff4d6d', '#ffd60a', '#3a86ff', '#4ade80', '#ff9f1c', '#b46cff'];
    for (let i = 0; i < 60; i++) {
      const c = h('div', 'confetti');
      c.style.background = pick(colors);
      c.style.left = Math.random() * 100 + 'vw';
      document.body.appendChild(c);
      const a = c.animate([
        { transform: `translateY(-10vh) rotate(0deg)`, opacity: 1 },
        { transform: `translateY(110vh) translateX(${rand(120) - 60}px) rotate(${rand(720)}deg)`, opacity: 1 }
      ], { duration: 1800 + rand(1400), delay: rand(400), easing: 'cubic-bezier(.3,.4,.6,1)' });
      a.onfinish = () => c.remove();
    }
  }

  /* ---------- reusable "tap the right card" round ---------- */
  // cfg: { container, options, render(opt)->html, isCorrect(opt), onWrong(opt), aspect, cardClass, dropZone, onTapCard(opt) }
  function choices(ctx, cfg) {
    return new Promise(resolve => {
      const wrap = h('div', 'choices');
      cfg.container.appendChild(wrap);
      let wrongs = 0, done = false;
      const cards = cfg.options.map(opt => {
        const c = h('button', 'card ' + (cfg.cardClass || ''), cfg.render(opt));
        wrap.appendChild(c);
        if (cfg.dropZone) {
          dragify(ctx, c, {
            onTap: () => answer(opt, c, true),
            onDrop: (x, y) => inZone(cfg.dropZone, x, y) ? answer(opt, c, false) : false,
            onOver: (x, y) => cfg.dropZone.classList.toggle('over', inZone(cfg.dropZone, x, y))
          });
        } else {
          c.addEventListener('pointerdown', e => { e.preventDefault(); answer(opt, c, true); });
        }
        return c;
      });
      fitGrid(wrap, cards.length, cfg.aspect || 200 / 130);
      const correctCard = () => cards[cfg.options.findIndex(cfg.isCorrect)];

      function answer(opt, c, viaTap) {
        if (done) return true;
        if (cfg.isCorrect(opt)) {
          done = true;
          c.classList.remove('wrong', 'hint');
          c.classList.add('correct');
          cards.forEach(o => { if (o !== c) o.classList.add('fade'); });
          Sound.correct();
          burst(c);
          vibrate(30);
          resolve({ firstTry: wrongs === 0, card: c, opt, cards, wrap, viaTap });
          return true;
        }
        wrongs++;
        c.classList.remove('wrong'); void c.offsetWidth; c.classList.add('wrong');
        Sound.wrong();
        if (wrongs >= 2) correctCard().classList.add('hint');
        if (cfg.onWrong) cfg.onWrong(opt);
        return false;
      }
    });
  }

  function inZone(zone, x, y) {
    const r = zone.getBoundingClientRect();
    const px = r.width * 0.12, py = r.height * 0.12;
    return x > r.left - px && x < r.right + px && y > r.top - py && y < r.bottom + py;
  }

  /* ---------- drag OR tap ---------- */
  // onDrop(x,y) returns true if accepted (ghost is removed), false -> ghost flies back
  function dragify(ctx, el, { onTap, onDrop, onOver }) {
    let start = null, ghost = null, rect = null, pid = null;
    const down = e => {
      if (pid !== null) return;
      e.preventDefault();
      pid = e.pointerId;
      start = { x: e.clientX, y: e.clientY };
      rect = el.getBoundingClientRect();
      try { el.setPointerCapture(pid); } catch (er) { /* ignore */ }
    };
    const move = e => {
      if (e.pointerId !== pid || !start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!ghost && Math.hypot(dx, dy) > 12) {
        ghost = h('div', 'drag-ghost card', el.innerHTML);
        Object.assign(ghost.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
        document.body.appendChild(ghost);
        el.classList.add('ghosted');
        Sound.tap();
      }
      if (ghost) {
        ghost.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
        if (onOver) onOver(e.clientX, e.clientY);
      }
    };
    const up = e => {
      if (e.pointerId !== pid) return;
      pid = null;
      if (!ghost) { start = null; onTap(); return; }
      const g = ghost; ghost = null; start = null;
      if (onOver) onOver(-9999, -9999);
      const ok = onDrop(e.clientX, e.clientY);
      el.classList.remove('ghosted');
      if (ok) { g.remove(); return; }
      const a = g.animate([{ transform: g.style.transform }, { transform: 'translate(0,0) scale(1)' }], { duration: 280, easing: 'ease-out' });
      a.onfinish = () => g.remove();
    };
    const cancel = e => { if (e.pointerId === pid) up(e); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
    ctx.cleanup(() => { if (ghost) ghost.remove(); });
  }

  function vibrate(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } }

  /* ---------- game context ---------- */
  function makeCtx(g, scr) {
    let alive = true, seq = 0, repeatFn = null;
    const timers = new Set(), cleanups = [];
    const st = Store.game(g.id);
    const stage = scr.querySelector('.stage');
    const promptEl = scr.querySelector('.prompt');
    const dotsEl = scr.querySelector('.lvl-dots');
    const repBtn = scr.querySelector('.rep-btn');
    const halt = () => new Promise(() => {});
    const wait = ms => new Promise(res => {
      const t = setTimeout(() => { timers.delete(t); if (alive) res(); }, ms);
      timers.add(t);
    });

    function drawDots(pop) {
      if (!g.maxLevel) { dotsEl.innerHTML = ''; return; }
      let html = '';
      for (let i = 0; i < PTS_PER_LEVEL; i++) html += `<span class="d${i < st.pts ? ' on' : ''}${pop && i === st.pts - 1 ? ' pop' : ''}">${i < st.pts ? ICON.star : ICON.starEmpty}</span>`;
      html += `<span class="lvl-num">${st.level}</span>`;
      dotsEl.innerHTML = html;
    }

    const ctx = {
      game: g, stage, st,
      get level() { return st.level; },
      get L() { return curLang; },
      newRound() { return beginRound(); },
      alive: () => alive,
      wait,
      // speak a sequence: strings (current language), {t, L}, numbers (pause ms), functions (play sound -> seconds)
      async speak(...parts) {
        const my = ++seq;
        for (const p of parts) {
          if (!alive) return halt();
          if (my !== seq) return false;
          if (typeof p === 'number') await wait(p);
          else if (typeof p === 'function') { const d = p(); if (typeof d === 'number' && d > 0) await wait(d * 1000); }
          else if (typeof p === 'string') await Speech.say(p, curLang);
          else if (p && p.t) await Speech.say(p.t, p.L);
        }
        if (!alive) return halt();
        return my === seq;
      },
      prompt(text) { promptEl.textContent = text || ''; },
      onRepeat(fn) { repeatFn = fn; repBtn.style.visibility = fn ? 'visible' : 'hidden'; },
      praise: () => praise(curLang),
      heard: (id, L) => heard(id, L || curLang),
      cleanup(fn) { cleanups.push(fn); },
      listen(t, ev, fn, o) { t.addEventListener(ev, fn, o); cleanups.push(() => t.removeEventListener(ev, fn, o)); },
      choices: cfg => choices(ctx, cfg),
      dragify: (el, o) => dragify(ctx, el, o),
      fitGrid, burst, inZone,
      // record a finished round; returns true when a level was gained
      async result(firstTry) {
        st.rounds++;
        let up = false;
        if (firstTry) {
          st.correct++; st.pts++; st.miss = 0;
          Store.d.stars++;
        } else {
          st.miss++;
          if (st.miss >= 4 && st.level > 1) { st.level--; st.pts = 0; st.miss = 0; }
        }
        if (st.pts >= PTS_PER_LEVEL) {
          st.pts = 0;
          if (st.level < g.maxLevel) st.level++;
          up = true;
        }
        Store.save();
        drawDots(firstTry && !up);
        if (up) await celebrate(ctx);
        return up;
      },
      _kill() {
        alive = false;
        timers.forEach(clearTimeout);
        cleanups.forEach(f => { try { f(); } catch (e) { /* ignore */ } });
      }
    };
    repBtn.addEventListener('click', () => { Sound.tap(); if (repeatFn) repeatFn(); });
    drawDots();
    ctx.onRepeat(null);
    return ctx;
  }

  async function celebrate(ctx) {
    const st = ctx.st;
    const ov = h('div', 'celebrate', `
      <div class="cel-star">${ICON.star}</div>
      <div class="cel-lvl">${Array.from({ length: ctx.game.maxLevel }, (_, i) => i < st.level ? ICON.star : ICON.starEmpty).join('')}</div>`);
    document.body.appendChild(ov);
    ctx.cleanup(() => ov.remove());
    Sound.fanfare();
    confetti();
    vibrate([40, 60, 40]);
    await ctx.wait(900);
    await ctx.speak(P.levelUp[ctx.L]);
    await ctx.wait(600);
    ov.classList.add('out');
    await ctx.wait(350);
    ov.remove();
  }

  /* ---------------- screens ---------------- */
  const CAT_OF = {
    explore: 'vehicles', find: 'vehicles', sounds: 'vehicles', shadows: 'vehicles', places: 'vehicles', wash: 'vehicles',
    traffic: 'vehicles', garage: 'vehicles', drive: 'vehicles', puzzle: 'vehicles',
    farm: 'farm', moo: 'farm', feed: 'farm', apuzzle: 'farm', ashadows: 'farm',
    colors: 'learn', count: 'learn', size: 'learn', shapes: 'learn', music: 'learn'
  };
  const CAT_ICON = {
    vehicles: () => Art.svg('car'),
    farm: () => Art.svg('cow'),
    learn: () => Art.shape('star')
  };
  const ORDER = ['explore', 'find', 'sounds', 'garage', 'traffic', 'drive', 'puzzle', 'shadows', 'places', 'wash',
    'farm', 'moo', 'feed', 'apuzzle', 'ashadows', 'colors', 'count', 'size', 'shapes', 'music'];
  function register(g) { g.cat = g.cat || CAT_OF[g.id] || 'learn'; games.push(g); }

  function renderHome() {
    const L = uiLang();
    homeEl.innerHTML = `
      <div class="clouds"><i></i><i></i><i></i></div>
      <header class="home-head">
        <div class="hello-name">Malik Jakub</div>
        <div class="star-total">${ICON.star}<b>${Store.d.stars}</b></div>
        <button class="parent-btn" aria-label="Parents (hold)">${ICON.parent}<svg class="ring" viewBox="0 0 50 50"><circle cx="25" cy="25" r="22"/></svg></button>
      </header>
      <div class="cats">${Object.keys(CATEGORIES).map(c => `<button class="cat cat-${c}${(Store.d.tab || 'vehicles') === c ? ' on' : ''}" data-cat="${c}"><span class="cat-art">${CAT_ICON[c]()}</span><span class="cat-name">${CATEGORIES[c][L]}</span></button>`).join('')}</div>
      <div class="tiles"></div>
      <div class="home-road"><div class="road-line"></div><div class="road-car">${Art.svg(({ farm: 'tractor', learn: 'bus' })[Store.d.tab] || 'car', null, { cls: 'anim' })}</div></div>`;
    const tiles = homeEl.querySelector('.tiles');
    const tab = Store.d.tab || 'vehicles';
    homeEl.dataset.tab = tab;
    homeEl.querySelectorAll('.cat').forEach(b => b.addEventListener('click', () => {
      Sound.init(); Sound.pop(2);
      Store.d.tab = b.dataset.cat; Store.save();
      if (b.dataset.cat === 'farm') Sound.vehicle('cow');
      renderHome();
    }));
    games.filter(g => g.cat === tab).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)).forEach(g => {
      const st = Store.game(g.id);
      const stars = g.maxLevel ? `<div class="tile-lvl">${Array.from({ length: g.maxLevel }, (_, i) => i < st.level ? ICON.star : ICON.starEmpty).join('')}</div>` : '';
      const t = h('button', 'tile', `<div class="tile-art">${g.icon()}</div><div class="tile-name">${GAME_TITLES[g.id][L]}</div>${stars}`);
      t.style.setProperty('--tc', g.color);
      t.addEventListener('click', () => { Sound.init(); Sound.pop(); openGame(g); });
      tiles.appendChild(t);
    });
    homeEl.querySelector('.road-car').addEventListener('pointerdown', () => { Sound.init(); Sound.vehicle(({ farm: 'tractor', learn: 'bus' })[Store.d.tab] || 'car'); });
    holdButton(homeEl.querySelector('.parent-btn'), openParent);
  }

  function holdButton(btn, fn) {
    let t = null;
    const stop = () => { clearTimeout(t); btn.classList.remove('holding'); };
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      btn.classList.add('holding');
      t = setTimeout(() => { stop(); fn(); }, 1600);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
    btn.addEventListener('contextmenu', e => e.preventDefault());
  }

  function openGame(g) {
    if (current) closeGame(true);
    Speech.stop();
    const scr = h('div', 'screen game-screen game-' + g.id, `
      <div class="topbar">
        <button class="tb-btn home-btn" aria-label="Home">${ICON.home}</button>
        <div class="lvl-dots"></div>
        <button class="tb-btn rep-btn" aria-label="Repeat">${ICON.speaker}</button>
      </div>
      <div class="prompt"></div>
      <div class="stage"></div>`);
    scr.style.setProperty('--gc', g.color);
    root.appendChild(scr);
    homeEl.classList.add('hidden');
    const ctx = makeCtx(g, scr);
    current = { g, scr, ctx };
    scr.querySelector('.home-btn').addEventListener('click', () => closeGame(false));
    history.pushState({ game: g.id }, '');
    beginRound();
    g.start(ctx);
  }

  function closeGame(fromPop) {
    if (!current) return;
    const c = current;
    current = null;
    c.ctx._kill();
    Speech.stop();
    c.scr.remove();
    Store.save();
    renderHome();
    homeEl.classList.remove('hidden');
    if (!fromPop) history.back();
  }

  /* ---------------- parent area ---------------- */
  function openParent() {
    Sound.init();
    const d = Store.d;
    const ov = h('div', 'parent');
    const voiceRow = L => {
      const v = Speech.voiceFor(L);
      return `<div class="voice-row"><span class="flag">${FLAG[L]}</span><span class="vname">${v ? v.name : '<b class="warn">No voice installed</b>'}</span><button class="btn small" data-test="${L}">Test</button></div>`;
    };
    const rows = games.map(g => {
      const st = Store.game(g.id);
      const acc = st.rounds ? Math.round(st.correct / st.rounds * 100) + '%' : '–';
      return `<tr><td>${GAME_TITLES[g.id].en}</td><td>${g.maxLevel ? st.level + ' / ' + g.maxLevel : '–'}</td><td>${st.rounds}</td><td>${acc}</td></tr>`;
    }).join('');
    const ALLW = Object.keys(NOUNS);
    const words = LANGS.map(L => {
      const n = ALLW.filter(id => d.heard[id + ':' + L]).length;
      return `<div class="wcount"><span class="flag">${FLAG[L]}</span><b>${n}</b>/${ALLW.length}</div>`;
    }).join('');
    ov.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h2>Parents</h2><button class="btn close">Done</button></div>
        <h3>Language</h3>
        <div class="seg lang-seg">
          ${LANGS.map(L => `<button data-mode="${L}" class="${d.mode === L ? 'on' : ''}"><span class="flag">${FLAG[L]}</span>${LANG_NAMES[L]}</button>`).join('')}
          <button data-mode="mix" class="${d.mode === 'mix' ? 'on' : ''}"><span class="flag mixf">${FLAG.nl}${FLAG.pl}${FLAG.en}</span>Mix</button>
        </div>
        <p class="note">Mix switches language every round (NL → PL → EN).</p>
        <h3>Speech speed</h3>
        <div class="seg rate-seg">
          ${[[0.75, 'Slow'], [0.9, 'Normal'], [1.0, 'Fast']].map(([r, n]) => `<button data-rate="${r}" class="${d.rate === r ? 'on' : ''}">${n}</button>`).join('')}
        </div>
        <h3>Sound effects</h3>
        <div class="seg sfx-seg"><button data-sfx="1" class="${d.sfx ? 'on' : ''}">On</button><button data-sfx="0" class="${!d.sfx ? 'on' : ''}">Off</button></div>
        <h3>Voices on this phone</h3>
        ${LANGS.map(voiceRow).join('')}
        <p class="note">No voice? Android: Settings → Text-to-speech → Google → Install voice data (Dutch, Polish).
          iPhone: Settings → Accessibility → Spoken Content → Voices → download Dutch &amp; Polish (Enhanced).</p>
        <h3>Progress</h3>
        <div class="stars-line">${ICON.star}<b>${d.stars}</b> stars collected</div>
        <table class="prog"><tr><th>Game</th><th>Level</th><th>Rounds</th><th>First try</th></tr>${rows}</table>
        <div class="words"><span>Words heard (vehicles + animals):</span>${words}</div>
        <button class="btn danger reset">Reset progress</button>
      </div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); renderHome(); };
    ov.querySelector('.close').onclick = close;
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    ov.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      d.mode = b.dataset.mode; Store.save(); beginRound();
      ov.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
      Speech.say(P.hello[d.mode === 'mix' ? 'nl' : d.mode], d.mode === 'mix' ? 'nl' : d.mode);
    });
    ov.querySelectorAll('[data-rate]').forEach(b => b.onclick = () => {
      d.rate = parseFloat(b.dataset.rate); Speech.rate = d.rate; Store.save();
      ov.querySelectorAll('[data-rate]').forEach(x => x.classList.toggle('on', x === b));
      Speech.say(P.hello[curLang], curLang);
    });
    ov.querySelectorAll('[data-sfx]').forEach(b => b.onclick = () => {
      d.sfx = b.dataset.sfx === '1'; Sound.enabled = d.sfx; Store.save();
      ov.querySelectorAll('[data-sfx]').forEach(x => x.classList.toggle('on', x === b));
      Sound.correct();
    });
    ov.querySelectorAll('[data-test]').forEach(b => b.onclick = () => {
      const L = b.dataset.test;
      Speech.say(`${P.hello[L]} ${cap(W.the('tractor', L))}!`, L);
    });
    ov.querySelector('.reset').onclick = () => {
      if (confirm('Reset all progress and stars?')) { Store.reset(); close(); }
    };
  }

  /* ---------------- start screen (unlocks audio on iOS/Android) ---------------- */
  function showStart() {
    const d = Store.d;
    const ov = h('div', 'start', `
      <div class="start-art">${Art.svg('bus', null, { cls: 'anim' })}</div>
      <button class="start-btn" aria-label="Start">${ICON.play}</button>
      <div class="start-name">Malik Jakub</div>
      <div class="start-lang ${d.setup ? 'small' : ''}">
        ${d.setup ? '' : '<div class="start-q">Taal · Język · Language</div>'}
        <div class="seg">
          ${LANGS.map(L => `<button data-mode="${L}" class="${d.mode === L ? 'on' : ''}"><span class="flag">${FLAG[L]}</span></button>`).join('')}
          <button data-mode="mix" class="${d.mode === 'mix' ? 'on' : ''}">Mix</button>
        </div>
      </div>`);
    document.body.appendChild(ov);
    ov.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
      Sound.init();
      d.mode = b.dataset.mode; Store.save(); beginRound();
      ov.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
      const L = d.mode === 'mix' ? 'nl' : d.mode;
      Speech.say(P.hello[L], L);
    });
    ov.querySelector('.start-btn').addEventListener('click', () => {
      Sound.init();
      Sound.vehicle('bus');
      d.setup = true; Store.save();
      beginRound();
      Speech.say(P.hello[curLang], curLang);
      renderHome();
      ov.classList.add('out');
      setTimeout(() => ov.remove(), 400);
    });
  }

  function boot() {
    root = document.getElementById('app');
    homeEl = h('div', 'screen home');
    root.appendChild(homeEl);
    renderHome();
    showStart();
    window.addEventListener('popstate', () => { if (current) closeGame(true); });
    // keep audio alive when the app comes back to the foreground
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) Speech.stop();
      else Sound.init();
    });
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }
  document.addEventListener('DOMContentLoaded', boot);

  return { register, fitGrid, burst };
})();
