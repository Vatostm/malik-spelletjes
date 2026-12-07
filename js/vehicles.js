/* =========================================================
   Vehicle drawings (SVG, side view, facing right)
   Parts that can be tapped carry data-part="wheel|window|light|door"
   ========================================================= */
const Art = (() => {
  const OL = '#22303f';
  const GLASS = '#bfe6ff';
  const HEAD = '#fff3a6';
  const TAIL = '#ff6b5e';
  const METAL = '#aab4bf';
  const DARK = '#59606b';

  function shade(hex, p) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const n = parseInt(c, 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = p < 0 ? x => Math.round(x * (1 + p / 100)) : x => Math.round(x + (255 - x) * p / 100);
    r = f(r); g = f(g); b = f(b);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function isLight(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 200;
  }

  const wheel = (cx, cy, r, hub = '#cfd6de') =>
    `<g data-part="wheel" class="wheel">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#2b2f36"/>
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.56).toFixed(1)}" fill="${hub}"/>
      <path d="M${cx - r * 0.5} ${cy}H${cx + r * 0.5}M${cx} ${cy - r * 0.5}V${cy + r * 0.5}" stroke="#7d8996" stroke-width="2.5"/>
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.18).toFixed(1)}" fill="#7d8996" stroke-width="2"/>
    </g>`;

  const ground = (rx = 82) => `<ellipse class="gshadow" cx="100" cy="123" rx="${rx}" ry="5" fill="rgba(0,0,0,.13)" stroke="none"/>`;
  const waves = `<path class="gshadow" d="M0 120 Q12 113 25 120 T50 120 T75 120 T100 120 T125 120 T150 120 T175 120 T200 120" fill="none" stroke="#4aa8e0" stroke-width="4"/>`;

  function carBody(c, extra = '') {
    const d = shade(c, -20);
    return `
      ${ground()}
      <path d="M48 62 L68 30 Q72 24 80 24 L128 24 Q136 24 141 30 L164 62 Z" fill="${c}"/>
      <path data-part="window" d="M62 60 L75 35 Q77 32 81 32 L100 32 L100 60 Z" fill="${GLASS}"/>
      <path data-part="window" d="M108 60 L108 32 L126 32 Q130 32 132 35 L150 60 Z" fill="${GLASS}"/>
      <rect x="12" y="60" width="176" height="44" rx="18" fill="${c}"/>
      ${extra}
      <g data-part="door">
        <rect x="60" y="64" width="90" height="34" rx="6" fill="rgba(0,0,0,0)" stroke-width="2.5"/>
        <path d="M104 64 V98" stroke-width="2.5"/>
        <rect x="86" y="70" width="11" height="4" rx="2" fill="${d}" stroke-width="1.5"/>
        <rect x="132" y="70" width="11" height="4" rx="2" fill="${d}" stroke-width="1.5"/>
      </g>
      <rect data-part="light" x="174" y="68" width="15" height="11" rx="5" fill="${HEAD}"/>
      <rect data-part="light" x="10" y="68" width="10" height="11" rx="4" fill="${TAIL}"/>
      <rect x="164" y="91" width="27" height="9" rx="4.5" fill="${METAL}"/>
      <rect x="9" y="91" width="22" height="9" rx="4.5" fill="${METAL}"/>
      ${wheel(52, 104, 18)}${wheel(150, 104, 18)}`;
  }

  const D = {
    car: c => carBody(c),

    police: c => carBody(c, `<rect x="14" y="78" width="172" height="10" fill="#1e5bd8" stroke="none"/>`) + `
      <rect class="siren" x="88" y="13" width="18" height="11" rx="4" fill="#3a86ff"/>
      <rect class="siren2" x="106" y="13" width="18" height="11" rx="4" fill="#ff4d4d"/>`,

    bus: c => `
      ${ground(86)}
      <rect x="8" y="18" width="184" height="86" rx="14" fill="${c}"/>
      <rect x="9" y="76" width="182" height="9" fill="${shade(c, -22)}" stroke="none"/>
      ${[16, 44, 72, 100].map(x => `<rect data-part="window" x="${x}" y="28" width="22" height="26" rx="5" fill="${GLASS}"/>`).join('')}
      <g data-part="door"><rect x="128" y="28" width="24" height="62" rx="4" fill="${GLASS}"/><path d="M140 28 V90" stroke-width="2.5"/></g>
      <path data-part="window" d="M160 28 L182 28 Q190 28 190 36 L190 64 L160 64 Z" fill="${GLASS}"/>
      <rect data-part="light" x="178" y="84" width="14" height="10" rx="4" fill="${HEAD}"/>
      <rect data-part="light" x="8" y="84" width="9" height="10" rx="3" fill="${TAIL}"/>
      ${wheel(46, 106, 16)}${wheel(168, 106, 16)}`,

    tractor: c => {
      const d = shade(c, -22);
      return `
      ${ground(84)}
      <rect x="150" y="20" width="8" height="36" rx="2" fill="${DARK}"/>
      <rect data-part="window" x="42" y="20" width="54" height="38" rx="3" fill="${GLASS}"/>
      <rect x="36" y="18" width="7" height="46" fill="${d}"/>
      <rect x="95" y="18" width="7" height="46" fill="${d}"/>
      <rect x="28" y="9" width="82" height="11" rx="5" fill="${d}"/>
      <path d="M30 62 L104 62 L104 50 L174 53 Q186 54 186 64 L186 94 L30 94 Z" fill="${c}"/>
      <path d="M112 62 H176 M112 72 H176" stroke="${d}" stroke-width="2.5"/>
      <circle data-part="light" cx="179" cy="62" r="5" fill="${HEAD}" stroke-width="2"/>
      ${wheel(62, 92, 31, '#ffd23f')}
      <path d="M22 94 A40 40 0 0 1 102 94" fill="none" stroke="${OL}" stroke-width="12"/>
      <path d="M22 94 A40 40 0 0 1 102 94" fill="none" stroke="${c}" stroke-width="6"/>
      ${wheel(160, 105, 17, '#ffd23f')}`;
    },

    truck: c => {
      const d = shade(c, -18);
      return `
      ${ground(88)}
      <rect x="6" y="20" width="124" height="70" rx="6" fill="${c}"/>
      <path d="M38 27 V83 M70 27 V83 M102 27 V83" stroke="${shade(c, -28)}" stroke-width="2.5"/>
      <path d="M134 92 L134 36 Q134 30 140 30 L164 30 Q171 30 175 36 L192 62 L192 92 Z" fill="${d}"/>
      <path data-part="window" d="M144 38 L163 38 Q167 38 170 42 L182 60 L144 60 Z" fill="${GLASS}"/>
      <rect data-part="door" x="142" y="64" width="30" height="22" rx="3" fill="${d}" stroke-width="2"/>
      <rect x="6" y="88" width="188" height="8" rx="3" fill="${DARK}"/>
      <rect data-part="light" x="184" y="70" width="10" height="11" rx="3" fill="${HEAD}"/>
      <rect data-part="light" x="3" y="76" width="7" height="10" rx="2" fill="${TAIL}"/>
      ${wheel(34, 104, 15)}${wheel(68, 104, 15)}${wheel(162, 104, 15)}`;
    },

    plane: c => {
      const stripe = isLight(c) ? '#3a86ff' : '#ffffff';
      return `
      <ellipse class="gshadow" cx="100" cy="126" rx="56" ry="4" fill="rgba(0,0,0,.08)" stroke="none"/>
      <path d="M22 62 L10 18 Q9 13 15 13 L28 13 L60 62 Z" fill="${shade(c, -14)}"/>
      <path d="M12 74 Q10 58 28 58 L150 58 Q184 58 196 74 Q186 90 150 90 L30 90 Q14 90 12 74 Z" fill="${c}"/>
      <path d="M22 82 H178" stroke="${stripe}" stroke-width="4"/>
      <path data-part="window" d="M168 62 Q182 64 190 72 L171 72 Q166 72 166 67 Z" fill="${GLASS}" stroke-width="2.5"/>
      ${[50, 66, 82, 98, 114, 130, 146].map(x => `<circle data-part="window" cx="${x}" cy="70" r="4.6" fill="${GLASS}" stroke-width="2"/>`).join('')}
      <path d="M82 80 L128 80 L102 118 Q100 121 95 121 L86 121 Z" fill="${shade(c, -18)}"/>
      <rect x="86" y="96" width="30" height="13" rx="6.5" fill="${METAL}"/>
      <circle data-part="light" cx="90" cy="118" r="3.5" fill="${TAIL}" stroke-width="1.5"/>`;
    },

    helicopter: c => `
      <ellipse class="gshadow" cx="122" cy="125" rx="52" ry="4" fill="rgba(0,0,0,.1)" stroke="none"/>
      <path d="M12 64 L6 40 L18 40 L26 62 Z" fill="${shade(c, -18)}"/>
      <g class="trotor"><ellipse cx="13" cy="44" rx="3.5" ry="15" fill="#8a96a3" stroke-width="2"/></g>
      <path d="M82 62 L18 58 Q12 58 12 64 L14 70 L84 82 Z" fill="${c}"/>
      <rect x="116" y="28" width="9" height="16" fill="${DARK}"/>
      <path d="M70 68 Q70 40 110 40 L130 40 Q170 40 177 72 Q179 98 140 98 L96 98 Q70 98 70 68 Z" fill="${c}"/>
      <path data-part="window" d="M134 46 Q165 48 169 74 L136 74 Q132 74 132 70 L132 50 Q132 46 134 46 Z" fill="${GLASS}"/>
      <rect data-part="window" x="94" y="50" width="28" height="22" rx="6" fill="${GLASS}"/>
      <circle data-part="light" cx="172" cy="88" r="4" fill="${HEAD}" stroke-width="2"/>
      <path d="M98 98 L94 112 M150 98 L154 112" fill="none" stroke-width="4"/>
      <path d="M78 113 L170 113 Q179 113 181 106" fill="none" stroke-width="5"/>
      <g class="rotor"><rect x="40" y="21" width="160" height="7" rx="3.5" fill="${DARK}"/></g>
      <circle cx="120" cy="24.5" r="5" fill="${DARK}"/>`,

    train: c => {
      const d = shade(c, -25);
      return `
      ${ground(88)}
      <path d="M128 50 L124 22 Q124 18 128 18 L148 18 Q152 18 152 22 L148 50 Z" fill="#454b55"/>
      <path d="M96 50 Q96 37 106 37 Q116 37 116 50 Z" fill="#ffd23f"/>
      <rect x="12" y="13" width="72" height="12" rx="5" fill="${d}"/>
      <rect x="18" y="24" width="60" height="68" rx="4" fill="${c}"/>
      <rect data-part="window" x="30" y="34" width="36" height="26" rx="5" fill="${GLASS}"/>
      <rect x="76" y="48" width="94" height="44" rx="12" fill="${c}"/>
      <path d="M110 50 V90 M140 50 V90" stroke="${d}" stroke-width="3"/>
      <circle data-part="light" cx="170" cy="62" r="7" fill="${HEAD}"/>
      <rect x="12" y="88" width="166" height="10" rx="3" fill="#454b55"/>
      <path d="M168 84 L193 110 L162 110 Z" fill="#d62828"/>
      ${wheel(42, 106, 14, '#ff6b5e')}${wheel(98, 104, 16, '#ff6b5e')}${wheel(138, 104, 16, '#ff6b5e')}
      <path d="M98 104 H138" stroke="${METAL}" stroke-width="4"/>`;
    },

    boat: c => `
      <rect x="97" y="8" width="6" height="74" rx="2" fill="#8d6e4f"/>
      <path d="M103 9 L121 13 L103 18 Z" fill="#ffd23f" stroke-width="2"/>
      <path d="M107 20 Q150 52 165 79 L107 79 Z" fill="#ffffff"/>
      <path d="M93 22 L93 79 L44 79 Q66 46 93 22 Z" fill="#ffe3a3"/>
      <path d="M10 80 L190 80 Q186 93 172 108 Q168 112 160 112 L42 112 Q34 112 30 108 Q16 94 10 80 Z" fill="${c}"/>
      <path d="M18 90 H182" stroke="#ffffff" stroke-width="4"/>
      ${[62, 100, 138].map(x => `<circle data-part="window" cx="${x}" cy="100" r="5" fill="${GLASS}" stroke-width="2"/>`).join('')}
      ${waves}`,

    ship: c => `
      <path d="M150 32 L147 12 L167 12 L164 32 Z" fill="#e63946"/>
      <path d="M148 18 H166" stroke="#fff" stroke-width="3"/>
      <rect x="138" y="30" width="40" height="48" rx="3" fill="#f4f6f8"/>
      <rect data-part="window" x="144" y="37" width="28" height="9" rx="3" fill="${GLASS}" stroke-width="2"/>
      <rect data-part="window" x="144" y="52" width="28" height="9" rx="3" fill="${GLASS}" stroke-width="2"/>
      ${[[24, 56, '#e63946'], [52, 56, '#ffbe0b'], [80, 56, '#2a9d3f'], [108, 56, '#1e88e5'], [38, 34, '#ff7f11'], [66, 34, '#8e44ad'], [94, 34, '#e63946']]
        .map(([x, y, f]) => `<rect x="${x}" y="${y}" width="28" height="22" fill="${f}" stroke-width="2.5"/>`).join('')}
      <path d="M6 76 L194 76 L180 108 Q178 112 172 112 L26 112 Q20 112 18 108 Z" fill="${c}"/>
      <path d="M14 96 H186" stroke="#ff6b5e" stroke-width="4"/>
      ${waves}`,

    firetruck: c => `
      ${ground(88)}
      <rect x="8" y="34" width="132" height="60" rx="6" fill="${c}"/>
      ${[18, 56, 94].map(x => `<rect x="${x}" y="42" width="32" height="30" rx="3" fill="${shade(c, -18)}" stroke-width="2"/><path d="M${x} 50 h32 M${x} 57 h32 M${x} 64 h32" stroke-width="1.5"/>`).join('')}
      <rect x="10" y="22" width="134" height="9" rx="2" fill="#dfe4ea"/>
      <path d="${Array.from({ length: 11 }, (_, i) => `M${20 + i * 12} 22 V31`).join(' ')}" stroke-width="2"/>
      <rect x="24" y="30" width="6" height="5" fill="#8a96a3" stroke-width="2"/><rect x="120" y="30" width="6" height="5" fill="#8a96a3" stroke-width="2"/>
      <path d="M138 94 L138 30 Q138 24 144 24 L168 24 Q175 24 179 30 L194 58 L194 94 Z" fill="${c}"/>
      <rect class="siren" x="150" y="15" width="20" height="10" rx="4" fill="#4fc3ff"/>
      <path data-part="window" d="M148 32 L167 32 Q171 32 174 36 L185 56 L148 56 Z" fill="${GLASS}"/>
      <rect x="8" y="78" width="186" height="6" fill="#ffffff" stroke="none"/>
      <rect data-part="door" x="146" y="60" width="30" height="16" rx="3" fill="${c}" stroke-width="2"/>
      <rect data-part="light" x="185" y="64" width="10" height="11" rx="3" fill="${HEAD}"/>
      <rect x="176" y="88" width="21" height="8" rx="4" fill="${METAL}"/>
      ${wheel(36, 106, 15)}${wheel(100, 106, 15)}${wheel(166, 106, 15)}`,

    excavator: c => {
      const d = shade(c, -14);
      return `
      ${ground(76)}
      <rect x="14" y="94" width="122" height="26" rx="13" fill="#3a3f47"/>
      ${[28, 60, 92, 122].map(x => `<g data-part="wheel" class="wheel"><circle cx="${x}" cy="107" r="8" fill="#8a96a3" stroke-width="2"/><path d="M${x - 4} 107 H${x + 4}" stroke-width="2"/></g>`).join('')}
      <rect x="34" y="44" width="6" height="20" fill="${DARK}"/>
      <rect x="18" y="62" width="110" height="34" rx="6" fill="${c}"/>
      <rect x="10" y="66" width="18" height="26" rx="5" fill="${shade(c, -28)}"/>
      <rect x="64" y="24" width="50" height="42" rx="6" fill="${c}"/>
      <rect data-part="window" x="72" y="30" width="36" height="26" rx="4" fill="${GLASS}"/>
      <circle data-part="light" cx="111" cy="70" r="4" fill="${HEAD}" stroke-width="2"/>
      <g class="arm">
        <path d="M112 72 L150 22 Q154 17 159 21 L163 27 L124 80 Z" fill="${c}"/>
        <path d="M120 60 L148 32" stroke="#cfd6de" stroke-width="4"/>
        <path d="M152 19 L190 57 L182 66 L146 29 Z" fill="${d}"/>
        <path d="M177 58 L198 64 L192 92 Q190 96 185 94 L165 82 Z" fill="#6b717b"/>
      </g>`;
    }
  };

  /* ---------------- farm animals (facing right) ---------------- */
  const eye = (x, y, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${OL}" stroke="none"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff" stroke="none"/>`;
  const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" fill="#ff8fab" opacity=".55" stroke="none"/>`;
  const legs = (xs, y, h, fill, hoof) => xs.map(x => `<rect x="${x}" y="${y}" width="13" height="${h}" rx="5" fill="${fill}"/>${hoof ? `<rect x="${x}" y="${y + h - 8}" width="13" height="8" rx="3" fill="${hoof}"/>` : ''}`).join('');

  Object.assign(D, {
    cow: c => `
      ${ground(70)}
      <path d="M42 54 Q26 62 30 92" fill="none" stroke-width="4"/><path d="M26 90 q4 10 9 0 z" fill="${OL}"/>
      ${legs([50, 70, 118, 138], 80, 38, c, '#4a4e58')}
      <rect x="38" y="38" width="122" height="54" rx="26" fill="${c}"/>
      <path d="M62 40 Q78 50 70 66 Q56 70 52 56 Q50 44 62 40 Z M110 60 q14 -6 22 4 q2 14 -12 16 q-14 -2 -10 -20 z M90 40 q10 0 10 8 q-6 6 -14 0 z" fill="#2b2d42" stroke="none"/>
      <ellipse cx="112" cy="92" rx="13" ry="7" fill="#ffb3c6"/>
      <path d="M150 20 q-4 -10 4 -12 M182 20 q4 -10 -4 -12" fill="none" stroke="#e9c46a" stroke-width="6"/>
      <ellipse cx="142" cy="30" rx="12" ry="6" fill="${c}" transform="rotate(-25 142 30)"/>
      <ellipse cx="190" cy="30" rx="12" ry="6" fill="${c}" transform="rotate(25 190 30)"/>
      <rect x="144" y="16" width="44" height="50" rx="20" fill="${c}"/>
      <path d="M150 22 q8 -4 12 6 q-6 8 -12 0 z" fill="#2b2d42" stroke="none"/>
      <ellipse cx="166" cy="60" rx="24" ry="15" fill="#ffb3c6"/>
      <ellipse cx="158" cy="60" rx="3" ry="4" fill="${OL}" stroke="none"/><ellipse cx="174" cy="60" rx="3" ry="4" fill="${OL}" stroke="none"/>
      ${eye(156, 36)}${eye(178, 36)}`,

    pig: c => {
      const d = shade(c, -15);
      return `
      ${ground(66)}
      <path d="M38 62 q-12 -4 -10 -14 q4 -8 10 -2 q4 6 -4 8" fill="none" stroke-width="3.5"/>
      ${legs([52, 72, 112, 132], 86, 30, c, d)}
      <ellipse cx="94" cy="70" rx="62" ry="36" fill="${c}"/>
      <path d="M138 26 L150 8 L160 30 Z" fill="${d}"/>
      <circle cx="158" cy="56" r="30" fill="${c}"/>
      <path d="M170 28 L186 12 L184 38 Z" fill="${d}"/>
      <ellipse cx="184" cy="64" rx="12" ry="14" fill="${d}"/>
      <ellipse cx="181" cy="60" rx="2.4" ry="4" fill="${OL}" stroke="none"/><ellipse cx="188" cy="66" rx="2.4" ry="4" fill="${OL}" stroke="none"/>
      ${eye(160, 46)}${cheek(158, 66)}`;
    },

    sheep: c => {
      const wool = [[60, 50], [84, 42], [110, 42], [132, 52], [140, 74], [124, 90], [98, 94], [72, 92], [52, 76], [96, 66]];
      return `
      ${ground(66)}
      ${legs([62, 80, 112, 128], 84, 34, '#3d4150', '#22252e')}
      ${wool.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="${c}"/>`).join('')}
      ${wool.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20.4" fill="${c}" stroke="none"/>`).join('')}
      <ellipse cx="97" cy="68" rx="46" ry="28" fill="${c}" stroke="none"/>
      <ellipse cx="146" cy="44" rx="12" ry="6" fill="#3d4150" transform="rotate(-30 146 44)"/>
      <ellipse cx="160" cy="56" rx="20" ry="25" fill="#3d4150"/>
      <circle cx="150" cy="32" r="10" fill="${c}"/><circle cx="164" cy="30" r="10" fill="${c}"/>
      <circle cx="150" cy="32" r="8" fill="${c}" stroke="none"/>
      ${eye(166, 50, 4)}${cheek(170, 66)}
      <path d="M170 72 q4 4 8 0" fill="none" stroke="#fff" stroke-width="2.5"/>`;
    },

    chicken: c => `
      ${ground(46)}
      <path d="M96 104 L92 120 M88 120 H98 M116 104 L118 120 M112 120 H124" fill="none" stroke="#f4a100" stroke-width="4"/>
      <path d="M62 66 Q40 40 46 26 Q60 40 70 50 Q58 30 70 20 Q78 40 80 54 Z" fill="${c}"/>
      <ellipse cx="104" cy="76" rx="44" ry="34" fill="${c}"/>
      <path d="M84 70 Q100 62 118 74 Q104 96 84 86 Q78 78 84 70 Z" fill="${shade(c, -10)}"/>
      <path d="M128 24 q4 -12 10 -4 q4 -10 10 0 q6 -6 8 4 z" fill="#e63946"/>
      <circle cx="140" cy="44" r="22" fill="${c}"/>
      <path d="M160 40 L176 46 L160 52 Z" fill="#ffb703"/>
      <path d="M156 54 q4 12 -4 12 q-6 -4 0 -12 z" fill="#e63946"/>
      ${eye(146, 38, 4)}`,

    duck: c => `
      ${waves}
      <path d="M38 72 L22 54 L48 62 Z" fill="${c}"/>
      <path d="M30 76 Q34 108 92 110 Q150 110 156 80 Q150 64 120 66 L60 66 Q34 64 30 76 Z" fill="${c}"/>
      <path d="M70 80 Q98 70 122 84 Q96 100 74 92 Z" fill="${shade(c, -12)}"/>
      <circle cx="146" cy="46" r="24" fill="${c}"/>
      <path d="M164 50 Q186 46 192 54 Q186 62 164 60 Z" fill="#ff8c1a"/>
      ${eye(152, 40, 4.2)}${cheek(150, 56)}`,

    horse: c => {
      const d = shade(c, -35);
      return `
      ${ground(70)}
      <path d="M44 50 Q20 56 24 96 Q34 80 40 66" fill="${d}"/>
      ${legs([50, 68, 120, 138], 78, 40, c, '#3a3f47')}
      <rect x="40" y="40" width="114" height="48" rx="24" fill="${c}"/>
      <path d="M128 58 L146 18 Q150 10 160 12 L176 18 L158 66 Z" fill="${c}"/>
      <path d="M140 22 Q132 40 128 56 L136 58 Q142 36 152 18 Z" fill="${d}" stroke-width="2.5"/>
      <path d="M154 12 L160 0 L166 14 Z" fill="${c}"/>
      <path d="M150 16 Q170 8 188 24 Q198 34 192 44 Q184 50 172 44 L156 36 Z" fill="${c}"/>
      <ellipse cx="189" cy="40" rx="3" ry="2.4" fill="${OL}" stroke="none"/>
      <path d="M148 14 Q154 8 162 10 Q152 16 148 26 Z" fill="${d}" stroke="none"/>
      ${eye(170, 24, 4)}`;
    },

    dog: c => {
      const d = shade(c, -30), l = shade(c, 45);
      return `
      ${ground(62)}
      <path d="M52 62 Q36 50 40 30" fill="none" stroke="${OL}" stroke-width="10"/><path d="M52 62 Q36 50 40 30" fill="none" stroke="${c}" stroke-width="5"/>
      ${legs([56, 74, 112, 128], 80, 36, c, l)}
      <rect x="46" y="54" width="104" height="40" rx="20" fill="${c}"/>
      <rect x="128" y="56" width="22" height="8" rx="3" fill="#e63946"/>
      <circle cx="152" cy="44" r="27" fill="${c}"/>
      <ellipse cx="176" cy="56" rx="17" ry="13" fill="${l}"/>
      <ellipse cx="190" cy="50" rx="6" ry="5" fill="${OL}"/>
      <path d="M180 64 q4 6 10 2" fill="none" stroke-width="2.5"/>
      <path d="M136 26 Q122 36 128 62 Q140 56 144 36 Z" fill="${d}"/>
      ${eye(160, 38)}`;
    },

    cat: c => {
      const d = shade(c, -22);
      return `
      ${ground(60)}
      <path d="M50 70 Q24 66 26 40 Q28 24 38 26" fill="none" stroke="${OL}" stroke-width="11"/><path d="M50 70 Q24 66 26 40 Q28 24 38 26" fill="none" stroke="${c}" stroke-width="6"/>
      ${legs([58, 74, 112, 128], 82, 34, c, null)}
      <rect x="48" y="58" width="100" height="36" rx="18" fill="${c}"/>
      <path d="M80 60 v10 M96 58 v12 M112 60 v10" stroke="${d}" stroke-width="4"/>
      <path d="M134 30 L136 6 L152 22 Z M172 22 L186 6 L186 32 Z" fill="${c}"/>
      <circle cx="160" cy="44" r="28" fill="${c}"/>
      <path d="M138 24 L139 13 L146 20 Z M178 20 L184 12 L184 24 Z" fill="#ff9fb8" stroke="none"/>
      <path d="M164 52 l6 0 l-3 4 z" fill="#ff6b8b" stroke-width="2"/>
      <path d="M167 56 q-4 6 -10 3 M167 56 q4 6 10 3" fill="none" stroke-width="2.5"/>
      <path d="M150 54 L128 50 M150 58 L128 60 M182 54 L198 50 M182 58 L198 60" stroke-width="2"/>
      ${eye(152, 40, 4.5)}${eye(176, 40, 4.5)}`;
    }
  });

  /* ---------------- food (viewBox 0 0 100 100) ---------------- */
  const FOOD_ART = {
    grass: `<path d="M20 92 Q24 50 14 20 Q34 50 36 92 M34 92 Q40 40 50 10 Q54 50 50 92 M48 92 Q60 46 82 22 Q68 60 66 92 M62 92 Q74 64 90 54 Q80 76 80 92" fill="#4caf50"/><rect x="10" y="86" width="80" height="10" rx="5" fill="#8d6e4f"/>`,
    apple: `<path d="M50 30 Q30 18 18 36 Q6 62 26 84 Q38 96 50 88 Q62 96 74 84 Q94 62 82 36 Q70 18 50 30 Z" fill="#e63946"/><path d="M50 30 Q52 16 58 8" fill="none" stroke="#6b4423" stroke-width="5"/><path d="M56 18 Q70 6 82 14 Q70 26 56 18 Z" fill="#4caf50"/><ellipse cx="32" cy="46" rx="6" ry="10" fill="#fff" opacity=".5" stroke="none"/>`,
    corn: `<ellipse cx="50" cy="46" rx="20" ry="38" fill="#ffd60a"/>${[24, 34, 44, 54, 64].map(y => `<path d="M33 ${y} H67" stroke="#e0a800" stroke-width="2"/>`).join('')}<path d="M40 14 V78 M50 10 V82 M60 14 V78" stroke="#e0a800" stroke-width="2"/><path d="M50 94 Q20 80 24 40 Q36 70 50 76 Q64 70 76 40 Q80 80 50 94 Z" fill="#6ab04c"/>`,
    carrot: `<path d="M30 30 Q50 22 70 30 L54 94 Q50 100 46 94 Z" fill="#ff8c1a"/><path d="M38 46 H48 M44 62 H54 M46 78 H52" stroke="#d96b00" stroke-width="3"/><path d="M50 28 Q40 8 30 6 M50 28 Q50 6 50 2 M50 28 Q60 8 72 6" fill="none" stroke="#4caf50" stroke-width="7"/>`,
    bone: `<path d="M26 36 Q14 26 22 18 Q30 10 38 22 L62 46 Q74 38 80 46 Q88 56 78 62 Q88 72 78 80 Q68 88 62 74 L38 50 Q26 60 18 52 Q10 42 26 36 Z" fill="#f6f1e6"/>`,
    fish: `<path d="M14 50 Q40 20 70 36 L90 22 L86 50 L90 78 L70 64 Q40 80 14 50 Z" fill="#4cc9f0"/><path d="M44 36 Q50 50 44 64" fill="none" stroke="#2a8fbd" stroke-width="3"/><circle cx="28" cy="46" r="4" fill="${OL}" stroke="none"/>`
  };
  function food(id) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="food food-${id}"><g stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${FOOD_ART[id]}</g></svg>`;
  }

  /* ---------------- shapes (viewBox 0 0 100 100) ---------------- */
  const SHAPE_PATH = {
    circle: `<circle cx="50" cy="50" r="40"/>`,
    square: `<rect x="12" y="12" width="76" height="76" rx="6"/>`,
    triangle: `<path d="M50 8 L94 88 L6 88 Z"/>`,
    star: `<path d="M50 4 L62 36 L96 37 L69 58 L79 92 L50 72 L21 92 L31 58 L4 37 L38 36 Z"/>`,
    heart: `<path d="M50 90 C10 62 2 40 12 24 C22 8 44 10 50 28 C56 10 78 8 88 24 C98 40 90 62 50 90 Z"/>`
  };
  function shape(id, fill, hole) {
    const f = hole ? 'rgba(20,30,45,.35)' : (fill || SHAPES[id].color);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="shape shape-${id}"><g fill="${f}" stroke="${hole ? 'rgba(20,30,45,.55)' : OL}" stroke-width="${hole ? 4 : 4}" stroke-dasharray="${hole ? '6 5' : 'none'}" stroke-linejoin="round">${SHAPE_PATH[id]}</g></svg>`;
  }

  function svg(id, color, opts = {}) {
    const c = color || NOUNS[id].color;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 130" width="200" height="130" class="veh veh-${id}${opts.cls ? ' ' + opts.cls : ''}">` +
      `<g stroke="${OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${D[id](c)}</g></svg>`;
  }

  // svg cropped to a vertical/horizontal slice (for puzzles)
  function piece(id, x, y, w, h) {
    return svg(id).replace('viewBox="0 0 200 130" width="200" height="130"', `viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none"`);
  }

  return { svg, shade, food, shape, piece };
})();

/* Small UI icons */
const ICON = {
  home: `<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5" fill="none" stroke="#1d2b3a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10v9.5h5v-5h3v5h5V10" fill="#ff9f1c" stroke="#1d2b3a" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
  speaker: `<svg viewBox="0 0 24 24"><path d="M3.5 9h4l5-4v14l-5-4h-4z" fill="#3a86ff" stroke="#1d2b3a" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="#1d2b3a" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  speakerWhite: `<svg viewBox="0 0 24 24"><path d="M3.5 9h4l5-4v14l-5-4h-4z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#ffd60a" stroke="#d99a00" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  starEmpty: `<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="rgba(255,255,255,.55)" stroke="rgba(29,43,58,.25)" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  parent: `<svg viewBox="0 0 24 24"><g stroke="#1d2b3a" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></g><g fill="#fff" stroke="#1d2b3a" stroke-width="2"><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="12" r="2.3"/><circle cx="8" cy="17" r="2.3"/></g></svg>`,
  play: `<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`
};

const FLAG = {
  nl: `<svg viewBox="0 0 9 6"><rect width="9" height="6" fill="#21468B"/><rect width="9" height="4" fill="#fff"/><rect width="9" height="2" fill="#AE1C28"/></svg>`,
  pl: `<svg viewBox="0 0 8 5"><rect width="8" height="5" fill="#DC143C"/><rect width="8" height="2.5" fill="#fff"/></svg>`,
  en: `<svg viewBox="0 0 60 30"><clipPath id="ukc"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#ukc)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></svg>`
};
