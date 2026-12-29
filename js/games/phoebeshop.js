/* Phoebe's shop: a customer comes in and wants something. Beep it over the counter, take the coins, bye bye!
   Level 1: one thing. Level 2: two things. Level 3: "I want three apples!" (counting) and as many coins. */
(() => {
  const T = Phoebe.text('phoebeshop', {
    nl: { hi: 'Welkom in de winkel van Phoebe!', pay: 'Nu betalen! Tik op de munt!', bye: 'Dank je wel! Tot ziens!', enough: 'Dat is genoeg!',
      want: { tomato: 'Ik wil een tomaat!', apple: 'Ik wil een appel!', banana: 'Ik wil een banaan!', carrot: 'Ik wil een wortel!', bread: 'Ik wil een brood!', cheese: 'Ik wil kaas!', icecream: 'Ik wil een ijsje!', cake: 'Ik wil een taart!' },
      many: { tomato: ['Ik wil twee tomaten!', 'Ik wil drie tomaten!', 'Ik wil vier tomaten!'], apple: ['Ik wil twee appels!', 'Ik wil drie appels!', 'Ik wil vier appels!'], banana: ['Ik wil twee bananen!', 'Ik wil drie bananen!', 'Ik wil vier bananen!'], carrot: ['Ik wil twee wortels!', 'Ik wil drie wortels!', 'Ik wil vier wortels!'] } },
    pl: { hi: 'Witamy w sklepie Phoebe!', pay: 'Teraz płacimy! Dotknij monety!', bye: 'Dziękuję! Do widzenia!', enough: 'Już wystarczy!',
      want: { tomato: 'Poproszę pomidora!', apple: 'Poproszę jabłko!', banana: 'Poproszę banana!', carrot: 'Poproszę marchewkę!', bread: 'Poproszę chleb!', cheese: 'Poproszę ser!', icecream: 'Poproszę loda!', cake: 'Poproszę tort!' },
      many: { tomato: ['Poproszę dwa pomidory!', 'Poproszę trzy pomidory!', 'Poproszę cztery pomidory!'], apple: ['Poproszę dwa jabłka!', 'Poproszę trzy jabłka!', 'Poproszę cztery jabłka!'], banana: ['Poproszę dwa banany!', 'Poproszę trzy banany!', 'Poproszę cztery banany!'], carrot: ['Poproszę dwie marchewki!', 'Poproszę trzy marchewki!', 'Poproszę cztery marchewki!'] } },
    en: { hi: 'Welcome to Phoebe’s shop!', pay: 'Time to pay! Tap the coin!', bye: 'Thank you! Bye bye!', enough: 'That is enough!',
      want: { tomato: 'I want a tomato!', apple: 'I want an apple!', banana: 'I want a banana!', carrot: 'I want a carrot!', bread: 'I want some bread!', cheese: 'I want some cheese!', icecream: 'I want an ice cream!', cake: 'I want a cake!' },
      many: { tomato: ['I want two tomatoes!', 'I want three tomatoes!', 'I want four tomatoes!'], apple: ['I want two apples!', 'I want three apples!', 'I want four apples!'], banana: ['I want two bananas!', 'I want three bananas!', 'I want four bananas!'], carrot: ['I want two carrots!', 'I want three carrots!', 'I want four carrots!'] } }
  });
  GAME_TITLES.phoebeshop = { nl: 'Phoebes winkel', pl: 'Sklep Phoebe', en: 'Phoebe’s shop' };
  const E = { tomato: '🍅', apple: '🍎', banana: '🍌', carrot: '🥕', bread: '🍞', cheese: '🧀', icecream: '🍦', cake: '🎂' };
  const WHO = ['gugu', 'nuonuo', '🐶', '🐱', '🐷', '🐰', '🐻', '🐸'];
  const body = w => (w.length > 2 ? Fx.girl(w) : `<span class="pxt-emo">${w}</span>`);

  App.register({
    id: 'phoebeshop', color: '#f2a516', maxLevel: 3,
    icon: () => Phoebe.tile('plain', '🛒'),
    start(ctx) {
      Phoebe.preload(); Friends.preload();
      ctx.stage.innerHTML = `<div class="pxs-scene"><div class="pxs-awning"></div><div class="pxs-play"><button type="button" class="pxs-ph" aria-label="Phoebe">${Fx.girl('phoebe')}</button><div class="pxs-bubble"></div><button type="button" class="pxs-cus"></button></div>
        <div class="pxs-counter"><div class="pxs-belt"></div><b class="pxs-reg">🛍️</b></div><div class="pxs-tray"></div></div>`;
      const q = s => ctx.stage.querySelector(s), ph = q('.pxs-ph'), cus = q('.pxs-cus'), bubble = q('.pxs-bubble'), belt = q('.pxs-belt'), tray = q('.pxs-tray');
      let who = null;
      const hello = opt => (who && who.length > 2 ? Friends.say(who, opt || { short: true }) : (Sound.giggle(), 0.6));
      Fx.onTap(ph, () => { Fx.replay(ph, 'fx-hop'); Phoebe.say({ short: true }); });
      Fx.onTap(cus, () => { Fx.replay(cus, 'fx-hop'); hello(); });
      const beep = () => Sound.note(1175, 0.12);

      const pickThings = lvl => new Promise(done => {
        const L = ctx.L; let list, lines, wrongs = 0;
        if (lvl === 3) { const k = pick(Object.keys(T.nl.many)), n = randInt(2, 4); list = Array(n).fill(k); lines = [T[L].many[k][n - 2]]; }
        else { list = sample(Object.keys(E), lvl); lines = list.map(k => T[L].want[k]); }
        const total = list.length; let got = 0;
        bubble.innerHTML = list.map(k => `<span data-k="${k}">${E[k]}</span>`).join(''); bubble.classList.add('on');
        const again = () => ctx.speak(...lines); ctx.prompt(lines.join(' ')); ctx.onRepeat(again); again();
        const kinds = shuffle([...new Set(list), ...sample(Object.keys(E).filter(k => !list.includes(k)), lvl === 1 ? 2 : 3)]).slice(0, 5);
        [...new Set(list)].forEach(k => { if (!kinds.includes(k)) kinds[0] = k; });
        belt.innerHTML = ''; tray.innerHTML = '';
        kinds.forEach(k => {
          const b = h('button', 'pxs-item', E[k]); b.type = 'button'; b.dataset.k = k; tray.appendChild(b);
          Fx.onTap(b, async () => {
            if (got >= total) return;
            const i = list.indexOf(k);
            if (i < 0) { wrongs++; Fx.replay(b, 'fx-no'); Sound.wrong(); if (wrongs >= 2) tray.querySelector(`[data-k=${list[0]}]`).classList.add('hint'); again(); return; }
            list.splice(i, 1); got++; b.classList.remove('hint'); Fx.replay(b, 'fx-hop'); beep();
            belt.insertAdjacentHTML('beforeend', `<i>${E[k]}</i>`);
            bubble.querySelector(`[data-k=${k}]:not(.ok)`).classList.add('ok');
            const said = ctx.speak(120, cap(NUMBERS[L][got - 1]) + '!');
            if (got === total) { await said; if (lvl === 3) await ctx.speak(T[L].enough); done(wrongs === 0); }
          });
        });
      });
      const pay = n => new Promise(done => {
        const L = ctx.L; let k = 0; tray.innerHTML = '';
        ctx.prompt(T[L].pay); ctx.onRepeat(() => ctx.speak(T[L].pay)); ctx.speak(T[L].pay);
        for (let i = 0; i < n; i++) {
          const b = h('button', 'pxs-coin', '🪙'); b.type = 'button'; b.style.animationDelay = i * 0.1 + 's'; tray.appendChild(b);
          Fx.onTap(b, async () => {
            if (b.classList.contains('pxs-paid')) return;
            b.classList.add('pxs-paid'); k++; Sound.ding(k + 4); Fx.replay(q('.pxs-reg'), 'fx-hop');
            const last = k === n;
            await ctx.speak(100, cap(NUMBERS[L][k - 1]) + '!'); if (last) done();
          });
        }
      });
      (async () => {
        ctx.prompt(T[ctx.L].hi); await ctx.speak(T[ctx.L].hi, () => Phoebe.say({ short: true }));
        let prev = null;
        for (let r = 0; ; r++) {
          if (r) ctx.newRound();
          const lvl = ctx.level; let ok = true;
          for (let c = 0; c < 2; c++) {
            const L = ctx.L;
            who = pick(WHO.filter(x => x !== prev)); prev = who;
            belt.innerHTML = ''; tray.innerHTML = ''; ctx.prompt('');
            cus.innerHTML = body(who); cus.className = 'pxs-cus pxs-come'; Sound.ding(7);
            await ctx.wait(750); await ctx.speak(() => hello());
            ok = (await pickThings(lvl)) && ok;
            bubble.classList.remove('on');
            await pay(lvl === 1 ? 1 : lvl === 2 ? 2 : belt.childElementCount);
            tray.innerHTML = ''; belt.innerHTML = ''; ctx.burst(cus, 12); cus.classList.add('fx-dance'); ctx.prompt(T[L].bye);
            cus.insertAdjacentHTML('beforeend', '<b class="pxs-bag">🛍️</b>');
            await ctx.speak(T[L].bye, () => hello({ long: true }));
            cus.className = 'pxs-cus pxs-leave'; await ctx.wait(700);
          }
          await ctx.speak(() => Phoebe.say({ long: true }));
          await ctx.result(ok); await Phoebe.reward(ctx);
        }
      })();
    }
  });
})();
