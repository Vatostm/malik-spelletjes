/* Sinterklaas / Mikołajki — put out your shoe: a carrot (level 1) or count cookies into it (level 2–3),
   sleep, and in the morning there is a present in the shoe. */
App.register({
  id: 'sint',
  color: '#c1121f',
  maxLevel: 3,
  icon: () => `<div class="icon-sint">${Art2.item('shoe')}<span>${Art2.item('present', '#ffd60a')}</span></div>`,
  start(ctx) {
    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const scene = h('div', 'si-scene', `
        <div class="si-fire"><svg viewBox="0 0 200 150"><g stroke="#22303f" stroke-width="4" stroke-linejoin="round">
          <rect x="10" y="20" width="180" height="128" fill="#b5523b"/>
          <path d="M10 50 H190 M10 80 H190 M10 110 H190 M60 20 V50 M140 20 V50 M30 50 V80 M100 50 V80 M170 50 V80 M60 80 V110 M140 80 V110" stroke="#8e3b29" stroke-width="3"/>
          <rect x="2" y="8" width="196" height="16" rx="4" fill="#6b4226"/>
          <path d="M50 148 V92 Q100 54 150 92 V148 Z" fill="#2b1d16"/>
          <path class="flame" d="M80 146 Q76 116 92 104 Q90 120 100 126 Q100 100 116 90 Q112 116 124 146 Z" fill="#ff9f1c"/>
          <path class="flame f2" d="M92 146 Q92 126 102 118 Q104 132 112 136 Q114 140 110 146 Z" fill="#ffd60a"/>
        </g></svg></div>
        <div class="si-shoe">${Art2.item('shoe')}<div class="si-in"></div></div>
        <div class="si-tray"></div>
        <div class="si-night"><span class="si-moon">${Art2.item('moon')}</span><span class="si-pom">${Art2.pompom({ mood: 'sleep' })}</span><b>z z z</b></div>`);
      ctx.stage.appendChild(scene);
      const shoe = scene.querySelector('.si-shoe'), inEl = scene.querySelector('.si-in'), tray = scene.querySelector('.si-tray');
      const night = scene.querySelector('.si-night');
      let wrongs = 0;

      const flyIn = (el, art) => {
        const a = el.getBoundingClientRect(), b = shoe.getBoundingClientRect();
        const g = h('div', 'si-fly', art);
        Object.assign(g.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
        document.body.appendChild(g);
        ctx.cleanup(() => g.remove());
        g.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width * 0.42 - a.left - a.width / 2}px, ${b.top + b.height * 0.25 - a.top - a.height / 2}px) scale(.55)` }], { duration: 450, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
          g.remove();
          const s = h('span', 'si-item', art);
          inEl.appendChild(s);
        };
      };

      if (lvl === 1) {
        ctx.prompt(P.sintHi[L]);
        ctx.onRepeat(() => ctx.speak(P.sintHi[L]));
        ctx.speak(P.sintHi[L]);
        await new Promise(resolve => {
          ['carrot', pick(['fish', 'bone', 'apple'])].sort(() => Math.random() - 0.5).forEach(f => {
            const b = h('button', 'si-food card', Art.food(f));
            b.addEventListener('pointerdown', e => {
              e.preventDefault();
              if (f === 'carrot') { flyIn(b, Art.food('carrot')); b.style.visibility = 'hidden'; Sound.snap(); ctx.speak(`${ctx.praise()} ${cap(FOODS.carrot.word[L])}!`); setTimeout(resolve, 900); return; }
              wrongs++; Sound.wrong();
              b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
              ctx.speak(cap(FOODS[f].word[L]) + '?', 150, P.sintHi[L]);
            });
            tray.appendChild(b);
          });
        });
      } else {
        const n = lvl === 2 ? randInt(2, 3) : randInt(3, 5);
        const q = P.cookiesIn[L](n);
        ctx.prompt(q);
        ctx.onRepeat(() => ctx.speak(q));
        ctx.speak(q);
        let c = 0;
        await new Promise(resolve => {
          for (let i = 0; i < n + 2; i++) {
            const b = h('button', 'si-cookie', Art2.item('cookie'));
            b.addEventListener('pointerdown', e => {
              e.preventDefault();
              if (c >= n || b.style.visibility === 'hidden') return;
              c++;
              flyIn(b, Art2.item('cookie'));
              b.style.visibility = 'hidden';
              Sound.pop(c);
              ctx.speak(cap(NUMBERS[L][c - 1]) + '!');
              if (c === n) setTimeout(resolve, 800);
            });
            tray.appendChild(b);
          }
        });
        await ctx.speak(`${cap(NUMBERS[L][n - 1])}! ${ctx.praise()}`);
      }

      // night ... morning
      tray.innerHTML = '';
      ctx.onRepeat(null);
      night.classList.add('on');
      ctx.prompt(P.night[L]);
      await ctx.speak(P.night[L]);
      await ctx.wait(1800);
      night.classList.remove('on');
      inEl.innerHTML = '';
      const prize = pick(Rewards.pool(ALL_VEHICLES.concat(ALL_ANIMALS), 4));
      const gift = h('button', 'si-gift hint', Art2.item('present', pick(['#1e6fe5', '#ffb703', '#2a9d3f', '#8e44ad'])));
      shoe.appendChild(gift);
      Sound.ding(7);
      ctx.prompt(P.morning[L]);
      ctx.speak(P.morning[L]);
      await new Promise(resolve => gift.addEventListener('pointerdown', e => { e.preventDefault(); resolve(); }, { once: true }));
      gift.classList.remove('hint');
      gift.innerHTML = `<div class="gift-pop">${Art.svg(prize)}</div>`;
      Sound.fanfare();
      ctx.burst(gift, 16);
      ctx.heard(prize);
      await ctx.speak(() => Math.min(Sound.vehicle(prize), 1.3), cap(W.the(prize, L)) + '!', P.sintDone[L]);
      await ctx.result(wrongs === 0);
      await ctx.wait(500);
      round();
    }
    round();
  }
});
