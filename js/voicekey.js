/* Shared by the app and the build tools: how spoken text maps to recorded clips. */
(function (root) {
  function splitSentences(text) {
    return String(text).split(/(?<=[.!?…])\s+/).map(s => s.trim()).filter(Boolean);
  }
  // "Rood." and "Rood!" share a clip; questions keep their "?"
  function voiceKey(s) {
    let k = String(s).trim().replace(/\s+/g, ' ').toLowerCase();
    const q = /\?\s*$/.test(k);
    k = k.replace(/[.!?…]+$/, '').trim();
    return k ? k + (q ? '?' : '') : '';
  }
  // small stable hash -> file name
  function voiceFile(key) {
    let h = 0x811c9dc5;
    for (const ch of key) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, '0');
  }
  const api = { splitSentences, voiceKey, voiceFile };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.VoiceKey = api;
})(typeof window !== 'undefined' ? window : globalThis);
