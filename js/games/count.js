/* 4. Counting — tap each vehicle to count it (one-to-one counting).
      From level 3 he is also asked "How many?" afterwards (understanding that the last number = the amount). */
App.register({
  id: 'count',
  color: '#2bb673',
  maxLevel: 4,
  icon: () => `<div class="icon-num">123</div>`,
  start(ctx) {
    const RANGE = { 1: [2, 3], 2: [2, 5], 3: [3, 7], 4: [4, 10] };
    const TYPES = ['car', 'bus', 'tractor', 'truck', 'plane', 'boat', 'helicopter', 'train', 'excavator', 'firetruck', 'cow', 'duck', 'chicken', 'pig', 'sheep'];
    let lastN = 0;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const [lo, hi] = RANGE[lvl];
      let n = randInt(lo, hi);
      if (n === lastN) n = randInt(lo, hi);
      lastN = n;
      const type = pick(Rewards.pool(TYPES, 4));

      const top = h('div', 'count-top', `<div class="count-num">0</div>`);
      const field = h('div', 'choices count-field');
      ctx.stage.append(top, field);
      const numEl = top.querySelector('.count-num');
      let counted = 0, finished = false;

      const intro = `${P.letsCount[L]} ${P.tapEach[L]}`;
      ctx.prompt(intro);
      ctx.onRepeat(() => ctx.speak(intro));

      for (let i = 0; i < n; i++) {
        const c = h('button', 'card count-item', Art.svg(type));
        c.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (finished) return;
          if (c.classList.contains('counted')) {
            c.classList.remove('wrong'); void c.offsetWidth; c.classList.add('wrong');
            return;
          }
          counted++;
          c.classList.add('counted');
          c.appendChild(h('div', 'badge', String(counted)));
          numEl.textContent = counted;
          numEl.classList.remove('pop'); void numEl.offsetWidth; numEl.classList.add('pop');
          Sound.pop(counted);
          ctx.speak(cap(NUMBERS[L][counted - 1]));
          if (counted === n) { finished = true; done(); }
        });
        field.appendChild(c);
      }
      ctx.fitGrid(field, n);
      ctx.speak(P.letsCount[L]);

      async function done() {
        ctx.onRepeat(null);
        await ctx.wait(900);
        Sound.correct();
        ctx.burst(numEl, 12);
        ctx.heard(type);
        await ctx.speak(`${cap(NUMBERS[L][n - 1])}! ${P.goodCount[L]}`);

        let firstTry = true;
        if (lvl >= 3) {
          // "How many?" question
          await ctx.wait(300);
          ctx.stage.innerHTML = '';
          const shown = h('div', 'count-show');
          shown.innerHTML = Array.from({ length: n }, () => Art.svg(type)).join('');
          ctx.stage.appendChild(shown);
          const cand = [n - 2, n - 1, n + 1, n + 2].filter(x => x >= 1 && x <= 10);
          const opts = shuffle([n, ...sample(cand, 2)]);
          const q = P.howMany[L];
          ctx.prompt(q);
          ctx.onRepeat(() => ctx.speak(q));
          const res = ctx.choices({
            container: ctx.stage,
            options: opts,
            aspect: 1.25,
            cardClass: 'numcard',
            render: x => `<div class="digit">${x}</div><div class="dots">${'<i></i>'.repeat(x)}</div>`,
            isCorrect: x => x === n,
            onWrong: x => ctx.speak(cap(NUMBERS[L][x - 1]) + '?', P.tryAgain[L])
          });
          ctx.speak(q);
          const r = await res;
          ctx.onRepeat(null);
          firstTry = r.firstTry;
          await ctx.speak(`${ctx.praise()} ${cap(NUMBERS[L][n - 1])}!`);
        }
        await ctx.result(firstTry);
        await ctx.wait(300);
        round();
      }
    }
    round();
  }
});
