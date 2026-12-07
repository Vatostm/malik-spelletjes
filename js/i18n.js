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
  hello: { nl: 'Hallo Malik!', pl: 'Cześć Malik!', en: 'Hello Malik!' },
  where: { nl: x => `Waar is ${x}?`, pl: x => `Gdzie jest ${x}?`, en: x => `Where is ${x}?` },
  thatIs: { nl: x => `Dat is ${x}.`, pl: x => `To jest ${x}.`, en: x => `That is ${x}.` },
  praise: {
    nl: ['Goed zo!', 'Super!', 'Knap hoor!', 'Hoera!', 'Heel goed!', 'Ja, goed zo!'],
    pl: ['Brawo!', 'Super!', 'Świetnie!', 'Hurra!', 'Bardzo dobrze!', 'Tak, brawo!'],
    en: ['Well done!', 'Super!', 'Great job!', 'Hooray!', 'Very good!', 'Yes, well done!']
  },
  tryAgain: { nl: 'Kijk nog eens goed.', pl: 'Popatrz jeszcze raz.', en: 'Look again.' },
  levelUp: { nl: 'Hoera! Wat knap, Malik!', pl: 'Hurra! Wspaniale, Malik!', en: 'Hooray! Amazing, Malik!' },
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
