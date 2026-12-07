/* Background music (instrumental). Quiet, and it ducks automatically while someone is speaking.
   Music: Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0. */
const Music = (() => {
  const VOL = 0.2, DUCK = 0.06;
  let el = null, gain = null, cur = null, wanted = null;
  let enabled = Store.d.music !== false;
  function ensure() {
    const ac = Sound.init();
    if (!el) {
      el = new Audio();
      el.loop = true;
      el.preload = 'auto';
      if (ac) {
        try {
          const src = ac.createMediaElementSource(el);
          gain = ac.createGain();
          gain.gain.value = VOL;
          src.connect(gain); gain.connect(ac.destination);
        } catch (e) { gain = null; }
      }
      if (!gain) el.volume = VOL;
    }
    return el;
  }
  function fadeTo(v) {
    if (gain) { const ac = Sound.init(); gain.gain.cancelScheduledValues(ac.currentTime); gain.gain.setTargetAtTime(v, ac.currentTime, 0.12); }
    else if (el) el.volume = v;
  }
  function play(track) {
    wanted = track || null;
    if (!enabled || !track) { pause(); return; }
    ensure();
    if (cur !== track) { cur = track; el.src = `music/${track}.mp3`; }
    if (el.paused) el.play().catch(() => {});
    fadeTo(VOL);
  }
  function pause() { if (el) el.pause(); }
  // which music fits where
  function forGame(g) {
    const season = Season.current();
    const SPECIAL = { music: null, chibibubbles: null, garage: 'sneaky', easter: 'sneaky', teeth: 'polka', hands: 'polka', drive: 'carefree', xmas: 'jinglebells', sint: 'jinglebells', lantern: 'wallpaper' };
    if (g.id in SPECIAL) return SPECIAL[g.id];
    return ({ vehicles: 'monkeys', farm: 'duck', learn: 'merrygo', home: 'wallpaper', party: season === 'xmas' ? 'jinglebells' : 'riley' })[g.cat] || 'carefree';
  }
  const home = () => (Season.current() === 'xmas' ? 'jinglebells' : 'carefree');
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (wanted && enabled) play(wanted); });
  return {
    play, pause, forGame, home,
    duck(on) { if (el && !el.paused) fadeTo(on ? DUCK : VOL); },
    set enabled(v) { enabled = v; Store.d.music = v; Store.save(); if (v) play(wanted); else pause(); },
    get enabled() { return enabled; }
  };
})();
