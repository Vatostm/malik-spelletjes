/* Chubi piano: eight keys that sing "chubi", "gaga" or "nuo" in tune. Free playing always works.
   The twinkling key plays a real song: level 1 a short bit, level 2 a whole line, level 3 a longer song. */
(() => {
  const T = Phoebe.text('phoebepiano', {
    nl: { hi: 'Speel op de piano!', follow: 'Volg de sterretjes!', done: ['Wat een mooi liedje!', 'Bravo! Wat speel jij mooi!'], who: { phoebe: 'Phoebe zingt!', gugu: 'Gugu Gaga zingt!', nuonuo: 'Nuonuo zingt!' } },
    pl: { hi: 'Zagraj na pianinie!', follow: 'Dotykaj gwiazdek!', done: ['Jaka ładna piosenka!', 'Brawo! Pięknie grasz!'], who: { phoebe: 'Phoebe śpiewa!', gugu: 'Gugu Gaga śpiewa!', nuonuo: 'Nuonuo śpiewa!' } },
    en: { hi: 'Play the piano!', follow: 'Follow the stars!', done: ['What a lovely song!', 'Bravo! You play so well!'], who: { phoebe: 'Phoebe is singing!', gugu: 'Gugu Gaga is singing!', nuonuo: 'Nuonuo is singing!' } }
  });
  GAME_TITLES.phoebepiano = { nl: 'Chubi-piano', pl: 'Pianino chubi', en: 'Chubi piano' };
  const SEMI = [0, 2, 4, 5, 7, 9, 11, 12];
  const COL = ['#ff4d6d', '#ff9f1c', '#ffd60a', '#80ed99', '#2ec4b6', '#4cc9f0', '#7b8cff', '#c77dff'];
  // old children's songs (public domain), as key numbers
  const SONGS = [
    [[1, 1, 5, 5, 6, 6, 5], [1, 2, 3, 1, 1, 2, 3, 1], [3, 2, 1, 2, 3, 3, 3]],
    [[1, 1, 5, 5, 6, 6, 5, 4, 4, 3, 3, 2, 2, 1], [1, 2, 3, 1, 1, 2, 3, 1, 3, 4, 5, 3, 4, 5], [3, 2, 1, 2, 3, 3, 3, 2, 2, 2, 3, 5, 5]],
    [[1, 1, 5, 5, 6, 6, 5, 4, 4, 3, 3, 2, 2, 1, 5, 5, 4, 4, 3, 3, 2, 5, 5, 4, 4, 3, 3, 2], [3, 3, 4, 5, 5, 4, 3, 2, 1, 1, 2, 3, 3, 2, 2, 3, 3, 4, 5, 5, 4, 3, 2, 1, 1, 2, 3, 2, 1, 1]]
  ];
  const VOICE = { gugu: 'gaga', nuonuo: 'no' };

  App.register({
    id: 'phoebepiano', color: '#ef5da8', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🎹'),
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      let who = 'phoebe', song = [], at = 0, wrongs = 0, singing = false, songDone = null, lastSong = null, over = null;
      ctx.stage.innerHTML = `<div class="ppi-wrap"><div class="ppi-band">${Fx.GIRLS.map(g => `<button type="button" data-id="${g}" class="${g === who ? 'on' : ''}" aria-label="${g === 'phoebe' ? 'Phoebe' : Friends.name(g)}">${Fx.girl(g)}</button>`).join('')}</div>
        <div class="ppi-bar"><i></i></div><div class="ppi-keys">${COL.map((c, i) => `<button type="button" data-k="${i + 1}" style="--c:${c}" aria-label="${i + 1}"><span>⭐</span></button>`).join('')}</div></div>`;
      const band = [...ctx.stage.querySelectorAll('.ppi-band button')], pad = ctx.stage.querySelector('.ppi-keys'), keys = [...pad.children], bar = ctx.stage.querySelector('.ppi-bar i');
      const mark = () => { keys.forEach((k, i) => k.classList.toggle('next', !singing && song[at] === i + 1)); bar.style.width = (song.length ? at / song.length * 100 : 0) + '%'; };
      function sing(k) {
        const st = SEMI[k - 1], rate = Math.pow(2, (st - 5) / 12);
        Sound.note(261.63 * Math.pow(2, st / 12), 0.5);
        if (who === 'phoebe') Sound.playExtra('phoebe:chubby_0', { rate, vol: 0.8, solo: true });
        else Friends.say(who, { clip: VOICE[who], rate });
        const b = keys[k - 1];
        Fx.replay(b, 'down'); Fx.replay(band.find(x => x.dataset.id === who), 'fx-hop');
        const r = b.getBoundingClientRect(), n = h('span', 'ppi-note', pick(['🎵', '🎶', '💗', '🍅']));
        n.style.left = r.left + r.width / 2 + 'px'; n.style.top = r.top + 'px'; document.body.appendChild(n); setTimeout(() => n.remove(), 1100);
      }
      function press(k) {
        if (singing) return;
        Speech.stop(); sing(k);
        if (!songDone) return;
        if (song[at] !== k) { wrongs++; return; }
        at++; mark();
        if (at === song.length) { const d = songDone; songDone = null; d(); }
      }
      // tap a key, or slide a finger over all of them
      const keyAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.ppi-keys button'); return b ? +b.dataset.k : null; };
      pad.addEventListener('pointerdown', e => { e.preventDefault(); over = keyAt(e); if (over) press(over); });
      pad.addEventListener('pointermove', e => { if (over === null) return; const k = keyAt(e); if (k && k !== over) { over = k; press(k); } });
      ctx.listen(window, 'pointerup', () => { over = null; });
      ctx.listen(window, 'pointercancel', () => { over = null; });
      keys.forEach((b, i) => b.addEventListener('click', e => { if (e.detail === 0) press(i + 1); }));
      band.forEach(b => Fx.onTap(b, () => {
        if (singing) return;
        who = b.dataset.id; band.forEach(x => x.classList.toggle('on', x === b)); Fx.replay(b, 'fx-hop');
        ctx.speak(T[ctx.L].who[who], 80, () => Fx.say(who, { short: true }));
      }));

      (async () => {
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const L = ctx.L;
          song = pick(SONGS[ctx.level - 1].filter(s => s !== lastSong)); lastSong = song; at = 0; wrongs = 0;
          const p = new Promise(res => { songDone = res; });
          mark();
          ctx.prompt(T[L].follow); ctx.onRepeat(() => ctx.speak(T[L].follow));
          if (r) ctx.speak(T[L].follow); else ctx.speak(T[L].hi, 150, T[L].follow);
          await p;
          await ctx.wait(700);
          // she sings his song back
          singing = true; mark(); bar.style.width = '100%';
          for (let i = 0; i < Math.min(song.length, 14); i++) { sing(song[i]); await ctx.wait(330); }
          await ctx.wait(400);
          band.forEach(b => b.classList.add('fx-dance'));
          const d = pick(T[L].done); ctx.prompt(d); Sound.fanfare();
          await ctx.speak(300, d, 100, () => Fx.say(who, { long: true }));
          band.forEach(b => b.classList.remove('fx-dance'));
          singing = false;
          await ctx.result(wrongs < 4);
          await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
