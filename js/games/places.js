/* 8. Where does it go? — sky, road or water. Drag the vehicle there, or tap the right place. */
App.register({
  id: 'places',
  color: '#4cc9f0',
  maxLevel: 2,
  icon: () => `<div class="icon-places"><i class="s"></i><i class="r"></i><i class="w"></i></div>`,
  start(ctx) {
    const BY = {
      sky: ['plane', 'helicopter'],
      road: ['car', 'bus', 'tractor', 'truck', 'firetruck', 'police', 'excavator'],
      water: ['boat', 'ship']
    };
    const ZONES = { 1: ['sky', 'road'], 2: ['sky', 'road', 'water'] };
    const DECOR = {
      sky: `<svg class="zdecor" viewBox="0 0 200 60" preserveAspectRatio="xMidYMin meet"><g fill="#fff" opacity=".9"><ellipse cx="40" cy="22" rx="18" ry="8"/><ellipse cx="52" cy="17" rx="12" ry="9"/><ellipse cx="150" cy="38" rx="20" ry="8"/><ellipse cx="162" cy="32" rx="12" ry="9"/></g><circle cx="186" cy="12" r="9" fill="#ffd60a"/></svg>`,
      road: `<div class="zdecor road-dash"></div>`,
      water: `<svg class="zdecor" viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M0 14 Q12 7 25 14 T50 14 T75 14 T100 14 T125 14 T150 14 T175 14 T200 14 M0 40 Q12 33 25 40 T50 40 T75 40 T100 40 T125 40 T150 40 T175 40 T200 40" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/></svg>`
    };
    let last = null;

    async function round() {
      ctx.stage.innerHTML = '';
      const L = ctx.newRound();
      const zones = ZONES[ctx.level];
      const place = pick(zones);
      const id = pick(BY[place].filter(v => v !== last));
      last = id;

      const wrap = h('div', 'pl-wrap');
      const item = h('div', 'pl-item');
      const card = h('div', 'card pl-card', Art.svg(id));
      item.appendChild(card);
      const zbox = h('div', 'pl-zones');
      const zoneEls = {};
      zones.forEach(z => {
        const ze = h('div', 'zone ' + z, DECOR[z]);
        zbox.appendChild(ze);
        zoneEls[z] = ze;
      });
      wrap.append(item, zbox);
      ctx.stage.appendChild(wrap);

      const q = P.whereGo[L](W.the(id, L));
      ctx.prompt(q);
      ctx.onRepeat(() => ctx.speak(q));

      let wrongs = 0, done = false, resolveRound;
      const finished = new Promise(r => { resolveRound = r; });

      function answer(z) {
        if (done) return true;
        if (z === place) {
          done = true;
          resolveRound(wrongs === 0);
          return true;
        }
        wrongs++;
        const ze = zoneEls[z];
        ze.classList.remove('wrong'); void ze.offsetWidth; ze.classList.add('wrong');
        Sound.wrong();
        if (wrongs >= 2) zoneEls[place].classList.add('hint');
        ctx.speak(P.thatIs[L](PLACES[z].the[L]), 200, q);
        return false;
      }
      zones.forEach(z => zoneEls[z].addEventListener('pointerdown', e => { e.preventDefault(); answer(z); }));
      const hitZone = (x, y) => zones.find(z => {
        const r = zoneEls[z].getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      });
      ctx.dragify(card, {
        onTap: () => ctx.speak(cap(W.the(id, L)) + '!'),
        onDrop: (x, y) => { const z = hitZone(x, y); return z ? answer(z) : false; },
        onOver: (x, y) => { const hz = hitZone(x, y); zones.forEach(z => zoneEls[z].classList.toggle('over', z === hz)); }
      });

      ctx.speak(q);
      const firstTry = await finished;
      ctx.onRepeat(null);
      Object.values(zoneEls).forEach(z => z.classList.remove('over', 'hint'));
      Sound.correct();
      ctx.burst(zoneEls[place], 12);
      card.style.visibility = 'hidden';
      const ride = h('div', 'ride ' + place, Art.svg(id, null, { cls: 'anim go-' + VEHICLES[id].motion }));
      zoneEls[place].appendChild(ride);
      ctx.heard(id);
      await ctx.speak(`${ctx.praise()} ${PLACES[place].at[L]}`, () => Math.min(Sound.vehicle(id), 1.8));
      await ctx.result(firstTry);
      await ctx.wait(300);
      round();
    }
    round();
  }
});
