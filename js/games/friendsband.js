/* Sing with friends — a little theatre: the curtains open and Gugu Gaga, Phoebe and Nuonuo stand side by side
   as three huge singers. Tap one: she sings her own real sound, squishes, a note flies up and the stage light
   flashes in her colour. It is a toddler-sized "copy the song" (Simon says):
   level 1 = one friend sings, level 2 = two friends one after another, level 3 = three in a row (a friend may repeat).
   Wrong friend: she simply sings too (no fail sound); after 2 wrong taps the right one glows softly.
   After every song: a crowd of hearts, stars + tomato, then a short disco dance with Gugu's song (about 3.5 s).
   Free tapping always works (while listening / dancing the singers bounce without their voice). */
(() => {
  // every sentence of this game (plain strings / arrays of strings only — tools/phrases.js collects them)
  const T = Phoebe.text('friendsband', {
    nl: {
      hi: 'Phoebe, Gugu Gaga en Nuonuo gaan zingen!',
      names: { gugu: 'Gugu Gaga!', phoebe: 'Phoebe!', nuonuo: 'Nuonuo!' },
      listen: 'Luister!',
      you: 'Nu jij!',
      good: ['Mooi gezongen!', 'Goed zo! Precies hetzelfde!', 'Bravo! Wat een mooi liedje!'],
      dance: 'En nu dansen!'
    },
    pl: {
      hi: 'Phoebe, Gugu Gaga i Nuonuo będą śpiewać!',
      names: { gugu: 'Gugu Gaga!', phoebe: 'Phoebe!', nuonuo: 'Nuonuo!' },
      listen: 'Posłuchaj!',
      you: 'Teraz ty!',
      good: ['Pięknie zaśpiewane!', 'Brawo! Tak samo!', 'Super! Jaka ładna piosenka!'],
      dance: 'A teraz tańczymy!'
    },
    en: {
      hi: 'Phoebe, Gugu Gaga and Nuonuo are going to sing!',
      names: { gugu: 'Gugu Gaga!', phoebe: 'Phoebe!', nuonuo: 'Nuonuo!' },
      listen: 'Listen!',
      you: 'Now you!',
      good: ['Beautiful singing!', 'Well done! Just the same!', 'Bravo! What a lovely song!'],
      dance: "And now let's dance!"
    }
  });
  GAME_TITLES.friendsband = { nl: 'Zingen met vriendjes', pl: 'Śpiewamy z przyjaciółmi', en: 'Sing with friends' };

  // left to right on the stage; Phoebe (the star) in the middle
  const IDS = ['gugu', 'phoebe', 'nuonuo'];
  const SINGER = {
    gugu: { color: '#ffb703', x: 18, base: 'walk', sing: 'happy', label: 'Gugu Gaga' },
    phoebe: { color: '#ff5fa2', x: 50, base: 'plain', sing: 'plain', label: 'Phoebe' },
    nuonuo: { color: '#3fc1a5', x: 82, base: 'happy', sing: 'wave', label: 'Nuonuo' }
  };
  const NOTES = ['♪', '♫', '🎵', '🎶'];
  const HEARTS = ['💖', '💗', '💓', '💕', '❤️', '💜', '💞'];
  const CONFETTI = ['💖', '🎵', '⭐', '✨', '💗', '🍅', '🎶'];
  const imgFor = (id, pose) => (id === 'phoebe' ? Phoebe.img(pose) : Friends.img(id, pose));

  App.register({
    id: 'friendsband',
    color: '#ff8fab',
    maxLevel: 3,
    icon: () => Friends.tile('gugu', 'happy', '🎤'),
    start(ctx) {
      Phoebe.preload();
      Friends.preload();
      const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const live = new Set();          // floating bits on document.body
      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (ctx.alive()) fn(); }, ms); timers.add(t); };
      let songOn = false;
      ctx.cleanup(() => {
        timers.forEach(clearTimeout);
        live.forEach(el => el.remove()); live.clear();
        if (songOn) Friends.say('gugu', { clip: 'gaga', vol: 0 });   // silently stops the long dance song
      });
      const replay = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

      /* ---------- the theatre ---------- */
      const wrap = h('div', 'fb-wrap', `
        <div class="fb-back" aria-hidden="true"></div>
        <div class="fb-lights phoebe-anim" aria-hidden="true"></div>
        <div class="fb-flash" aria-hidden="true"></div>
        <div class="fb-floor" aria-hidden="true"></div>
        <div class="fb-disco phoebe-anim" aria-hidden="true"><i></i><b></b></div>
        <div class="fb-pips" aria-hidden="true"></div>
        <div class="fb-row">
          ${IDS.map(id => `
          <button type="button" class="fb-singer fb-s-${id}" data-id="${id}" style="--c:${SINGER[id].color}" aria-label="${SINGER[id].label}">
            <span class="fb-beam" aria-hidden="true"></span>
            <span class="fb-fig">
              <span class="fb-glow phoebe-anim" aria-hidden="true"></span>
              <span class="fb-pad" aria-hidden="true"></span>
              <span class="fb-sway phoebe-anim"><span class="fb-body phoebe-anim"><img class="fb-img" src="${imgFor(id, SINGER[id].base)}" alt="" draggable="false"></span></span>
              <span class="fb-zzz phoebe-anim" aria-hidden="true">💤</span>
            </span>
          </button>`).join('')}
        </div>
        <div class="fb-crowd" aria-hidden="true"></div>
        <div class="fb-curtain fb-curtain-l" aria-hidden="true"></div>
        <div class="fb-curtain fb-curtain-r" aria-hidden="true"></div>
        <div class="fb-valance" aria-hidden="true"></div>`);
      ctx.stage.appendChild(wrap);
      const flashEl = wrap.querySelector('.fb-flash');
      const pipsEl = wrap.querySelector('.fb-pips');
      const crowdEl = wrap.querySelector('.fb-crowd');
      const S = {};
      wrap.querySelectorAll('.fb-singer').forEach(el => {
        const id = el.dataset.id;
        S[id] = { id, el, fig: el.querySelector('.fb-fig'), sway: el.querySelector('.fb-sway'), body: el.querySelector('.fb-body'), img: el.querySelector('.fb-img'), pose: SINGER[id].base, poseT: null, leanT: null };
      });

      /* ---------- state ---------- */
      let phase = 'intro';      // intro | listen | input | cheer | party
      let seq = [], pos = 0, wrongHere = 0, firstTry = true, lastSeq = '', lastGood = -1;
      let playTok = 0, lastAct = Date.now(), hinted = false, sleeping = false, lastDur = 0.8;

      function setPose(id, pose) {
        const s = S[id];
        if (id === 'phoebe' || s.pose === pose) return;
        s.pose = pose;
        s.img.src = imgFor(id, pose);
      }
      const basePose = id => (id === 'nuonuo' && sleeping ? 'sleepy' : SINGER[id].base);

      // a note flies up from the singer's head
      function noteUp(s, n = 2) {
        if (reduced()) return;
        const r = s.fig.getBoundingClientRect();
        for (let i = 0; i < n; i++) {
          if (live.size > 50) return;
          const e = h('span', 'friendsband-note phoebe-anim', pick(NOTES));
          e.setAttribute('aria-hidden', 'true');
          e.style.left = (r.left + r.width * (0.2 + Math.random() * 0.6)) + 'px';
          e.style.top = (r.top + r.height * (0.15 + Math.random() * 0.2)) + 'px';
          e.style.color = SINGER[s.id].color;
          e.style.setProperty('--dx', (rand(120) - 60) + 'px');
          e.style.animationDelay = (i * 110) + 'ms';
          document.body.appendChild(e);
          live.add(e);
          setTimeout(() => { e.remove(); live.delete(e); }, 1500 + i * 110);
        }
      }

      // the whole stage lights up in her colour
      function flash(id) {
        flashEl.style.setProperty('--fx', SINGER[id].x + '%');
        flashEl.style.setProperty('--fc', SINGER[id].color);
        replay(flashEl, 'fb-flash-on');
      }

      // the others turn towards the one who sings
      function lean(id) {
        const i = IDS.indexOf(id);
        IDS.forEach((o, j) => {
          if (o === id) return;
          const s = S[o];
          s.sway.style.rotate = (j < i ? 7 : -7) + 'deg';
          clearTimeout(s.leanT);
          s.leanT = setTimeout(() => { s.sway.style.rotate = ''; }, 900);
        });
      }

      function wake() {
        if (!sleeping) return;
        sleeping = false;
        S.nuonuo.el.classList.remove('fb-sleep');
        setPose('nuonuo', basePose('nuonuo'));
      }

      // one friend sings: squish + hop, note, light flash; voice: her own real sound (returns seconds)
      function sing(id, voice = true) {
        const s = S[id];
        if (id === 'nuonuo') wake();
        replay(s.body, 'fb-sing');
        flash(id);
        noteUp(s, voice ? 2 : 1);
        lean(id);
        setPose(id, SINGER[id].sing);
        clearTimeout(s.poseT);
        s.poseT = setTimeout(() => { if (phase !== 'party') setPose(id, basePose(id)); }, 950);
        if (!voice) { Sound.pop(rand(6)); return 0; }
        const d = id === 'phoebe' ? Phoebe.say({ short: true }) : Friends.say(id, { short: true });
        return d > 0 ? d : 0.7;
      }

      /* ---------- progress pips at the top (one per note of the song) ---------- */
      function drawPips(n) {
        pipsEl.innerHTML = Array.from({ length: n }, () => '<span class="fb-pip"></span>').join('');
      }
      function pip(i, id) {
        const p = pipsEl.children[i];
        if (!p) return;
        p.style.setProperty('--c', SINGER[id].color);
        p.textContent = '♪';
        replay(p, 'fb-pip-on');
      }
      function clearPips() {
        [...pipsEl.children].forEach(p => { p.classList.remove('fb-pip-on'); p.textContent = ''; });
      }

      function hintOn(id) { hinted = true; S[id].el.classList.add('fb-hint'); }
      function hintOff() { hinted = false; IDS.forEach(id => S[id].el.classList.remove('fb-hint')); }

      /* ---------- the song for this round ---------- */
      function makeSeq(n) {
        let s = [];
        for (let t = 0; t < 12; t++) {
          if (n <= 1) s = [pick(IDS)];
          else if (n === 2) s = sample(IDS, 2);
          else {
            s = [pick(IDS), pick(IDS), pick(IDS)];
            if (s[0] === s[1] && s[1] === s[2]) continue;
          }
          if (s.join() !== lastSeq) break;
        }
        lastSeq = s.join();
        return s;
      }

      // "Listen!" — the friends sing the song one after another; then "Now you!"
      async function playSeq() {
        const my = ++playTok;
        phase = 'listen';
        hintOff();
        pos = 0; wrongHere = 0;
        IDS.forEach(id => S[id].el.classList.remove('fb-on'));
        clearPips();
        const L = ctx.L;
        ctx.prompt(T[L].listen);
        const ok = await ctx.speak(T[L].listen);
        if (ok === false || my !== playTok) return;
        await ctx.wait(300);
        for (let i = 0; i < seq.length; i++) {
          if (my !== playTok) return;
          const id = seq[i];
          S[id].el.classList.add('fb-on');
          pip(i, id);
          const d = sing(id);
          await ctx.wait(Math.max(d * 1000, 650) + 200);
          if (my !== playTok) return;
          S[id].el.classList.remove('fb-on');
          await ctx.wait(220);
        }
        if (my !== playTok) return;
        clearPips();
        phase = 'input';
        lastAct = Date.now();
        ctx.prompt(T[L].you);
        await ctx.speak(T[L].you);
      }

      function tap(id) {
        lastAct = Date.now();
        if (phase !== 'input') { sing(id, false); return; }   // free tapping while listening / dancing
        const want = seq[pos];
        lastDur = sing(id);
        if (id === want) {
          hintOff();
          wrongHere = 0;
          ctx.burst(S[id].fig, 6);
          pip(pos, id);
          pos++;
          if (pos >= seq.length) { phase = 'cheer'; songDone(); }
        } else {
          firstTry = false;                                  // she just sings too — no fail sound
          wrongHere++;
          if (wrongHere >= 2) hintOn(want);
        }
      }

      /* ---------- end of a song: crowd of hearts, reward, disco ---------- */
      function crowd() {
        crowdEl.innerHTML = '';
        if (reduced()) return;
        const n = 11;
        for (let i = 0; i < n; i++) {
          const e = h('span', 'fb-fan phoebe-anim', pick(HEARTS));
          e.style.left = (i * (100 / (n - 1))) + '%';
          e.style.animationDelay = (i % 2 ? 120 : 0) + rand(160) + 'ms';
          crowdEl.appendChild(e);
        }
        later(() => { crowdEl.innerHTML = ''; }, 2800);
        // hearts float up from the crowd
        const r = crowdEl.getBoundingClientRect();
        for (let i = 0; i < 8; i++) {
          const e = h('span', 'friendsband-note friendsband-heart phoebe-anim', pick(HEARTS));
          e.setAttribute('aria-hidden', 'true');
          e.style.left = (r.left + r.width * Math.random()) + 'px';
          e.style.top = (r.top + r.height * 0.3) + 'px';
          e.style.setProperty('--dx', (rand(100) - 50) + 'px');
          e.style.animationDelay = (300 + i * 120) + 'ms';
          document.body.appendChild(e);
          live.add(e);
          setTimeout(() => { e.remove(); live.delete(e); }, 1900 + i * 120);
        }
      }

      function confetti() {
        if (reduced()) return;
        for (let i = 0; i < 26; i++) {
          const c = h('span', 'friendsband-confetti', pick(CONFETTI));
          c.setAttribute('aria-hidden', 'true');
          c.style.left = (Math.random() * 96 + 2) + 'vw';
          document.body.appendChild(c);
          live.add(c);
          const a = c.animate([
            { transform: 'translateY(-12vh) rotate(0deg)', opacity: 1 },
            { transform: `translateY(112vh) translateX(${rand(120) - 60}px) rotate(${rand(540) - 270}deg)`, opacity: 1 }
          ], { duration: 1700 + Math.random() * 1300, delay: Math.random() * 450, easing: 'cubic-bezier(.3,.4,.6,1)' });
          a.onfinish = () => { c.remove(); live.delete(c); };
        }
      }

      async function songDone() {
        ctx.onRepeat(null);
        hintOff();
        await ctx.wait(Math.max(lastDur * 1000, 600) + 100);
        IDS.forEach((id, i) => later(() => { replay(S[id].body, 'fb-sing'); noteUp(S[id], 2); }, i * 140));
        Sound.sparkle();
        crowd();
        confetti();
        flash('phoebe');
        const L = ctx.L;
        let k = rand(T[L].good.length);
        if (k === lastGood) k = (k + 1) % T[L].good.length;
        lastGood = k;
        ctx.prompt(T[L].good[k]);
        await ctx.wait(300);
        await ctx.speak(T[L].good[k], 200, () => Phoebe.say({ long: true }));
        await ctx.result(firstTry);
        await Phoebe.reward(ctx);
        await dance();
        round();
      }

      // short disco: everybody dances to Gugu's song for ~3.5 s, then she ends it with "gaga!"
      async function dance() {
        phase = 'party';
        const L = ctx.L;
        ctx.prompt(T[L].dance);
        await ctx.speak(T[L].dance);
        wake();
        IDS.forEach(id => setPose(id, SINGER[id].sing));
        wrap.classList.add('fb-party');
        songOn = true;
        const d = Friends.say('gugu', { clip: 'song', vol: 0.9 });
        const melody = d < 2 ? [523, 587, 659, 784, 659, 587, 523, 784] : null;   // no song clip (offline): a little tune
        const t0 = Date.now();
        let beat = 0;
        while (Date.now() - t0 < 3500) {
          const s = S[IDS[beat % 3]];
          noteUp(s, 1);
          if (beat % 2 === 0) flash(IDS[(beat / 2) % 3]);
          if (melody) Sound.note(melody[beat % melody.length], 0.3);
          beat++;
          await ctx.wait(420);
        }
        Friends.say('gugu', { clip: 'gaga' });               // stops the song with a happy "gaga!"
        songOn = false;
        replay(S.gugu.body, 'fb-sing');
        wrap.classList.remove('fb-party');
        IDS.forEach(id => setPose(id, basePose(id)));
        await ctx.wait(900);
      }

      /* ---------- rounds ---------- */
      function round(fresh = true) {
        if (fresh) ctx.newRound();
        const lvl = Math.min(Math.max(ctx.level, 1), 3);
        seq = makeSeq(lvl);
        firstTry = true;
        drawPips(seq.length);
        ctx.onRepeat(() => { if (phase === 'listen' || phase === 'input') playSeq(); });
        playSeq();
      }

      // curtains open, every friend says hello with her own sound
      async function intro() {
        const L = ctx.newRound();
        ctx.prompt(T[L].hi);
        await ctx.wait(500);
        await ctx.speak(T[L].hi);
        Sound.whoosh();
        wrap.classList.add('fb-open');
        await ctx.wait(1000);
        Sound.sparkle();
        for (const id of IDS) {
          S[id].el.classList.add('fb-on');
          await ctx.speak(T[L].names[id], 80, () => sing(id));
          S[id].el.classList.remove('fb-on');
          await ctx.wait(150);
        }
        await ctx.wait(300);
        round(false);
      }

      /* ---------- little life: Gugu winks, Nuonuo dozes off when nobody taps ---------- */
      const tick = setInterval(() => {
        if (!ctx.alive()) return;
        const idle = Date.now() - lastAct;
        if (phase === 'input' && idle > 8000 && !hinted) { hintOn(seq[pos]); ctx.speak(T[ctx.L].you); }
        if (phase === 'input' && idle > 20000 && !sleeping && seq[pos] !== 'nuonuo') {
          sleeping = true;
          S.nuonuo.el.classList.add('fb-sleep');
          setPose('nuonuo', 'sleepy');
        }
        if ((phase === 'input' || phase === 'intro') && S.gugu.pose === 'walk' && rand(7) === 0) {   // a cheeky wink
          setPose('gugu', 'wink');
          replay(S.gugu.body, 'fb-wiggle');
          later(() => { if (S.gugu.pose === 'wink') setPose('gugu', basePose('gugu')); }, 800);
        }
      }, 1000);
      ctx.cleanup(() => { clearInterval(tick); IDS.forEach(id => { clearTimeout(S[id].poseT); clearTimeout(S[id].leanT); }); });

      IDS.forEach(id => {
        const el = S[id].el;
        el.addEventListener('pointerdown', e => { e.preventDefault(); tap(id); });
        el.addEventListener('click', e => { if (e.detail === 0) tap(id); });   // keyboard
      });

      intro();
    }
  });
})();
