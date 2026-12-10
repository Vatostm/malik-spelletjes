/* Phoebe's picnic: open the baskets, find Phoebe's tomato and give it to her.
   (file name kept from the first version, "chibi bubbles", so saved progress stays) */
(() => {
  const T = Phoebe.text('chibibubbles', {
    nl: { search: 'Waar is Phoebes tomaat?', feed: 'Gevonden! Geef Phoebe de tomaat.', done: 'Mmm, dank je!', basket: 'Mandje', replay: 'Nog een keer!', phoebe: 'Phoebe', food: ['Tomaat', 'Aardbei', 'Banaan', 'Druiven', 'Appel'] },
    pl: { search: 'Gdzie jest pomidor Phoebe?', feed: 'Jest! Daj Phoebe pomidora.', done: 'Mmm, dziękuję!', basket: 'Koszyk', replay: 'Jeszcze raz!', phoebe: 'Phoebe', food: ['Pomidor', 'Truskawka', 'Banan', 'Winogrona', 'Jabłko'] },
    en: { search: 'Where is Phoebe’s tomato?', feed: 'You found it! Give Phoebe the tomato.', done: 'Yum, thank you!', basket: 'Basket', replay: 'Play again!', phoebe: 'Phoebe', food: ['Tomato', 'Strawberry', 'Banana', 'Grapes', 'Apple'] }
  });
  GAME_TITLES.chibibubbles = { nl: 'Phoebes picknick', pl: 'Piknik Phoebe', en: 'Phoebe’s picnic' };

  App.register({
    id: 'chibibubbles',
    color: '#7655bf',
    maxLevel: 0,
    localEntry: 'phoebe',
    icon: () => Phoebe.tile('hat', '🧺', true),
    start(ctx) {
      Phoebe.preload();
      const copy = T;
      const snacks = ['🍅', '🍓', '🍌', '🍇', '🍏'];

      ctx.stage.innerHTML = `
        <div class="phoebe-picnic" data-step="search">
          <div class="phoebe-scene">
            <button type="button" class="phoebe-photo">
              <img src="${Phoebe.img('hat')}" alt="" draggable="false">
            </button>
            <span class="phoebe-wish" aria-hidden="true">🍅</span>
            <span class="phoebe-sparkle" aria-hidden="true">✦</span>
          </div>
          <div class="phoebe-tray">
            <div class="phoebe-baskets">
              ${['peach', 'lilac', 'mint'].map(color => `
                <button type="button" class="phoebe-basket phoebe-${color}">
                  <span class="phoebe-lid" aria-hidden="true"></span>
                  <span class="phoebe-snack" aria-hidden="true"></span>
                  <span class="phoebe-wicker" aria-hidden="true"></span>
                </button>`).join('')}
            </div>
            <button type="button" class="phoebe-again" hidden><span aria-hidden="true">↻</span><b></b></button>
          </div>
        </div>`;

      const board = ctx.stage.querySelector('.phoebe-picnic');
      const phoebe = board.querySelector('.phoebe-photo');
      const photo = phoebe.querySelector('img');
      const baskets = [...board.querySelectorAll('.phoebe-basket')];
      const again = board.querySelector('.phoebe-again');
      let foods, tomatoAt = -1, happyLook = 0;
      const step = () => board.dataset.step;
      const sayPrompt = () => ctx.speak(copy[ctx.L][step() === 'feeding' ? 'feed' : step()]);

      function hop() {
        photo.classList.remove('phoebe-tap'); void photo.offsetWidth; photo.classList.add('phoebe-tap');
      }
      function tapPhoebe() {
        Speech.stop();
        Phoebe.say({ short: true });
        hop();
      }

      function startRound() {
        const alternatives = baskets.map((_, i) => i).filter(i => i !== tomatoAt);
        tomatoAt = pick(alternatives);
        foods = sample([1, 2, 3, 4], 2);
        foods.splice(tomatoAt, 0, 0);
        board.dataset.step = 'search';
        photo.src = Phoebe.img('hat');
        again.hidden = true;
        const labels = copy[ctx.L];
        phoebe.setAttribute('aria-label', labels.phoebe);
        baskets.forEach((basket, i) => {
          basket.disabled = false;
          basket.removeAttribute('data-open');
          basket.setAttribute('aria-label', `${labels.basket} ${i + 1}`);
          basket.querySelector('.phoebe-snack').textContent = snacks[foods[i]];
        });
        ctx.prompt(labels.search);
        sayPrompt();
      }

      async function feed(basket) {
        board.dataset.step = 'feeding';
        Speech.stop();
        const snack = basket.querySelector('.phoebe-snack');
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const from = snack.getBoundingClientRect();
          const to = photo.getBoundingClientRect();
          const x = to.left + to.width * 0.5 - (from.left + from.width * 0.5);
          const y = to.top + to.height * 0.7 - (from.top + from.height * 0.5);
          Sound.whoosh();
          snack.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${x}px, ${y}px) scale(.25)`, opacity: 0 }
          ], { duration: 340, easing: 'ease-in-out', fill: 'forwards' }).onfinish = e => e.target.cancel();
          await ctx.wait(340);
        }
        photo.src = Phoebe.img(['plain', 'santa'][happyLook++ % 2]);
        board.dataset.step = 'done';
        hop();
        Sound.munch();
        ctx.burst(phoebe, 12);
        ctx.st.rounds++;
        Store.save();
        ctx.prompt(copy[ctx.L].done);
        again.querySelector('b').textContent = copy[ctx.L].replay;
        again.hidden = false;
        again.focus({ preventScroll: true });
        const heard = await ctx.speak(500, () => Phoebe.say({ long: true }), 150, copy[ctx.L].done);
        await Phoebe.reward(ctx, 1, { silent: !heard });
      }

      baskets.forEach((basket, i) => basket.addEventListener('click', () => {
        if (step() === 'feed' && i === tomatoAt) {
          feed(basket);
          return;
        }
        if (step() !== 'search' || basket.hasAttribute('data-open')) return;
        basket.dataset.open = '';
        basket.setAttribute('aria-label', copy[ctx.L].food[foods[i]]);
        Sound.pop(i);
        if (i !== tomatoAt) {
          basket.disabled = true;
          return;
        }
        Sound.sparkle();
        board.dataset.step = 'feed';
        basket.classList.add('phoebe-target');
        baskets.forEach(other => { other.disabled = other !== basket; });
        ctx.prompt(copy[ctx.L].feed);
        sayPrompt();
      }));

      again.addEventListener('click', () => {
        Speech.stop();
        baskets[tomatoAt].classList.remove('phoebe-target');
        ctx.newRound();
        startRound();
        baskets[0].focus({ preventScroll: true });
      });
      phoebe.addEventListener('click', tapPhoebe);
      ctx.onRepeat(sayPrompt);
      startRound();
    }
  });
})();
