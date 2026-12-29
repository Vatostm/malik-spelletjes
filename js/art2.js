/* =========================================================
   More drawings: Pompom (our own mascot), toys, clothes, home & party items
   ========================================================= */
const Art2 = (() => {
  const OL = '#22303f';
  const shade = Art.shade;
  const f1 = n => n.toFixed(1);
  const wrap = (vb, inner, cls = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="${cls}"><g stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

  /* ---------------- Pompom: a round, fluffy friend ---------------- */
  function fluff(cx, cy, R, n, bump) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, am = (a0 + a1) / 2;
      const p0 = [cx + R * Math.cos(a0), cy + R * Math.sin(a0)], p1 = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)];
      const pc = [cx + (R + bump) * Math.cos(am), cy + (R + bump) * Math.sin(am)];
      d += (i ? '' : `M${f1(p0[0])} ${f1(p0[1])}`) + ` Q${f1(pc[0])} ${f1(pc[1])} ${f1(p1[0])} ${f1(p1[1])}`;
    }
    return d + 'Z';
  }
  const WEAR = {
    hat: `<path d="M52 74 Q58 26 100 24 Q142 26 148 74 Z" fill="#e63946"/><path d="M70 40 Q100 30 130 40" fill="none" stroke="#ff8fa3" stroke-width="5"/><rect x="46" y="66" width="108" height="16" rx="8" fill="#fff1f1"/><circle cx="100" cy="22" r="12" fill="#fff"/>`,
    santa: `<path d="M54 74 Q70 24 112 20 Q150 22 166 50 L150 58 Q138 40 120 40 Q138 56 146 74 Z" fill="#e63946"/><rect x="48" y="66" width="104" height="16" rx="8" fill="#fff"/><circle cx="160" cy="58" r="11" fill="#fff"/>`,
    party: `<path d="M62 72 L100 2 L138 72 Q100 84 62 72 Z" fill="#7b2ff7"/><path d="M82 38 L114 28 M71 58 L129 46" stroke="#ffd60a" stroke-width="7"/><circle cx="100" cy="4" r="11" fill="#ffd60a"/>`,
    cap: `<path d="M56 72 Q60 30 100 28 Q140 30 144 72 Z" fill="#1e6fe5"/><path d="M140 66 Q176 66 184 76 Q160 82 136 76 Z" fill="#164fae"/><circle cx="100" cy="30" r="5" fill="#164fae"/>`,
    sunglasses: `<rect x="56" y="86" width="38" height="26" rx="10" fill="#2b2d42"/><rect x="106" y="86" width="38" height="26" rx="10" fill="#2b2d42"/><path d="M94 96 H106" stroke-width="4"/><path d="M62 92 l10 0" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M112 92 l10 0" stroke="#fff" stroke-width="3" opacity=".7"/>`,
    scarf: `<path d="M44 140 Q100 162 156 140 L158 156 Q100 178 42 156 Z" fill="#2a9d3f"/><path d="M60 150 l0 12 M80 156 l0 12 M120 156 l0 12 M140 150 l0 12" stroke="#a7e3b2" stroke-width="4"/><path d="M128 156 L136 190 L118 192 L114 160 Z" fill="#2a9d3f"/>`,
    mittens: `<g><ellipse cx="30" cy="132" rx="15" ry="14" fill="#ff7f11"/><ellipse cx="22" cy="122" rx="6" ry="8" fill="#ff7f11"/><ellipse cx="170" cy="132" rx="15" ry="14" fill="#ff7f11"/><ellipse cx="178" cy="122" rx="6" ry="8" fill="#ff7f11"/></g>`,
    boots: `<path d="M56 166 L56 190 L94 190 L94 182 L78 176 L78 166 Z" fill="#ffd60a"/><path d="M144 166 L144 190 L106 190 L106 182 L122 176 L122 166 Z" fill="#ffd60a"/>`,
    umbrella: `<path d="M172 150 L172 64" stroke-width="4"/><path d="M172 150 q0 10 -8 10" fill="none" stroke-width="4"/><path d="M118 70 Q172 6 226 70 Q212 60 199 70 Q186 60 172 70 Q158 60 145 70 Q132 60 118 70 Z" fill="#ff4d9d" transform="translate(-14 0)"/>`
  };
  function pompom(o = {}) {
    const mood = o.mood || 'happy', wear = o.wear || [], c = o.color || '#a78bfa';
    const d = shade(c, -22), l = shade(c, 55);
    const eyes = mood === 'sleep'
      ? `<path d="M62 102 Q76 112 90 102 M110 102 Q124 112 138 102" fill="none" stroke-width="4"/>`
      : `<ellipse cx="76" cy="100" rx="17" ry="20" fill="#fff"/><ellipse cx="124" cy="100" rx="17" ry="20" fill="#fff"/>
         <circle class="pupil" cx="${mood === 'wow' ? 76 : 79}" cy="${mood === 'wow' ? 100 : 104}" r="${mood === 'wow' ? 12 : 10}" fill="${OL}" stroke="none"/>
         <circle class="pupil" cx="${mood === 'wow' ? 124 : 127}" cy="${mood === 'wow' ? 100 : 104}" r="${mood === 'wow' ? 12 : 10}" fill="${OL}" stroke="none"/>
         <circle cx="${mood === 'wow' ? 80 : 83}" cy="97" r="4" fill="#fff" stroke="none"/><circle cx="${mood === 'wow' ? 128 : 131}" cy="97" r="4" fill="#fff" stroke="none"/>`;
    const mouth = mood === 'wow' ? `<ellipse cx="100" cy="142" rx="11" ry="13" fill="#7a2840"/>`
      : mood === 'sleep' ? `<path d="M92 140 Q100 146 108 140" fill="none" stroke-width="3.5"/>`
      : mood === 'sad' ? `<path d="M86 146 Q100 134 114 146" fill="none" stroke-width="4"/>`
      : `<path d="M80 134 Q100 160 120 134 Z" fill="#7a2840"/><path d="M90 146 Q100 140 110 146 Q100 154 90 146 Z" fill="#ff8fab" stroke="none"/>`;
    return wrap('0 0 200 200', `
      <ellipse class="gshadow" cx="100" cy="192" rx="56" ry="6" fill="rgba(0,0,0,.12)" stroke="none"/>
      <ellipse cx="76" cy="180" rx="19" ry="11" fill="${d}"/><ellipse cx="124" cy="180" rx="19" ry="11" fill="${d}"/>
      <g class="pp-arm pp-arm-l"><ellipse cx="36" cy="124" rx="13" ry="20" fill="${c}" transform="rotate(25 36 124)"/></g>
      <g class="pp-arm pp-arm-r"><ellipse cx="164" cy="124" rx="13" ry="20" fill="${c}" transform="rotate(-25 164 124)"/></g>
      <path d="${fluff(100, 112, 64, 18, 11)}" fill="${c}"/>
      <ellipse cx="100" cy="138" rx="42" ry="32" fill="${l}" stroke="none"/>
      <path class="pp-tuft" d="M100 50 Q94 30 106 24 Q118 20 118 32 Q116 40 108 36" fill="none" stroke="${d}" stroke-width="6"/>
      ${eyes}
      <ellipse cx="58" cy="124" rx="9" ry="6" fill="#ff8fab" opacity=".7" stroke="none"/><ellipse cx="142" cy="124" rx="9" ry="6" fill="#ff8fab" opacity=".7" stroke="none"/>
      ${mouth}
      ${['scarf', 'boots', 'mittens', 'sunglasses', 'hat', 'cap', 'santa', 'party', 'umbrella'].filter(w => wear.includes(w)).map(w => `<g class="wear wear-${w}">${WEAR[w]}</g>`).join('')}`, 'pompom' + (o.cls ? ' ' + o.cls : ''));
  }

  /* ---------------- toys (viewBox 0 0 100 100) ---------------- */
  const TOY = {
    ball: `<circle cx="50" cy="52" r="40" fill="#fff"/><path d="M50 12 Q22 40 30 88 M50 12 Q78 40 70 88" fill="none"/><path d="M50 12 Q34 50 30 88 L50 92 Q66 50 50 12" fill="#e63946" stroke-width="0"/><path d="M50 12 Q78 40 70 88 Q86 74 90 52 Q84 26 50 12" fill="#1e6fe5" stroke-width="0"/><path d="M50 12 Q22 40 30 88 Q14 74 10 52 Q16 26 50 12" fill="#ffd60a" stroke-width="0"/><circle cx="50" cy="52" r="40" fill="none"/>`,
    teddy: `<circle cx="24" cy="24" r="12" fill="#b07a4a"/><circle cx="76" cy="24" r="12" fill="#b07a4a"/><circle cx="24" cy="24" r="5" fill="#e0b48a" stroke="none"/><circle cx="76" cy="24" r="5" fill="#e0b48a" stroke="none"/>
      <ellipse cx="50" cy="76" rx="28" ry="22" fill="#b07a4a"/><circle cx="50" cy="42" r="28" fill="#b07a4a"/><ellipse cx="50" cy="52" rx="13" ry="10" fill="#e0b48a"/>
      <ellipse cx="50" cy="47" rx="5" ry="4" fill="${OL}" stroke="none"/><circle cx="39" cy="36" r="3.5" fill="${OL}" stroke="none"/><circle cx="61" cy="36" r="3.5" fill="${OL}" stroke="none"/>
      <path d="M44 56 Q50 61 56 56" fill="none" stroke-width="2.5"/><ellipse cx="50" cy="80" rx="14" ry="11" fill="#e0b48a" stroke="none"/>`,
    blocks: `<rect x="8" y="52" width="40" height="40" rx="4" fill="#e63946"/><rect x="52" y="52" width="40" height="40" rx="4" fill="#1e6fe5"/><rect x="30" y="10" width="40" height="40" rx="4" fill="#ffd60a"/>
      <text x="28" y="80" font-size="26" font-weight="900" text-anchor="middle" fill="#fff" stroke="none" font-family="Arial">A</text><text x="72" y="80" font-size="26" font-weight="900" text-anchor="middle" fill="#fff" stroke="none" font-family="Arial">B</text><text x="50" y="38" font-size="26" font-weight="900" text-anchor="middle" fill="#a06b00" stroke="none" font-family="Arial">C</text>`,
    book: `<path d="M50 26 Q30 14 8 20 L8 82 Q30 76 50 88 Z" fill="#4cc9f0"/><path d="M50 26 Q70 14 92 20 L92 82 Q70 76 50 88 Z" fill="#ff9f1c"/><path d="M16 34 Q30 30 42 36 M16 46 Q30 42 42 48 M58 36 Q70 30 84 34 M58 48 Q70 42 84 46" fill="none" stroke="#fff" stroke-width="3"/>`
  };
  const toy = id => wrap('0 0 100 100', TOY[id], 'toy toy-' + id);

  /* ---------------- clothes (viewBox 0 0 100 100) for the dress-up tray ---------------- */
  const CLOTH = {
    hat: `<path d="M14 70 Q18 20 50 18 Q82 20 86 70 Z" fill="#e63946"/><rect x="8" y="64" width="84" height="16" rx="8" fill="#fff1f1"/><circle cx="50" cy="16" r="11" fill="#fff"/>`,
    scarf: `<path d="M10 30 Q50 50 90 30 L90 48 Q50 68 10 48 Z" fill="#2a9d3f"/><path d="M62 52 L70 92 L52 94 L48 56 Z" fill="#2a9d3f"/><path d="M54 84 L70 82" stroke="#a7e3b2" stroke-width="4"/>`,
    mittens: `<path d="M14 88 L14 40 Q14 22 30 22 Q46 22 46 40 L46 88 Z" fill="#ff7f11"/><ellipse cx="12" cy="52" rx="7" ry="12" fill="#ff7f11"/><path d="M54 88 L54 40 Q54 22 70 22 Q86 22 86 40 L86 88 Z" fill="#ff7f11"/><ellipse cx="88" cy="52" rx="7" ry="12" fill="#ff7f11"/><rect x="14" y="78" width="32" height="10" fill="#fff"/><rect x="54" y="78" width="32" height="10" fill="#fff"/>`,
    boots: `<path d="M10 20 L32 20 L32 70 L48 76 L48 90 L10 90 Z" fill="#ffd60a"/><path d="M54 20 L76 20 L76 70 L92 76 L92 90 L54 90 Z" fill="#ffd60a"/>`,
    sunglasses: `<rect x="6" y="36" width="38" height="28" rx="10" fill="#2b2d42"/><rect x="56" y="36" width="38" height="28" rx="10" fill="#2b2d42"/><path d="M44 46 H56" stroke-width="4"/>`,
    cap: `<path d="M12 66 Q16 24 50 22 Q84 24 88 66 Z" fill="#1e6fe5"/><path d="M84 58 Q100 60 98 72 Q80 76 70 70 Z" fill="#164fae"/>`,
    umbrella: `<path d="M50 40 L50 86 q0 8 -8 8 q-8 0 -8 -8" fill="none" stroke-width="4"/><path d="M6 46 Q50 -6 94 46 Q83 38 72 46 Q61 38 50 46 Q39 38 28 46 Q17 38 6 46 Z" fill="#ff4d9d"/>`
  };
  const cloth = id => wrap('0 0 100 100', CLOTH[id], 'cloth cloth-' + id);

  /* ---------------- weather ---------------- */
  const WEATHER = {
    cold: `<path d="M24 56 Q14 56 14 44 Q14 32 28 32 Q32 18 48 18 Q64 18 68 32 Q86 30 86 46 Q86 56 76 56 Z" fill="#e9eef3"/>${[[28, 72], [50, 82], [72, 72], [40, 94], [62, 94]].map(([x, y]) => `<path d="M${x - 6} ${y} H${x + 6} M${x} ${y - 6} V${y + 6} M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}" stroke="#4cc9f0" stroke-width="2.5"/>`).join('')}`,
    warm: `<circle cx="50" cy="50" r="22" fill="#ffd60a"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${f1(50 + 30 * Math.cos(a))} ${f1(50 + 30 * Math.sin(a))} L${f1(50 + 42 * Math.cos(a))} ${f1(50 + 42 * Math.sin(a))}" stroke="#ffb703" stroke-width="6"/>`; }).join('')}`,
    rain: `<path d="M24 52 Q14 52 14 40 Q14 28 28 28 Q32 14 48 14 Q64 14 68 28 Q86 26 86 42 Q86 52 76 52 Z" fill="#aab4bf"/>${[[30, 64], [50, 72], [70, 64], [40, 86], [60, 88]].map(([x, y]) => `<path d="M${x} ${y} q-4 8 0 10 q4 -2 0 -10 z" fill="#3a86ff" stroke-width="2"/>`).join('')}`
  };
  const weather = id => wrap('0 0 100 100', WEATHER[id], 'weather weather-' + id);

  /* ---------------- party & home items (viewBox 0 0 100 100) ---------------- */
  const ITEM = {
    present: c => `<rect x="12" y="40" width="76" height="52" rx="4" fill="${c}"/><rect x="8" y="30" width="84" height="16" rx="4" fill="${shade(c, -15)}"/><rect x="44" y="30" width="12" height="62" fill="#ffd60a"/><path d="M50 30 Q30 6 22 18 Q18 30 50 30 Q82 30 78 18 Q70 6 50 30 Z" fill="#ffd60a"/>`,
    egg: c => `<path d="M50 8 Q20 8 16 56 Q14 92 50 92 Q86 92 84 56 Q80 8 50 8 Z" fill="${c}"/><path d="M20 50 Q35 42 50 50 Q65 58 82 50" fill="none" stroke="#fff" stroke-width="5"/><circle cx="36" cy="72" r="4" fill="#fff" stroke="none"/><circle cx="64" cy="72" r="4" fill="#fff" stroke="none"/><circle cx="50" cy="30" r="4" fill="#fff" stroke="none"/>`,
    ornament: c => `<rect x="42" y="6" width="16" height="12" rx="3" fill="#ffd60a"/><circle cx="50" cy="56" r="38" fill="${c}"/><ellipse cx="36" cy="40" rx="8" ry="12" fill="#fff" opacity=".45" stroke="none"/>`,
    lantern: c => `<path d="M50 2 V12" stroke-width="3"/><path d="M36 14 H64 L58 24 H42 Z" fill="#ffd60a"/><path d="M40 24 H60 Q80 52 60 82 H40 Q20 52 40 24 Z" fill="${c}"/><path d="M50 24 V82 M40 24 Q30 52 40 82 M60 24 Q70 52 60 82" fill="none" stroke="#ffd60a" stroke-width="2.5"/><path d="M38 82 H62 L56 94 H44 Z" fill="#ffd60a"/>`,
    star: c => `<path d="M50 4 L62 36 L96 37 L69 58 L79 92 L50 72 L21 92 L31 58 L4 37 L38 36 Z" fill="${c || '#ffd60a'}"/>`,
    shoe: () => `<path d="M10 52 L10 86 Q10 92 18 92 L90 92 Q96 92 94 84 Q90 70 70 66 L52 60 L48 40 L14 40 Q10 40 10 46 Z" fill="#8d5a3b"/><path d="M14 40 L48 40 L46 52 L12 52 Z" fill="#6b4226"/><path d="M28 60 L44 56 M30 68 L46 64" stroke="#f1e3c8" stroke-width="3"/><rect x="8" y="86" width="88" height="8" rx="3" fill="#3a2b20"/>`,
    cookie: () => `<circle cx="50" cy="50" r="40" fill="#c98b4e"/><circle cx="38" cy="40" r="4" fill="#8a5a2b" stroke="none"/><circle cx="60" cy="36" r="4" fill="#8a5a2b" stroke="none"/><circle cx="56" cy="62" r="4" fill="#8a5a2b" stroke="none"/><circle cx="36" cy="62" r="3" fill="#8a5a2b" stroke="none"/>`,
    moon: () => `<path d="M64 10 A42 42 0 1 0 90 74 A34 34 0 1 1 64 10 Z" fill="#ffe680"/>`,
    bush: () => `<path d="M10 90 Q4 64 22 58 Q20 34 44 36 Q52 18 70 30 Q92 30 88 54 Q98 70 88 90 Z" fill="#4caf50"/><circle cx="34" cy="62" r="4" fill="#ff6fb5" stroke="none"/><circle cx="66" cy="50" r="4" fill="#fff" stroke="none"/><circle cx="72" cy="74" r="4" fill="#ffd60a" stroke="none"/>`,
    flower: () => `<path d="M50 96 V50" stroke="#2a9d3f" stroke-width="5"/><path d="M50 80 Q30 70 30 58 Q44 62 50 76" fill="#4caf50" stroke-width="2"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="26" rx="12" ry="16" fill="#ff6fb5" transform="rotate(${a} 50 42)"/>`).join('')}<circle cx="50" cy="42" r="10" fill="#ffd60a"/>`,
    rock: () => `<path d="M8 90 Q6 60 28 50 Q44 36 66 44 Q90 50 92 74 L92 90 Z" fill="#9aa7b4"/><path d="M30 62 Q40 56 50 62" fill="none" stroke="#7d8996" stroke-width="3"/>`,
    basket: () => `<path d="M24 46 Q50 -4 76 46" fill="none" stroke="#a0622d" stroke-width="7"/><path d="M8 46 H92 L80 92 H20 Z" fill="#d9a066"/><path d="M14 60 H86 M18 76 H82 M34 46 L38 92 M50 46 V92 M66 46 L62 92" stroke="#a0622d" stroke-width="3"/>`,
    soap: () => `<rect x="12" y="34" width="76" height="46" rx="18" fill="#ffb3d9"/><ellipse cx="38" cy="46" rx="14" ry="5" fill="#fff" opacity=".7" stroke="none"/><circle cx="74" cy="24" r="8" fill="#e6f7ff"/><circle cx="86" cy="12" r="5" fill="#e6f7ff"/>`,
    towel: () => `<rect x="14" y="10" width="72" height="80" rx="8" fill="#4cc9f0"/><path d="M14 70 H86 M14 78 H86" stroke="#fff" stroke-width="4"/><rect x="8" y="6" width="84" height="10" rx="5" fill="#8a96a3"/>`,
    tap: () => `<rect x="20" y="30" width="60" height="20" rx="8" fill="#cfd6de"/><path d="M62 50 V66 Q62 72 56 72 H50" fill="none" stroke="${OL}" stroke-width="16"/><path d="M62 50 V66 Q62 72 56 72 H50" fill="none" stroke="#cfd6de" stroke-width="10"/><rect x="34" y="14" width="24" height="12" rx="5" fill="#4cc9f0"/><rect x="42" y="24" width="8" height="8" fill="#aab4bf"/>`,
    toothbrush: () => `<rect x="4" y="44" width="70" height="14" rx="7" fill="#4cc9f0"/><rect x="66" y="36" width="30" height="16" rx="4" fill="#fff"/><path d="M70 36 V26 M76 36 V24 M82 36 V24 M88 36 V24 M94 36 V26" stroke="#9fd8ff" stroke-width="4"/><path d="M68 30 Q82 16 96 28" fill="none" stroke="#ff9fb8" stroke-width="6"/>`,
    germ: c => `<path d="${fluff(50, 54, 30, 9, 9)}" fill="${c || '#7bd389'}"/><circle cx="40" cy="50" r="7" fill="#fff"/><circle cx="60" cy="50" r="7" fill="#fff"/><circle cx="41" cy="52" r="3.5" fill="${OL}" stroke="none"/><circle cx="61" cy="52" r="3.5" fill="${OL}" stroke="none"/><path d="M42 66 Q50 72 58 66" fill="none" stroke-width="2.5"/>`,
    tree: () => `<rect x="44" y="84" width="12" height="14" fill="#8d5a3b"/><path d="M50 4 L84 44 H68 L90 70 H70 L94 88 H6 L30 70 H10 L32 44 H16 Z" fill="#2a9d3f"/>`
  };
  const item = (id, c) => wrap('0 0 100 100', ITEM[id](c), 'item item-' + id);

  return { pompom, toy, cloth, weather, item, fluff };
})();

/* Ramadan scene pieces */
const RamadanArt = {
  // mosque silhouette: big dome, two small domes, two minarets with crescents
  mosque(fill, x, y, w, h) {
    const sx = w / 400, sy = h / 120;
    const p = `M0 120 V92 H40 V40 l6 -10 6 10 V92 H90 V78 Q110 52 130 78 V92 H140 V70 Q200 4 260 70 V92 H270 V78 Q290 52 310 78 V92 H348 V40 l6 -10 6 10 V92 H400 V120 Z`;
    return `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="${p}" fill="${fill}"/>
      <path d="M200 6 a6 6 0 1 0 6 8 a5 5 0 1 1 -6 -8 Z M46 22 a4 4 0 1 0 4 6 a3 3 0 1 1 -4 -6 Z M354 22 a4 4 0 1 0 4 6 a3 3 0 1 1 -4 -6 Z" fill="#ffe680"/>
      ${[160, 190, 220, 250].map(wx => `<rect x="${wx - 6}" y="78" width="12" height="14" rx="6" fill="#ffd166" opacity=".85"/>`).join('')}</g>`;
  },
  date: () => `<svg viewBox="0 0 60 40"><g stroke="#22303f" stroke-width="2.5"><ellipse cx="30" cy="20" rx="26" ry="14" fill="#7b3f1d"/><path d="M14 16 Q28 10 44 14" fill="none" stroke="#a0582c" stroke-width="3"/></g></svg>`,
  glass: full => `<svg viewBox="0 0 60 80"><g stroke="#22303f" stroke-width="3" stroke-linejoin="round"><path d="M8 6 H52 L46 74 H14 Z" fill="rgba(220,240,255,.6)"/>${full ? '<path d="M11 26 H49 L46 74 H14 Z" fill="#7cc8ff" stroke="none"/><path d="M11 26 H49" stroke="#fff" stroke-width="3"/>' : ''}</g></svg>`
};

/* Fruit (viewBox 0 0 100 100) and a friendly child for the body-parts game */
const FruitArt = (() => {
  const OL = '#22303f';
  const w = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="fruit"><g stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const F = {
    apple: () => Art.food('apple'),
    banana: () => w(`<path d="M16 28 Q18 80 68 86 Q86 88 92 78 Q62 74 44 58 Q30 44 30 24 Z" fill="#ffd60a"/><path d="M26 30 Q30 62 62 76" fill="none" stroke="#e0a800" stroke-width="2.5"/><path d="M26 24 L28 12 L36 22 Z" fill="#6b4423"/>`),
    strawberry: () => w(`<path d="M50 94 Q12 64 16 40 Q20 22 50 26 Q80 22 84 40 Q88 64 50 94 Z" fill="#e63946"/>${[[34, 44], [50, 40], [66, 44], [40, 58], [58, 58], [50, 74], [30, 52], [70, 52]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="#ffd60a" stroke="none"/>`).join('')}<path d="M28 28 L38 14 L50 24 L62 14 L72 28 Q50 38 28 28 Z" fill="#2a9d3f"/>`),
    pear: () => w(`<path d="M50 22 Q40 22 40 40 Q40 50 30 60 Q20 74 30 86 Q40 96 50 96 Q60 96 70 86 Q80 74 70 60 Q60 50 60 40 Q60 22 50 22 Z" fill="#c5d86d"/><path d="M50 22 Q50 12 56 6" fill="none" stroke="#6b4423" stroke-width="4"/><path d="M54 14 Q68 6 76 14 Q66 22 54 14 Z" fill="#2a9d3f"/><ellipse cx="38" cy="70" rx="5" ry="8" fill="#fff" opacity=".4" stroke="none"/>`),
    orange: () => w(`<circle cx="50" cy="56" r="38" fill="#ff9f1c"/>${[[38, 46], [60, 52], [46, 68], [66, 70], [34, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#d96b00" stroke="none"/>`).join('')}<path d="M50 18 Q60 6 74 12 Q66 24 50 18 Z" fill="#2a9d3f"/>`),
    grapes: () => w(`<path d="M50 20 Q52 10 60 6" fill="none" stroke="#6b4423" stroke-width="4"/><path d="M54 14 Q70 6 80 16 Q66 24 54 14 Z" fill="#2a9d3f"/>${[[34, 30], [50, 28], [66, 30], [26, 46], [42, 44], [58, 44], [74, 46], [34, 60], [50, 60], [66, 60], [42, 75], [58, 75], [50, 89]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#8e44ad"/>`).join('')}`),
    watermelon: () => w(`<path d="M6 34 Q50 110 94 34 Z" fill="#ff4d6d"/><path d="M6 34 Q50 110 94 34" fill="none" stroke="#2a9d3f" stroke-width="9"/><path d="M6 34 Q50 110 94 34" fill="none" stroke="${OL}" stroke-width="2"/><path d="M6 34 H94" fill="none"/>${[[30, 46], [50, 50], [70, 46], [40, 62], [60, 62], [50, 76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="${OL}" stroke="none"/>`).join('')}`),
    cherry: () => w(`<path d="M34 66 Q40 30 62 12 M68 70 Q66 34 62 12" fill="none" stroke="#6b4423" stroke-width="4"/><path d="M62 12 Q78 4 86 16 Q74 22 62 12 Z" fill="#2a9d3f"/><circle cx="32" cy="74" r="17" fill="#c1121f"/><circle cx="68" cy="76" r="17" fill="#c1121f"/><circle cx="26" cy="68" r="4" fill="#fff" opacity=".5" stroke="none"/><circle cx="62" cy="70" r="4" fill="#fff" opacity=".5" stroke="none"/>`)
  };
  // a cartoon child; every part carries data-part (tap targets)
  function child() {
    const skin = '#e8b48a', skinD = '#d39a6f';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 320" class="child"><g stroke="${OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <g data-part="legs"><rect x="68" y="212" width="28" height="74" rx="10" fill="#3a86ff"/><rect x="104" y="212" width="28" height="74" rx="10" fill="#3a86ff"/></g>
      <g data-part="feet"><ellipse cx="78" cy="294" rx="24" ry="13" fill="#e63946"/><ellipse cx="122" cy="294" rx="24" ry="13" fill="#e63946"/><path d="M62 296 H94 M106 296 H138" stroke="#fff" stroke-width="3"/></g>
      <g data-part="arms"><path d="M58 142 Q30 160 28 206" fill="none" stroke="${OL}" stroke-width="26"/><path d="M58 142 Q30 160 28 206" fill="none" stroke="#ffbe0b" stroke-width="19"/>
        <path d="M142 142 Q170 160 172 206" fill="none" stroke="${OL}" stroke-width="26"/><path d="M142 142 Q170 160 172 206" fill="none" stroke="#ffbe0b" stroke-width="19"/></g>
      <g data-part="hands"><circle cx="28" cy="218" r="15" fill="${skin}"/><circle cx="172" cy="218" r="15" fill="${skin}"/><path d="M18 210 v-6 M24 206 v-6 M32 206 v-6 M182 210 v-6 M176 206 v-6 M168 206 v-6" stroke="${OL}" stroke-width="3"/></g>
      <rect x="88" y="120" width="24" height="18" fill="${skin}"/>
      <g data-part="belly"><path d="M54 140 Q100 122 146 140 L150 214 Q100 226 50 214 Z" fill="#ffbe0b"/><ellipse cx="100" cy="182" rx="26" ry="20" fill="#ffd166" stroke="none"/><circle cx="100" cy="184" r="3" fill="${OL}" stroke="none"/></g>
      <g data-part="ears"><circle cx="46" cy="84" r="13" fill="${skin}"/><circle cx="154" cy="84" r="13" fill="${skin}"/><path d="M44 80 q4 4 0 8 M156 80 q-4 4 0 8" fill="none" stroke="${skinD}" stroke-width="3"/></g>
      <g data-part="head"><circle cx="100" cy="80" r="54" fill="${skin}"/></g>
      <g data-part="hair"><path d="M46 74 Q44 22 100 20 Q156 22 154 74 Q140 46 118 44 Q122 54 112 58 Q100 40 76 46 Q60 50 46 74 Z" fill="#6b4423"/></g>
      <g data-part="eyes"><ellipse cx="80" cy="80" rx="11" ry="13" fill="#fff"/><ellipse cx="120" cy="80" rx="11" ry="13" fill="#fff"/><circle cx="82" cy="83" r="6.5" fill="${OL}" stroke="none"/><circle cx="122" cy="83" r="6.5" fill="${OL}" stroke="none"/><circle cx="84" cy="80" r="2.4" fill="#fff" stroke="none"/><circle cx="124" cy="80" r="2.4" fill="#fff" stroke="none"/></g>
      <g data-part="nose"><path d="M100 90 Q92 104 100 106 Q108 104 100 90 Z" fill="${skinD}" stroke-width="2.5"/></g>
      <ellipse cx="68" cy="102" rx="8" ry="5" fill="#ff8fab" opacity=".6" stroke="none"/><ellipse cx="132" cy="102" rx="8" ry="5" fill="#ff8fab" opacity=".6" stroke="none"/>
      <g data-part="mouth"><path d="M84 112 Q100 132 116 112 Z" fill="#7a2840"/><path d="M88 113 H112 L110 118 H90 Z" fill="#fff" stroke-width="1.5"/></g>
    </g></svg>`;
  }
  return { fruit: id => F[id](), child };
})();
