/* Traffic light — red = stop & wait, green = go. Teaches colours, a simple rule and waiting (impulse control).
   Level 2: the car drives up on green, the light turns orange, then red. */
App.register({
  id: 'traffic',
  color: '#ff595e',
  maxLevel: 2,
  icon: () => `<div class="icon-tl"><i class="r"></i><i class="o"></i><i class="g"></i></div>`,
  start(ctx) {
    const TYPES = ['car', 'bus', 'truck', 'tractor', 'police', 'firetruck', 'excavator'];
    let lastType = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const lvl = ctx.level;
      const type = pick(Rewards.pool(TYPES, 3).filter(t => t !== lastType));
      lastType = type;

      const scene = h('div', 'tl-scene', `
        <div class="tl-road"><div class="tl-line"></div><div class="tl-stop"></div></div>
        <button class="tl-light"><i class="r"></i><i class="o"></i><i class="g"></i></button>
        <div class="tl-car">${Art.svg(type)}</div>`);
      ctx.stage.appendChild(scene);
      const light = scene.querySelector('.tl-light');
      const car = scene.querySelector('.tl-car');
      let state = 'red', wrongs = 0, gone = false, goResolve;
      const went = new Promise(r => { goResolve = r; });
      const setLight = s => { state = s; light.dataset.s = s; };

      light.addEventListener('pointerdown', e => {
        e.preventDefault();
        Sound.tap();
        ctx.speak(P[state][L]);
      });
      car.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (gone) return;
        if (state === 'green') {
          gone = true;
          car.classList.remove('hint');
          goResolve();
          return;
        }
        wrongs++;
        car.classList.remove('wrong'); void car.offsetWidth; car.classList.add('wrong');
        Sound.brake();
        ctx.speak(P.notYet[L]);
      });

      if (lvl >= 2) {
        // car drives up while green, then the light changes
        setLight('green');
        car.classList.add('away-left');
        await ctx.wait(50);
        car.querySelector('svg').classList.add('anim');
        car.classList.remove('away-left');
        Sound.vehicle(type);
        await ctx.wait(1400);
        setLight('orange');
        ctx.prompt(P.orange[L]);
        await ctx.speak(P.orange[L]);
        await ctx.wait(500);
        car.querySelector('svg').classList.remove('anim');
      }
      setLight('red');
      if (lvl >= 2) Sound.brake();
      const redMsg = `${P.red[L]} ${P.wait[L]}`;
      ctx.prompt(redMsg);
      ctx.onRepeat(() => ctx.speak(P[state][L]));
      await ctx.speak(P.red[L], 300, P.wait[L]);
      await ctx.wait(lvl >= 2 ? randInt(2000, 4000) : randInt(1200, 2500));

      setLight('green');
      Sound.ding(7);
      const goMsg = `${P.green[L]} ${P.tapToGo[L](type)}`;
      ctx.prompt(goMsg);
      car.classList.add('hint');
      ctx.speak(P.green[L], 200, P.tapToGo[L](type));
      await went;
      ctx.onRepeat(null);

      Sound.correct();
      ctx.burst(car, 10);
      car.querySelector('svg').classList.add('anim');
      car.classList.add('drive-off');
      Sound.vehicle(type);
      await ctx.speak(`${ctx.praise()} ${P.green[L]}`);
      await ctx.result(wrongs === 0);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
