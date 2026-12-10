/* =========================================================
   Words & sentences — Dutch (nl), Polish (pl), English (en)
   ========================================================= */
const LANGS = ['nl', 'pl', 'en'];
const LANG_CODES = { nl: 'nl-NL', pl: 'pl-PL', en: 'en-GB' };
const LANG_NAMES = { nl: 'Nederlands', pl: 'Polski', en: 'English' };

// place: where the vehicle belongs (for "Where does it go?")
// motion: animation style
const VEHICLES = {
  car: {
    color: '#e63946', place: 'road', motion: 'drive',
    nl: { n: 'auto', a: 'de' }, pl: { n: 'samochód', g: 'm' }, en: { n: 'car', i: 'a' },
    say: { nl: 'De auto rijdt op de weg.', pl: 'Samochód jedzie po drodze.', en: 'The car drives on the road.' }
  },
  bus: {
    color: '#ffbe0b', place: 'road', motion: 'drive',
    nl: { n: 'bus', a: 'de' }, pl: { n: 'autobus', g: 'm' }, en: { n: 'bus', i: 'a' },
    say: { nl: 'De bus neemt veel mensen mee.', pl: 'Autobus wiezie dużo ludzi.', en: 'The bus carries lots of people.' }
  },
  tractor: {
    color: '#2a9d3f', place: 'road', motion: 'drive',
    nl: { n: 'tractor', a: 'de' }, pl: { n: 'traktor', g: 'm' }, en: { n: 'tractor', i: 'a' },
    say: { nl: 'De tractor werkt op het veld.', pl: 'Traktor pracuje na polu.', en: 'The tractor works in the field.' }
  },
  truck: {
    color: '#1e88e5', place: 'road', motion: 'drive',
    nl: { n: 'vrachtwagen', a: 'de' }, pl: { n: 'ciężarówka', g: 'f', acc: 'ciężarówkę' }, en: { n: 'truck', i: 'a' },
    say: { nl: 'De vrachtwagen is groot en sterk.', pl: 'Ciężarówka jest duża i silna.', en: 'The truck is big and strong.' }
  },
  plane: {
    color: '#eef3f8', place: 'sky', motion: 'fly',
    nl: { n: 'vliegtuig', a: 'het' }, pl: { n: 'samolot', g: 'm' }, en: { n: 'airplane', i: 'an' },
    say: { nl: 'Het vliegtuig vliegt hoog in de lucht.', pl: 'Samolot leci wysoko na niebie.', en: 'The airplane flies high in the sky.' }
  },
  helicopter: {
    color: '#ff7f11', place: 'sky', motion: 'hover',
    nl: { n: 'helikopter', a: 'de' }, pl: { n: 'helikopter', g: 'm' }, en: { n: 'helicopter', i: 'a' },
    say: { nl: 'De helikopter gaat omhoog!', pl: 'Helikopter leci do góry!', en: 'The helicopter goes up, up, up!' }
  },
  train: {
    color: '#7b2cbf', place: 'rail', motion: 'drive',
    nl: { n: 'trein', a: 'de' }, pl: { n: 'pociąg', g: 'm' }, en: { n: 'train', i: 'a' },
    say: { nl: 'De trein rijdt over het spoor.', pl: 'Pociąg jedzie po torach.', en: 'The train rides on the tracks.' }
  },
  boat: {
    color: '#d62828', place: 'water', motion: 'float',
    nl: { n: 'boot', a: 'de' }, pl: { n: 'łódka', g: 'f', acc: 'łódkę' }, en: { n: 'boat', i: 'a' },
    say: { nl: 'De boot vaart op het water.', pl: 'Łódka płynie po wodzie.', en: 'The boat sails on the water.' }
  },
  ship: {
    color: '#264653', place: 'water', motion: 'float',
    nl: { n: 'schip', a: 'het' }, pl: { n: 'statek', g: 'm' }, en: { n: 'ship', i: 'a' },
    say: { nl: 'Het schip is heel groot.', pl: 'Statek jest bardzo duży.', en: 'The ship is very big.' }
  },
  firetruck: {
    color: '#d62828', place: 'road', motion: 'drive',
    nl: { n: 'brandweerauto', a: 'de' }, pl: { n: 'wóz strażacki', g: 'm' }, en: { n: 'fire truck', i: 'a' },
    say: { nl: 'De brandweerauto blust het vuur.', pl: 'Wóz strażacki gasi pożar.', en: 'The fire truck puts out the fire.' }
  },
  police: {
    color: '#f4f7fb', place: 'road', motion: 'drive',
    nl: { n: 'politieauto', a: 'de' }, pl: { n: 'radiowóz', g: 'm' }, en: { n: 'police car', i: 'a' },
    say: { nl: 'De politie helpt mensen.', pl: 'Policja pomaga ludziom.', en: 'The police help people.' }
  },
  excavator: {
    color: '#ffa000', place: 'road', motion: 'dig',
    nl: { n: 'graafmachine', a: 'de' }, pl: { n: 'koparka', g: 'f', acc: 'koparkę' }, en: { n: 'excavator', i: 'an' },
    say: { nl: 'De graafmachine graaft een groot gat.', pl: 'Koparka kopie dużą dziurę.', en: 'The excavator digs a big hole.' }
  }
};
const ALL_VEHICLES = Object.keys(VEHICLES);

// Farm animals. says = what the animal "says"; pl.acc = Polish accusative (for "feed the …")
const ANIMALS = {
  cow:     { color: '#ffffff', motion: 'hop', food: 'grass',  nl: { n: 'koe', a: 'de' },     pl: { n: 'krowa', g: 'f', acc: 'krowę' },     en: { n: 'cow', i: 'a' },     says: { nl: 'boe', pl: 'muuu', en: 'moo' } },
  pig:     { color: '#ffa3bd', motion: 'hop', food: 'apple',  nl: { n: 'varken', a: 'het' }, pl: { n: 'świnka', g: 'f', acc: 'świnkę' },   en: { n: 'pig', i: 'a' },     says: { nl: 'knor knor', pl: 'chrum chrum', en: 'oink oink' } },
  sheep:   { color: '#ffffff', motion: 'hop', food: 'grass',  nl: { n: 'schaap', a: 'het' }, pl: { n: 'owieczka', g: 'f', acc: 'owieczkę' }, en: { n: 'sheep', i: 'a' }, says: { nl: 'bèèè', pl: 'beee', en: 'baa' } },
  chicken: { color: '#ffffff', motion: 'hop', food: 'corn',   nl: { n: 'kip', a: 'de' },     pl: { n: 'kura', g: 'f', acc: 'kurę' },       en: { n: 'chicken', i: 'a' }, says: { nl: 'tok tok tok', pl: 'ko ko ko', en: 'cluck cluck' } },
  duck:    { color: '#ffd60a', motion: 'float', food: 'corn', nl: { n: 'eend', a: 'de' },    pl: { n: 'kaczka', g: 'f', acc: 'kaczkę' },   en: { n: 'duck', i: 'a' },    says: { nl: 'kwak kwak', pl: 'kwa kwa', en: 'quack quack' } },
  horse:   { color: '#a8642a', motion: 'hop', food: 'carrot', nl: { n: 'paard', a: 'het' },  pl: { n: 'koń', g: 'm', acc: 'konia' },       en: { n: 'horse', i: 'a' },   says: { nl: 'hihihi', pl: 'iha-ha', en: 'neigh' } },
  dog:     { color: '#d9a066', motion: 'hop', food: 'bone',   nl: { n: 'hond', a: 'de' },    pl: { n: 'piesek', g: 'm', acc: 'pieska' },   en: { n: 'dog', i: 'a' },     says: { nl: 'woef woef', pl: 'hau hau', en: 'woof woof' } },
  cat:     { color: '#f4a261', motion: 'hop', food: 'fish',   nl: { n: 'poes', a: 'de' },    pl: { n: 'kotek', g: 'm', acc: 'kotka' },     en: { n: 'cat', i: 'a' },     says: { nl: 'miauw', pl: 'miau', en: 'meow' } }
};
const ALL_ANIMALS = Object.keys(ANIMALS);
// every drawable noun (vehicles + animals) for the shared word helpers
const NOUNS = Object.assign({}, VEHICLES, ANIMALS);

const FOODS = {
  grass:  { word: { nl: 'gras',   pl: 'trawa',     en: 'grass' },  eat: { nl: 'gras',      pl: 'trawę',     en: 'grass' } },
  apple:  { word: { nl: 'appel',  pl: 'jabłko',    en: 'apple' },  eat: { nl: 'een appel', pl: 'jabłko',    en: 'an apple' } },
  corn:   { word: { nl: 'maïs',   pl: 'kukurydza', en: 'corn' },   eat: { nl: 'maïs',      pl: 'kukurydzę', en: 'corn' } },
  carrot: { word: { nl: 'wortel', pl: 'marchewka', en: 'carrot' }, eat: { nl: 'een wortel', pl: 'marchewkę', en: 'a carrot' } },
  bone:   { word: { nl: 'bot',    pl: 'kość',      en: 'bone' },   eat: { nl: 'een bot',   pl: 'kość',      en: 'a bone' } },
  fish:   { word: { nl: 'vis',    pl: 'ryba',      en: 'fish' },   eat: { nl: 'vis',       pl: 'rybę',      en: 'fish' } }
};

const SHAPES = {
  circle:   { color: '#e63946', the: { nl: 'de cirkel', pl: 'kółko', en: 'the circle' },      word: { nl: 'cirkel', pl: 'kółko', en: 'circle' } },
  square:   { color: '#1e6fe5', the: { nl: 'het vierkant', pl: 'kwadrat', en: 'the square' }, word: { nl: 'vierkant', pl: 'kwadrat', en: 'square' } },
  triangle: { color: '#2a9d3f', the: { nl: 'de driehoek', pl: 'trójkąt', en: 'the triangle' }, word: { nl: 'driehoek', pl: 'trójkąt', en: 'triangle' } },
  star:     { color: '#ffb703', the: { nl: 'de ster', pl: 'gwiazdka', en: 'the star' },       word: { nl: 'ster', pl: 'gwiazdka', en: 'star' } },
  heart:    { color: '#ff4d9d', the: { nl: 'het hart', pl: 'serce', en: 'the heart' },       word: { nl: 'hart', pl: 'serce', en: 'heart' } }
};

// Colours: word = the colour on its own, adj = before a noun
// Polish adjectives: [masculine, feminine]
const COLORS = {
  red:    { hex: '#e63946', word: { nl: 'rood',   pl: 'czerwony',     en: 'red' },    adj: { nl: 'rode',    pl: ['czerwony', 'czerwona'],         en: 'red' } },
  blue:   { hex: '#1e6fe5', word: { nl: 'blauw',  pl: 'niebieski',    en: 'blue' },   adj: { nl: 'blauwe',  pl: ['niebieski', 'niebieska'],       en: 'blue' } },
  yellow: { hex: '#ffd60a', word: { nl: 'geel',   pl: 'żółty',        en: 'yellow' }, adj: { nl: 'gele',    pl: ['żółty', 'żółta'],               en: 'yellow' } },
  green:  { hex: '#2a9d3f', word: { nl: 'groen',  pl: 'zielony',      en: 'green' },  adj: { nl: 'groene',  pl: ['zielony', 'zielona'],           en: 'green' } },
  orange: { hex: '#ff7f11', word: { nl: 'oranje', pl: 'pomarańczowy', en: 'orange' }, adj: { nl: 'oranje',  pl: ['pomarańczowy', 'pomarańczowa'], en: 'orange' } },
  purple: { hex: '#8e44ad', word: { nl: 'paars',  pl: 'fioletowy',    en: 'purple' }, adj: { nl: 'paarse',  pl: ['fioletowy', 'fioletowa'],       en: 'purple' } },
  pink:   { hex: '#ff6fb5', word: { nl: 'roze',   pl: 'różowy',       en: 'pink' },   adj: { nl: 'roze',    pl: ['różowy', 'różowa'],             en: 'pink' } },
  black:  { hex: '#2b2d42', word: { nl: 'zwart',  pl: 'czarny',       en: 'black' },  adj: { nl: 'zwarte',  pl: ['czarny', 'czarna'],             en: 'black' } }
};

const SIZES = {
  big:      { nl: 'grote',    pl: ['duży', 'duża'],               en: 'big' },
  small:    { nl: 'kleine',   pl: ['mały', 'mała'],               en: 'small' },
  biggest:  { nl: 'grootste', pl: ['największy', 'największa'],   en: 'biggest' },
  smallest: { nl: 'kleinste', pl: ['najmniejszy', 'najmniejsza'], en: 'smallest' }
};

const NUMBERS = {
  nl: ['één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'],
  pl: ['jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć'],
  en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
};

const PARTS = {
  wheel:  { the: { nl: 'het wiel', pl: 'koło',   en: 'the wheel' },  q: { nl: 'Waar is het wiel?', pl: 'Gdzie jest koło?',   en: 'Where is the wheel?' },  is: { nl: 'Dat is het wiel.', pl: 'To jest koło.',   en: 'That is the wheel.' } },
  window: { the: { nl: 'het raam', pl: 'okno',   en: 'the window' }, q: { nl: 'Waar is het raam?', pl: 'Gdzie jest okno?',   en: 'Where is the window?' }, is: { nl: 'Dat is het raam.', pl: 'To jest okno.',   en: 'That is the window.' } },
  light:  { the: { nl: 'de lamp',  pl: 'światło', en: 'the light' }, q: { nl: 'Waar is de lamp?',  pl: 'Gdzie jest światło?', en: 'Where is the light?' },  is: { nl: 'Dat is de lamp.',  pl: 'To jest światło.', en: 'That is the light.' } },
  door:   { the: { nl: 'de deur',  pl: 'drzwi',  en: 'the door' },   q: { nl: 'Waar is de deur?',  pl: 'Gdzie są drzwi?',    en: 'Where is the door?' },   is: { nl: 'Dat is de deur.',  pl: 'To są drzwi.',    en: 'That is the door.' } }
};

const PLACES = {
  sky:   { the: { nl: 'de lucht', pl: 'niebo', en: 'the sky' },   at: { nl: 'In de lucht!',   pl: 'Na niebie!', en: 'In the sky!' } },
  road:  { the: { nl: 'de weg',   pl: 'droga', en: 'the road' },  at: { nl: 'Op de weg!',     pl: 'Na drodze!', en: 'On the road!' } },
  water: { the: { nl: 'het water', pl: 'woda', en: 'the water' }, at: { nl: 'Op het water!', pl: 'Na wodzie!', en: 'On the water!' } }
};

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const W = {
  name: (id, L) => NOUNS[id][L].n,
  // "de auto" / "samochód" / "the car"
  the(id, L) {
    const v = NOUNS[id][L];
    if (L === 'nl') return `${v.a} ${v.n}`;
    if (L === 'en') return `the ${v.n}`;
    return v.n;
  },
  // "een auto" / "samochód" / "a car"
  a(id, L) {
    const v = NOUNS[id][L];
    if (L === 'nl') return `een ${v.n}`;
    if (L === 'en') return `${v.i} ${v.n}`;
    return v.n;
  },
  // "de rode auto" / "czerwony samochód" / "the red car"
  adj(id, L, adj) {
    const v = NOUNS[id][L];
    if (L === 'nl') return `${v.a} ${adj.nl} ${v.n}`;
    if (L === 'en') return `the ${adj.en} ${v.n}`;
    return `${adj.pl[v.g === 'f' ? 1 : 0]} ${v.n}`;
  },
  fem: id => NOUNS[id].pl.g === 'f',
  acc: id => NOUNS[id].pl.acc || NOUNS[id].pl.n
};

const P = {
  hello: { nl: `Hallo ${KID.call}!`, pl: `Cześć ${KID.call}!`, en: `Hello ${KID.call}!` },
  where: { nl: x => `Waar is ${x}?`, pl: x => `Gdzie jest ${x}?`, en: x => `Where is ${x}?` },
  thatIs: { nl: x => `Dat is ${x}.`, pl: x => `To jest ${x}.`, en: x => `That is ${x}.` },
  praise: {
    nl: ['Goed zo!', 'Super!', 'Knap hoor!', 'Hoera!', 'Heel goed!', 'Ja, goed zo!'],
    pl: ['Brawo!', 'Super!', 'Świetnie!', 'Hurra!', 'Bardzo dobrze!', 'Tak, brawo!'],
    en: ['Well done!', 'Super!', 'Great job!', 'Hooray!', 'Very good!', 'Yes, well done!']
  },
  tryAgain: { nl: 'Kijk nog eens goed.', pl: 'Popatrz jeszcze raz.', en: 'Look again.' },
  levelUp: { nl: `Hoera! Wat knap, ${KID.call}!`, pl: `Hurra! Wspaniale, ${KID.call}!`, en: `Hooray! Amazing, ${KID.call}!` },
  explore: { nl: 'Tik op een voertuig!', pl: 'Dotknij pojazdu!', en: 'Tap a vehicle!' },
  letsCount: { nl: 'Laten we tellen!', pl: 'Policzmy!', en: "Let's count!" },
  tapEach: { nl: 'Tik ze allemaal aan.', pl: 'Dotknij każdego.', en: 'Tap each one.' },
  goodCount: { nl: 'Goed geteld!', pl: 'Dobrze policzone!', en: 'Good counting!' },
  howMany: { nl: 'Hoeveel zijn er?', pl: 'Ile ich jest?', en: 'How many are there?' },
  whatHear: { nl: 'Wat hoor je?', pl: 'Co słyszysz?', en: 'What do you hear?' },
  listen: { nl: 'Luister!', pl: 'Posłuchaj!', en: 'Listen!' },
  whichFits: { nl: 'Welke past hier?', pl: 'Który tu pasuje?', en: 'Which one fits here?' },
  notFit: { nl: 'Die past niet.', pl: 'Ten nie pasuje.', en: "That one doesn't fit." },
  whereGo: { nl: x => `Waar hoort ${x}?`, pl: x => `Gdzie pasuje ${x}?`, en: x => `Where does ${x} go?` },
  dirty: {
    nl: id => `Oei! ${cap(W.the(id, 'nl'))} is vies.`,
    pl: id => `Ojej! ${cap(W.name(id, 'pl'))} jest ${W.fem(id) ? 'brudna' : 'brudny'}.`,
    en: id => `Oh no! ${cap(W.the(id, 'en'))} is dirty.`
  },
  wash: {
    nl: id => `Laten we ${W.the(id, 'nl')} wassen!`,
    pl: id => `Umyjmy ${W.acc(id)}!`,
    en: id => `Let's wash ${W.the(id, 'en')}!`
  },
  scrub: { nl: 'Poets met je vinger!', pl: 'Szoruj paluszkiem!', en: 'Scrub with your finger!' },
  // ---- farm ----
  animalSays: {
    nl: id => `${cap(W.the(id, 'nl'))} zegt ${ANIMALS[id].says.nl}!`,
    pl: id => `${cap(W.name(id, 'pl'))} robi ${ANIMALS[id].says.pl}!`,
    en: id => `${cap(W.the(id, 'en'))} says ${ANIMALS[id].says.en}!`
  },
  whoSays: { nl: id => `Wie zegt ${ANIMALS[id].says.nl}?`, pl: id => `Kto robi ${ANIMALS[id].says.pl}?`, en: id => `Who says ${ANIMALS[id].says.en}?` },
  hungry: {
    nl: id => `${cap(W.the(id, 'nl'))} heeft honger!`,
    pl: id => `${cap(W.name(id, 'pl'))} ${W.fem(id) ? 'jest głodna' : 'jest głodny'}!`,
    en: id => `${cap(W.the(id, 'en'))} is hungry!`
  },
  whatEats: { nl: id => `Wat eet ${W.the(id, 'nl')}?`, pl: id => `Co je ${W.name(id, 'pl')}?`, en: id => `What does ${W.the(id, 'en')} eat?` },
  eats: {
    nl: (id, f) => `Mmm! ${cap(W.the(id, 'nl'))} eet ${FOODS[f].eat.nl}.`,
    pl: (id, f) => `Mniam! ${cap(W.name(id, 'pl'))} je ${FOODS[f].eat.pl}.`,
    en: (id, f) => `Yum! ${cap(W.the(id, 'en'))} eats ${FOODS[f].eat.en}.`
  },
  yuck: {
    nl: id => `Bah! Dat lust ${W.the(id, 'nl')} niet.`,
    pl: id => `Fuj! ${cap(W.name(id, 'pl'))} tego nie je.`,
    en: id => `Yuck! ${cap(W.the(id, 'en'))} doesn't eat that.`
  },
  farmHi: { nl: 'Welkom op de boerderij! Tik op een dier.', pl: 'Witaj na farmie! Dotknij zwierzątka.', en: 'Welcome to the farm! Tap an animal.' },
  // ---- traffic light ----
  red: { nl: 'Rood! Stop!', pl: 'Czerwone! Stój!', en: 'Red! Stop!' },
  wait: { nl: 'Wachten…', pl: 'Czekamy…', en: 'Wait…' },
  orange: { nl: 'Oranje! Pas op!', pl: 'Żółte! Uwaga!', en: 'Orange! Careful!' },
  green: { nl: 'Groen! Rijden maar!', pl: 'Zielone! Jedziemy!', en: 'Green! Go, go, go!' },
  tapToGo: { nl: id => `Tik op ${W.the(id, 'nl')}!`, pl: () => 'Dotknij i jedź!', en: id => `Tap ${W.the(id, 'en')}!` },
  notYet: { nl: 'Nee, wacht! Het is rood.', pl: 'Nie, czekaj! Jest czerwone.', en: 'No, wait! It is red.' },
  // ---- garage ----
  lookGarage: { nl: 'Kijk goed wie er in de garage woont!', pl: 'Popatrz, kto mieszka w garażu!', en: 'Look who lives in the garage!' },
  // ---- puzzle ----
  makePuzzle: { nl: 'Maak de puzzel!', pl: 'Ułóż puzzle!', en: 'Do the puzzle!' },
  // ---- shapes ----
  whereShape: { nl: x => `Waar past ${x}?`, pl: x => `Gdzie pasuje ${x}?`, en: x => `Where does ${x} go?` },
  truckFull: { nl: 'De vrachtwagen is vol! Rijden maar!', pl: 'Ciężarówka jest pełna! Jedziemy!', en: 'The truck is full! Off we go!' },
  // ---- drive ----
  driveTo: {
    nl: id => `Breng ${W.the(id, 'nl')} naar huis!`,
    pl: id => `Zawieź ${W.acc(id)} do domu!`,
    en: id => `Drive ${W.the(id, 'en')} home!`
  },
  home: {
    nl: id => `Hoera! ${cap(W.the(id, 'nl'))} is thuis!`,
    pl: id => `Hurra! ${cap(W.name(id, 'pl'))} jest w domu!`,
    en: id => `Hooray! ${cap(W.the(id, 'en'))} is home!`
  },
  // ---- music ----
  followLight: { nl: 'Tik op het lichtje!', pl: 'Dotknij świecącego klawisza!', en: 'Tap the shining key!' },
  song: { nl: 'Mooi gespeeld!', pl: 'Pięknie zagrane!', en: 'Beautiful playing!' },
  clean: {
    nl: id => `${cap(W.the(id, 'nl'))} is schoon!`,
    pl: id => `${cap(W.name(id, 'pl'))} jest ${W.fem(id) ? 'czysta' : 'czysty'}!`,
    en: id => `${cap(W.the(id, 'en'))} is clean!`
  }
};

const GAME_TITLES = {
  explore: { nl: 'Ontdekken', pl: 'Odkrywaj', en: 'Explore' },
  find:    { nl: 'Waar is…?', pl: 'Gdzie jest…?', en: 'Where is…?' },
  colors:  { nl: 'Kleuren', pl: 'Kolory', en: 'Colors' },
  count:   { nl: 'Tellen', pl: 'Liczenie', en: 'Counting' },
  size:    { nl: 'Groot & klein', pl: 'Duży i mały', en: 'Big & small' },
  sounds:  { nl: 'Geluiden', pl: 'Dźwięki', en: 'Sounds' },
  shadows: { nl: 'Schaduwen', pl: 'Cienie', en: 'Shadows' },
  places:  { nl: 'Waar hoort het?', pl: 'Gdzie pasuje?', en: 'Where does it go?' },
  wash:    { nl: 'Wasstraat', pl: 'Myjnia', en: 'Car wash' },
  traffic: { nl: 'Stoplicht', pl: 'Światła', en: 'Traffic light' },
  garage:  { nl: 'Garage', pl: 'Garaż', en: 'Garage' },
  puzzle:  { nl: 'Puzzel', pl: 'Puzzle', en: 'Puzzle' },
  drive:   { nl: 'Rijden', pl: 'Jazda', en: 'Drive' },
  shapes:  { nl: 'Vormen', pl: 'Kształty', en: 'Shapes' },
  music:   { nl: 'Muziek', pl: 'Muzyka', en: 'Music' },
  farm:    { nl: 'Boerderij', pl: 'Farma', en: 'Farm' },
  moo:     { nl: 'Wie zegt boe?', pl: 'Kto tak robi?', en: 'Who says moo?' },
  feed:    { nl: 'Dieren voeren', pl: 'Karmienie', en: 'Feeding' },
  apuzzle: { nl: 'Dierenpuzzel', pl: 'Puzzle zwierzęta', en: 'Animal puzzle' },
  ashadows:{ nl: 'Dierenschaduw', pl: 'Cienie zwierząt', en: 'Animal shadows' }
};

const CATEGORIES = {
  vehicles: { nl: 'Voertuigen', pl: 'Pojazdy', en: 'Vehicles' },
  farm:     { nl: 'Boerderij', pl: 'Farma', en: 'Farm' },
  learn:    { nl: 'Leren', pl: 'Nauka', en: 'Learn' }
};

/* =========================================================
   v3: rewards, Pompom, home routines, holidays
   ========================================================= */
const N_ = (L, n) => NUMBERS[L][n - 1];
const plAccF = a => a.replace(/a$/, 'ą');   // czerwona -> czerwoną

const TOYS = {
  ball:   { the: { nl: 'de bal', pl: 'piłka', en: 'the ball' } },
  teddy:  { the: { nl: 'de beer', pl: 'miś', en: 'the teddy bear' } },
  blocks: { the: { nl: 'de blokken', pl: 'klocki', en: 'the blocks' }, plural: true },
  book:   { the: { nl: 'het boek', pl: 'książka', en: 'the book' } },
  car:    { the: { nl: 'de auto', pl: 'samochodzik', en: 'the car' }, vehicle: true },
  train:  { the: { nl: 'de trein', pl: 'pociąg', en: 'the train' }, vehicle: true }
};
const TOY_PLACES = {
  box:    { to: { nl: 'in de kist', pl: 'do pudła', en: 'in the toy box' } },
  shelf:  { to: { nl: 'op de plank', pl: 'na półkę', en: 'on the shelf' } },
  garage: { to: { nl: 'in de garage', pl: 'do garażu', en: 'in the garage' } }
};
const CLOTHES = {
  hat:        { the: { nl: 'de muts', pl: 'czapka', en: 'the hat' } },
  scarf:      { the: { nl: 'de sjaal', pl: 'szalik', en: 'the scarf' } },
  mittens:    { the: { nl: 'de wanten', pl: 'rękawiczki', en: 'the mittens' } },
  boots:      { the: { nl: 'de laarzen', pl: 'kalosze', en: 'the boots' } },
  sunglasses: { the: { nl: 'de zonnebril', pl: 'okulary', en: 'the sunglasses' } },
  cap:        { the: { nl: 'de pet', pl: 'czapka z daszkiem', en: 'the cap' } },
  umbrella:   { the: { nl: 'de paraplu', pl: 'parasol', en: 'the umbrella' } }
};
const WEATHERS = {
  cold: { items: ['hat', 'scarf', 'mittens'], say: { nl: 'Brrr, het is koud! Het sneeuwt.', pl: 'Brrr, jest zimno! Pada śnieg.', en: 'Brrr, it is cold! It is snowing.' } },
  warm: { items: ['sunglasses', 'cap'], say: { nl: 'Het is warm! De zon schijnt.', pl: 'Jest ciepło! Świeci słońce.', en: 'It is warm! The sun is shining.' } },
  rain: { items: ['boots', 'umbrella'], say: { nl: 'Het regent!', pl: 'Pada deszcz!', en: 'It is raining!' } }
};

Object.assign(P, {
  newItem: { nl: 'Nieuw!', pl: 'Nowość!', en: 'New!' },
  pompomHi: { nl: 'Ik ben Pompom! Kom je spelen?', pl: 'Jestem Pompom! Pobawimy się?', en: "I'm Pompom! Let's play!" },
  moreStars: { nl: 'Verzamel sterren voor nieuwe plaatjes!', pl: 'Zbieraj gwiazdki, a dostaniesz nowe naklejki!', en: 'Collect stars for new stickers!' },
  // teeth
  teethHi: { nl: 'Pompom gaat tandenpoetsen! Poets de beestjes weg.', pl: 'Pompom myje ząbki! Wyszoruj robaczki.', en: 'Pompom is brushing teeth! Brush the germs away.' },
  brush: { nl: 'Poets, poets, poets!', pl: 'Szoruj, szoruj!', en: 'Brush, brush, brush!' },
  teethDone: { nl: 'Wat een schone tandjes!', pl: 'Jakie czyste ząbki!', en: 'Such clean teeth!' },
  // hands
  handsTap: { nl: 'Handen wassen! Eerst de kraan aan.', pl: 'Myjemy rączki! Najpierw odkręć kran.', en: "Let's wash hands! First turn on the tap." },
  handsSoap: { nl: 'Nu de zeep!', pl: 'Teraz mydło!', en: 'Now the soap!' },
  handsRub: { nl: 'Wrijven, wrijven, wrijven!', pl: 'Pocieraj, pocieraj!', en: 'Rub, rub, rub!' },
  handsRinse: { nl: 'Afspoelen! Kraan aan.', pl: 'Spłucz wodą!', en: 'Rinse with water!' },
  handsDry: { nl: 'Afdrogen met de handdoek!', pl: 'Wytrzyj ręcznikiem!', en: 'Dry with the towel!' },
  handsDone: { nl: 'Schone handjes!', pl: 'Czyste rączki!', en: 'Clean hands!' },
  // tidy
  tidyAll: { nl: 'Opruimen! Doe alles in de kist.', pl: 'Sprzątamy! Wszystko do pudła.', en: 'Tidy up time! Everything in the toy box.' },
  tidySort: { nl: 'Opruimen! Waar hoort het?', pl: 'Sprzątamy! Gdzie to schować?', en: 'Tidy up time! Where does it go?' },
  toyGoes: {
    nl: (t, p) => `${cap(TOYS[t].the.nl)} ${TOYS[t].plural ? 'gaan' : 'gaat'} ${TOY_PLACES[p].to.nl}!`,
    pl: (t, p) => `${cap(TOYS[t].the.pl)} ${TOY_PLACES[p].to.pl}!`,
    en: (t, p) => `${cap(TOYS[t].the.en)} ${TOYS[t].plural ? 'go' : 'goes'} ${TOY_PLACES[p].to.en}!`
  },
  notThere: { nl: 'Hmm, niet daar.', pl: 'Hmm, nie tutaj.', en: 'Hmm, not there.' },
  tidyDone: { nl: 'Alles is opgeruimd! Bedankt voor het helpen!', pl: 'Wszystko posprzątane! Dziękuję za pomoc!', en: 'All tidy! Thank you for helping!' },
  // dress
  whatWear: { nl: 'Wat trekt Pompom aan?', pl: 'Co założy Pompom?', en: 'What does Pompom put on?' },
  notNow: { nl: c => `${cap(CLOTHES[c].the.nl)}? Nee, niet vandaag!`, pl: c => `${cap(CLOTHES[c].the.pl)}? Nie, nie dzisiaj!`, en: c => `${cap(CLOTHES[c].the.en)}? No, not today!` },
  dressDone: { nl: 'Pompom is klaar! Naar buiten!', pl: 'Pompom jest gotowy! Idziemy na dwór!', en: "Pompom is ready! Let's go outside!" },
  // christmas
  xmasHi: { nl: 'Versier de kerstboom!', pl: 'Ubierz choinkę!', en: 'Decorate the Christmas tree!' },
  whereBall: { nl: c => `Waar is de ${COLORS[c].adj.nl} bal?`, pl: c => `Gdzie jest ${COLORS[c].adj.pl[1]} bombka?`, en: c => `Where is the ${COLORS[c].adj.en} ball?` },
  starTop: { nl: 'Nu de ster bovenin!', pl: 'Teraz gwiazda na czubek!', en: 'Now the star on top!' },
  xmasDone: { nl: 'Vrolijk kerstfeest!', pl: 'Wesołych Świąt!', en: 'Merry Christmas!' },
  present: { nl: 'Een cadeautje! Maak open!', pl: 'Prezent! Otwórz!', en: 'A present! Open it!' },
  // sinterklaas / mikołajki
  sintHi: { nl: 'Zet je schoen! Doe de wortel erin.', pl: 'Postaw bucik! Włóż marchewkę.', en: 'Put out your shoe! Put the carrot in it.' },
  cookiesIn: {
    nl: n => n === 1 ? 'Doe één pepernoot in de schoen!' : `Doe ${N_('nl', n)} pepernoten in de schoen!`,
    pl: n => `Włóż ${N_('pl', n)} ${n === 1 ? 'pierniczek' : n < 5 ? 'pierniczki' : 'pierniczków'} do bucika!`,
    en: n => `Put ${N_('en', n)} ${n === 1 ? 'cookie' : 'cookies'} in the shoe!`
  },
  night: { nl: 'Slaap lekker…', pl: 'Dobranoc…', en: 'Good night…' },
  morning: { nl: 'Goedemorgen! Kijk, een cadeautje!', pl: 'Dzień dobry! Patrz, prezent!', en: 'Good morning! Look, a present!' },
  sintDone: { nl: 'Dank je wel, Sinterklaas!', pl: 'Dziękujemy, Mikołaju!', en: 'Thank you, Saint Nicholas!' },
  // easter
  easterHi: { nl: n => `Zoek de paaseieren! Er zijn er ${N_('nl', n)}.`, pl: n => `Szukaj pisanek! Jest ich ${N_('pl', n)}.`, en: n => `Find the Easter eggs! There are ${N_('en', n)}.` },
  foundEgg: { nl: c => `Een ${COLORS[c].word.nl} ei!`, pl: c => `${cap(COLORS[c].adj.pl[1])} pisanka!`, en: c => `${/^[aeiou]/.test(COLORS[c].adj.en) ? 'An' : 'A'} ${COLORS[c].adj.en} egg!` },
  findEgg: { nl: c => `Zoek het ${COLORS[c].adj.nl} ei!`, pl: c => `Znajdź ${plAccF(COLORS[c].adj.pl[1])} pisankę!`, en: c => `Find the ${COLORS[c].adj.en} egg!` },
  notHere: { nl: 'Hier niet!', pl: 'Tu nie ma!', en: 'Not here!' },
  easterDone: { nl: 'Alle eieren gevonden! Vrolijk Pasen!', pl: 'Wszystkie pisanki znalezione! Wesołych Świąt!', en: 'All the eggs found! Happy Easter!' },
  // ramadan / eid
  lanternHi: { nl: 'Het is avond. Maak de lampionnen aan!', pl: 'Jest wieczór. Zapal lampiony!', en: "It's evening. Light the lanterns!" },
  whereLantern: { nl: c => `Waar is de ${COLORS[c].adj.nl} lampion?`, pl: c => `Gdzie jest ${COLORS[c].adj.pl[0]} lampion?`, en: c => `Where is the ${COLORS[c].adj.en} lantern?` },
  lanternDone: { nl: 'Alle lampionnen branden! Fijn Suikerfeest!', pl: 'Wszystkie lampiony świecą! Eid Mubarak!', en: 'All the lanterns are shining! Eid Mubarak!' },
  moon: { nl: 'De maan!', pl: 'Księżyc!', en: 'The moon!' },
  rmSunset: { nl: 'Het is Ramadan. De zon gaat onder. Tik op de zon!', pl: 'Jest Ramadan. Słońce zachodzi. Dotknij słońca!', en: "It's Ramadan. The sun is setting. Tap the sun!" },
  rmMoon: { nl: 'Kijk, de maan en de sterren!', pl: 'Patrz, księżyc i gwiazdy!', en: 'Look, the moon and the stars!' },
  rmLanterns: { nl: 'Steek de Ramadan-lantaarns aan!', pl: 'Zapal ramadanowe lampiony!', en: 'Light the Ramadan lanterns!' },
  rmDates: {
    nl: n => n === 1 ? 'Tijd voor iftar! Leg één dadel op het bord.' : `Tijd voor iftar! Leg ${N_('nl', n)} dadels op het bord.`,
    pl: n => `Czas na iftar! Połóż ${N_('pl', n)} ${n === 1 ? 'daktyl' : n < 5 ? 'daktyle' : 'daktyli'} na talerzu.`,
    en: n => `Time for iftar! Put ${N_('en', n)} ${n === 1 ? 'date' : 'dates'} on the plate.`
  },
  rmWater: { nl: 'En een glas water!', pl: 'I szklanka wody!', en: 'And a glass of water!' },
  ramadanMubarak: { nl: 'Ramadan Mubarak!', pl: 'Ramadan Mubarak!', en: 'Ramadan Mubarak!' },
  eidMubarak: { nl: 'Eid Mubarak! Fijn Suikerfeest!', pl: 'Eid Mubarak!', en: 'Eid Mubarak!' }
});

Object.assign(GAME_TITLES, {
  teeth:   { nl: 'Tandenpoetsen', pl: 'Mycie zębów', en: 'Brush teeth' },
  hands:   { nl: 'Handen wassen', pl: 'Mycie rąk', en: 'Wash hands' },
  tidy:    { nl: 'Opruimen', pl: 'Sprzątanie', en: 'Tidy up' },
  dress:   { nl: 'Aankleden', pl: 'Ubieranie', en: 'Get dressed' },
  xmas:    { nl: 'Kerstboom', pl: 'Choinka', en: 'Christmas tree' },
  sint:    { nl: 'Sinterklaas', pl: 'Mikołajki', en: 'St. Nicholas' },
  easter:  { nl: 'Paaseieren', pl: 'Pisanki', en: 'Easter eggs' },
  lantern: { nl: 'Ramadan', pl: 'Ramadan', en: 'Ramadan' }
});
Object.assign(CATEGORIES, {
  home:  { nl: 'Thuis', pl: 'Dom', en: 'Home' },
  party: { nl: 'Feest', pl: 'Święta', en: 'Party' },
  phoebe: { nl: 'Phoebe', pl: 'Phoebe', en: 'Phoebe' }
});

/* =========================================================
   v4: fruit & body parts
   ========================================================= */
const FRUITS = {
  apple:      { color: '#e63946', the: { nl: 'de appel', pl: 'jabłko', en: 'the apple' },       want: { nl: 'een appel', pl: 'jabłko', en: 'an apple' },          acc: 'jabłko' },
  banana:     { color: '#ffd60a', the: { nl: 'de banaan', pl: 'banan', en: 'the banana' },      want: { nl: 'een banaan', pl: 'banana', en: 'a banana' },         acc: 'banana' },
  strawberry: { color: '#ff4d6d', the: { nl: 'de aardbei', pl: 'truskawka', en: 'the strawberry' }, want: { nl: 'een aardbei', pl: 'truskawkę', en: 'a strawberry' }, acc: 'truskawkę' },
  pear:       { color: '#c5d86d', the: { nl: 'de peer', pl: 'gruszka', en: 'the pear' },       want: { nl: 'een peer', pl: 'gruszkę', en: 'a pear' },            acc: 'gruszkę' },
  orange:     { color: '#ff9f1c', the: { nl: 'de sinaasappel', pl: 'pomarańcza', en: 'the orange' }, want: { nl: 'een sinaasappel', pl: 'pomarańczę', en: 'an orange' }, acc: 'pomarańczę' },
  grapes:     { color: '#8e44ad', the: { nl: 'de druiven', pl: 'winogrona', en: 'the grapes' }, want: { nl: 'druiven', pl: 'winogrona', en: 'some grapes' },       acc: 'winogrona' },
  watermelon: { color: '#ff4d6d', the: { nl: 'de watermeloen', pl: 'arbuz', en: 'the watermelon' }, want: { nl: 'een watermeloen', pl: 'arbuza', en: 'a watermelon' }, acc: 'arbuza' },
  cherry:     { color: '#c1121f', the: { nl: 'de kersen', pl: 'wiśnie', en: 'the cherries' },  want: { nl: 'kersen', pl: 'wiśnie', en: 'some cherries' },         acc: 'wiśnie' }
};
const BODY = {
  eyes:  { q: { nl: 'Waar zijn de ogen?', pl: 'Gdzie są oczy?', en: 'Where are the eyes?' }, is: { nl: 'Dat zijn de ogen.', pl: 'To są oczy.', en: 'Those are the eyes.' }, the: { nl: 'de ogen', pl: 'oczy', en: 'the eyes' }, fact: { nl: 'Met je ogen kun je kijken.', pl: 'Oczami patrzymy.', en: 'You see with your eyes.' } },
  nose:  { q: { nl: 'Waar is de neus?', pl: 'Gdzie jest nos?', en: 'Where is the nose?' }, is: { nl: 'Dat is de neus.', pl: 'To jest nos.', en: 'That is the nose.' }, the: { nl: 'de neus', pl: 'nos', en: 'the nose' }, fact: { nl: 'Met je neus kun je ruiken.', pl: 'Nosem wąchamy.', en: 'You smell with your nose.' } },
  mouth: { q: { nl: 'Waar is de mond?', pl: 'Gdzie jest buzia?', en: 'Where is the mouth?' }, is: { nl: 'Dat is de mond.', pl: 'To jest buzia.', en: 'That is the mouth.' }, the: { nl: 'de mond', pl: 'buzia', en: 'the mouth' }, fact: { nl: 'Met je mond kun je eten en praten.', pl: 'Buzią jemy i mówimy.', en: 'You eat and talk with your mouth.' } },
  ears:  { q: { nl: 'Waar zijn de oren?', pl: 'Gdzie są uszy?', en: 'Where are the ears?' }, is: { nl: 'Dat zijn de oren.', pl: 'To są uszy.', en: 'Those are the ears.' }, the: { nl: 'de oren', pl: 'uszy', en: 'the ears' }, fact: { nl: 'Met je oren kun je horen.', pl: 'Uszami słuchamy.', en: 'You hear with your ears.' } },
  hair:  { q: { nl: 'Waar is het haar?', pl: 'Gdzie są włosy?', en: 'Where is the hair?' }, is: { nl: 'Dat is het haar.', pl: 'To są włosy.', en: 'That is the hair.' }, the: { nl: 'het haar', pl: 'włosy', en: 'the hair' }, fact: { nl: 'Je haar kun je kammen.', pl: 'Włosy czeszemy.', en: 'You comb your hair.' } },
  hands: { q: { nl: 'Waar zijn de handen?', pl: 'Gdzie są rączki?', en: 'Where are the hands?' }, is: { nl: 'Dat zijn de handen.', pl: 'To są rączki.', en: 'Those are the hands.' }, the: { nl: 'de handen', pl: 'rączki', en: 'the hands' }, fact: { nl: 'Met je handen kun je klappen!', pl: 'Rączkami klaszczemy!', en: 'You clap with your hands!' } },
  feet:  { q: { nl: 'Waar zijn de voeten?', pl: 'Gdzie są stópki?', en: 'Where are the feet?' }, is: { nl: 'Dat zijn de voeten.', pl: 'To są stópki.', en: 'Those are the feet.' }, the: { nl: 'de voeten', pl: 'stópki', en: 'the feet' }, fact: { nl: 'Met je voeten kun je lopen.', pl: 'Stópkami chodzimy.', en: 'You walk with your feet.' } },
  belly: { q: { nl: 'Waar is de buik?', pl: 'Gdzie jest brzuszek?', en: 'Where is the belly?' }, is: { nl: 'Dat is de buik.', pl: 'To jest brzuszek.', en: 'That is the belly.' }, the: { nl: 'de buik', pl: 'brzuszek', en: 'the belly' }, fact: { nl: 'Kietel, kietel! In je buik zit je eten.', pl: 'Gili, gili! Do brzuszka trafia jedzenie.', en: 'Tickle, tickle! Your food goes in your belly.' } },
  head:  { q: { nl: 'Waar is het hoofd?', pl: 'Gdzie jest głowa?', en: 'Where is the head?' }, is: { nl: 'Dat is het hoofd.', pl: 'To jest głowa.', en: 'That is the head.' }, the: { nl: 'het hoofd', pl: 'głowa', en: 'the head' }, fact: { nl: 'Op je hoofd zet je een muts.', pl: 'Na głowę zakładamy czapkę.', en: 'You wear a hat on your head.' } },
  arms:  { q: { nl: 'Waar zijn de armen?', pl: 'Gdzie są ramiona?', en: 'Where are the arms?' }, is: { nl: 'Dat zijn de armen.', pl: 'To są ramiona.', en: 'Those are the arms.' }, the: { nl: 'de armen', pl: 'ramiona', en: 'the arms' }, fact: { nl: 'Met je armen kun je knuffelen!', pl: 'Ramionami się przytulamy!', en: 'You hug with your arms!' } },
  legs:  { q: { nl: 'Waar zijn de benen?', pl: 'Gdzie są nóżki?', en: 'Where are the legs?' }, is: { nl: 'Dat zijn de benen.', pl: 'To są nóżki.', en: 'Those are the legs.' }, the: { nl: 'de benen', pl: 'nóżki', en: 'the legs' }, fact: { nl: 'Met je benen kun je springen!', pl: 'Nóżkami skaczemy!', en: 'You jump with your legs!' } }
};
Object.assign(P, {
  pompomWants: { nl: f => `Pompom wil ${FRUITS[f].want.nl}! Zoek in de mandjes.`, pl: f => `Pompom chce ${FRUITS[f].want.pl}! Szukaj w koszykach.`, en: f => `Pompom wants ${FRUITS[f].want.en}! Look in the baskets.` },
  foundIt: { nl: 'Gevonden! Geef het aan Pompom.', pl: 'Jest! Daj to Pompomowi.', en: 'Found it! Give it to Pompom.' },
  keepLooking: {
    nl: f => `${['grapes', 'cherry'].includes(f) ? 'Dat zijn' : 'Dat is'} ${FRUITS[f].want.nl}. Zoek verder!`,
    pl: f => `${['grapes', 'cherry'].includes(f) ? 'To są' : 'To jest'} ${FRUITS[f].the.pl}. Szukaj dalej!`,
    en: f => (['grapes', 'cherry'].includes(f) ? `Those are ${FRUITS[f].the.en.replace('the ', '')}` : `That is ${FRUITS[f].want.en}`) + '. Keep looking!'
  },
  yumThanks: { nl: 'Mmm, lekker! Dank je wel!', pl: 'Mniam, pyszne! Dziękuję!', en: 'Yum, delicious! Thank you!' },
  putBlender: { nl: f => `Doe ${FRUITS[f].the.nl} in de blender!`, pl: f => `Wrzuć ${FRUITS[f].acc} do blendera!`, en: f => `Put ${FRUITS[f].the.en} in the blender!` },
  pressButton: { nl: 'Druk op de knop!', pl: 'Naciśnij guzik!', en: 'Press the button!' },
  smoothieDone: { nl: 'Mmm, een lekkere smoothie! Proost!', pl: 'Mniam, pyszny koktajl! Na zdrowie!', en: 'Yum, a yummy smoothie! Cheers!' },
  bodyHi: { nl: 'Dit is mijn lichaam. Tik maar!', pl: 'To moje ciało. Dotykaj!', en: 'This is my body. Tap away!' },
  chibiPlay: { nl: 'Tik op de bellen!', pl: 'Dotknij baniek!', en: 'Tap the bubbles!' }
});
Object.assign(GAME_TITLES, {
  fruit: { nl: 'Fruit', pl: 'Owoce', en: 'Fruit' },
  body:  { nl: 'Mijn lichaam', pl: 'Moje ciało', en: 'My body' }
});
