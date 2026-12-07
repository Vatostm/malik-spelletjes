(() => {
  const localPhoebe = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const image = localPhoebe ? 'local-phoebe/phoebe.png' : 'art/chibi-bubbles.webp';
  const words = {
    nl: { title: 'Chibi-bellen', play: 'Tik op de bellen!', bubble: 'Zeepbel', friends: 'Laat de vriendjes giechelen' },
    pl: { title: 'Bańki chibi', play: 'Dotknij baniek!', bubble: 'Bańka mydlana', friends: 'Rozśmiesz przyjaciół' },
    en: { title: 'Chibi bubbles', play: 'Tap the bubbles!', bubble: 'Soap bubble', friends: 'Make the friends giggle' }
  };
  GAME_TITLES.chibibubbles = { nl: 'Picknick', pl: 'Piknik', en: 'Picnic' };
  if (localPhoebe) {
    GAME_TITLES.chibibubbles = { nl: 'Phoebes picknick', pl: 'Piknik Phoebe', en: 'Phoebe’s picnic' };
  }

  App.register({
    id: 'chibibubbles',
    cat: 'learn',
    color: '#7655bf',
    maxLevel: 0,
    localEntry: localPhoebe ? 'phoebe' : undefined,
    // online: the buddy photo the parent chose on this phone (e.g. his own Chibi), otherwise the felt picture
    icon: () => `<img class="chibi-tile-art${localPhoebe ? ' chibi-phoebe' : ''}" src="${localPhoebe ? image : (Store.d.buddy || image)}" alt="">`,
    start(ctx) {
      // the picnic runs everywhere: with Phoebe's photos on this PC, with Chubi (art/chibi-bubbles.webp) online
      startPicnic(ctx);
      return;
      ctx.stage.innerHTML = `
        <div class="chibi-play">
          <button type="button" class="chibi-friends">
            <img src="${image}" alt="">
            <span class="chibi-cheer" aria-hidden="true">✦</span>
          </button>
          <div class="chibi-bubbles">
            ${['pink', 'blue', 'gold'].map(color => `
              <button type="button" class="chibi-bubble chibi-${color}">
                <span class="chibi-orb" aria-hidden="true"></span>
                <span class="chibi-spark" aria-hidden="true">✦</span>
              </button>`).join('')}
          </div>
        </div>`;

      const friends = ctx.stage.querySelector('.chibi-friends');
      const bubbles = [...ctx.stage.querySelectorAll('.chibi-bubble')];
      let popped = 0;
      let cheering = false;

      function showPrompt() {
        const copy = words[ctx.L];
        ctx.prompt(copy.play);
        friends.setAttribute('aria-label', copy.friends);
        bubbles.forEach((bubble, i) => bubble.setAttribute('aria-label', `${copy.bubble} ${i + 1}`));
      }

      async function cheer() {
        if (cheering) return;
        cheering = true;
        Sound.giggle();
        friends.classList.add('chibi-happy');
        await ctx.wait(700);
        friends.classList.remove('chibi-happy');
        cheering = false;
      }

      friends.addEventListener('click', cheer);
      bubbles.forEach(bubble => bubble.addEventListener('click', async () => {
        if (bubble.getAttribute('aria-disabled') === 'true') return;
        bubble.setAttribute('aria-disabled', 'true');
        bubble.classList.add('chibi-popped');
        Sound.bubble();
        popped++;
        if (popped < bubbles.length) return;

        ctx.st.rounds++;
        await ctx.wait(180);
        cheer();
        await ctx.wait(520);
        ctx.newRound();
        showPrompt();
        popped = 0;
        bubbles.forEach(button => {
          button.removeAttribute('aria-disabled');
          button.classList.remove('chibi-popped');
        });
      }));

      const sayPrompt = () => ctx.speak(words[ctx.L].play);
      showPrompt();
      ctx.onRepeat(sayPrompt);
      sayPrompt();
    }
  });

  function startPicnic(ctx) {
    const friendPic = Store.d.buddy || image;
    const searching = localPhoebe ? 'local-phoebe/phoebe-search.png' : friendPic;
    const tomatoPhoto = localPhoebe ? 'local-phoebe/phoebe-tomato.png' : friendPic;
    // online the friend is not named: it is whoever is on the buddy photo
    const chubiCopy = {
      nl: { search: 'Waar is de tomaat?', feed: 'Gevonden! Geef de tomaat!', done: 'Mmm, dank je!', basket: 'Mandje', replay: 'Nog een keer!', phoebe: 'Vriendje', food: ['Tomaat', 'Aardbei', 'Banaan', 'Druiven', 'Appel'] },
      pl: { search: 'Gdzie jest pomidor?', feed: 'Jest! Daj pomidora!', done: 'Mmm, dziękuję!', basket: 'Koszyk', replay: 'Jeszcze raz!', phoebe: 'Przyjaciel', food: ['Pomidor', 'Truskawka', 'Banan', 'Winogrona', 'Jabłko'] },
      en: { search: 'Where is the tomato?', feed: 'You found it! Give the tomato!', done: 'Yum, thank you!', basket: 'Basket', replay: 'Play again!', phoebe: 'Friend', food: ['Tomato', 'Strawberry', 'Banana', 'Grapes', 'Apple'] }
    };
    const phoebeCopy = {
      nl: { search: 'Waar is Phoebes tomaat?', feed: 'Gevonden! Geef Phoebe de tomaat.', done: 'Mmm, dank je!', basket: 'Mandje', replay: 'Nog een keer!', phoebe: 'Luister naar Phoebe', food: ['Tomaat', 'Aardbei', 'Banaan', 'Druiven', 'Appel'] },
      pl: { search: 'Gdzie jest pomidor Phoebe?', feed: 'Jest! Daj Phoebe pomidora.', done: 'Mmm, dziękuję!', basket: 'Koszyk', replay: 'Jeszcze raz!', phoebe: 'Posłuchaj Phoebe', food: ['Pomidor', 'Truskawka', 'Banan', 'Winogrona', 'Jabłko'] },
      en: { search: 'Where is Phoebe’s tomato?', feed: 'You found it! Give Phoebe the tomato.', done: 'Yum, thank you!', basket: 'Basket', replay: 'Play again!', phoebe: 'Listen to Phoebe', food: ['Tomato', 'Strawberry', 'Banana', 'Grapes', 'Apple'] }
    };
    const copy = localPhoebe ? phoebeCopy : chubiCopy;
    const snacks = ['🍅', '🍓', '🍌', '🍇', '🍏'];
    const voice = localPhoebe ? new Audio('local-phoebe/phoebe-chubi.mp3') : null;
    if (voice) { voice.preload = 'auto'; voice.volume = 0.3; }
    ctx.cleanup(() => voice && voice.pause());

    ctx.stage.innerHTML = `
      <div class="phoebe-picnic" data-step="search">
        <div class="phoebe-scene">
          <button type="button" class="phoebe-photo">
            <img src="${searching}" alt="">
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
    const warmImages = [localPhoebe ? image : friendPic, tomatoPhoto].map(src => {
      const img = new Image();
      img.src = src;
      return img;
    });
    let foods, tomatoAt = -1;
    const step = () => board.dataset.step;
    const sayPrompt = () => ctx.speak(copy[ctx.L][step() === 'feeding' ? 'feed' : step()]);

    function playVoice() {
      if (!voice) { Sound.giggle(); return; }
      if (!Sound.enabled || !voice.paused) return;
      Speech.stop();
      voice.currentTime = 0;
      voice.play().catch(() => { if (ctx.alive()) Sound.giggle(); });
    }

    function startRound() {
      const alternatives = baskets.map((_, i) => i).filter(i => i !== tomatoAt);
      tomatoAt = pick(alternatives);
      foods = sample([1, 2, 3, 4], 2);
      foods.splice(tomatoAt, 0, 0);
      board.dataset.step = 'search';
      photo.src = searching;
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
      playVoice();
      const snack = basket.querySelector('.phoebe-snack');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const from = snack.getBoundingClientRect();
        const to = photo.getBoundingClientRect();
        const x = to.left + to.width * 0.5 - (from.left + from.width * 0.5);
        const y = to.top + to.height * 0.52 - (from.top + from.height * 0.5);
        snack.animate([
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          { transform: `translate(${x}px, ${y}px) scale(.25)`, opacity: 0 }
        ], { duration: 340, easing: 'ease-in-out', fill: 'forwards' }).onfinish = e => e.target.cancel();
        await ctx.wait(340);
      }
      photo.src = warmImages[ctx.st.rounds % warmImages.length].src;
      board.dataset.step = 'done';
      ctx.st.rounds++;
      Store.save();
      ctx.prompt(copy[ctx.L].done);
      Sound.pop(4);
      if (!voice) ctx.speak(copy[ctx.L].done);
      again.querySelector('b').textContent = copy[ctx.L].replay;
      again.hidden = false;
      again.focus({ preventScroll: true });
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
      board.dataset.step = 'feed';
      basket.classList.add('phoebe-target');
      baskets.forEach(other => { other.disabled = other !== basket; });
      ctx.prompt(copy[ctx.L].feed);
      sayPrompt();
    }));

    again.addEventListener('click', () => {
      if (voice) voice.pause();
      baskets[tomatoAt].classList.remove('phoebe-target');
      ctx.newRound();
      startRound();
      baskets[0].focus({ preventScroll: true });
    });
    phoebe.addEventListener('click', playVoice);
    ctx.onRepeat(sayPrompt);
    startRound();
  }
})();
