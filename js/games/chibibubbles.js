(() => {
  const image = 'art/chibi-bubbles.webp';
  const words = {
    nl: { title: 'Chibi-bellen', play: 'Tik op de bellen!', bubble: 'Zeepbel', friends: 'Laat de vriendjes giechelen' },
    pl: { title: 'Bańki chibi', play: 'Dotknij baniek!', bubble: 'Bańka mydlana', friends: 'Rozśmiesz przyjaciół' },
    en: { title: 'Chibi bubbles', play: 'Tap the bubbles!', bubble: 'Soap bubble', friends: 'Make the friends giggle' }
  };
  GAME_TITLES.chibibubbles = { nl: words.nl.title, pl: words.pl.title, en: words.en.title };

  App.register({
    id: 'chibibubbles',
    cat: 'learn',
    color: '#7655bf',
    maxLevel: 0,
    icon: () => `<img class="chibi-tile-art" src="${image}" alt="">`,
    start(ctx) {
      ctx.stage.innerHTML = `
        <div class="chibi-play">
          <button type="button" class="chibi-friends">
            <img src="${image}" width="1200" height="800" alt="">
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
})();
