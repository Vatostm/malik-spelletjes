/* Music — a rainbow "honk piano". Free play always works.
   Tap a song button: the keys light up one by one ("follow the light") and he plays the song himself. */
App.register({
  id: 'music',
  color: '#9b5de5',
  maxLevel: 0,
  icon: () => `<div class="icon-piano">${['#e63946', '#ff7f11', '#ffd60a', '#2a9d3f', '#1e6fe5', '#8e44ad'].map(c => `<i style="background:${c}"></i>`).join('')}</div>`,
  start(ctx) {
    const FREQ = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
    const COL = ['#e63946', '#ff7f11', '#ffd60a', '#2a9d3f', '#4cc9f0', '#1e6fe5', '#8e44ad', '#ff6fb5'];
    const COLOR_KEY = ['red', 'orange', 'yellow', 'green', null, 'blue', 'purple', 'pink'];
    const ICONS = ['car', 'tractor', 'duck', 'bus', 'plane', 'truck', 'cow', 'helicopter'];
    // traditional children's songs (public domain melodies)
    const SONGS = {
      star: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],               // Twinkle twinkle / Altijd is Kortjakje ziek
      duck: [0, 1, 2, 3, 4, 4, 5, 5, 5, 5, 4, 5, 5, 5, 5, 4, 3, 3, 3, 3, 2, 2, 1, 1, 1, 1, 0], // Alle eendjes zwemmen in het water
      bell: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4]                 // Vader Jacob / Panie Janie / Are you sleeping
    };

    ctx.stage.innerHTML = `
      <div class="mu-songs">
        <button class="mu-song" data-s="star">${Art.shape('star')}</button>
        <button class="mu-song" data-s="duck">${Art.svg('duck')}</button>
        <button class="mu-song" data-s="bell"><svg viewBox="0 0 100 100"><path d="M50 10 Q24 12 22 48 L14 74 H86 L78 48 Q76 12 50 10 Z" fill="#ffd60a" stroke="#22303f" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="84" r="9" fill="#ff9f1c" stroke="#22303f" stroke-width="5"/></svg></button>
      </div>
      <div class="mu-keys"></div>`;
    const keysEl = ctx.stage.querySelector('.mu-keys');
    const keys = FREQ.map((f, i) => {
      const k = h('button', 'mu-key', `<span class="mu-ico">${Art.svg(ICONS[i])}</span>`);
      k.style.setProperty('--kc', COL[i]);
      keysEl.appendChild(k);
      return k;
    });

    let song = null, pos = 0;
    const lightNext = () => {
      keys.forEach(k => k.classList.remove('lit'));
      if (song) keys[song[pos]].classList.add('lit');
    };
    function play(i) {
      Sound.note(FREQ[i]);
      const k = keys[i];
      k.classList.remove('press'); void k.offsetWidth; k.classList.add('press');
    }
    keys.forEach((k, i) => k.addEventListener('pointerdown', e => {
      e.preventDefault();
      play(i);
      if (!song) return;
      if (i === song[pos]) {
        pos++;
        if (pos >= song.length) { finishSong(); return; }
        lightNext();
      }
    }));

    async function finishSong() {
      keys.forEach(k => k.classList.remove('lit'));
      song = null;
      ctx.stage.querySelectorAll('.mu-song').forEach(b => b.classList.remove('on'));
      ctx.st.rounds++; ctx.st.correct++;
      Store.d.stars++; Store.save();
      Sound.fanfare();
      ctx.burst(keysEl, 18);
      await ctx.speak(400, `${ctx.praise()} ${P.song[ctx.L]}`);
    }

    async function demo(notes) {
      for (const n of notes) { play(n); await ctx.wait(420); }
    }

    ctx.stage.querySelectorAll('.mu-song').forEach(b => b.addEventListener('pointerdown', async e => {
      e.preventDefault();
      ctx.newRound();
      ctx.stage.querySelectorAll('.mu-song').forEach(x => x.classList.toggle('on', x === b));
      song = SONGS[b.dataset.s];
      pos = 0;
      lightNext();
      ctx.prompt(P.followLight[ctx.L]);
      ctx.speak(P.followLight[ctx.L]);
    }));

    ctx.onRepeat(() => { if (song) demo(song.slice(pos, pos + 8)); else demo(SONGS.star.slice(0, 7)); });
    // say the colour now and then in free play (colour words in context)
    let lastColor = 0;
    keys.forEach((k, i) => k.addEventListener('pointerdown', () => {
      const t = Date.now();
      if (song || !COLOR_KEY[i] || t - lastColor < 2500) return;
      lastColor = t;
      setTimeout(() => ctx.speak(cap(COLORS[COLOR_KEY[i]].word[ctx.L]) + '!'), 250);
    }));
    ctx.prompt('🎵');
  }
});
