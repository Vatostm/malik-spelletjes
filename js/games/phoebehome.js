/* Phoebe's little house: everything he earned with tomatoes 🍅 in the Phoebe games ends up here.
   Every unlocked thing does something when tapped; locked things are shadows that show what is still coming. */
(() => {
  const T = Phoebe.text('phoebehome', {
    nl: { hi: 'Dit is het huisje van Phoebe!', earn: 'Speel en verdien tomaatjes voor Phoebe!', soon: 'Nog even sparen!' },
    pl: { hi: 'To jest domek Phoebe!', earn: 'Graj i zbieraj pomidorki dla Phoebe!', soon: 'Jeszcze trochę!' },
    en: { hi: 'This is Phoebe’s little house!', earn: 'Play and earn tomatoes for Phoebe!', soon: 'Not yet!' }
  });
  GAME_TITLES.phoebehome = { nl: 'Phoebes huisje', pl: 'Domek Phoebe', en: 'Phoebe’s house' };

  // where every thing stands in the room (% of the room box) and how big it is (% of the room width)
  const SPOT = {
    gugu: [79, 63, 14], nuonuo: [30, 66, 17],
    bed: [17, 80, 24], teddy: [33, 90, 10], lamp: [88, 10, 10], plant: [7, 60, 11], balloon: [72, 26, 10],
    cake: [67, 80, 10], train: [8, 92, 9], rainbow: [50, 19, 17], fish: [24, 46, 9], piano: [86, 86, 14],
    car: [74, 92, 8], unicorn: [10, 34, 10], castle: [90, 36, 10], rocket: [36, 26, 9], crown: [50, 52, 9]
  };
  const ACT = { gugu: 'boing', nuonuo: 'wiggle', bed: 'boing', teddy: 'wiggle', lamp: 'light', plant: 'grow', balloon: 'fly', cake: 'shine', train: 'ride', rainbow: 'shine',
    fish: 'swim', piano: 'play', car: 'ride', unicorn: 'shine', castle: 'shine', rocket: 'launch', crown: 'wear' };

  App.register({
    id: 'phoebehome',
    color: '#f15bb5',
    maxLevel: 0,
    icon: () => Phoebe.tile('plain', '🏠', true),
    start(ctx) {
      Phoebe.preload();
      Friends.preload();
      const have = new Set(Phoebe.unlockedRoom().map(r => r.id));
      const nx = Phoebe.nextRoom();
      const need = nx ? nx.at - Phoebe.tomatoes() : 0;
      ctx.stage.innerHTML = `
        <div class="phoebehome-wrap">
          <div class="phoebehome-bar">
            <span class="phoebehome-tom">🍅 <b>${Phoebe.tomatoes()}</b></span>
            ${nx ? `<span class="phoebehome-next"><i class="phoebehome-sil">${nx.e}</i><span class="phoebehome-need">${'🍅'.repeat(Math.min(need, 6))}${need > 6 ? `<b>+${need - 6}</b>` : ''}</span></span>` : '<span class="phoebehome-next">⭐⭐⭐</span>'}
          </div>
          <div class="phoebehome-room">
            <div class="phoebehome-wall"></div>
            <div class="phoebehome-window"><i></i></div>
            <div class="phoebehome-floor"></div>
            <div class="phoebehome-dark"></div>
            ${Phoebe.ROOM.map(r => {
              const [x, y, s] = SPOT[r.id];
              return `<button type="button" class="phoebehome-thing${have.has(r.id) ? '' : ' locked'}${r.friend ? ' friend' : ''}" data-id="${r.id}" style="left:${x}%;top:${y}%;--s:${s}"><span>${r.friend ? Friends.pic(r.friend) : r.e}</span></button>`;
            }).join('')}
            <button type="button" class="phoebehome-girl" aria-label="Phoebe"><img src="${Phoebe.img('plain')}" alt="" draggable="false"></button>
          </div>
        </div>`;

      const room = ctx.stage.querySelector('.phoebehome-room');
      const girl = room.querySelector('.phoebehome-girl');
      const girlImg = girl.querySelector('img');
      const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

      // the crown is worn by Phoebe herself
      if (have.has('crown')) girl.classList.add('crowned');

      function phoebeReacts(towards) {
        replay(girlImg, 'phoebehome-squish');
        if (towards != null) girl.classList.toggle('look-left', towards < 50);
      }

      function act(btn, id) {
        const kind = ACT[id];
        const span = btn.querySelector('span');
        if (kind === 'light') { room.classList.toggle('night'); Sound.snap(); }
        else if (kind === 'play') { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => ctx.alive() && Sound.note(f, 0.3), i * 180)); }
        else if (kind === 'ride') { (id === 'car' ? Sound.honk : Sound.whoosh)(); }
        else if (kind === 'launch') Sound.whoosh();
        else if (kind === 'grow') { Sound.pop(6); const t = h('span', 'phoebehome-pop', '🍅'); btn.appendChild(t); setTimeout(() => t.remove(), 1200); }
        else if (kind === 'swim') Sound.bubble();
        else if (kind === 'boing' && id !== 'gugu') Sound.pop(2);
        else if (kind === 'wear') { girl.classList.toggle('crowned'); Sound.sparkle(); }
        else if (id !== 'nuonuo') Sound.sparkle();
        replay(span, 'phoebehome-' + kind);
        ctx.burst(btn, 8);
      }

      room.querySelectorAll('.phoebehome-thing').forEach(btn => btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        const id = btn.dataset.id;
        if (btn.classList.contains('locked')) {
          replay(btn.querySelector('span'), 'wiggle-no');
          Sound.tap();
          ctx.speak(T[ctx.L].soon);
          return;
        }
        act(btn, id);
        phoebeReacts(parseFloat(btn.style.left));
        const fr = Phoebe.ROOM.find(r => r.id === id).friend;
        if (fr) { Speech.stop(); Friends.say(fr); setTimeout(() => ctx.alive() && Phoebe.say({ short: true, solo: false }), 1300); }
        else ctx.speak(Phoebe.words[ctx.L].room[id], 120, () => Phoebe.say({ short: true }));
      }));

      girl.addEventListener('pointerdown', e => {
        e.preventDefault();
        Speech.stop();
        phoebeReacts();
        Phoebe.say({ short: true });
      });

      const hello = () => ctx.speak(have.size ? T[ctx.L].hi : T[ctx.L].earn, 200, () => Phoebe.say({ short: true }));
      ctx.prompt(have.size ? T[ctx.L].hi : T[ctx.L].earn);
      ctx.onRepeat(hello);
      hello();
    }
  });
})();
