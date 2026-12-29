/* Holidays: the home screen decorates itself and the matching party game moves to the front. */
const Season = (() => {
  function easter(y) { // Anonymous Gregorian algorithm
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  // approximate Ramadan start .. Eid al-Fitr (+3 days) — dates shift ~11 days per year
  const RAMADAN = { 2026: ['2026-02-18', '2026-03-23'], 2027: ['2027-02-08', '2027-03-13'], 2028: ['2028-01-28', '2028-03-01'], 2029: ['2029-01-16', '2029-02-18'], 2030: ['2030-01-06', '2030-02-08'] };
  const DAY = 864e5;
  function current(now = new Date()) {
    const y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
    const r = RAMADAN[y];
    if (r && now >= new Date(r[0]) && now <= new Date(r[1])) return 'ramadan';
    const e = easter(y);
    if (now >= new Date(e - 14 * DAY) && now <= new Date(+e + 8 * DAY)) return 'easter';
    if ((m === 11 && d >= 12) || (m === 12 && d <= 6)) return 'sint';
    if (m === 12 && d >= 7 && d <= 26) return 'xmas';
    if ((m === 12 && d >= 27) || (m === 1 && d <= 6)) return 'newyear';
    if (m === 1 || m === 2) return 'winter';
    return null;
  }
  const GAME = { newyear: 'fireworks', winter: 'phoebesnow', xmas: 'xmas', sint: 'sint', easter: 'easter', ramadan: 'lantern' };
  const snow = () => `<div class="snow">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:-${(i * 1.7) % 9}s;animation-duration:${7 + (i % 5)}s;transform:scale(${0.5 + (i % 4) * 0.2})"></i>`).join('')}</div>`;
  // New Year: "two more sleeps" until 31 December, then "Happy New Year!" (words live in js/games/fireworks.js)
  function newYearText(L, now = new Date()) {
    const T = Phoebe.TEXT.fireworks[L], n = 31 - now.getDate();
    return now.getMonth() === 11 && n > 0 ? T.nights[Math.min(n, 5) - 1] : T.happy;
  }
  function decor(s) {
    if (s === 'xmas' || s === 'winter') return snow();
    if (s === 'ramadan') return `<div class="sky-deco"><span class="moon">${Art2.item('moon')}</span>${['#ffb703', '#e63946', '#2a9d3f'].map(c => `<span class="lamp">${Art2.item('lantern', c)}</span>`).join('')}</div>`;
    if (s === 'easter') return `<div class="egg-deco">${['#ff6fb5', '#4cc9f0', '#ffd60a', '#80b918'].map(c => `<span>${Art2.item('egg', c)}</span>`).join('')}</div>`;
    if (s === 'sint') return `<div class="egg-deco">${['#e63946', '#1e6fe5', '#ffb703'].map(c => `<span>${Art2.item('present', c)}</span>`).join('')}</div>`;
    return '';
  }
  // Eid al-Fitr: the last days of the Ramadan window above
  function isEid(now = new Date()) {
    const r = RAMADAN[now.getFullYear()];
    return !!r && now >= new Date(+new Date(r[1]) - 3 * DAY) && now <= new Date(r[1]);
  }
  return { current, game: s => GAME[s] || null, decor, snow, newYearText, isEid };
})();
