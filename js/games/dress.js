/* Get dressed — what does Pompom wear in this weather? Cold: hat, scarf, mittens. Warm: sunglasses, cap. Rain: boots, umbrella.
   Weather words + clothes words + thinking about cause and effect. */
App.register({
  id: 'dress',
  color: '#b5179e',
  maxLevel: 3,
  icon: () => Art2.pompom({ wear: ['hat', 'scarf'] }),
  start(ctx) {
    const WEATHER_BY = { 1: ['cold', 'warm'], 2: ['cold', 'warm', 'rain'], 3: ['cold', 'warm', 'rain'] };
    let last = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const w = pick(WEATHER_BY[lvl].filter(x => x !== last));
      last = w;
      const need = WEATHERS[w].items.slice(0, lvl >= 3 ? 3 : 2);
      const others = Object.keys(CLOTHES).filter(c => !WEATHERS[w].items.includes(c));
      const opts = shuffle([...need, ...sample(others, lvl === 1 ? 1 : 2)]);

      const scene = h('div', 'dr2-scene dr2-' + w, `
        <div class="dr2-sky">${Art2.weather(w)}</div>
        <div class="dr2-pom"></div>
        <div class="dr2-tray"></div>`);
      ctx.stage.appendChild(scene);
      const pomEl = scene.querySelector('.dr2-pom'), tray = scene.querySelector('.dr2-tray');
      const worn = [];
      const drawPom = mood => { pomEl.innerHTML = Art2.pompom({ wear: worn, mood: mood || (worn.length ? 'happy' : (w === 'cold' ? 'sad' : 'wow')) }); };
      drawPom();
      if (w === 'cold' || w === 'rain') {
        const fx = h('div', 'dr2-fx ' + w);
        fx.innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="left:${(i * 41) % 100}%;animation-delay:-${(i * 0.37) % 3}s"></i>`).join('');
        scene.appendChild(fx);
      }

      const q = P.whatWear[L];
      ctx.prompt(`${WEATHERS[w].say[L]} ${q}`);
      ctx.onRepeat(() => ctx.speak(WEATHERS[w].say[L], q));
      ctx.speak(WEATHERS[w].say[L], 200, q);

      let wrongs = 0, left = need.length, finish;
      const done = new Promise(r => { finish = r; });
      const tries = {};
      function choose(c, el) {
        if (el.classList.contains('done')) return true;
        if (need.includes(c)) {
          el.classList.add('done');
          worn.push(c);
          drawPom('happy');
          pomEl.classList.remove('boing'); void pomEl.offsetWidth; pomEl.classList.add('boing');
          Sound.snap();
          ctx.burst(pomEl, 8);
          left--;
          ctx.speak(`${ctx.praise()} ${cap(CLOTHES[c].the[L])}!`);
          if (left === 0) finish();
          return true;
        }
        wrongs++;
        tries[c] = (tries[c] || 0) + 1;
        Sound.wrong();
        el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong');
        ctx.speak(P.notNow[L](c));
        if (wrongs >= 2) tray.querySelectorAll('.dr2-item').forEach(x => { if (need.includes(x.dataset.c) && !x.classList.contains('done')) x.classList.add('hint'); });
        return false;
      }
      opts.forEach(c => {
        const el = h('button', 'dr2-item card', Art2.cloth(c));
        el.dataset.c = c;
        tray.appendChild(el);
        ctx.dragify(el, {
          onTap: () => choose(c, el),
          onDrop: (x, y) => ctx.inZone(pomEl, x, y) ? choose(c, el) : false,
          onOver: (x, y) => pomEl.classList.toggle('over', ctx.inZone(pomEl, x, y))
        });
      });

      await done;
      ctx.onRepeat(null);
      pomEl.classList.remove('over');
      tray.innerHTML = '';
      Sound.correct();
      pomEl.classList.add('walk-out');
      await ctx.speak(P.dressDone[L]);
      await ctx.result(wrongs === 0);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
