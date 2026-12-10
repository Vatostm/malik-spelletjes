/* Cuddle Phoebe — the "chubi button": tap the big Phoebe, she squishes and says "chubi~",
   hearts and tomatoes float up from your finger and the tomato counter goes up.
   Every 10 taps a little party: she hops, confetti, a cheer, and she puts on her next outfit.
   The three round buttons at the bottom let him change her outfit himself. No levels, no losing. */
(() => {
// all words of this game (tools/phrases.js reads Phoebe.TEXT for the voice recordings)
const T = Phoebe.text('phoebetap', {
  nl: { hi: 'Tik op Phoebe!', cheer: ['Hoera, Phoebe is blij!', 'Goed zo! Phoebe lacht!', 'Jippie! Phoebe is zo blij!'] },
  pl: { hi: 'Dotknij Phoebe!', cheer: ['Hura, Phoebe się cieszy!', 'Brawo! Phoebe się śmieje!', 'Super! Phoebe jest wesoła!'] },
  en: { hi: 'Tap Phoebe!', cheer: ['Hooray, Phoebe is happy!', 'Well done! Phoebe is laughing!', 'Yay! Phoebe is so happy!'] }
});
GAME_TITLES.phoebetap = { nl: 'Knuffel Phoebe', pl: 'Przytul Phoebe', en: 'Cuddle Phoebe' };

App.register({
  id: 'phoebetap',
  color: '#ff7eb6',
  maxLevel: 0,
  icon: () => Phoebe.tile('plain', '💗'),
  start(ctx) {
    const LOOKS = ['plain', 'hat', 'santa'];
    const FLOATS = ['💗', '🍅', '⭐', '✨', '💖', '🍅'];
    const CONFETTI = ['💗', '🍅', '⭐', '✨', '💜', '🌸'];
    const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    Phoebe.preload();

    let look = 0, taps = 0, lastCheer = -1;
    const live = new Set();       // floating bits / confetti on document.body, removed on exit
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    ctx.cleanup(() => { timers.forEach(clearTimeout); live.forEach(el => el.remove()); live.clear(); });

    const wrap = h('div', 'phoebetap-wrap', `
      <div class="phoebetap-count" aria-live="polite"><span class="phoebetap-tom" aria-hidden="true">🍅</span><b>× 0</b></div>
      <div class="phoebetap-mid">
        <button type="button" class="phoebetap-phoebe phoebe-anim" aria-label="Phoebe">
          <span class="phoebetap-body phoebe-anim"><img class="phoebetap-img" src="${Phoebe.img(LOOKS[0])}" alt="" draggable="false"></span>
        </button>
      </div>
      <div class="phoebetap-looks">
        ${LOOKS.map((lk, i) => `<button type="button" class="phoebetap-look${i === 0 ? ' on' : ''}" data-i="${i}" aria-label="Phoebe ${i + 1}">${Phoebe.icon(lk, 'phoebetap-look-img')}</button>`).join('')}
      </div>`);
    ctx.stage.appendChild(wrap);

    const btn = wrap.querySelector('.phoebetap-phoebe');
    const body = wrap.querySelector('.phoebetap-body');
    const img = wrap.querySelector('.phoebetap-img');
    const countEl = wrap.querySelector('.phoebetap-count');
    const countNum = countEl.querySelector('b');
    const lookBtns = [...wrap.querySelectorAll('.phoebetap-look')];

    // restart a CSS animation class even when it is still running (rapid taps)
    function replay(el, cls) {
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }

    function setLook(i) {
      look = (i + LOOKS.length) % LOOKS.length;
      img.src = Phoebe.img(LOOKS[look]);
      lookBtns.forEach((b, j) => b.classList.toggle('on', j === look));
    }

    // 1–3 little things float up from the finger
    function floatUp(x, y) {
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        if (live.size > 60) return;
        const s = h('span', 'phoebetap-float phoebe-anim', pick(FLOATS));
        s.setAttribute('aria-hidden', 'true');
        s.style.left = (x + (Math.random() * 30 - 15)) + 'px';
        s.style.top = (y + (Math.random() * 20 - 10)) + 'px';
        s.style.setProperty('--dx', (Math.random() * 140 - 70).toFixed(0) + 'px');
        s.style.animationDelay = (i * 70) + 'ms';
        document.body.appendChild(s);
        live.add(s);
        later(() => { s.remove(); live.delete(s); }, reduced() ? 500 : 1300 + i * 70);
      }
    }

    // small local confetti rain of hearts, tomatoes and stars
    function confetti() {
      if (reduced()) return;
      for (let i = 0; i < 28; i++) {
        const c = h('span', 'phoebetap-confetti', pick(CONFETTI));
        c.setAttribute('aria-hidden', 'true');
        c.style.left = (Math.random() * 96 + 2) + 'vw';
        document.body.appendChild(c);
        live.add(c);
        const a = c.animate([
          { transform: 'translateY(-12vh) rotate(0deg)', opacity: 1 },
          { transform: `translateY(112vh) translateX(${Math.round(Math.random() * 120 - 60)}px) rotate(${Math.round(Math.random() * 540 - 270)}deg)`, opacity: 1 }
        ], { duration: 1700 + Math.random() * 1300, delay: Math.random() * 450, easing: 'cubic-bezier(.3,.4,.6,1)' });
        a.onfinish = () => { c.remove(); live.delete(c); };
      }
    }

    async function celebrate() {
      ctx.st.rounds++;
      Store.save();
      ctx.newRound();                       // mix mode: next language
      const L = ctx.L;
      ctx.prompt(T[L].hi);
      setLook(look + 1);
      replay(btn, 'phoebetap-hop');
      Sound.sparkle();
      ctx.burst(btn, 14);
      confetti();
      let k = Math.floor(Math.random() * T[L].cheer.length);
      if (k === lastCheer) k = (k + 1) % T[L].cheer.length;
      lastCheer = k;
      await ctx.wait(350);
      const done = await ctx.speak(T[L].cheer[k], 200, () => Phoebe.say({ long: true }));
      await Phoebe.reward(ctx, 1, { silent: done === false });
    }

    function tapPhoebe(x, y) {
      taps++;
      countNum.textContent = '× ' + taps;
      replay(body, 'phoebetap-squish');
      replay(countEl, 'phoebetap-bump');
      floatUp(x, y);
      if (taps % 10 === 0) {
        Phoebe.say({ short: true, vol: 0.8 });
        celebrate();
      } else {
        Phoebe.say({ short: true });
      }
    }

    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      tapPhoebe(e.clientX, e.clientY);
    });
    // keyboard (Enter / Space) — pointer taps are handled above
    btn.addEventListener('click', e => {
      if (e.detail !== 0) return;
      const r = btn.getBoundingClientRect();
      tapPhoebe(r.left + r.width / 2, r.top + r.height * 0.5);
    });

    lookBtns.forEach((b, i) => {
      const choose = () => {
        setLook(i);
        Sound.whoosh();
        Sound.sparkle();
        replay(b, 'phoebetap-bump');
        replay(body, 'phoebetap-squish');
        ctx.burst(b, 6);
        Phoebe.say({ short: true });
      };
      b.addEventListener('pointerdown', e => { e.preventDefault(); choose(); });
      b.addEventListener('click', e => { if (e.detail === 0) choose(); });
    });

    const sayHi = () => ctx.speak(T[ctx.L].hi, 200, () => Phoebe.say({ short: true }));
    ctx.prompt(T[ctx.L].hi);
    ctx.onRepeat(() => { ctx.prompt(T[ctx.L].hi); sayHi(); });
    sayHi();
  }
});
})();
