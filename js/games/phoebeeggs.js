/* Surprise eggs: tap the egg until it cracks, something jumps out and goes into his collection (24 things).
   Level 1: any egg. Level 2: "Open the red egg!" Level 3: four eggs and stronger shells.
   Surprise = the collection, also used by the daily present on the home screen (Gift). */
const Surprise = (() => {
  const EMOJI = { unicorn: '🦄', crown: '👑', castle: '🏰', rainbow: '🌈' };
  const all = () => [...ALL_VEHICLES, ...ALL_ANIMALS, ...Object.keys(EMOJI)];
  const got = () => { Phoebe.tomatoes(); const p = Store.d.phoebe; if (!p.eggs) p.eggs = []; return p.eggs; };
  const art = id => (EMOJI[id] ? `<span class="pxe-emo">${EMOJI[id]}</span>` : Art.svg(id));
  const name = (id, L) => (EMOJI[id] ? Phoebe.words[L].room[id] : cap(W.the(id, L)) + '!');
  // mostly something he doesn't have yet
  function draw() {
    const have = got(), fresh = all().filter(x => !have.includes(x));
    const id = pick(fresh.length && (!have.length || Math.random() < 0.8) ? fresh : have), isNew = !have.includes(id);
    if (isNew) { have.push(id); Store.save(); }
    return { id, isNew };
  }
  const sound = id => (EMOJI[id] ? (Sound.sparkle(), 0.5) : Math.min(Sound.vehicle(id), 1.8));
  function open(L) {
    const have = got();
    const ov = h('div', 'book pxe-book', `<div class="book-panel"><div class="book-head"><div class="book-title">🥚<span>${have.length} / ${all().length}</span></div><button class="tb-btn book-close" aria-label="✕">✕</button></div>
      <div class="book-grid">${all().map(id => `<button class="stk ${have.includes(id) ? 'got' : 'locked'}" data-id="${id}">${have.includes(id) ? art(id) : '<i>🥚</i><b>?</b>'}</button>`).join('')}</div></div>`);
    document.body.appendChild(ov);
    ov.querySelector('.book-close').onclick = () => { Speech.stop(); ov.remove(); };
    ov.querySelectorAll('.stk').forEach(b => b.addEventListener('click', () => {
      Fx.replay(b, 'fx-hop');
      if (b.classList.contains('locked')) { Sound.tap(); return; }
      sound(b.dataset.id); Speech.say(name(b.dataset.id, L), L);
    }));
    return ov;
  }
  return { all, got, art, name, draw, sound, open };
})();

(() => {
  const T = Phoebe.text('phoebeeggs', {
    nl: { hi: 'Kies een ei! Wat zit erin?', tap: 'Tik tik tik!', again: 'Nog een keer tikken!', isNew: 'Die is nieuw!', open: { red: 'Open het rode ei!', yellow: 'Open het gele ei!', green: 'Open het groene ei!', blue: 'Open het blauwe ei!', purple: 'Open het paarse ei!', pink: 'Open het roze ei!' }, gift: 'Een cadeautje van Phoebe!', tomorrow: 'Morgen weer een cadeautje!' },
    pl: { hi: 'Wybierz jajko! Co jest w środku?', tap: 'Stuk, stuk, stuk!', again: 'Stuknij jeszcze raz!', isNew: 'To coś nowego!', open: { red: 'Otwórz czerwone jajko!', yellow: 'Otwórz żółte jajko!', green: 'Otwórz zielone jajko!', blue: 'Otwórz niebieskie jajko!', purple: 'Otwórz fioletowe jajko!', pink: 'Otwórz różowe jajko!' }, gift: 'Prezent od Phoebe!', tomorrow: 'Jutro znowu będzie prezent!' },
    en: { hi: 'Choose an egg! What is inside?', tap: 'Tap tap tap!', again: 'Tap it again!', isNew: 'That one is new!', open: { red: 'Open the red egg!', yellow: 'Open the yellow egg!', green: 'Open the green egg!', blue: 'Open the blue egg!', purple: 'Open the purple egg!', pink: 'Open the pink egg!' }, gift: 'A present from Phoebe!', tomorrow: 'Another present tomorrow!' }
  });
  GAME_TITLES.phoebeeggs = { nl: 'Verrassings-eieren', pl: 'Jajka z niespodzianką', en: 'Surprise eggs' };
  const COLS = Object.keys(T.nl.open);
  const O = 'stroke="#22303f" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const TOP = 'M12 90C12 44 40 8 75 8s63 36 63 82l-21-14-21 16-21-16-21 16-21-16z', BOT = 'M12 90l21-14 21 16 21-16 21 16 21-16 21 14c0 52-28 88-63 88S12 142 12 90z';
  const egg = c => `<svg viewBox="0 0 150 186"><g class="pxe-bot"><path d="${BOT}" fill="${c}" ${O}/><circle cx="52" cy="134" r="11" fill="#fff8"/><circle cx="98" cy="120" r="14" fill="#fff8"/></g>
    <g class="pxe-top"><path d="${TOP}" fill="${c}" ${O}/><circle cx="58" cy="48" r="13" fill="#fff8"/><circle cx="96" cy="60" r="9" fill="#fff8"/></g>
    <path class="pxe-c1" d="M75 30l-12 24 16 12-10 22" fill="none" ${O}/><path class="pxe-c2" d="M38 74l18 16-10 22M112 70l-14 20 14 18" fill="none" ${O}/><path class="pxe-c3" d="M70 100l14 16-12 22M30 110l16 16M104 128l12 16" fill="none" ${O}/></svg>`;

  App.register({
    id: 'phoebeeggs', color: '#ff8a5b', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🥚'),
    start(ctx) {
      Phoebe.preload();
      ctx.stage.innerHTML = `<div class="pxe-scene"><button type="button" class="pxe-shelf"></button><button type="button" class="pxe-ph" aria-label="Phoebe">${Fx.girl('phoebe')}</button><div class="pxe-row"></div><div class="pxe-out"></div></div>`;
      const q = s => ctx.stage.querySelector(s), ph = q('.pxe-ph'), row = q('.pxe-row'), out = q('.pxe-out'), shelf = q('.pxe-shelf');
      const count = () => { shelf.innerHTML = `🥚 <b>${Surprise.got().length}</b>/${Surprise.all().length}`; };
      Fx.onTap(ph, () => { Fx.replay(ph, 'fx-hop'); Phoebe.say({ short: true }); });
      let book = null;
      shelf.addEventListener('click', () => { if (book) book.remove(); Sound.pop(3); book = Surprise.open(ctx.L); });
      ctx.cleanup(() => book && book.remove());

      const round = lvl => new Promise(done => {
        const L = ctx.L, cols = sample(COLS, lvl === 3 ? 4 : 3), want = lvl === 1 ? null : pick(cols), need = lvl === 3 ? 5 : 4;
        let chosen = null, k = 0, wrongs = 0;
        const line = want ? T[L].open[want] : T[L].hi;
        ctx.prompt(line); ctx.onRepeat(() => ctx.speak(chosen ? T[L].tap : line)); ctx.speak(line);
        out.innerHTML = ''; row.innerHTML = ''; row.classList.remove('pxe-gone');
        cols.forEach((c, i) => {
          const b = h('button', 'pxe-egg', egg(COLORS[c].hex)); b.type = 'button'; b.dataset.c = c; b.style.animationDelay = i * 0.12 + 's'; row.appendChild(b);
          Fx.onTap(b, async () => {
            if (chosen && b !== chosen || k >= need) return;
            if (want && c !== want) { wrongs++; Fx.replay(b, 'fx-no'); Sound.wrong(); if (wrongs >= 2) row.querySelector(`[data-c=${want}]`).classList.add('hint'); ctx.speak(line); return; }
            if (!chosen) { chosen = b; b.classList.remove('hint'); row.querySelectorAll('.pxe-egg').forEach(x => x !== b && x.classList.add('pxe-off')); b.classList.add('pxe-big'); ctx.prompt(T[L].tap); ctx.speak(T[L].tap); }
            k++; Fx.replay(b, 'pxe-knock'); Sound.snap(); b.dataset.k = Math.ceil(k / need * 4);
            if (k < need) return;
            await ctx.wait(250);
            const it = Surprise.draw();
            b.classList.add('pxe-open'); Sound.fanfare(); ctx.burst(b, 18);
            out.innerHTML = `<div class="pxe-item">${Surprise.art(it.id)}${it.isNew ? '<b>⭐</b>' : ''}</div>`;
            ph.classList.add('fx-dance'); ctx.prompt(Surprise.name(it.id, L));
            await ctx.wait(500);
            await ctx.speak(Surprise.name(it.id, L), () => Surprise.sound(it.id), 100, ...(it.isNew ? [T[L].isNew] : []));
            count(); Fx.replay(shelf, 'fx-hop');
            await ctx.speak(() => Phoebe.say({ long: true }));
            await ctx.wait(500); ph.classList.remove('fx-dance'); done(wrongs === 0);
          });
        });
      });
      (async () => {
        count();
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const ok = await round(ctx.level);
          await ctx.result(ok); await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();

/* Every day one present from Phoebe on the home screen: 3 taps, a surprise for the collection and 2 tomatoes. */
const Gift = (() => {
  const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
  function home(host, L) {
    Phoebe.tomatoes();
    if (Store.d.phoebe.gift === today()) return;
    const T = Phoebe.TEXT.phoebeeggs[L];
    const b = h('button', 'gift-btn', `${Fx.girl('phoebe')}<b>🎁</b>`); b.type = 'button'; b.setAttribute('aria-label', T.gift);
    host.appendChild(b);
    b.addEventListener('click', () => { Sound.init(); Sound.pop(4); b.remove(); open(T, L); });
  }
  function open(T, L) {
    Phoebe.preload();
    let k = 0, busy = false;
    const ov = h('div', 'gift-ov', `<div class="gift-txt">${T.gift}</div><div class="gift-row">${Fx.girl('phoebe', 'hat')}<button type="button" class="gift-box" aria-label="🎁">🎁</button></div>`);
    document.body.appendChild(ov);
    Speech.say(T.gift, L);
    const box = ov.querySelector('.gift-box'), girl = ov.querySelector('.fx-girl');
    Fx.onTap(box, async () => {
      if (busy) return;
      k++; Fx.replay(box, 'pxe-knock'); Sound.pop(k * 3);
      if (k < 3) return;
      busy = true;
      const it = Surprise.draw();
      Store.d.phoebe.gift = today(); Store.d.phoebe.tom += 2; Store.save();
      Sound.fanfare(); App.burst(box, 24); girl.classList.add('fx-dance');
      box.classList.add('gift-item'); box.innerHTML = `${Surprise.art(it.id)}<b>+2 🍅</b>`;
      ov.querySelector('.gift-txt').textContent = Surprise.name(it.id, L);
      const nap = ms => new Promise(r => setTimeout(r, ms));
      await nap(700); await Speech.say(Surprise.name(it.id, L), L);
      if (ov.isConnected) await nap(Surprise.sound(it.id) * 1000 + 150);
      if (ov.isConnected) await nap(Phoebe.say({ long: true }) * 1000);
      if (ov.isConnected) await Speech.say(T.tomorrow, L);
      ov.classList.add('gift-bye'); setTimeout(() => ov.remove(), 400);
    });
  }
  return { home };
})();
