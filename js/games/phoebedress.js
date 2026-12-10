/* Dress up Phoebe — free play. A big Phoebe and a wardrobe of 8 huge buttons: two hats (they switch her picture)
   and six things that sit on top of the picture (crown, bow, sunglasses, flower, tomato, balloon).
   Every tap puts something on or takes it off: pop + sparkle, she squishes, a short "chubi", and the word is spoken.
   After every 4 changes she does a happy hop with a longer "chubi". No wrong answers, no levels. */
(() => {
  // all words of this game (tools/phrases.js reads Phoebe.TEXT for the voice recordings)
  const T = Phoebe.text('phoebedress', {
    nl: {
      intro: 'Kleed Phoebe aan!',
      hat: 'Een hoed!', santa: 'Een kerstmuts!', crown: 'Een kroon!', bow: 'Een strik!', glasses: 'Een zonnebril!',
      flower: 'Een bloem!', tomato: 'Een tomaat!', balloon: 'Een ballon!',
      off: 'Weg!',
      happy: ['Wat mooi!', 'Phoebe is zo mooi!']
    },
    pl: {
      intro: 'Ubierz Phoebe!',
      hat: 'Kapelusz!', santa: 'Czapka Mikołaja!', crown: 'Korona!', bow: 'Kokardka!', glasses: 'Okulary!',
      flower: 'Kwiatek!', tomato: 'Pomidor!', balloon: 'Balonik!',
      off: 'Nie ma!',
      happy: ['Ślicznie!', 'Phoebe jest śliczna!']
    },
    en: {
      intro: 'Dress up Phoebe!',
      hat: 'A hat!', santa: 'A Santa hat!', crown: 'A crown!', bow: 'A bow!', glasses: 'Sunglasses!',
      flower: 'A flower!', tomato: 'A tomato!', balloon: 'A balloon!',
      off: 'All gone!',
      happy: ['So pretty!', 'Phoebe looks lovely!']
    }
  });
  GAME_TITLES.phoebedress = { nl: 'Phoebe aankleden', pl: 'Ubierz Phoebe', en: 'Dress up Phoebe' };

  // pink heart-ish sunglasses; lens centres sit on her eyes (41% and 57.6% of the picture)
  const GLASSES = `<svg viewBox="0 0 100 40" aria-hidden="true">
    <path d="M7 15 L1 9 M93 15 L99 9" stroke="#3a2350" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <path d="M42 17 Q50 11 58 17" stroke="#ff5fa2" stroke-width="4" stroke-linecap="round" fill="none"/>
    <rect x="7" y="4" width="37" height="30" rx="13" fill="#3a2350" stroke="#ff5fa2" stroke-width="3.5"/>
    <rect x="56" y="4" width="37" height="30" rx="13" fill="#3a2350" stroke="#ff5fa2" stroke-width="3.5"/>
    <path d="M13 15 Q15 9 22 8 M62 15 Q64 9 71 8" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>
  </svg>`;

  // wardrobe order; look = a hat that switches her picture, everything else is an overlay
  const ITEMS = [
    { id: 'hat', look: 'hat' },
    { id: 'santa', look: 'santa' },
    { id: 'crown', art: '👑' },
    { id: 'glasses', art: GLASSES },
    { id: 'bow', art: '🎀' },
    { id: 'flower', art: '🌸' },
    { id: 'tomato', art: '🍅' },
    { id: 'balloon', art: '🎈' }
  ];
  // where the overlays sit, in % of the 500x500 picture: [x, y, size (% of picture width), rotation]; per look when it differs
  const SPOT = {
    crown: { plain: [50, 31, 21, -4] },
    glasses: { plain: [49.3, 67, 34, 0] },
    bow: { plain: [29, 47, 15, -18], hat: [26, 58, 13, -18], santa: [26, 58, 13, -18] },
    flower: { plain: [71, 44, 12, 12], hat: [75, 57, 11, 12], santa: [75, 57, 11, 12] },
    tomato: { plain: [66, 86, 12, 0] },
    balloon: { plain: [15, 26, 22, -8] }
  };
  // hat buttons show a crop of the real picture (Phoebe's head with the hat)
  const CROP = { hat: '147% 50% 34%', santa: '131.6% 29% 62.5%' };

  App.register({
    id: 'phoebedress',
    color: '#9b6bff',
    maxLevel: 0,
    icon: () => Phoebe.tile('santa', '🎀'),
    start(ctx) {
      Phoebe.preload();
      let L = ctx.newRound();
      let look = 'plain', changes = 0;
      const on = new Set();

      const wrap = h('div', 'phoebedress-wrap', `
        <div class="phoebedress-stagebox">
          <div class="phoebedress-doll">
            <div class="phoebedress-body phoebe-anim">
              ${Phoebe.looks.map(k => `<img class="phoebedress-img" data-look="${k}" src="${Phoebe.img(k)}" alt="" draggable="false">`).join('')}
              ${ITEMS.filter(it => !it.look).map(it => `<span class="phoebedress-acc phoebedress-acc-${it.id}" data-id="${it.id}"><span class="phoebedress-in${it.id === 'balloon' ? ' phoebe-anim' : ''}">${it.art}</span></span>`).join('')}
              <span class="phoebedress-head"></span>
              <span class="phoebedress-hit"></span>
            </div>
          </div>
        </div>
        <div class="phoebedress-wardrobe"><div class="phoebedress-grid"></div></div>`);
      ctx.stage.appendChild(wrap);
      const body = wrap.querySelector('.phoebedress-body');
      const head = wrap.querySelector('.phoebedress-head');
      const imgs = [...wrap.querySelectorAll('.phoebedress-img')];
      const accs = {};
      wrap.querySelectorAll('.phoebedress-acc').forEach(a => { accs[a.dataset.id] = a; });
      const grid = wrap.querySelector('.phoebedress-grid');
      const btns = {};
      ITEMS.forEach((it, i) => {
        const inner = it.look
          ? `<span class="phoebedress-crop" style="background-image:url('${Phoebe.img(it.look)}');background-size:${CROP[it.id].split(' ')[0]};background-position:${CROP[it.id].split(' ').slice(1).join(' ')}"></span>`
          : `<span class="phoebedress-art">${it.art}</span>`;
        const b = h('button', 'phoebedress-item phoebedress-item-' + it.id, inner);
        b.type = 'button';
        b.addEventListener('pointerdown', e => { e.preventDefault(); toggle(it, b, i); });
        grid.appendChild(b);
        btns[it.id] = b;
      });

      function labels() {
        ITEMS.forEach(it => btns[it.id].setAttribute('aria-label', T[L][it.id]));
      }

      function render() {
        imgs.forEach(im => im.classList.toggle('on', im.dataset.look === look));
        Object.keys(accs).forEach(id => {
          const a = accs[id];
          const [x, y, s, r] = SPOT[id][look] || SPOT[id].plain;
          a.style.setProperty('--x', x + '%');
          a.style.setProperty('--y', y + '%');
          a.style.setProperty('--s', s);
          a.style.setProperty('--r', r + 'deg');
          a.classList.toggle('on', on.has(id));
        });
        ITEMS.forEach(it => btns[it.id].classList.toggle('on', it.look ? look === it.look : on.has(it.id)));
      }

      function restart(el, cls) {
        el.classList.remove('squish', 'hop', 'press');
        void el.offsetWidth;
        el.classList.add(cls);
      }
      const squish = () => restart(body, 'squish');
      function doHop() {
        restart(body, 'hop');
        Sound.sparkle();
        ctx.burst(head, 14);
      }

      function toggle(it, btn, i) {
        let put;
        if (it.look) {
          put = look !== it.look;
          look = put ? it.look : 'plain';
          if (put) on.delete('crown');
        } else {
          put = !on.has(it.id);
          if (put) on.add(it.id); else on.delete(it.id);
          if (put && it.id === 'crown') look = 'plain';
        }
        render();
        restart(btn, 'press');
        squish();
        Sound.pop(i);
        if (put) {
          Sound.sparkle();
          ctx.burst(it.look ? head : accs[it.id], 8);
        }
        changes++;
        const hop = changes % 4 === 0;
        const sayL = L;
        const word = put ? T[sayL][it.id] : T[sayL].off;
        ctx.prompt(word);
        const parts = [() => Phoebe.say({ short: true, stopSpeech: true }), 60, { t: word, L: sayL }];
        if (hop) {
          // happy hop: always happens, even when the next tap cuts the sentence short
          ctx.st.rounds++;
          Store.save();
          let hopped = false;
          const hopNow = () => { if (!hopped) { hopped = true; doHop(); } };
          parts.push(200, () => { hopNow(); return Phoebe.say({ long: true }); }, 100, { t: pick(T[sayL].happy), L: sayL });
          // after the happy moment (or when the next tap cuts it short): a tomato for his collection
          ctx.speak(...parts).then(async () => { hopNow(); await Phoebe.reward(ctx); });
          // Mix mode: next language after every hop
          L = ctx.newRound();
          labels();
        } else {
          ctx.speak(...parts);
        }
      }

      // tapping Phoebe herself: squish + chubi
      wrap.querySelector('.phoebedress-hit').addEventListener('pointerdown', e => {
        e.preventDefault();
        squish();
        Phoebe.say({ short: true, stopSpeech: true });
      });

      const intro = () => {
        ctx.prompt(T[L].intro);
        return ctx.speak(T[L].intro, 200, () => Phoebe.say({ short: true }));
      };
      labels();
      render();
      ctx.onRepeat(intro);
      intro();
    }
  });
})();
