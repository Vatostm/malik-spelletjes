// Lists every sentence the app can speak (per language, for every child) -> tools/phrases.json
// Run: node tools/phrases.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const { splitSentences, voiceKey } = require('../js/voicekey.js');
function load(kidId) {
  const ctx = { window: { KID: kidId } }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/kid.js'), 'utf8') + ';\n' + fs.readFileSync(path.join(__dirname, '../js/i18n.js'), 'utf8') +
    '\n;Object.assign(globalThis,{KIDS,LANGS,VEHICLES,ALL_VEHICLES,ANIMALS,ALL_ANIMALS,NOUNS,COLORS,SIZES,NUMBERS,PARTS,PLACES,FOODS,SHAPES,P,W,cap,TOYS,TOY_PLACES,CLOTHES,WEATHERS,FRUITS,BODY});', ctx);
  return ctx;
}
const KIDS = load('malik').KIDS;
// Phoebe world: each Phoebe game keeps all its words in Phoebe.text('<id>', {nl,pl,en}) — load those files with stubs to collect them
function phoebeText() {
  const ctx = load('malik');
  const noop = new Proxy(function () {}, { get: () => noop, apply: () => noop });
  Object.assign(ctx, { GAME_TITLES: {}, App: { register() {} }, Store: { d: {}, save() {}, game: () => ({}) }, Sound: noop, Speech: noop, Music: noop, Art: noop, Art2: noop,
    document: noop, location: { hostname: '', protocol: 'https:' }, matchMedia: () => ({ matches: false }), Image: function () {} });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/phoebe.js'), 'utf8') + ';globalThis.Phoebe = Phoebe;', ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/friends.js'), 'utf8') + ';globalThis.Friends = Friends;', ctx);
  const dir = path.join(__dirname, '../js/games');
  for (const f of fs.readdirSync(dir).filter(f => /^(phoebe|friends|nuonuo|gugu|fireworks)/.test(f) || f === 'chibibubbles.js')) {
    try { vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }); }
    catch (e) { console.error('phoebe text: could not load', f, e.message); process.exitCode = 1; }
  }
  return ctx.Phoebe.TEXT;
}
const PHOEBE_TEXT = phoebeText();
// how the voice recorder should say Phoebe (spelling only used for the recordings; the key stays "phoebe")
const PHOEBE_SAY = { nl: 'Fiebie', pl: 'Fibi', en: 'Feebee' };
// and her friends (Nuonuo = 糯糯, the toddler says "noenoe")
const FRIEND_SAY = { 'Gugu Gaga': { nl: 'Goegoe Gaga', pl: 'Gugu Gaga', en: 'Goo-goo Gaga' }, Nuonuo: { nl: 'Noenoe', pl: 'Nuonuo', en: 'Noo-noo' } };
const sayFriends = (t, L) => Object.entries(FRIEND_SAY).reduce((s, [k, v]) => s.split(k).join(v[L]), t);
const flat = v => (Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.values(v).flatMap(flat) : typeof v === 'string' && v.trim() ? [v] : []);
const out = {};
for (const kidId of Object.keys(KIDS)) {
const { LANGS, VEHICLES, ALL_VEHICLES, ANIMALS, ALL_ANIMALS, NOUNS, COLORS, SIZES, NUMBERS, PARTS, PLACES, FOODS, SHAPES, P, W, cap, TOYS, TOY_PLACES, CLOTHES, WEATHERS, FRUITS, BODY } = load(kidId);
for (const L of LANGS) {
  const S = new Set(), LATER = new Set();
  const add = (...xs) => xs.forEach(x => S.add(x));
  const addLater = (...xs) => xs.forEach(x => LATER.add(x));
  const nouns = Object.keys(NOUNS);
  add(P.hello[L], P.levelUp[L], P.tryAgain[L], P.explore[L], P.farmHi[L], P.letsCount[L], P.tapEach[L], P.goodCount[L], P.howMany[L],
    P.whatHear[L], P.listen[L], P.whichFits[L], P.notFit[L], P.scrub[L], P.red[L], P.wait[L], P.orange[L], P.green[L], P.notYet[L],
    P.lookGarage[L], P.makePuzzle[L], P.truckFull[L], P.followLight[L], P.song[L], P.tapToGo[L]('car'));
  P.praise[L].forEach(x => add(x));
  for (const id of nouns) {
    add(P.where[L](W.the(id, L)), P.thatIs[L](W.the(id, L)), cap(W.the(id, L)) + '!', cap(W.name(id, L)) + '!');
  }
  for (const id of ALL_VEHICLES) add(VEHICLES[id].say[L], P.tapToGo[L](id), P.driveTo[L](id), P.home[L](id), P.whereGo[L](W.the(id, L)), P.dirty[L](id), P.clean[L](id));
  for (const a of ALL_ANIMALS) {
    add(P.animalSays[L](a), P.whoSays[L](a), P.hungry[L](a), P.whatEats[L](a), P.eats[L](a, ANIMALS[a].food), P.yuck[L](a));
  }
  for (const c of Object.keys(COLORS)) {
    add(cap(COLORS[c].word[L]) + '!');
    for (const t of ['car', 'bus', 'truck', 'tractor', 'helicopter', 'boat', 'plane', 'excavator']) {
      addLater(P.where[L](W.adj(t, L, COLORS[c].adj)), P.thatIs[L](W.adj(t, L, COLORS[c].adj)), cap(W.adj(t, L, COLORS[c].adj)) + '!');
    }
  }
  for (const sz of Object.keys(SIZES)) for (const t of ['car', 'bus', 'tractor', 'truck', 'plane', 'train', 'helicopter', 'excavator', 'firetruck', 'boat']) {
    addLater(P.where[L](W.adj(t, L, SIZES[sz])), P.thatIs[L](W.adj(t, L, SIZES[sz])), cap(W.adj(t, L, SIZES[sz])) + '!');
  }
  NUMBERS[L].forEach(n => add(cap(n) + '!', cap(n) + '?'));
  for (const k of Object.keys(PARTS)) add(PARTS[k].q[L], PARTS[k].is[L], cap(PARTS[k].the[L]) + '!');
  for (const k of Object.keys(PLACES)) add(PLACES[k].at[L], P.thatIs[L](PLACES[k].the[L]));
  for (const k of Object.keys(FOODS)) add(cap(FOODS[k].word[L]) + '?');
  for (const k of Object.keys(SHAPES)) add(cap(SHAPES[k].the[L]) + '!', P.whereShape[L](SHAPES[k].the[L]), P.thatIs[L](SHAPES[k].the[L]), cap(SHAPES[k].word[L]) + '!');
  add(`${P.hello[L]} ${cap(W.the('tractor', L))}!`);
  // v3: rewards, Pompom, home routines, holidays
  ['newItem', 'pompomHi', 'moreStars', 'teethHi', 'brush', 'teethDone', 'handsTap', 'handsSoap', 'handsRub', 'handsRinse', 'handsDry', 'handsDone',
   'tidyAll', 'tidySort', 'notThere', 'tidyDone', 'whatWear', 'dressDone', 'xmasHi', 'starTop', 'xmasDone', 'present', 'sintHi', 'night', 'morning',
   'sintDone', 'notHere', 'easterDone', 'moon', 'rmSunset', 'rmMoon', 'rmLanterns', 'rmWater', 'ramadanMubarak', 'eidMubarak'].forEach(k => add(P[k][L]));
  for (const t of Object.keys(TOYS)) { add(cap(TOYS[t].the[L]) + '!'); for (const p of Object.keys(TOY_PLACES)) add(P.toyGoes[L](t, p)); }
  for (const c of Object.keys(CLOTHES)) add(cap(CLOTHES[c].the[L]) + '!', P.notNow[L](c));
  for (const w of Object.keys(WEATHERS)) add(WEATHERS[w].say[L]);
  for (const c of Object.keys(COLORS)) add(P.whereBall[L](c), P.foundEgg[L](c), P.findEgg[L](c), P.whereLantern[L](c), cap(COLORS[c].word[L]) + '.');
  for (let n = 1; n <= 10; n++) { add(P.cookiesIn[L](n), P.easterHi[L](n), P.rmDates[L](n)); }
  add(cap(FOODS.carrot.word[L]) + '!');
  // v4: fruit, body parts, chibi bubbles
  ['foundIt', 'yumThanks', 'pressButton', 'smoothieDone', 'bodyHi', 'chibiPlay'].forEach(k => add(P[k][L]));
  // picnic with Chubi (online version of the chibi game)
  ({ nl: ['Waar is de tomaat?', 'Gevonden! Geef de tomaat!', 'Mmm, dank je!'], pl: ['Gdzie jest pomidor?', 'Jest! Daj pomidora!', 'Mmm, dziękuję!'],
     en: ['Where is the tomato?', 'You found it! Give the tomato!', 'Yum, thank you!'] })[L].forEach(t => add(t));
  for (const f of Object.keys(FRUITS)) add(P.pompomWants[L](f), P.keepLooking[L](f), P.putBlender[L](f), cap(FRUITS[f].the[L]) + '!', P.thatIs[L](FRUITS[f].the[L]));
  for (const b of Object.keys(BODY)) add(BODY[b].q[L], BODY[b].is[L], cap(BODY[b].the[L]) + '!', BODY[b].fact[L]);
  // Phoebe world (all spoken + shown lines of the Phoebe games)
  for (const T of Object.values(PHOEBE_TEXT)) if (T[L]) add(...flat(T[L]));
  // unlock names ("De gouden tractor!")
  for (const [id, sp] of [['tractor', 'gold'], ['plane', 'gold']]) add(cap(W.adj(id, L, { nl: 'gouden', pl: ['złoty', 'złota'], en: 'golden' })) + '!');
  for (const [id, sp] of [['bus', 'pink'], ['car', 'purple'], ['truck', 'black'], ['cow', 'pink'], ['helicopter', 'green'], ['excavator', 'red']]) add(cap(W.adj(id, L, COLORS[sp].adj)) + '!');

  // split into sentences, dedupe by key (keep first spelling, prefer "!" over ".")
  const byKey = new Map();
  const put = (set, prio) => { for (const text of set) for (const s of splitSentences(text)) {
    const k = voiceKey(s);
    if (!k) continue;
    if (!byKey.has(k)) byKey.set(k, { text: s, prio });
    else if (byKey.get(k).text.endsWith('.') && s.endsWith('!')) byKey.get(k).text = s;
  } };
  put(S, 0); put(LATER, 1);
  const prev = out[L] || [];
  const have = new Set(prev.map(x => x.key));
  const kid = KIDS[kidId];
  const sayText = t => (kid.sayAs && kid.sayAs[L] ? t.split(kid.call).join(kid.sayAs[L]) : t).split('Phoebe').join(PHOEBE_SAY[L]);
  const sayAll = t => sayFriends(sayText(t), L);
  out[L] = prev.concat([...byKey.entries()].filter(([k]) => !have.has(k)).map(([key, v]) => ({ key, text: sayAll(v.text), prio: v.prio })));
}
}
fs.writeFileSync(path.join(__dirname, 'phrases.json'), JSON.stringify(out, null, 1));
for (const L of Object.keys(out)) console.log(L, out[L].length);
