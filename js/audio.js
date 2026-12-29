/* =========================================================
   Sound effects (synthesised with Web Audio — no files needed)
   ========================================================= */
const Sound = (() => {
  let ac = null, out = null, nbuf = null;
  let enabled = true;

  /* real recordings (sfx/<id>.mp3) — synthesized sounds below are only a fallback */
  const SFX_IDS = ['cow', 'pig', 'sheep', 'chicken', 'duck', 'horse', 'dog', 'cat', 'car', 'bus', 'tractor', 'truck', 'plane',
    'helicopter', 'train', 'boat', 'ship', 'firetruck', 'police', 'excavator',
    'ui-correct', 'ui-wrong', 'ui-pop', 'ui-fanfare', 'ui-sparkle', 'ui-whoosh', 'ui-scrub', 'ui-brush', 'ui-water', 'ui-munch', 'ui-giggle', 'ui-brake', 'ui-bubble'];
  const sfxBuf = {}, sfxRaw = {};
  let lastSfx = null;
  function decodeSfx(id) {
    if (!ac || !sfxRaw[id] || sfxBuf[id]) return;
    const b = sfxRaw[id]; sfxRaw[id] = null;
    try { ac.decodeAudioData(b, buf => { sfxBuf[id] = buf; }, () => {}); } catch (e) { /* ignore */ }
  }
  SFX_IDS.forEach(id => fetch(`sfx/${id}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if (b) { sfxRaw[id] = b; decodeSfx(id); } }).catch(() => {}));

  function init() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      const comp = ac.createDynamicsCompressor();
      out = ac.createGain();
      out.gain.value = 0.8;
      out.connect(comp);
      comp.connect(ac.destination);
      const len = ac.sampleRate * 2;
      nbuf = ac.createBuffer(1, len, ac.sampleRate);
      const d = nbuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      SFX_IDS.forEach(decodeSfx);
      // phones pause the audio engine (phone voice, lock screen, notifications) — restart it automatically
      ac.onstatechange = () => { if (ac.state === 'suspended' || ac.state === 'interrupted') setTimeout(kick, 250); };
    }
    kick();
    return ac;
  }
  function kick() {
    if (ac && ac.state !== 'running' && ac.state !== 'closed') { try { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ } }
  }
  // every tap is allowed to (re)start audio — do it on all of them
  ['pointerdown', 'touchend', 'click'].forEach(ev => document.addEventListener(ev, () => init(), { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  // iPhone: play like a media app (not interrupted by the ringer switch / other audio)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ignore */ }
  // run fn now, or as soon as the audio engine is running again
  function whenRunning(fn) {
    if (ac.state === 'running') { fn(); return; }
    kick();
    const t0 = Date.now();
    const iv = setInterval(() => {
      if (ac.state === 'running') { clearInterval(iv); fn(); }
      else if (Date.now() - t0 > 2500) clearInterval(iv);
      else kick();
    }, 100);
  }
  const ready = () => enabled && ac && ac.state !== 'closed';
  // play a real recording; returns false if it is not loaded (caller then uses the synth fallback)
  function playBuf(id, o = {}) {
    const b = sfxBuf[id];
    if (!b || !ready()) return false;
    whenRunning(() => {
      const src = ac.createBufferSource(), g = ac.createGain();
      src.buffer = b;
      src.playbackRate.value = o.rate || 1;
      const t = now(), dur = Math.min(o.dur || b.duration, b.duration - (o.offset || 0));
      g.gain.setValueAtTime(o.vol ?? 0.9, t);
      if (o.dur) { g.gain.setValueAtTime(o.vol ?? 0.9, t + Math.max(0, dur / (o.rate || 1) - 0.06)); g.gain.linearRampToValueAtTime(0, t + dur / (o.rate || 1)); }
      src.connect(g); g.connect(out);
      src.start(t, o.offset || 0, o.dur ? dur : undefined);
    });
    return true;
  }
  const now = () => ac.currentTime + 0.03;

  function envGain(t, dur, vol, o) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    if (o.env) {
      o.env.forEach(([dt, v]) => g.gain.linearRampToValueAtTime(vol * v, t + dt));
    } else {
      const a = o.a ?? 0.01, r = o.r ?? 0.05;
      g.gain.linearRampToValueAtTime(vol, t + a);
      g.gain.setValueAtTime(vol, t + Math.max(a, dur - r));
      g.gain.linearRampToValueAtTime(0, t + dur);
    }
    return g;
  }
  function setFreq(param, f, t) {
    if (Array.isArray(f)) {
      param.setValueAtTime(f[0], t);
      f.slice(1).forEach(([dt, v]) => param.linearRampToValueAtTime(v, t + dt));
    } else param.setValueAtTime(f, t);
  }
  function tone(type, f, t, dur, vol, o = {}) {
    const osc = ac.createOscillator();
    osc.type = type;
    setFreq(osc.frequency, f, t);
    const g = envGain(t, dur, vol, o);
    let node = osc;
    if (o.lp) {
      const fl = ac.createBiquadFilter();
      fl.type = 'lowpass';
      if (o.q) fl.Q.value = o.q;
      setFreq(fl.frequency, o.lp, t);
      osc.connect(fl); node = fl;
    }
    node.connect(g); g.connect(out);
    if (o.vib) {
      const l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
      l.connect(lg); lg.connect(osc.frequency);
      l.start(t); l.stop(t + dur + 0.05);
    }
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function noise(t, dur, vol, o = {}) {
    const s = ac.createBufferSource();
    s.buffer = nbuf; s.loop = true;
    const fl = ac.createBiquadFilter();
    fl.type = o.type || 'bandpass';
    fl.Q.value = o.q ?? 1;
    setFreq(fl.frequency, o.f ?? 1000, t);
    const g = envGain(t, dur, vol, o);
    s.connect(fl); fl.connect(g); g.connect(out);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  const horn = (t, freqs, dur, vol = 0.07) => freqs.forEach(f => tone('square', f, t, dur, vol, { lp: 2200, a: 0.01, r: 0.03 }));

  /* ---- vehicle sounds: each returns its duration in seconds ---- */
  const V = {
    car(t) {
      tone('sawtooth', [70, [0.5, 140], [1.0, 95]], t, 1.1, 0.18, { lp: 700, a: 0.05, r: 0.2 });
      tone('sawtooth', [35, [0.5, 70], [1.0, 48]], t, 1.1, 0.12, { lp: 400, a: 0.05, r: 0.2 });
      horn(t + 1.05, [420, 525], 0.16); horn(t + 1.3, [420, 525], 0.22);
      return 1.6;
    },
    police(t) {
      const sweep = [600, [0.5, 1300], [1.0, 600], [1.5, 1300], [2.0, 600]];
      tone('triangle', sweep, t, 2.0, 0.16, { a: 0.05, r: 0.1 });
      tone('square', sweep, t, 2.0, 0.03, { lp: 2200, a: 0.05, r: 0.1 });
      return 2.0;
    },
    bus(t) {
      tone('sawtooth', [50, [0.8, 75]], t, 0.9, 0.16, { lp: 500, a: 0.05, r: 0.2 });
      noise(t + 0.1, 0.6, 0.3, { type: 'highpass', f: 2500, env: [[0.02, 1], [0.6, 0]] });
      horn(t + 0.85, [277, 349], 0.55, 0.08);
      return 1.45;
    },
    tractor(t) {
      let k = t;
      for (let i = 0; i < 16; i++) {
        tone('sine', [95, [0.06, 45]], k, 0.08, 0.45);
        noise(k, 0.06, 0.3, { type: 'lowpass', f: 500 });
        k += 0.125 - i * 0.002;
      }
      tone('sawtooth', [40, [1.8, 55]], t, 1.9, 0.06, { lp: 300 });
      return 2.0;
    },
    truck(t) {
      tone('sawtooth', [45, [0.6, 70]], t, 0.7, 0.16, { lp: 400, a: 0.05 });
      [185, 233, 277].forEach(f => tone('sawtooth', f, t + 0.5, 0.9, 0.07, { lp: 1400, a: 0.06, r: 0.15, vib: [5, 3] }));
      return 1.45;
    },
    plane(t) {
      noise(t, 2.4, 0.55, { f: [300, [1.2, 2200], [2.4, 700]], q: 1.2, env: [[1.0, 1], [1.8, 0.8], [2.4, 0]] });
      noise(t, 2.4, 0.3, { type: 'lowpass', f: 400, env: [[1.0, 1], [2.4, 0]] });
      tone('sine', [900, [1.2, 2400], [2.4, 1500]], t, 2.4, 0.025, { a: 1, r: 1 });
      return 2.4;
    },
    helicopter(t) {
      for (let i = 0; i < 26; i++) {
        const k = t + i * 0.072;
        noise(k, 0.05, 0.55, { type: 'lowpass', f: 260, a: 0.005, r: 0.03 });
        tone('sine', [70, [0.05, 50]], k, 0.05, 0.25, { a: 0.005, r: 0.03 });
      }
      noise(t, 1.9, 0.05, { f: 3000, q: 0.8, env: [[0.3, 1], [1.6, 1], [1.9, 0]] });
      return 1.9;
    },
    train(t) {
      const whistle = (s, d) => {
        [740, 932].forEach(f => tone('sine', f, s, d, 0.09, { a: 0.04, r: 0.08, vib: [6, 6] }));
        noise(s, d, 0.08, { f: 1800, q: 3, a: 0.04, r: 0.08 });
      };
      whistle(t, 0.35); whistle(t + 0.45, 0.7);
      let k = t + 1.2;
      for (let i = 0; i < 10; i++) {
        noise(k, 0.12, 0.38, { f: 1200, q: 0.7, env: [[0.01, 1], [0.12, 0]] });
        k += 0.2 - i * 0.01;
      }
      return 2.6;
    },
    boat(t) {
      const h = (s, d) => [147, 220].forEach(f => tone('sawtooth', f, s, d, 0.09, { lp: 700, a: 0.05, r: 0.1 }));
      h(t, 0.45); h(t + 0.6, 0.9);
      noise(t, 1.6, 0.1, { type: 'lowpass', f: [800, [0.8, 400], [1.6, 900]], env: [[0.4, 1], [1.6, 0]] });
      return 1.6;
    },
    ship(t) {
      [73, 110].forEach(f => tone('sawtooth', f, t, 1.6, 0.15, { lp: 450, a: 0.15, r: 0.3, vib: [3, 1] }));
      noise(t, 1.8, 0.08, { type: 'lowpass', f: 500, env: [[0.5, 1], [1.8, 0]] });
      return 1.8;
    },
    firetruck(t) {
      for (let i = 0; i < 4; i++) {
        const f = i % 2 ? 880 : 660, s = t + i * 0.45;
        tone('triangle', f, s, 0.45, 0.16, { a: 0.02, r: 0.02 });
        tone('square', f, s, 0.45, 0.035, { lp: 2000, a: 0.02, r: 0.02 });
      }
      return 1.85;
    },
    excavator(t) {
      tone('sawtooth', [140, [0.9, 330], [1.1, 300]], t, 1.1, 0.1, { lp: 900, a: 0.1, r: 0.15 });
      tone('sawtooth', [45, [1, 60]], t, 1.1, 0.12, { lp: 300 });
      for (let i = 0; i < 3; i++) tone('square', 1040, t + 1.2 + i * 0.4, 0.22, 0.06, { lp: 3000 });
      return 2.3;
    }
  };

  /* ---- farm animals (cartoon-style synthesis) ---- */
  Object.assign(V, {
    cow(t) {
      tone('sawtooth', [105, [0.2, 122], [1.2, 92]], t, 1.3, 0.3, { lp: [250, [0.35, 950], [1.3, 300]], q: 4, a: 0.12, r: 0.35, vib: [5, 2] });
      tone('sawtooth', [52, [1.2, 46]], t, 1.3, 0.12, { lp: 300, a: 0.15, r: 0.35 });
      return 1.4;
    },
    pig(t) {
      [0, 0.24, 0.5].forEach((d, i) => {
        tone('sawtooth', [230 - i * 10, [0.13, 150]], t + d, 0.15, 0.28, { lp: [1500, [0.15, 450]], q: 6, a: 0.01, r: 0.05 });
        noise(t + d, 0.13, 0.12, { type: 'lowpass', f: 700, a: 0.01, r: 0.05 });
      });
      return 0.75;
    },
    sheep(t) {
      tone('sawtooth', [340, [0.7, 300]], t, 0.8, 0.18, { lp: 1600, q: 3, vib: [9, 28], a: 0.04, r: 0.25 });
      tone('sawtooth', [680, [0.7, 600]], t, 0.8, 0.05, { lp: 2500, vib: [9, 50], a: 0.04, r: 0.25 });
      return 0.9;
    },
    chicken(t) {
      [0, 0.16, 0.3, 0.42].forEach((d, i) => tone('square', [650 + i * 30, [0.04, 950], [0.08, 600]], t + d, 0.09, 0.1, { lp: 2600 }));
      tone('square', [700, [0.12, 1150], [0.45, 800]], t + 0.6, 0.5, 0.1, { lp: 2600, vib: [18, 30], a: 0.02, r: 0.15 });
      return 1.15;
    },
    duck(t) {
      [0, 0.32].forEach(d => {
        tone('sawtooth', [320, [0.2, 250]], t + d, 0.22, 0.24, { lp: [2600, [0.22, 900]], q: 8, vib: [35, 18], a: 0.01, r: 0.06 });
        noise(t + d, 0.2, 0.08, { f: 1300, q: 4, a: 0.01, r: 0.06 });
      });
      return 0.6;
    },
    horse(t) {
      tone('sawtooth', [520, [0.25, 980], [0.9, 520], [1.4, 300]], t, 1.4, 0.13, { lp: 2800, vib: [13, 45], a: 0.05, r: 0.35 });
      tone('sawtooth', [260, [0.25, 490], [1.4, 150]], t, 1.4, 0.06, { lp: 1500, vib: [13, 22], a: 0.05, r: 0.35 });
      noise(t + 1.3, 0.4, 0.15, { type: 'lowpass', f: 600, a: 0.05, r: 0.2 });
      return 1.75;
    },
    dog(t) {
      [0, 0.28].forEach(d => {
        tone('sawtooth', [300, [0.11, 170]], t + d, 0.13, 0.32, { lp: [1800, [0.13, 400]], q: 3, a: 0.005, r: 0.05 });
        noise(t + d, 0.09, 0.22, { type: 'lowpass', f: 1000, a: 0.005, r: 0.04 });
      });
      return 0.55;
    },
    cat(t) {
      tone('sawtooth', [480, [0.25, 760], [0.75, 430]], t, 0.8, 0.16, { lp: [600, [0.25, 2300], [0.8, 700]], q: 5, a: 0.05, r: 0.2 });
      return 0.85;
    }
  });

  // extra recordings that are loaded on demand (e.g. Phoebe's voice clips); played like the other recordings
  const extraLoading = {};
  let lastExtra = null;
  function loadExtra(id, url) {
    if (sfxBuf[id] || sfxRaw[id] || extraLoading[id]) return;
    extraLoading[id] = true;
    if (!SFX_IDS.includes(id)) SFX_IDS.push(id);
    fetch(url).then(r => r.ok ? r.arrayBuffer() : null)
      .then(b => { if (b) { sfxRaw[id] = b; decodeSfx(id); } else delete extraLoading[id]; })
      .catch(() => { delete extraLoading[id]; });
  }
  // returns the length in seconds (0 when it could not play); solo: stop the previous extra clip first
  function playExtra(id, o = {}) {
    const b = sfxBuf[id];
    if (!b || !ready()) return 0;
    whenRunning(() => {
      if (o.solo && lastExtra) { try { lastExtra.stop(); } catch (e) { /* ignore */ } }
      const src = ac.createBufferSource(), g = ac.createGain();
      src.buffer = b;
      src.playbackRate.value = o.rate || 1;
      g.gain.value = o.vol ?? 0.9;
      src.connect(g); g.connect(out);
      src.start(now());
      lastExtra = src;
    });
    return b.duration / (o.rate || 1);
  }

  return {
    init,
    loadExtra,
    playExtra,
    hasExtra: id => !!sfxBuf[id],
    set enabled(v) { enabled = v; },
    get enabled() { return enabled; },
    vehicle(id) {
      if (!ready()) return 0;
      const b = sfxBuf[id];
      if (b) {
        whenRunning(() => {
          if (lastSfx) { try { lastSfx.stop(); } catch (e) { /* ignore */ } }
          const src = ac.createBufferSource(), g = ac.createGain();
          src.buffer = b; g.gain.value = 0.95;
          src.connect(g); g.connect(out);
          src.start(now());
          lastSfx = src;
        });
        return b.duration;
      }
      if (!V[id]) return 0;
      if (ac.state !== 'running') { kick(); }
      return V[id](now());
    },
    pop(step = 0) { if (playBuf('ui-pop', { rate: 1 + Math.min(step, 10) * 0.05, vol: 0.8 })) return; if (!ready()) return; tone('sine', [500 + step * 60, [0.08, 900 + step * 80]], now(), 0.12, 0.3); },
    tap() { if (playBuf('ui-pop', { rate: 1.35, vol: 0.35 })) return; if (!ready()) return; tone('triangle', [700, [0.05, 500]], now(), 0.07, 0.15); },
    correct() {
      if (playBuf('ui-correct', { vol: 0.75 })) return;
      if (!ready()) return;
      const t = now();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone('triangle', f, t + i * 0.08, 0.22, 0.22));
      tone('sine', 2093, t + 0.32, 0.3, 0.06);
    },
    wrong() {
      if (playBuf('ui-wrong', { vol: 0.55 })) return;
      if (!ready()) return;
      const t = now();
      tone('sine', [392, [0.15, 370]], t, 0.16, 0.16);
      tone('sine', [311, [0.2, 294]], t + 0.17, 0.24, 0.16);
    },
    fanfare() {
      if (playBuf('ui-fanfare', { vol: 0.8 })) { playBuf('ui-sparkle', { vol: 0.6 }); return; }
      if (!ready()) return;
      const t = now();
      const n = [523.25, 523.25, 523.25, 659.25, 783.99, 1046.5], d = [0, 0.12, 0.24, 0.36, 0.52, 0.7];
      n.forEach((f, i) => {
        const len = i === 5 ? 0.7 : 0.11;
        tone('square', f, t + d[i], len, 0.07, { lp: 2500 });
        tone('triangle', f, t + d[i], len, 0.15);
      });
      for (let i = 0; i < 12; i++) tone('sine', 1500 + Math.random() * 2500, t + 0.75 + i * 0.05, 0.12, 0.06);
    },
    sparkle() {
      if (playBuf('ui-sparkle', { vol: 0.7 })) return;
      if (!ready()) return;
      const t = now();
      for (let i = 0; i < 10; i++) tone('sine', 1500 + Math.random() * 2500, t + i * 0.05, 0.12, 0.07);
    },
    scrub() { if (playBuf('ui-scrub', { vol: 0.5, offset: Math.random() * 0.3, dur: 0.22 })) return; if (!ready()) return; noise(now(), 0.14, 0.14, { f: 1500 + Math.random() * 2000, q: 2 }); },
    whoosh() { if (playBuf('ui-whoosh', { vol: 0.6 })) return; if (!ready()) return; noise(now(), 0.45, 0.2, { f: [300, [0.45, 2200]], q: 1 }); },
    bubble() { if (playBuf('ui-bubble', { vol: 0.5, rate: 0.9 + Math.random() * 0.4, dur: 0.35 })) return; if (!ready()) return; tone('sine', [300 + Math.random() * 300, [0.06, 900]], now(), 0.08, 0.08); },
    // musical note with a friendly "toeter" (horn) colour
    // soft firework: a low thump and a sparkly crackle (never loud)
    boom() {
      if (!ready()) return; const t = now();
      tone('sine', [130, [0.25, 45]], t, 0.3, 0.3); noise(t, 0.35, 0.22, { type: 'lowpass', f: 600, env: [[0.01, 1], [0.35, 0]] });
      for (let i = 0; i < 8; i++) noise(t + 0.2 + Math.random() * 0.6, 0.03, 0.05, { f: 3500 + Math.random() * 2500, q: 2, a: 0.002, r: 0.02 });
    },
    note(f, len = 0.45) {
      if (!ready()) return;
      const t = now();
      tone('triangle', f, t, len, 0.22, { a: 0.01, r: 0.2 });
      tone('square', f, t, len * 0.8, 0.05, { lp: 1800, a: 0.01, r: 0.2 });
      tone('sine', f * 2, t, 0.12, 0.05, { a: 0.005, r: 0.08 });
    },
    snap() { if (playBuf('ui-pop', { rate: 0.85, vol: 0.8 })) return; if (!ready()) return; const t = now(); noise(t, 0.05, 0.3, { f: 2500, q: 2, a: 0.002, r: 0.04 }); tone('sine', [900, [0.08, 1300]], t, 0.1, 0.15); },
    shutter(up = true) {
      if (!ready()) return;
      const t = now();
      for (let i = 0; i < 9; i++) noise(t + i * 0.045, 0.03, 0.18, { f: up ? 1200 + i * 120 : 2200 - i * 120, q: 4, a: 0.002, r: 0.02 });
    },
    rev(speed = 0.5) {
      if (playBuf('tractor', { offset: 0.3 + Math.random() * 0.5, dur: 0.24, rate: 0.9 + speed * 0.3, vol: 0.35 })) return;
      if (!ready()) return;
      const f = 60 + speed * 80;
      tone('sawtooth', [f, [0.18, f * 1.25]], now(), 0.22, 0.09, { lp: 600, a: 0.02, r: 0.08 });
    },
    brake() { if (playBuf('ui-brake', { vol: 0.6 })) return; if (!ready()) return; noise(now(), 0.45, 0.15, { f: [3500, [0.45, 2500]], q: 8, a: 0.02, r: 0.15 }); },
    honk() { if (playBuf('car', { vol: 0.8 })) return; if (!ready()) return; const t = now(); horn(t, [420, 525], 0.14); horn(t + 0.2, [420, 525], 0.2); },
    blend() {
      if (playBuf('ui-brush', { rate: 0.7, vol: 0.85, dur: 1.6 })) return;
      if (!ready()) return;
      tone('sawtooth', [90, [0.3, 140], [1.5, 120]], now(), 1.6, 0.12, { lp: 900, a: 0.05, r: 0.2 });
    },
    giggle() {
      if (playBuf('ui-giggle', { vol: 0.8 })) return;
      if (!ready()) return;
      const t = now();
      [0, 0.12, 0.23, 0.33].forEach((d, i) => tone('sine', [620 + i * 90, [0.04, 900 + i * 110], [0.09, 700 + i * 90]], t + d, 0.1, 0.16, { vib: [28, 30] }));
    },
    water(dur = 1.2) { if (playBuf('ui-water', { vol: 0.6, dur: Math.min(dur, 1.6) })) return; if (!ready()) return; noise(now(), dur, 0.16, { type: 'bandpass', f: 2400, q: 0.6, env: [[0.1, 1], [dur - 0.2, 0.9], [dur, 0]] }); },
    pop2() { if (!ready()) return; const t = now(); tone('sine', [900, [0.06, 250]], t, 0.08, 0.25); noise(t, 0.05, 0.15, { f: 3000, q: 1 }); },
    munch() {
      if (playBuf('ui-munch', { vol: 0.8 })) return;
      if (!ready()) return;
      const t = now();
      for (let i = 0; i < 4; i++) noise(t + i * 0.18, 0.1, 0.35, { f: 700 + Math.random() * 600, q: 1.5, a: 0.005, r: 0.06 });
    },
    ding(step = 0) { if (playBuf('ui-correct', { rate: Math.pow(2, Math.min(step, 12) / 12), vol: 0.55, dur: 0.6 })) return; if (!ready()) return; const t = now(); tone('sine', 1046.5 * Math.pow(2, step / 12), t, 0.35, 0.15, { a: 0.005, r: 0.3 }); tone('sine', 2093 * Math.pow(2, step / 12), t, 0.2, 0.05, { a: 0.005, r: 0.15 }); }
  };
})();

/* =========================================================
   Speech (uses the phone's built-in voices)
   ========================================================= */
const IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const Speech = (() => {
  const synth = window.speechSynthesis;
  let voices = [];
  let rate = 0.9;
  let counter = 0;
  let pendingResolve = null;
  let current = null; // keep a reference (Chrome bug: GC drops onend)

  function load() { if (synth) voices = synth.getVoices(); }
  // Phones only allow speech after it was started inside a tap. Recorded clips load first (async),
  // so we "wake up" the phone voice with a silent utterance on the very first touch.
  let unlocked = false;
  // iPhone: one shared <audio> element, unlocked by the first tap, plays every voice clip
  let voiceEl = null;
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (IOS) {
      voiceEl = voiceEl || new Audio();
      voiceEl.preload = 'auto';
      voiceEl.setAttribute('playsinline', '');
      try { voiceEl.src = SILENT; const p = voiceEl.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ }
    }
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  if (synth) {
    load();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', load);
    else synth.onvoiceschanged = load;
  }

  const PREF = { nl: ['nl-nl', 'nl-be'], pl: ['pl-pl'], en: ['en-gb', 'en-us', 'en-au'] };
  function voiceFor(L) {
    const cands = voices.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(L));
    if (!cands.length) return null;
    const score = v => {
      const lang = v.lang.replace('_', '-').toLowerCase();
      let s = 0;
      const i = PREF[L].indexOf(lang);
      if (i >= 0) s += 6 - i * 2;
      if (/google|enhanced|premium|natural|neural|siri/i.test(v.name)) s += 3;
      if (/compact|novelty|eloquence|bad news|bells|whisper|zarvox|trinoids|jester|organ|bubbles|boing|cellos|albert|fred|junior|ralph|kathy|superstar|wobble|grandma|grandpa|rocko|shelley|sandy|flo|reed|eddy/i.test(v.name)) s -= 5;
      return s;
    };
    return cands.sort((a, b) => score(b) - score(a))[0];
  }

  /* ---- recorded voice clips (natural voices, generated with Chatterbox) ---- */
  let manifest = null;           // { nl: Set(fileHash), ... }
  const bufCache = new Map();    // url -> Promise<AudioBuffer>
  let curClip = null;
  const ready = fetch('voice/manifest.json').then(r => r.ok ? r.json() : null).then(m => {
    if (m) { manifest = {}; for (const L in m) manifest[L] = new Set(m[L]); }
  }).catch(() => {});
  function clipUrl(sentence, L) {
    if (!manifest || !manifest[L] || !window.VoiceKey) return null;
    const f = VoiceKey.voiceFile(VoiceKey.voiceKey(sentence));
    return manifest[L].has(f) ? `voice/${L}/${f}.mp3` : null;
  }
  function loadClip(url) {
    if (!bufCache.has(url)) {
      const ac = Sound.init();
      if (!ac) return Promise.reject(new Error('no audio'));
      const p = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => new Promise((res, rej) => ac.decodeAudioData(b, res, rej)));
      p.catch(() => bufCache.delete(url));
      bufCache.set(url, p);
    }
    return bufCache.get(url);
  }
  function stopClip() {
    if (voiceEl && !voiceEl.paused) { try { voiceEl.pause(); } catch (e) { /* ignore */ } }
    if (!curClip) return;
    const c = curClip; curClip = null;
    try { c.src.onended = null; c.src.stop(); } catch (e) { /* ignore */ }
    c.done();
  }
  async function playBuffer(buf) {
    const ac = Sound.init();
    for (let i = 0; i < 8 && ac.state !== 'running'; i++) {
      try { await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 120))]); } catch (e) { /* ignore */ }
    }
    if (ac.state !== 'running') throw new Error('audio locked');
    return new Promise(res => {
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate <= 0.8 ? 0.92 : rate >= 1 ? 1.06 : 1;
      src.connect(ac.destination);
      let t = null;
      const finish = () => { clearTimeout(t); if (curClip === c) curClip = null; res(); };
      const c = { src, done: finish };
      curClip = c;
      src.onended = finish;
      // safety net: never wait longer than the clip itself
      t = setTimeout(finish, buf.duration / src.playbackRate.value * 1000 + 400);
      src.start();
    });
  }

  function playEl(url) {
    return new Promise(res => {
      const el = voiceEl || (voiceEl = new Audio());
      let done = false, t = null;
      const fin = ok => { if (done) return; done = true; clearTimeout(t); el.onended = el.onerror = null; if (curClip === c) curClip = null; res(ok); };
      const c = { src: { stop: () => { try { el.pause(); } catch (e) { /* */ } }, onended: null }, done: () => fin(true) };
      curClip = c;
      el.onended = () => fin(true);
      el.onerror = () => fin(false);
      el.src = url;
      const p = el.play();
      if (p && p.catch) p.catch(() => fin(false));
      t = setTimeout(() => fin(true), 9000);
    });
  }

  // speak text: every sentence uses its recorded clip when there is one, otherwise the phone voice
  async function say(text, L) {
    const my = ++counter;
    if (window.Music) Music.duck(true);
    try { return await sayInner(text, L, my); } finally { if (my === counter && window.Music) Music.duck(false); }
  }
  async function sayInner(text, L, my) {
    if (pendingResolve) { const p = pendingResolve; pendingResolve = null; p(); }
    stopClip();
    if (synth) { try { synth.cancel(); } catch (e) { /* ignore */ } }
    if (!manifest) await Promise.race([ready, new Promise(r => setTimeout(r, 800))]);
    const parts = window.VoiceKey ? VoiceKey.splitSentences(text || '') : [text];
    for (let i = 0; i < parts.length; i++) {
      if (my !== counter) return false;
      const url = clipUrl(parts[i], L);
      let ok = false;
      if (url) {
        const next = parts[i + 1] && clipUrl(parts[i + 1], L);
        if (IOS) {
          if (next) fetch(next).catch(() => {});
          ok = await playEl(url);
        } else {
          try {
            const buf = await loadClip(url);
            if (my !== counter) return false;
            if (next) loadClip(next).catch(() => {});
            await playBuffer(buf);
            ok = true;
          } catch (e) { ok = false; }
        }
      }
      if (my !== counter) return false;
      // no robot voice once the recorded voices are available: the text is on screen anyway
      if (!ok) {
        if (manifest) await new Promise(r => setTimeout(r, 350));
        else await ttsSay(parts[i], L, my);
      }
    }
    return my === counter;
  }

  function ttsSay(text, L, my) {
    return new Promise(resolve => {
      if (my !== counter) { resolve(false); return; }
      if (!synth || !text) { setTimeout(() => resolve(my === counter), 300); return; }
      try { synth.cancel(); } catch (e) { /* ignore */ }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANG_CODES[L] || L;
      const v = voiceFor(L);
      if (v) u.voice = v;
      u.rate = rate;
      u.pitch = 1.1;
      let done = false;
      const fin = () => {
        if (done) return;
        done = true;
        clearTimeout(to);
        if (pendingResolve === fin) pendingResolve = null;
        resolve(my === counter);
      };
      const to = setTimeout(fin, 1200 + text.length * 95 / rate);
      u.onend = fin;
      u.onerror = fin;
      pendingResolve = fin;
      current = u;
      // tiny delay: some Android/Chrome builds drop speak() right after cancel()
      setTimeout(() => { if (!done) { try { synth.resume(); synth.speak(u); } catch (e) { fin(); } } }, 30);
    });
  }

  return {
    say,
    unlock,
    stop() { counter++; stopClip(); if (pendingResolve) { const p = pendingResolve; pendingResolve = null; p(false); } if (synth) synth.cancel(); },
    // number of recorded sentences per language
    clipCount: L => (manifest && manifest[L] ? manifest[L].size : 0),
    // download every clip so the voices also work offline (service worker caches them)
    async downloadAll(onProgress) {
      await ready;
      if (!manifest) return 0;
      const urls = [];
      for (const L in manifest) manifest[L].forEach(f => urls.push(`voice/${L}/${f}.mp3`));
      let done = 0, i = 0;
      const worker = async () => { while (i < urls.length) { const u = urls[i++]; try { await fetch(u); } catch (e) { /* ignore */ } done++; if (onProgress) onProgress(done, urls.length); } };
      await Promise.all(Array.from({ length: 6 }, worker));
      return urls.length;
    },
    set rate(r) { rate = r; },
    get rate() { return rate; },
    voiceFor,
    get supported() { return !!synth; },
    reload: load
  };
})();
