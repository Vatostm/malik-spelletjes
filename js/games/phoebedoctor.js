/* Doctor Phoebe: a friend has a boo-boo. Give what doctor Phoebe asks for: plaster, thermometer, stethoscope, ice, soup, a kiss.
   Level 1: two things to choose from. Level 2: three. Level 3: five things and one more step. */
(() => {
  const T = Phoebe.text('phoebedoctor', {
    nl: { hi: 'Au au! Wie is er ziek?', who: { gugu: 'Gugu Gaga is ziek!', nuonuo: 'Nuonuo is ziek!', bear: 'De beer is ziek!', dog: 'Het hondje is ziek!' }, better: 'Weer beter! Dank je wel, dokter!',
      ask: { plaster: 'Waar is de pleister?', temp: 'Waar is de thermometer?', heart: 'Luister naar het hartje!', ice: 'Waar is het ijs?', soup: 'Geef lekkere soep!', kiss: 'Geef een kusje!' }, did: { plaster: 'Pleister erop!', temp: 'Even meten!', heart: 'Boem boem, boem boem!', ice: 'Brr, lekker koud!', soup: 'Mmm, lekkere soep!', kiss: 'Een kusje erop!' } },
    pl: { hi: 'Au, au! Kto jest chory?', who: { gugu: 'Gugu Gaga jest chora!', nuonuo: 'Nuonuo jest chora!', bear: 'Miś jest chory!', dog: 'Piesek jest chory!' }, better: 'Już zdrowy! Dziękuję, pani doktor!',
      ask: { plaster: 'Gdzie jest plaster?', temp: 'Gdzie jest termometr?', heart: 'Posłuchaj serduszka!', ice: 'Gdzie jest lód?', soup: 'Daj pyszną zupę!', kiss: 'Daj buziaka!' }, did: { plaster: 'Naklejamy plaster!', temp: 'Mierzymy temperaturę!', heart: 'Bum bum, bum bum!', ice: 'Brr, ale zimne!', soup: 'Mmm, pyszna zupa!', kiss: 'Buziak na zdrowie!' } },
    en: { hi: 'Ouch! Who is not well?', who: { gugu: 'Gugu Gaga is not well!', nuonuo: 'Nuonuo is not well!', bear: 'The bear is not well!', dog: 'The little dog is not well!' }, better: 'All better! Thank you, doctor!',
      ask: { plaster: 'Where is the plaster?', temp: 'Where is the thermometer?', heart: 'Listen to the heart!', ice: 'Where is the ice?', soup: 'Give some yummy soup!', kiss: 'Give a little kiss!' }, did: { plaster: 'Plaster on!', temp: 'Let’s measure!', heart: 'Boom boom, boom boom!', ice: 'Brr, nice and cold!', soup: 'Mmm, yummy soup!', kiss: 'A little kiss!' } }
  });
  GAME_TITLES.phoebedoctor = { nl: 'Dokter Phoebe', pl: 'Doktor Phoebe', en: 'Doctor Phoebe' };
  const TOOL = { plaster: '🩹', temp: '🌡️', heart: '🩺', ice: '🧊', soup: '🍲', kiss: '💋' };
  const SICK = { gugu: ['blink', 'wink'], nuonuo: ['sleepy', 'wave'], bear: '🧸', dog: '🐶' };
  const body = (w, ok) => (Array.isArray(SICK[w]) ? Fx.girl(w, SICK[w][ok ? 1 : 0]) : `<span class="pxd-emo">${SICK[w]}</span>`);

  App.register({
    id: 'phoebedoctor', color: '#19b5a5', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🩺'),
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      ctx.stage.innerHTML = `<div class="pxd-scene"><div class="pxd-play"><button type="button" class="pxd-ph" aria-label="Phoebe">${Fx.girl('phoebe')}<b>➕</b></button><button type="button" class="pxd-pat"></button></div><div class="pxd-bed"></div><div class="pxd-tray"></div></div>`;
      const q = s => ctx.stage.querySelector(s), ph = q('.pxd-ph'), pat = q('.pxd-pat'), tray = q('.pxd-tray');
      Fx.onTap(ph, () => { Fx.replay(ph, 'fx-hop'); Phoebe.say({ short: true }); });
      let who = null;
      const cry = () => (Array.isArray(SICK[who]) ? Friends.say(who, who === 'nuonuo' ? { clip: 'wuwu' } : { short: true, rate: 0.8 }) : (Sound.giggle(), 0.6));
      Fx.onTap(pat, () => { Fx.replay(pat, 'fx-hop'); cry(); });
      const fx = (cls, e) => { const i = h('i', 'pxd-fx ' + cls, e); pat.appendChild(i); return i; };
      const beat = async n => { for (let i = 0; i < n; i++) { Sound.note(70, 0.16); await ctx.wait(190); Sound.note(58, 0.2); await ctx.wait(430); } };
      const DO = {
        async plaster() { pat.querySelectorAll('.pxd-ow').forEach(x => x.remove()); fx('pxd-stick', '🩹'); Sound.snap(); },
        async temp() { const i = fx('pxd-temp', '🌡️<u></u>'); for (let k = 0; k < 5; k++) { Sound.ding(k); await ctx.wait(260); } pat.classList.remove('pxd-hot'); i.remove(); },
        async heart() { const i = fx('pxd-heart', '❤️'); await beat(3); i.remove(); },
        async ice() { const i = fx('pxd-ice', '🧊'); Sound.sparkle(); await ctx.wait(900); pat.classList.remove('pxd-hot'); i.remove(); },
        async soup() { const i = fx('pxd-soup', '🥄'); for (let k = 0; k < 3; k++) { Sound.munch(); await ctx.wait(480); } i.remove(); },
        async kiss() { Fx.replay(ph, 'pxd-lean'); await ctx.wait(350); Phoebe.say({ short: true }); fx('pxd-kiss', '💋'); ctx.burst(pat, 10); }
      };
      const step = (tool, n) => new Promise(done => {
        const L = ctx.L; let wrongs = 0, off = false;
        const line = T[L].ask[tool]; ctx.prompt(line); ctx.onRepeat(() => ctx.speak(line)); ctx.speak(line);
        tray.innerHTML = '';
        shuffle([tool, ...sample(Object.keys(TOOL).filter(x => x !== tool), n - 1)]).forEach(id => {
          const b = h('button', 'pxd-tool', TOOL[id]); b.type = 'button'; b.dataset.id = id; tray.appendChild(b);
          Fx.onTap(b, async () => {
            if (off) return;
            if (id !== tool) { wrongs++; Fx.replay(b, 'fx-no'); Sound.wrong(); if (wrongs >= 2) tray.querySelector(`[data-id=${tool}]`).classList.add('hint'); ctx.speak(line); return; }
            off = true; b.classList.add('pxd-used'); Sound.correct(); Fx.replay(pat, 'fx-hop');
            const say = ctx.speak(T[L].did[tool]); await DO[tool](); await say; await ctx.wait(350);
            done(wrongs === 0);
          });
        });
      });
      let lastWho = null;
      (async () => {
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const L = ctx.L, lvl = ctx.level; let ok = true;
          who = pick(Object.keys(SICK).filter(x => x !== lastWho)); lastWho = who;
          pat.className = 'pxd-pat pxd-hot'; ph.classList.remove('fx-dance'); tray.innerHTML = '';
          pat.innerHTML = `${body(who, false)}<i class="pxd-ow"></i>`; pat.setAttribute('aria-label', who);
          ctx.onRepeat(null); ctx.prompt(T[L].who[who]);
          await ctx.speak(...(r ? [] : [T[L].hi, 100]), T[L].who[who], () => cry());
          const plan = ['plaster', ...sample(['temp', 'heart', 'ice', 'soup'], lvl === 3 ? 3 : 2), 'kiss'];
          for (const t of plan) ok = (await step(t, [2, 3, 5][lvl - 1])) && ok;
          tray.innerHTML = '';
          const g = pat.querySelector('.fx-girl'); if (g) g.outerHTML = body(who, true);
          pat.classList.add('fx-dance'); ph.classList.add('fx-dance'); Sound.fanfare(); ctx.burst(pat, 18);
          ctx.prompt(T[L].better); await ctx.speak(T[L].better, 100, () => (Array.isArray(SICK[who]) ? Friends.say(who, { long: true }) : Phoebe.say({ long: true })));
          await ctx.wait(500);
          await ctx.result(ok); await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
