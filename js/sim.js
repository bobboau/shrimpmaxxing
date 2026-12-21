// Game rules only: no rendering, no DOM. Every number worth tuning is in TUNE.
// Section numbers refer to DESIGN.md.
export const TUNE = {
  goal: 1.21e9,                           // never shown to the player
  // 12: the Gigashrimp. Speeds are metres a second, times are seconds, hits are points of nausea.
  // idle: how long it puts up with being ignored before it grabs somebody. feed: how long you have to make it let go. free: sauce hits that takes.
  // bite: to eat one weak point. inhale: to inhale all of it from up close, without stopping. friend: how much each shrimp you never ate slows it.
  boss: { trapped: 8, walk: 2.5, chase: 6, run: 3.3, charge: 12.5, windup: 1.35, rear: 0.95, stun: 3, knock: 11, ram: 26, slam: 18, thrown: 14, settle: 3.2, idle: 15, feed: 5, free: 6, foolish: 0.12, sauce: 1.15, shield: 3, guard: 8,
    down: 9, bite: 4.2, warn: 1, buck: 1.5, trashed: 97, reach: 12, inhale: 26, queasy: 6, friend: 0.07, regrow: 2, legs: 49, mini: 0.12 },
  // 3, 4: drinking
  tiers: [0, 12, 40, 70],
  eatRate: [0.8, 1.5, 3, 4],              // bites per second by tier
  edgeWidth: 8, edgeWidthWide: 12, edgeMinimum: 70, vibe: 2,      // "Vibing" in the game: just under your limit. vibe: what every shrimp is multiplied by
  soberScale: 1,                          // points/s = scale * (inebriation/100)^2 * falloff
  diluteBase: 0.1, diluteLog: 0.7,        // points/s while eating
  sipInterval: 1.5,
  chug: { after: 0.5, interval: 0.3, nausea: 2.5 },   // hold this long to chug: sips this far apart, each this much more sickening
  absorb: [0.4, 1.6],                     // each sip soaks in between these multiples of its delay, fastest in the middle
  bitesPerSip: 2, bankSips: 5,
  emptyNausea: 1.25,                         // extra nausea for each point of drink, when you haven't eaten enough to go with the sip
  badDelay: 1,      // seconds between a bad shrimp and knowing about it
  nauseaDecay: 1.5, beerThenLiquor: 20, mixWindow: 60, slowNausea: 5,
  // 5: cirrhosis. relax: how drunk you must be to ignore each table manner without its upgrade
  mannersCost: 40,                        // times how many you have already dropped, plus one
  relax: { seat: 12, fork: 22, tongs: 32, plate: 40, sauce: 999 }, cupDips: 100, cupLasts: 45,      // a cup is 100%, and lasts this many seconds of eating at any speed
  liver: { at: 85, rate: 8, double: 14 }, cirrhosisEdge: 20,      // points per second at that inebriation; every `double` points of it doubles the rate
  slow: { under: 30, every: 60, gap: 100, times: 4, until: 5000 },      // fewer shrimp than `under` in `every` seconds, and someone should suggest a drink
  baseCost: 100, costGrowth: 1.15,        // cirrhosis levels, which open rooms and speed up the vacuum
  upgradeGrowth: 1.3,                     // how much dearer each upgrade makes the next
  // 6: shrimp
  plateMax: 10,
  rot: 4.2e-4,      // bad shrimp are real ones on the platter: each good one turns with this chance per second at the end of its fresh time, from none at all when it comes out (about 1% bad at half fresh, 5% when the bar runs out)
   spoilFrom: 240, spoilOver: 240,
  sauceCost: 3, sauceLasts: 45, sauceRefill: 1.2, sauceFade: 0.032, sauceBoost: 0.5, horseBoost: 1.2, horseNausea: 4,      // fade and nausea per second of eating
  // A platter holds this many. Guests nibble one every few seconds; once it is empty or old, a caterer fills a tray and sets out.
  // The board's room. Caterers bring a platter `refill` seconds after it empties, and it holds more the more you have eaten: `stock` times
  // (peak / from) ** grow, at most `most` times. Sized so the last stretch takes a few minutes of good play, faster and faster. Vibing in here counts `vibe`x.
  suite: { refill: 8, refillUs: 5, from: 3e7, grow: 0.5, most: 6, stock: { revised: 2, gilded: 1 }, vibe: 5 },
  stock: 120, roomStock: { scampi: 80, peel: 60, skewer: 40, flambe: 35, live: 80, smoked: 50, aged: 20, revised: 16, gilded: 10 }, roomRefill: 15, quickRefill: 4,
  // The dear ones come a few at a time, and take this long. [seconds, and once the staff are on your side]
  rare: { aged: [25, 10], revised: [25, 12], gilded: [35, 16] }, smoke: { clear: 3.6, smoke: 2, nausea: 7 }, heavy: 0.5, bigger: 2.5, loose: 6, looseWorth: 4, looseSpeed: 3.1, looseBack: 12, nibble: 4, kitchen: 6, oldAt: 480, freshLead: 50, catererSpeed: 2.6,
  // 8: mess
  worth: { tail: 1, napkin: 2, plate: 5, puke: 40 }, scrub: 8, scrubTime: 0.4, mopRep: 1.5, guestPuke: [60, 110], maxPuddles: 8,
          // a plate also counts the tails left on it
  // Guests drop something every `every` seconds. Cleaners fall behind; their stress runs from `calm` pieces lying about to `panic`.
  // `grow`: how much faster guests make a mess for every ten times more shrimp you have eaten, from `from` on. `rooms`: most items waiting in each side room, one every `away` seconds.
  litter: { from: 1e3, grow: 0.7, hall: 300, rooms: 45, away: 2.5, start: 45, every: 2.2, calm: 60, panic: 260, speed: 1.05, bend: 3.6, load: 6 },
  plateCarry: 20, stack: 5, stackMore: 10, steady: 25, fumblePlates: 0.9, carry: 20, carryBig: 60, carryTub: 200, carryBlower: 600, blowerReach: 1.8, broomReach: 0.95, shoeReach: 0.75, habit: { every: 0.45, reach: 2 }, pickReach: 2.65, pickReachFar: 4.6, throwReach: 9, recycle: 1.5, wet: 2, bag: 100, bagRoll: 5, freeBeers: 3,
  // 9: social score
  offense: { stand: 0.5, hands: 1, platter: 2 },   // per witness per minute
  drain: 1, listen: 0.2, goodReply: 5, badReply: -2, bolt: 3, wrongDoor: 10, tellDelay: [6, 16],
  // Coworkers coming to talk, by tier: seconds between attempts, walking speed, how long they keep it up, how long they talk
  talk: { every: [[45, 75], [40, 65], [30, 50], [22, 38]], speed: [1.7, 1.9, 2.1, 2.4], chase: [11, 12, 13, 14], exchanges: [2, 3, 3, 4], shyBelow: 50, concernFades: 180 },
  // A table gets to know you: +1 per sit-down, +1 per `linger` seconds seated, and the others forget by `forget` when you move.
  // While seated there, people come over up to `most` times as often.
  regular: { linger: 40, per: 0.3, most: 4, forget: 0.4, notice: 3 },
  tossTime: 0.35,                          // what throwing a bad shrimp away costs you with Quality Control
  diners: 4,                               // guests fetching a plate or eating at a table, at most. One table is always left empty.
  // Things people say near you: the first goad, the gap between them, and the gap between overheard lines
  // Picking a reply drunk: from this inebriation to that one, the pull goes from nothing to full. px = mouse pixels.
  fumble: { from: 35, full: 85, notch: 28, pull: 42, loose: 0.6, sticky: 0.9 },
  goad: [3, 5.5], chatter: [16, 34], chatterNear: 8.5,
  // 6: harder shrimp. Times in seconds.
  wrongSauce: 0.5, coldAt: 240, coldPlate: 120, coldWorth: 2, slip: 0.12, shell: 6, flames: 1.2, fire: { near: 1.9, lasts: 6, sip: 2.5 }, pull: 3.6, pullGrace: 0.2, liveScore: 4,
  vacuum: { base: 25, level: 12, growth: 1.25, cap: 100, bigCap: 500, tailsPer: 8 },      // bigCap: once Chef has ordered bigger platters
  // 7: rooms
  strictVip: 2, trespass: 0.5, trespassGrace: 20,
  chefWants: 3, folk: { linger: 4, notice: 10, seconds: 45, min: 45, max: 25e6, quiet: 5, hear: 9 }, inhale: 0.8, speeches: [1e4, 1e6, 5e8],
  // every: seconds between visits. take: how many off a platter, until you have the vacuum. Then it is the whole platter. wait: how long they stand behind you for a refill. seen: seconds of being looked at before they give up.
  thief: { from: 1e7, every: [55, 95], soon: [25, 45], take: 5, sneak: 1.7, flee: 3.9, seen: 1.6, lurk: 12, wait: 40, sick: 0.35, hunt: [14, 28], others: 0.5, othersHunt: 0.75, want: 3, thanks: 3, bonus: 0.1, most: 25e6, stall: 14 }, platesQuest: { peak: 300, rep: 60, want: 12 }, mopQuest: { wait: 45, want: 3, pay: 100 }, tails: { peak: 2e6, want: 3000, wait: 120 }, washroom: 5, crate: { peak: 1e6, wait: 120, speed: 0.6, tug: [2.2, 4.2] },
  // The roof. A gull takes this long to reach you, and gives up if you look at it for `stare` seconds.
  gull: { every: [8, 16], fly: 2.6, stare: 0.22, cone: 0.36 }, walker: [10, 26], hazard: 5, callRecharge: 90,
  // 10: bathrooms
  runTime: 10, runTimeBonus: 5, tutorialRun: 20, mergeFactor: 0.6,
  bathroomPuke: 5, potPuke: 8, potPee: 12, floorPuke: 25, shrimpPuke: 0.4, floorPee: 40,
  bladderWarn: 70, bladderBonus: 1.5, lossMin: 0.02, lossMax: 0.25,
};
// What each kind counts as, and the sauce that suits it. (null: sauce does nothing for it)
export const SHRIMP = {
  cocktail: { name: 'Cocktail shrimp', n: 1, best: 'cocktail' },
  fried: { name: 'Fried shrimp', n: 5, best: 'lemon', tip: 'FRIED SHRIMP. Counts as 5. Best with lemon. Eat it hot: cold ones only count as 2.' },
  scampi: { name: 'Scampi', n: 25, best: null, tip: 'SCAMPI. Counts as 25. It comes with its own sauce, and it is slippery.' },
  peel: { name: 'Peel-and-eat shrimp', n: 100, best: 'cocktail', tip: 'PEEL-AND-EAT. Counts as 100. Flick the mouse sideways to peel it. Or eat the shell, and feel it.' },
  skewer: { name: 'Shrimp skewer', n: 500, best: 'lemon', tip: 'SKEWER. Counts as 500. Hold click for one long pull. Stop halfway and it\'s wasted.' },
  flambe: { name: 'Shrimp flambe', n: 2500, best: null, tip: 'FLAMBE. Counts as 2,500. Wait for the flames to go out, or be Unhinged enough not to.' },
  live: { name: 'Live shrimp', n: 25000, best: null, tip: 'LIVE SHRIMP. Counts as 25,000. The ones that got away count as 100,000, if you can catch them.' },
  aged: { name: 'Dry-aged shrimp', n: 500000, best: null, tip: 'DRY-AGED SHRIMP. Counts as 500,000. It can\'t go off any further.' },
  smoked: { name: 'Smoked shrimp', n: 100000, best: 'horseradish', tip: 'SMOKED SHRIMP. Counts as 100,000. Wait for the smoke to clear, or you\'ll be eating that too.' },
  revised: { name: 'Revised prototype', n: 1000000, best: null, tip: 'REVISED PROTOTYPE. Counts as 1,000,000. Chef took your feedback. Nobody on the board will touch them.' },
  gilded: { name: 'Gold-leaf shrimp', n: 3000000, best: null, tip: 'GOLD-LEAF SHRIMP. Counts as 3,000,000. The gold doesn\'t taste of anything. It\'s heavy, so it vacuums at half speed.' },
  proto: { name: 'Prototype', n: 250000, best: null },
};
// seen: the room you must have been in first. after: the quests you must have finished. However many shrimp you have, the party happens in order.
// Shrimp counts use the most you have ever eaten, so being sick never locks a door again.
export const ROOMS = {
  patio: { name: 'the patio', peak: 1e3 }, vip: { name: 'the VIP lounge', peak: 1e4, cir: 6, seen: 'patio' }, kitchen: { name: 'the kitchen', peak: 3e5, tier: 2, seen: 'vip' }, roof: { name: 'the roof', peak: 1e6, tier: 3, seen: 'kitchen', after: ['quick', 'crate'] },
  exec: { name: 'the Executive suite', peak: 3e7, cir: 16, or: 1.5e8, seen: 'kitchen', then: 'roof' },      // or: enough shrimp on its own. then: if Chef got you onto the roof, you have to have been
  dock: { name: 'the loading dock', peak: Infinity, quest: 'crate' },      // only through the kitchen, for Vendor Delivery
};
export const SAUCE_NAMES = { cocktail: 'Cocktail sauce', lemon: 'Lemon', horseradish: 'Horseradish' };
export const TIER = ['Sober', 'Tipsy', 'Drunk', 'Unhinged'];
export const DRINKS = {
  welcome: { name: 'Welcome Cocktail', sips: 1, points: 16, delay: 3, falloff: 1, nausea: 0, bladder: 5, price: 0, color: 0xffa64d },
  // `note`: the one line on the bar's menu. Each one is for something: beer keeps you where you are, wine is the most for your mess,
  // well liquor is the cheap hit, top shelf the gentle one, the reserve a way back, and the moonshine the most at once.
  beer: { name: 'Beer', note: 'slow and steady', sips: 6, points: 2, delay: 15, falloff: 0.6, nausea: 0, bladder: 12, price: 10, color: 0xe8a020 },
  wine: { name: 'Wine', note: 'the most for your mess', sips: 5, points: 4, delay: 10, falloff: 1, nausea: 1, bladder: 7, price: 15, color: 0x8a1f3c },
  top: { name: 'Top Shelf', note: 'smooth. Easy on the stomach, fine after beer', sips: 3, points: 7, delay: 3.5, falloff: 1.6, nausea: 0.5, bladder: 3, price: 45, color: 0xe0b060, smooth: true },
  // Chef's own. Below `lift` it brings you straight there and settles your stomach; from there on it is a gentle drink that lingers.
  reserve: { name: 'Chef\'s Reserve', note: 'straight to 65%, and settles your stomach. Mild after that', sips: 3, points: 4, delay: 5, falloff: 0.9, nausea: 1, bladder: 3, price: 60, color: 0xd8402c, lift: 65 },
  moonshine: { name: 'Chef\'s Moonshine', note: 'the strongest, and the fastest. Keep it away from flames', sips: 3, points: 12, delay: 2, falloff: 1.6, nausea: 3, bladder: 3, price: 70, color: 0xdfe9ea, burns: true },
  liquor: { name: 'Well Liquor', note: 'a cheap hit. Rough on the stomach', sips: 3, points: 8, delay: 5, falloff: 1.6, nausea: 3, bladder: 3, price: 30, color: 0xc9733a },
};
export const UPGRADES = [
  { id: 'm_seat', branch: 'Manners', name: 'Standing Meeting', desc: 'No more sitting down, even sober. Eat anywhere.' },
  { id: 'm_fork', branch: 'Manners', name: 'Finger Food', desc: 'No more fork, even sober. Hold click to keep eating.' },
  { id: 'm_tongs', branch: 'Manners', name: 'Hands-On Approach', desc: 'No more tongs, even sober. Serve yourself with your fingers.' },
  { id: 'm_plate', branch: 'Manners', name: 'Sustainability Initiative', desc: 'Keep using the same plate, until you take it into a bathroom.' },
  { id: 'm_sauce', branch: 'Manners', name: 'Sauce on Retainer', desc: 'Carry all three sauces. Swap with 1, 2 and 3.' },
  { id: 'bite', branch: 'Consumption', name: 'Two-Bite Minimum', desc: 'Eat 25% faster.' },
  { id: 'fist', branch: 'Consumption', name: 'Double Fisting', desc: 'Two shrimp per bite while Drunk or beyond.' },
  { id: 'vacuum', branch: 'Consumption', name: 'Shrimp Vacuum', req: 'fist', desc: 'Unhinged only. Hold click at a platter to inhale it. Faster the drunker you are, and with every cirrhosis level past 12.' },
  { id: 'sniff1', branch: 'Shrimp-Sense', name: 'Sniff Test I', desc: 'Spoiled shrimp look even greener. Easier to spot.' },
  { id: 'sniff2', branch: 'Shrimp-Sense', name: 'Sniff Test II', req: 'sniff1', desc: 'Spoiled shrimp glow green.' },
  { id: 'toss', branch: 'Shrimp-Sense', name: 'Quality Control', req: 'sniff2', desc: 'You throw bad shrimp away without thinking. Each one takes a moment.' },
  { id: 'limits1', branch: 'Liver Management', name: 'Know Your Limits I', desc: '"I\'m fine." Bars stop swaying. Labels stay correct.' },
  { id: 'limits2', branch: 'Liver Management', name: 'Know Your Limits II', req: 'limits1', desc: '"I know my body." No blur on the bars, and much less of it everywhere else. The Vibing zone is sharply marked.' },
  { id: 'limits3', branch: 'Liver Management', name: 'Know Your Limits III', req: 'limits2', desc: '"I do this professionally." Shows exactly where incoming drinks will put you.' },
  { id: 'spare', branch: 'Liver Management', quest: 'tails', name: 'Redundancy', desc: 'A second liver. The next time you go over, nothing happens. Locking in another upgrade resets it.' },
  { id: 'margin', branch: 'Liver Management', name: 'Margin for Error', desc: 'The Vibing zone is 12 wide instead of 8.' },
  { id: 'bladder', branch: 'Liver Management', name: 'Long-Range Planning', desc: '50% more bladder.' },
  { id: 'compass', branch: 'Liver Management', name: 'Internal Compass', desc: 'Points to the nearest bathroom when you need one.' },
  { id: 'grace', branch: 'Liver Management', name: 'Grace Period', desc: '5 more seconds to reach a bathroom.' },
  // Staff upgrades also need `rep`: total mess picked up tonight
  { id: 'staff_name', branch: 'Catering', rep: 40, who: 'The bartender', name: 'First-Name Basis', desc: 'Drinks cost 20% less.' },
  { id: 'staff_trash', branch: 'Catering', rep: 100, who: 'The busboy', name: 'Waste Management Contract', desc: 'The busboy comes and takes your trash to the bin. You get all the mess points.' },
  { id: 'staff_bags', branch: 'Catering', rep: 150, who: 'The bartender', name: 'Behind the Bar', desc: 'Take garbage bags from behind the bar, five to a roll. Having one lets you carry 100 more mess. A full one goes in the bin with everything else.' },
  { id: 'staff_plate', branch: 'Catering', rep: 200, who: 'The caterer', name: 'Table Service', desc: 'The caterer brings you a full plate, with sauce, whenever you are without one.' },
  { id: 'staff_bins', branch: 'Catering', rep: 275, who: 'The cleaner', name: 'Sound Judgment', desc: 'They trust you to move the bins, whatever condition you\'re in. Press E at one to push it.' },
  { id: 'staff_refill', branch: 'Catering', rep: 350, who: 'The server', name: 'The Refiller', desc: 'The server keeps bringing your last drink, paid from your banked mess. Whether or not that is wise.' },
  // `after`: how many upgrades you must have locked in before they bring it up. By then a puddle is hardly worth the walk.
  { id: 'staff_us', branch: 'Catering', rep: 1200, quest: 'crate', who: 'All of them', name: 'One of Us', desc: 'The staff reset whole platters behind you. Empty ones in the other rooms are back in 4 seconds, not 15.' },
  { id: 'staff_mop', branch: 'Catering', rep: 900, after: 12, who: 'The caterer', name: 'Hazard Pay', desc: 'Nobody in Catering wants to mop. Puddles pay five times as much, so that they never have to.' },
  // Cleaning upgrades have a fixed price in `mess`, paid from what you have picked up tonight. Never from cirrhosis, or from what is banked for drinks.
  { id: 'pockets', branch: 'Carrying', mess: 60, name: 'Business Casual', desc: 'Carry 60 mess instead of 20.' },
  { id: 'stack', branch: 'Carrying', mess: 100, name: 'Relevant Experience', desc: 'Stack 10 dirty plates instead of 5. Only at a low inebriation level; it takes a steady hand.' },
  { id: 'tub', branch: 'Carrying', mess: 400, name: 'Bus Tub', req: 'pockets', desc: 'Carry 200 mess. Plates your hands can\'t take go in the tub.' },
  { id: 'eye', branch: 'Picking up', mess: 30, name: 'Attention to Detail', desc: 'Mess glows, so you can find it.' },
  { id: 'grab', branch: 'Picking up', mess: 50, name: 'Outreach', desc: 'Pick up mess from almost twice as far away.' },
  { id: 'broom', branch: 'Picking up', mess: 120, name: 'Broader Responsibilities', desc: 'Each click also gets the tails and napkins around it.' },
  { id: 'shoes', branch: 'Picking up', mess: 450, name: 'Sticky Shoes', req: 'broom', desc: 'Walk over tails and napkins to pick them up.' },
  { id: 'habit', branch: 'Picking up', mess: 300, name: 'Force of Habit', desc: 'While Drunk or beyond, you pick up nearby trash without noticing. Dirty plates too, if you already have one.' },
  { id: 'tidy', branch: 'Picking up', mess: 1200, name: 'Personal Accountability', desc: 'The tails you drop go in your pocket instead of on the floor.' },
  { id: 'blower', branch: 'Picking up', mess: 2000, name: 'Leaf Blower', req: ['tub', 'broom'], desc: 'Pick up everything in the area at once, plates included. Carry 600.' },
  { id: 'shot', branch: 'Getting rid of it', mess: 80, name: 'Remote Work', desc: 'Throw everything you\'re carrying into a bin from across the room.' },
  { id: 'wet', branch: 'Getting rid of it', mess: 100, name: 'Wet Floor Certification', desc: 'Mop twice as fast. Puddles pay double.' },
  { id: 'recycle', branch: 'Getting rid of it', mess: 800, name: 'Recycling Program', desc: 'Everything you throw away banks 50% more mess. Some of it is even recycled.' },
  { id: 'nod', branch: 'Conversation Evasion', name: 'Polite Nod', desc: 'People come over a third less often.' },
  { id: 'call', branch: 'Conversation Evasion', name: 'Fake Phone Call', req: 'nod', desc: 'Walk out of one conversation for free. Recharges in 90 seconds.' },
  { id: 'irish', branch: 'Conversation Evasion', name: 'Irish Goodbye', req: 'call', desc: 'Leaving a conversation never costs you.' },
  { id: 'aura', branch: 'Conversation Evasion', name: 'Aura of Concern', req: 'nod', desc: 'While you are Unhinged, nobody comes over.' },
];
const CLEANING = new Set(UPGRADES.filter(u => u.mess).map(u => u.id));

const clamp = (v, a = 0, b = 100) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

export class Sim {
  constructor(saved) {
    this.listeners = [];
    this.s = {
      time: 0, step: 0, gender: null,
      shrimp: 0, plate: [], hand: [], cooldown: 0, lastBite: -99, lastBiteKind: null,
      ineb: 0, nausea: 0, nauseaIn: [], bladder: 0, social: 100, pending: 0, tells: [], warned: 0,
      mix: {}, lastSip: {}, incoming: [], drink: null, sipWait: 0, bank: 0, topTier: 0,
      cirTotal: 0, cirUsed: 0, cleanUsed: 0, bags: 0, bins: {}, pushing: null, up: {},
      sauce: { cocktail: 100, lemon: 100, horseradish: 100 }, tired: { cocktail: 0, lemon: 0, horseradish: 0 },
      active: null, usedSauce: false,
      carry: 0, banked: 0, beers: 0, deal: false, run: null, bladderWarned: false,
      memory: 'Arriving', chats: 0, lastChat: -999,
      havePlate: false, dirty: false, tails: 0, tongs: null, cup: null, seat: null, eased: {}, stack: [], cap: 0, borrowed: false, shown: {}, sauced: false, plainHints: 0, binned: false, concern: 0, lastWho: null, rep: 0, flunked: false, techSeen: false, ateTrash: false, mop: null, mopped: 0, peak: 0, speech: 0, chefNo: 0, chefNext: 0, callAt: 0, offered: false, open: {}, met: {}, room: 'hall', quest: null, qdone: {}, cellar: {}, heard: {}, pull: null, vac: 0, lastKind: null, lastSauce: 'cocktail',
      ...(saved || {}),
    };
    if (this.s.plate.length) this.s.havePlate = true; if (this.has('m_sauce')) this.s.active ??= this.s.lastSauce || 'cocktail'; this.s.peak = Math.max(this.s.peak, this.s.shrimp); this.strict = 1;
  }
  on(f) { this.listeners.push(f); }
  emit(type, data = {}) { for (const f of this.listeners) f(type, data); }

  has(id) { return !!this.s.up[id]; }
  get tier() { let t = 0; TUNE.tiers.forEach((v, i) => { if (this.s.ineb >= v) t = i; }); return t; }
  get limit() { return 100 - this.s.nausea; }
  get edgeStart() { return this.limit - (this.has('margin') ? TUNE.edgeWidthWide : TUNE.edgeWidth); }
  get onEdge() { const i = this.s.ineb; return i >= this.edgeStart && i <= this.limit && i >= TUNE.edgeMinimum; }
  get bladderMax() { return 100 * (this.has('bladder') ? TUNE.bladderBonus : 1); }
  // Pockets, plus whatever you can balance on a plate
  // ...but not next to food, unless you are too drunk to mind
  get plateRoom() { const s = this.s; return s.havePlate && (this.onPlate > 0 || this.tier >= 2 || !s.plate.length && !s.hand.length); }
  // Dirty plates you picked up: `stack` holds what each is worth, already counted in `carry`. `borrowed` means none of the plates in your hand is your own.
  // The one ability you have to be nearly sober for
  get stackMax() { return this.has('stack') && this.s.ineb < TUNE.steady ? TUNE.stackMore : TUNE.stack; }
  get plates() { const s = this.s; return s.stack.length + (s.havePlate && !s.borrowed ? 1 : 0); }
  get garbagePlate() { return this.onPlate > 0 && this.tier < 2; }
  get capacity() { return Math.max(this.pockets + (this.plateRoom ? TUNE.plateCarry : 0), this.s.cap); }
  get buyable() { return this.available.filter(u => (u.mess ? this.messPoints : this.progress) >= this.costOf(u)); }
  get messPoints() { return this.s.rep - (this.s.cleanUsed || 0); }
  // What a load is worth at the bin
  banks(n) { return Math.round(n * (this.has('recycle') ? TUNE.recycle : 1)); }
  // Room for things picked up without asking. They never go on a plate you still want to eat from.
  get spare() { const s = this.s; return (s.dirty || s.borrowed ? this.capacity : Math.min(this.capacity, this.pockets)) - s.carry; }
  // The upgrades that pick things up for you have stopped, because there is nowhere to put any more
  get stuffed() { const s = this.s; return s.deal && this.spare <= 0 && (this.has('shoes') || this.has('habit') && this.tier >= 2); }
  get onPlate() { return this.s.havePlate ? Math.max(0, this.s.carry - this.pockets) : 0; }
  get usedPlate() { const s = this.s; return s.havePlate && !s.borrowed && s.dirty && !s.plate.length && !s.hand.length; }
  get plateWorth() { return TUNE.worth.plate + this.s.tails; }
  get pockets() { return this.ownPockets + (this.s.bags > 0 ? TUNE.bag : 0); }
  get ownPockets() { return this.has('blower') ? TUNE.carryBlower : this.has('tub') ? TUNE.carryTub : this.has('pockets') ? TUNE.carryBig : TUNE.carry; }
  get progress() { return this.s.cirTotal - this.s.cirUsed; }
  // Manners cost 40, 80, 120... and don't make anything else dearer.
  costOf(u) { return u.mess ? u.mess : u.branch === 'Manners' ? TUNE.mannersCost * (1 + Object.keys(this.s.up).filter(k => k.startsWith('m_')).length) : Math.round(TUNE.baseCost * TUNE.upgradeGrowth ** Object.keys(this.s.up).filter(k => !k.startsWith('m_') && !CLEANING.has(k)).length); }
  get drinking() { return this.available.filter(u => !u.mess); }
  get cost() { return Math.min(...this.drinking.map(u => this.costOf(u))); }
  free(manner) { return this.has('m_' + manner) || this.s.ineb >= TUNE.relax[manner]; }
  // How far along you are from this level to the next, 0 to 1
  get levelProgress() { const at = n => TUNE.baseCost * (TUNE.costGrowth ** n - 1) / (TUNE.costGrowth - 1), n = this.cirLevel; return clamp((this.s.cirTotal - at(n)) / (at(n + 1) - at(n)), 0, 1); }
  // How fast the cirrhosis level rises. Even steps of inebriation multiply it, so a light buzz hardly counts.
  get vibeX() { return this.s.room === 'exec' ? TUNE.suite.vibe : TUNE.vibe; }      // in front of the board, it counts for more
  get vibe() { return this.onEdge ? this.vibeX : 1; }
  get liverRate() { const L = TUNE.liver; return this.onEdge ? TUNE.cirrhosisEdge : this.tier ? Math.min(TUNE.cirrhosisEdge, L.rate * 2 ** ((this.s.ineb - L.at) / L.double)) : 0; }
  get cirLevel() { return Math.floor(Math.log(1 + this.s.cirTotal * (TUNE.costGrowth - 1) / TUNE.baseCost) / Math.log(TUNE.costGrowth)); }
  // Cleaning and staff upgrades don't exist until you have agreed to clean for drinks
  // Offers that wait for more than cleaning are announced whenever the last condition comes true
  lateOffers() { for (const u of UPGRADES) if ((u.after || u.quest) && !this.s['told_' + u.id] && this.available.includes(u)) { this.s['told_' + u.id] = true; this.emit('staffready', u); } }
  offers(u) { return this.s.deal || !(u.mess || u.rep); }
  get available() { return UPGRADES.filter(u => this.offers(u) && (!u.quest || this.s.qdone[u.quest]) && !this.has(u.id) && (!u.req || [u.req].flat().every(q => this.has(q))) && (!u.rep || this.s.rep >= u.rep) && (!u.after || this.lockedIn >= u.after)); }
  get lockedIn() { return UPGRADES.filter(u => this.has(u.id)).length; }
  get mopPay() { return (this.has('wet') ? TUNE.wet : 1) * (this.has('staff_mop') ? TUNE.hazard : 1); }
  get bitesPerBite() { return this.has('fist') && this.tier >= 2 ? 2 : 1; }
  // The sauce the next bite gets: from your pocket supply, or from the cup on your plate.
  get dip() {
    const s = this.s, a = s.active;
    if (this.has('m_sauce')) return a && s.sauce[a] >= TUNE.sauceCost ? a : null;
    return s.cup && s.cup.dips > 0 ? s.cup.kind : null;
  }
  // How well your sauce suits what you are about to eat: 1 right, a half wrong, 0 pointless
  get fit() { const d = this.dip, k = SHRIMP[this.s.hand[0]?.type || 'cocktail']; return !d || !k.best ? 0 : d === 'horseradish' || d === k.best ? 1 : TUNE.wrongSauce; }
  get sauceReady() { return this.fit > 0; }
  get eatRate() {
    let r = TUNE.eatRate[this.tier] * (this.has('bite') ? 1.25 : 1);
    if (this.sauceReady) r *= 1 + (this.dip === 'horseradish' ? TUNE.horseBoost : TUNE.sauceBoost) * (1 - this.s.tired[this.dip]) * this.fit;
    return r;
  }
  get incomingPoints() { return this.s.incoming.reduce((a, d) => a + d.points - (d.given || 0), 0); }
  get eating() { return this.s.time - this.s.lastBite < 1.5 / this.eatRate; }

  lockIn(id) {
    const u = this.available.find(u => u.id === id), cost = u && this.costOf(u);
    if (!u || (u.mess ? this.messPoints : this.progress) < cost) return false;
    if (u.mess) this.s.cleanUsed = (this.s.cleanUsed || 0) + cost; else this.s.cirUsed += cost; this.s.up[id] = true; this.s.spent = false; if (id === 'm_sauce') this.s.active = this.s.lastSauce || 'cocktail';
    if (id === 'staff_bags') this.s.bags = TUNE.bagRoll;      // the first roll is handed to you
    this.s.memory = 'Personal growth: ' + u.name;
    this.emit('upgrade', u); this.lateOffers(); return true;
  }

  // ---- Social score ----
  // why: what it was for, kept so that a warning can say
  score(d, why) {
    const s = this.s; s.social = clamp(s.social + d); if (d < 0 && why) this.blame(why, -d);
    if (s.social > 60) { if (s.warned) s.blamed = {}; s.warned = 0; }
    if (s.social <= 50 && s.warned < 1) { s.warned = 1; this.emit('warning', { level: 1 }); }
    if (s.social <= 25 && s.warned < 2) { s.warned = 2; this.emit('warning', { level: 2 }); }
    if (s.social <= 0) this.emit('gameover', { why: 'fired' });
  }
  // Big incidents: each witness goes off to tell someone, then their share joins the drain.
  blame(why, n) { const b = this.s.blamed ??= {}; b[why] = (b[why] || 0) + n; }
  incident(per, watch, why) {
    for (let i = 0; i < watch.count; i++) {
      const hr = i < watch.hr, [a, b] = TUNE.tellDelay;
      this.s.tells.push({ t: hr ? 0 : lerp(a, b, Math.random()), amt: per * this.strict, why });
    }
    if (watch.count) this.emit('witnessed', { n: watch.count });
  }
  get unsafeScore() { return this.s.social - this.s.pending - this.s.tells.reduce((a, t) => a + t.amt, 0); }

  // What the gossip already on its way will do: how many seconds until it has all landed, and until it gets you fired (or null)
  get gossip() {
    const s = this.s, tells = s.tells.map(t => ({ ...t })); let left = s.pending, social = s.social, t = 0, fired = null; const total = left + tells.reduce((a, t) => a + t.amt, 0);
    for (; t < 200 && (left > 0.01 || tells.length); t += 0.5) { for (let i = tells.length - 1; i >= 0; i--) if (tells[i].t <= t) left += tells.splice(i, 1)[0].amt; const d = Math.min(left, TUNE.drain * 0.5); left -= d; social -= d; if (social <= 0 && fired === null) fired = t; }
    return { total, t, fired };
  }
  // Seconds until you sober up past `to`, if you do nothing about it
  soberIn(to) { const i = this.s.ineb; return i <= to ? 0 : (1 / Math.max(to, 1) - 1 / i) * 1e4 / (TUNE.soberScale * Math.max(0.1, this.falloff)); }

  // ---- Eating ----

  // Bad shrimp are real shrimp on a platter. They appear as it ages, and leave it the way any shrimp does: you see what you get.
  spoils(p) { return !!p && !TUNE.rare[p.type] && !['live', 'proto'].includes(p.type); }
  rot(p, dt) { p.bad ??= 0; if (this.s.step < 8 || !this.spoils(p) || p.left <= p.bad) return; if (Math.random() < (p.left - p.bad) * TUNE.rot * p.age / TUNE.spoilFrom * dt) p.bad++; }
  oddsBad(p) { return this.s.step < 8 || !this.spoils(p) || !(p.bad > 0) ? 0 : p.bad / Math.max(p.bad, p.left); }
  takeBad(p, n) { let bad = 0; for (let i = 0, left = p.left; i < n && left > 0; i++, left--) if (Math.random() < (p.bad || 0) / left) { bad++; p.bad--; } return bad; }      // n shrimp leave the platter: how many were bad
  fresh(age, type = 'cocktail', p = null) {
    const it = { bad: Math.random() < this.oddsBad(p) }; if (type === 'cocktail') return it;
    it.type = type; it.made = this.s.time; if (type === 'fried') it.cold = age > TUNE.coldAt; if (type === 'peel') it.shell = true; if (type === 'flambe') it.lit = TUNE.flames; return it;
  }
  worth(it) { return it.type === 'fried' && (it.cold || this.s.time - it.made > TUNE.coldPlate) ? TUNE.coldWorth : SHRIMP[it.type || 'cocktail'].n * (it.type === 'live' && it.held ? TUNE.looseWorth : 1); }      // a live one you are holding is one you caught
  // 1 just carried out, 0 past its best. Fried goes cold; the rest start to turn.
  freshness(p) { return clamp(1 - p.age / (p.type === 'fried' ? TUNE.coldAt : TUNE.spoilFrom), 0, 1); }
  gain(n) {
    const s = this.s, was = s.peak; s.shrimp += n; s.lately = (s.lately || 0) + n; s.peak = Math.max(was, s.shrimp);
    for (let m = 10; m <= s.peak; m *= 10) if (was < m) this.emit('milestone', { n: m });
    for (const m of TUNE.speeches) if (was < m && s.peak >= m && !s.heard[m]) s.speech = m;
  }
  // ---- The shrimp who talk ----
  // Worth 45 seconds of the best you have eaten lately, so it always looks like a good idea
  get folkWorth() { const F = TUNE.folk; return Math.round(clamp((this.s.pace || 0) * F.seconds, F.min, F.max)); }
  spareFolk(id) { (this.s.folk ??= {})[id] = 'spared'; }
  eatFolk(id, n) { (this.s.folk ??= {})[id] = 'eaten'; (this.s.eatOrder ??= []).push(id); this.gain(n); this.s.lately = Math.max(0, this.s.lately - n); }
  meet(type) { if (type && !this.s.met[type]) { this.s.met[type] = true; this.emit('met', { type }); } }
  // Peeling needs a flick of the wrist
  peel() { const h = this.s.hand.filter(h => h.shell); if (!h.length) return false; for (const x of h) x.shell = false; this.emit('peeled', { n: h.length }); return true; }
  // A live one, caught by hand
  putBack() { const s = this.s; if (!s.hand.length || !s.fromPlatter || s.hand[0].held || s.pull !== null) return; s.setBack = { items: s.hand, type: s.hand[0].type || 'cocktail', at: s.time }; s.hand = []; s.fromPlatter = false; s.away = 0; }
  grab(type) { this.putBack(); const s = this.s; if (s.hand.length || s.run) return false; s.hand = [{ bad: false, type, held: true }]; this.meet(type); return true; }
  // ---- Vacuum ----
  get canVacuum() { return this.has('vacuum') && this.tier === 3 && !this.s.run; }
  get vacuumRate() { const v = TUNE.vacuum; return Math.min(this.s.qdone.crate ? v.bigCap : v.cap, v.base * v.growth ** Math.max(0, this.cirLevel - v.level)) * clamp(0.5 + 0.5 * (this.s.ineb - 70) / 25, 0.5, 1); }
  // Inhale from a platter for dt seconds. Returns how many it took.
  vacuum(dt, platter) {
    const s = this.s; if (!this.canVacuum || platter.left <= 0) return 0;
    this.meet(platter.type); s.vac += this.vacuumRate * (platter.type === 'gilded' ? TUNE.heavy : 1) * dt; if (platter.smoky) this.smoked(dt * 2); const n = Math.min(platter.left, Math.floor(s.vac)); s.vac -= Math.floor(s.vac);
    if (s.hand.length && !s.hand[0].held) s.hand = [];
    const bites = dt * this.eatRate, vibe = this.vibe; s.lastBite = s.time; s.lastBiteKind = 'platter'; s.pull = null;
    s.bank = Math.min(TUNE.bitesPerSip * TUNE.bankSips, s.bank + bites); this.sober((TUNE.diluteBase + TUNE.diluteLog * Math.log10(Math.max(1, this.vacuumRate))) * dt);
    if (n) { const type = platter.type || 'cocktail', each = type === 'fried' && platter.age > TUNE.coldAt ? TUNE.coldWorth : SHRIMP[type].n; this.gain(n * each * vibe); this.emit('inhaled', { n, type }); }
    const bad = n ? this.takeBad(platter, n) : 0; if (bad) { if (this.has('toss')) this.emit('tossed', { n: bad, items: Array.from({ length: bad }, () => ({ bad: true, type: platter.type })), auto: true }); else s.turning ??= TUNE.badDelay; }
    return n;
  }
  // Eating out of the cloud
  smoked(k = 1) { this.queasy(TUNE.smoke.nausea * k); this.emit('cough'); }
  // ---- Rooms and quests ----
  roomReady(id) { const r = ROOMS[id]; return !r || (this.s.peak >= r.peak && (this.cirLevel >= (r.cir || 0) || this.s.peak >= r.or) && (!r.then || !this.s.qdone.crate || !!this.s['been_' + r.then]) && (!r.seen || !!this.s['been_' + r.seen]) && !this.roomNeeds(id)); }
  // The first quest that still stands between you and a room
  roomNeeds(id) { return (ROOMS[id].after || []).find(q => !this.s.qdone[q]); }
  // A save from before the rooms had an order: shut what opened too soon, so it can be introduced properly
  reorder() { const s = this.s; for (const id in ROOMS) if (s.open[id] && s.room !== id && this.roomNeeds(id)) { delete s.open[id]; delete s['been_' + id]; if (s.nudged === id) s.nudged = true; } }
  roomOpen(id) { return id === 'hall' || (!!this.s.open[id] && this.tier >= (ROOMS[id].tier || 0)); }
  startQuest(id, want) { this.s.quest = { id, n: 0, want }; this.emit('quest', this.s.quest); }
  questStep(id, n = 1) { const q = this.s.quest; if (q?.id !== id || q.n >= q.want) return; q.n = Math.min(q.want, q.n + n); if (q.n >= q.want) this.emit('questready', q); }
  finishQuest(reward) { const s = this.s, { id, want } = s.quest; s.qdone[s.quest.id] = true; s.quest = null; if (reward) s.cellar[reward] = true; this.emit('questdone', { reward, id, want }); this.lateOffers(); }
  // How many a platter holds, and how long an empty one takes to come back
  get suiteGrow() { const u = TUNE.suite; return Math.min(u.most, Math.max(1, (this.s.peak / u.from) ** u.grow)); }
  stock(type, room) { const u = TUNE.suite; if (room === 'exec' && u.stock[type]) return Math.max(1, Math.round(u.stock[type] * this.suiteGrow)); return Math.round((TUNE.roomStock[type] || TUNE.stock) * (room && !TUNE.rare[type] && this.s.qdone.crate ? TUNE.bigger : 1)); }
  refill(type) { if (['revised', 'gilded'].includes(type) && !this.s.qdone.quick) return Infinity;      // refusing Chef is meant to be a slog
    const u = TUNE.suite; if (u.stock[type]) return this.has('staff_us') ? u.refillUs : u.refill;
    const r = TUNE.rare[type]; return r ? r[this.has('staff_us') ? 1 : 0] : this.has('staff_us') ? TUNE.quickRefill : TUNE.roomRefill; }
  // A seagull gets one: out of your hand, or off your plate. Returns what it got.
  robbed() { const s = this.s; if (s.hand.length) { s.pull = null; return s.hand.splice(0, 1)[0]; } return s.plate.length ? s.plate.pop() : null; }
  // ---- The ritual: plate, tongs, shrimp, tongs back, sauce, sit, fork, get up ----
  takePlate() {
    const s = this.s; this.putBack();
    if (s.havePlate && !s.dirty) return 'have';
    if (s.plate.length || s.hand.length) return 'unfinished';
    const cup = (!s.havePlate || this.looseCup) && s.cup?.dips ? s.cup : null;      // the little cup in your hand comes along
    this.leavePlate(); s.havePlate = true; if (cup) { s.cup = cup; s.sauced = s.newCup = true; } return 'ok';
  }
  leavePlate() {                        // and whatever trash was on it
    const s = this.s, own = s.havePlate && !s.borrowed, pile = s.stack, had = this.tails; s.carry -= pile.reduce((a, n) => a + n, 0); let trash = Math.max(0, this.onPlate); s.carry -= trash; let lost = Math.max(0, had - s.carry);      // how much of that was tails
    if (own) { this.emit('leftplate', { n: this.plateWorth + trash, old: trash, t: s.tails + lost }); trash = lost = 0; }
    for (const n of pile) { this.emit('leftplate', { n: n + trash, old: n + trash, t: lost }); trash = lost = 0; }      // old: the staff have already seen you pick this up
    this.dropStack(); s.havePlate = s.dirty = s.sauced = false; s.tails = 0; s.cup = null;
  }
  // Nothing on it at all, and not part of a pile. One you never used is hardly worth picking up again, so nobody farms clean plates.
  get emptyPlate() { const s = this.s; return s.havePlate && !s.borrowed && !s.stack.length && !s.plate.length && !s.hand.length && !this.onPlate && s.step !== 4; }
  dropPlate() {
    if (!this.emptyPlate) return false; const s = this.s, n = s.dirty ? this.plateWorth : 1, old = s.dirty ? 0 : 1, cup = this.looseCup && s.cup?.dips ? s.cup : null, sauced = s.sauced;
    s.havePlate = s.dirty = s.sauced = false; s.tails = 0; s.cup = cup; if (cup) s.sauced = sauced; this.emit('letgo', { n, old }); return true;
  }
  dropStack() { const s = this.s; s.stack = []; s.cap = 0; if (s.borrowed) { s.borrowed = s.havePlate = s.dirty = s.sauced = false; s.tails = 0; } }
  // Pick up somebody's dirty plate. It goes on the pile in your hand, and every one adds room for 20 more.
  // `t`: the tails on it. They are scraped off with your own, so they count for Chef, and stay behind when the plate goes in the bin.
  stackPlate(n, old = 0, t = Math.max(0, n - TUNE.worth.plate - old)) {
    const s = this.s; this.putBack(); if (this.plates >= this.stackMax) return 'stacked';
    if (this.tier < 2 && (s.plate.length || s.havePlate && s.hand.length)) return 'foodplate';
    const room = this.capacity, had = this.tails; if (!s.havePlate) s.havePlate = s.borrowed = true; if (!s.plate.length) s.dirty = true;
    s.stack.push(n - t); s.carry += n; s.tailsHeld = had + t; s.cap = Math.max(room, s.carry) + TUNE.plateCarry; this.respect(n - old); return 'ok';
  }
  // Too drunk for this many: the top ones go, one at a time
  wobble(dt) {
    const s = this.s; if (s.stack.length < 2 || this.plates <= this.stackMax || s.ineb < TUNE.steady + 1) { s.wob = 0; return; }
    if ((s.wob = (s.wob || 0) + dt) < TUNE.fumblePlates) return; s.wob = 0;
    const n = s.stack.pop(); s.carry -= n; s.cap = Math.max(s.carry, s.cap - TUNE.plateCarry); this.emit('droppedplate', { n, old: n });
  }
  // Everything you clean goes through here: the staff notice, and it counts toward cleaning upgrades
  respect(k) {
    const s = this.s, before = s.rep, could = this.buyable.some(u => u.mess); s.rep += Math.max(0, k);
    for (const u of UPGRADES) if (s.deal && u.rep && !u.after && !u.quest && before < u.rep && s.rep >= u.rep) this.emit('staffready', u);
    this.lateOffers();
    if (!could) { const u = this.buyable.find(u => u.mess); if (u) this.emit('cleanready', u); }
  }
  tongsBusy() { if (this.s.tongs === null) return false; if (this.free('tongs')) { this.s.tongs = null; return false; } return true; }
  useTongs(i) { this.s.tongs = this.s.tongs === null ? i : null; }
  serve(age, type, p) {
    const s = this.s;
    if (!s.havePlate) return 'noplate';
    if (s.stack.length && this.tier < 2) return 'dirty';
    if (this.garbagePlate) return 'trash';
    if (s.plate.length >= TUNE.plateMax) return 'full';
    if (s.dirty && !this.free('plate')) return 'dirty';
    if (s.tongs === null && !this.free('tongs')) return 'needtongs';
    this.reusePlate(); const it = this.fresh(age, type, p); if (it.bad) p.bad--; s.plate.push(it); this.meet(type); return 'ok';
  }
  // Keeping your plate: loading it again starts a new plateful, with a new choice of sauce.
  reusePlate() { const s = this.s; if (s.stack.length) return; if (s.dirty && !s.plate.length && !s.hand.length) { s.dirty = false; if (!s.newCup) { s.sauced = false; s.cup = null; } } }      // sauce you have just taken stays
  // Drunk enough to eat off the platter: sauce comes in a little cup you carry, and you can change your mind
  get looseCup() { return this.tier >= 2; }
  fillSauce(kind) {
    const s = this.s;
    if (this.has('m_sauce')) { s.active = s.lastSauce = kind; return 'ok'; }      // you carry your own; this just picks one
    if (!s.havePlate && !this.looseCup) return 'noplate';
    if (this.tongsBusy()) return 'tongs';
    if (this.looseCup) { if (s.havePlate) s.sauced = true; s.newCup = true; s.lastSauce = kind; s.cup = { kind, dips: TUNE.cupDips }; return 'ok'; }
    if (s.stack.length) return 'dirty'; if (this.garbagePlate) return 'trash';
    if (this.free('plate')) { s.newCup = false; this.reusePlate(); } else if (this.usedPlate) return 'dirty';
    if (s.sauced) return 'sauced';                    // one choice per plate
    s.sauced = s.newCup = true; s.lastSauce = kind; s.cup = { kind, dips: TUNE.cupDips }; return 'ok';
  }
  sit(seat) {
    const s = this.s;
    if (!s.plate.length && !s.hand.length) return 'empty';
    if (this.tongsBusy()) return 'tongs';
    s.tables ??= {}; for (const t in s.tables) if (+t !== seat.t) s.tables[t] *= TUNE.regular.forget;
    s.tables[seat.t] = (s.tables[seat.t] || 0) + 1; s.seat = seat; return 'ok';
  }
  // How well known you are at the table you are sitting at, and how much faster that brings people over
  get familiar() { const s = this.s; return s.seat ? s.tables?.[s.seat.t] || 0 : 0; }
  get visitors() { const r = TUNE.regular; return clamp(1 + r.per * (this.familiar - 1), 1, r.most); }
  stand(force) {
    const s = this.s, left = s.plate.length + s.hand.length;
    if (left && !force && !this.free('seat')) return 'unfinished';
    if (!left && !this.has('m_plate')) this.leavePlate();
    s.seat = null; return 'ok';
  }
  source(ctx) {
    const s = this.s;
    if (s.step === 4) return s.hand.length ? 'hand' : 'empty';
    if (s.hand[0]?.held) return 'hand';
    if (ctx.platter && this.tier >= 2) return 'platter';
    if (!s.plate.length && !s.hand.length) return 'empty';
    if (s.tongs !== null && !this.free('tongs')) return 'tongs';
    if (this.garbagePlate) return 'trash';
    return this.free('seat') || ctx.table ? 'plate' : 'manners';
  }
  eat(ctx) {
    const s = this.s, src = this.source(ctx);
    if (s.run) return 'run';
    if (s.fromPlatter && s.hand.length && !s.hand[0].held && src !== 'platter' && s.step !== 4) { this.putBack(); return 'empty'; }      // clicked on something else: that isn't a bite
    if (src === 'empty' || src === 'manners' || src === 'tongs' || src === 'trash') return src;
    if (src === 'plate' && this.onPlate && s.hand.length && s.cooldown <= 0 && !s.ateTrash) { s.ateTrash = true; this.emit('atetrash'); }
    if (s.cooldown > 0 || !s.hand.length) return 'wait';
    if (s.hand.some(h => h.lit > 0) && this.tier < 3) return 'lit';
    if (s.hand[0].type === 'skewer' && !ctx.pulled) { s.pull ??= 0; return 'pull'; }
    const eaten = s.hand, rate = this.eatRate, dip = s.step === 4 || !this.fit ? null : this.dip; s.hand = [];
    s.cooldown = 1 / rate;
    if (dip) {
      const a = this.dip; s.usedSauce = true;
      if (this.has('m_sauce')) s.sauce[a] = Math.max(0, s.sauce[a] - 100 / TUNE.sauceLasts / rate); else s.cup.dips = Math.max(0, s.cup.dips - 100 / TUNE.cupLasts / rate);
      for (const k in s.tired) s.tired[k] = clamp(s.tired[k] + (k === a ? TUNE.sauceFade / rate : -0.04), 0, 1);
      if (a === 'horseradish') { s.tired.cocktail = s.tired.lemon = 0; this.queasy(TUNE.horseNausea / rate); }
    }
    const type = eaten[0].type || 'cocktail', kept = eaten.filter(x => !(x.type === 'scampi' && Math.random() < TUNE.slip)), gain = kept.reduce((a, x) => a + this.worth(x), 0) * this.vibe;
    if (kept.length < eaten.length) this.emit('slipped', { n: eaten.length - kept.length });
    if (type === 'fried' && kept.some(x => this.worth(x) < SHRIMP.fried.n)) this.emit('cold', { platter: kept.some(x => x.cold) });
    if (eaten.some(x => x.shell)) { this.queasy(TUNE.shell); this.emit('shell'); }
    if (type === 'smoked' && src === 'platter' && ctx.platter?.smoky) this.smoked();
    if (type === 'live') this.incident(TUNE.liveScore, ctx.watch || { count: 0, hr: 0 }, 'live');
    this.gain(gain); s.lastBite = s.time;
    s.lastBiteKind = src === 'platter' ? 'platter' : ctx.table ? 'table' : 'stand';
    const seated = src === 'plate' && ctx.table; if (seated) s.tails += eaten.length;
    if (src === 'plate') { s.dirty = true; s.newCup = false; }
    s.bank = Math.min(TUNE.bitesPerSip * TUNE.bankSips, s.bank + 1);
    const perSec = TUNE.diluteBase + TUNE.diluteLog * Math.max(0, Math.log10(rate * eaten.length));
    this.sober(perSec / rate);
    this.emit('ate', { n: eaten.length, gain, type, seated, src, dip, rate, bad: eaten.some(x => x.bad), nbad: eaten.filter(x => x.bad).length, shell: eaten.some(x => x.shell), lit: eaten.some(x => x.lit > 0) ? 1 : 0 });
    if (eaten.some(x => x.bad) && !this.has('toss')) s.turning ??= TUNE.badDelay;      // Quality Control: you never swallow one
    return 'ate';
  }
  toss() { const n = this.s.hand.length; if (n && this.s.step !== 4) { const items = this.s.hand, from = this.s.fromPlatter; this.s.hand = []; this.s.fromPlatter = false; this.emit('tossed', { n, items, fromPlatter: from }); } }

  // ---- Drinking ----
  order(kind) {
    const s = this.s, d = DRINKS[kind];
    if (s.drink) return 'full';
    if (kind !== 'welcome') {
      if (!s.deal) {
        if (kind !== 'beer') return 'locked';
        if (s.beers >= TUNE.freeBeers) return 'cutoff';
      } else if (['wine', 'top', 'reserve', 'moonshine'].includes(kind) && !s.cellar[kind]) {
        return 'cellar';
      } else if (s.banked < this.price(kind)) return 'broke';
      else s.banked -= this.price(kind);
      s.lastKind = kind;
      if (kind === 'beer') s.beers++;
    }
    s.drink = { kind, sips: d.sips }; this.emit('served', { kind }); return 'ok';
  }
  sip(chug = false) {
    const s = this.s; if (chug) s.sipWait = Math.min(s.sipWait, TUNE.chug.interval); if (!s.drink || s.run || s.sipWait > 0) return false;
    const kind = s.drink.kind, d = DRINKS[kind];
    const gap = (d.lift || 0) - s.ineb - this.incomingPoints;
    if (gap > 0.5) {
      const points = Math.min(gap, Math.max(d.points, gap / s.drink.sips)); s.nausea = Math.min(s.nausea, 25); s.nauseaIn = [];
      s.incoming.push({ t: d.delay * TUNE.absorb[1], over: d.delay * (TUNE.absorb[1] - TUNE.absorb[0]), given: 0, points, kind, lift: true });
      return this.swallowed(kind, chug);
    }
    const hungry = kind !== 'welcome' && s.bank < TUNE.bitesPerSip;
    if (kind !== 'welcome' && !hungry) s.bank -= TUNE.bitesPerSip;
    s.incoming.push({ t: d.delay * TUNE.absorb[1], over: d.delay * (TUNE.absorb[1] - TUNE.absorb[0]), given: 0, points: d.points, kind });
    s.nausea = clamp(s.nausea + d.nausea + (chug ? TUNE.chug.nausea : 0) + (hungry ? d.points * TUNE.emptyNausea : 0));
    if (['liquor', 'reserve', 'moonshine'].includes(kind) && !(s.qdone.tails && ['reserve', 'moonshine'].includes(kind)) && s.time - (s.lastSip.beer ?? -999) < TUNE.mixWindow && !s.nauseaIn.length) {
      this.queasy(TUNE.beerThenLiquor); this.emit('clash');
    }
    if (hungry) this.emit('hungry'); return this.swallowed(kind, chug);
  }
  swallowed(kind, chug) {
    const s = this.s, d = DRINKS[kind]; s.bladder += d.bladder / d.sips; s.lastSip[kind] = s.time; s.sipWait = chug ? TUNE.chug.interval : TUNE.sipInterval;
    if (--s.drink.sips <= 0) { s.drink = null; if (chug) s.sipWait = TUNE.sipInterval; this.emit('emptied', { chug }); }
    this.emit('sip', { chug }); return true;
  }
  // A drink that has caught fire loses a sip every so often, and goes out by itself once nothing is keeping it lit. Past caring, you can drink it burning.
  ignite() { const d = this.s.drink; if (!d) return; const was = d.lit > 0; d.lit = TUNE.fire.lasts; if (!was) { d.burnT = TUNE.fire.sip; this.emit('ignited'); } }
  burning(dt) { const d = this.s.drink; if (!(d?.lit > 0)) return; d.lit -= dt; if ((d.burnT -= dt) <= 0) { d.burnT = TUNE.fire.sip; if (--d.sips <= 0) { this.s.drink = null; this.emit('burnt'); } } }
  queasy(n) { this.s.nauseaIn.push({ t: TUNE.slowNausea, rate: n / TUNE.slowNausea }); }
  get falloff() {
    let w = 0, f = 0; for (const k in this.s.mix) { w += this.s.mix[k]; f += this.s.mix[k] * DRINKS[k].falloff; }
    return w > 0.01 ? f / w : 1;
  }
  sober(points) {
    const s = this.s, to = Math.max(0, s.ineb - points), k = s.ineb > 0 ? to / s.ineb : 0;
    for (const m in s.mix) s.mix[m] *= k; s.ineb = to;
  }

  // ---- Mess ----
  // `tails`: that is what these were, and Chef may want them
  pickUp(n, tails) {
    const s = this.s, had = this.tails, k = Math.max(0, Math.min(n, this.capacity - s.carry)); s.carry += k; s.tailsHeld = had + (tails ? k : 0); if (this.onPlate) s.dirty = true;      // the staff notice all of it
    this.respect(k); return k;
  }
  // Mopping goes in the bucket, not your pockets, and the staff think more of it than of any napkin
  mopUp(n) {
    const got = n * this.mopPay; this.s.banked += got; this.emit('mopping', { n: got }); this.respect(n * TUNE.mopRep * (this.has('staff_mop') ? TUNE.hazard : 1)); return got;
  }
  price(kind) { return Math.round(DRINKS[kind].price * (this.has('staff_name') ? 0.8 : 1)); }
  // Table Service: a full plate, sauce included
  servedPlate(type) {
    const s = this.s; s.tongs = null; this.leavePlate(); s.havePlate = s.sauced = true; s.cup = { kind: s.lastSauce, dips: TUNE.cupDips };
    s.plate = Array.from({ length: TUNE.plateMax }, () => this.fresh(0, type)); this.meet(type);
  }
  // Loose tails among what you are carrying, and the ones you are saving for Chef
  get tails() { const s = this.s; return Math.max(0, Math.min(s.tailsHeld || 0, s.carry - s.stack.reduce((a, n) => a + n, 0))); }
  get saving() { const q = this.s.quest; return q?.id === 'tails' && q.n < q.want ? Math.min(this.tails, q.want - q.n) : 0; }
  // And the ones still on the plate you ate from
  get plateTails() { const q = this.s.quest; return q?.id === 'tails' && this.usedPlate ? Math.max(0, Math.min(this.s.tails, q.want - q.n - this.saving)) : 0; }
  // Into the pot. Chef squares it with the bar, so they are worth what a bin would have paid.
  giveTails() { const s = this.s, n = this.saving; if (!n) return 0; const had = this.tails; s.carry -= n; s.tailsHeld = had - n; s.banked += this.banks(n); this.questStep('tails', n); return n; }
  // Dirty plates you picked up go in with the rest
  // `kept`: somebody emptied you without taking the bag
  // `plates`: leave the dirty plates you're carrying with you (the busboy, while you collect tails for Chef)
  get forChef() { const q = this.s.quest; return q?.id === 'tails' && q.n < q.want; }
  deposit(kept, plates) { const held = plates ? this.s.stack.reduce((a, n) => a + n, 0) : 0, keep = this.saving, n = this.banks(this.s.carry - keep - held), bag = !kept && this.s.bags > 0 && this.s.carry > this.ownPockets && keep <= this.ownPockets;      /* a bag still holding Chef's tails stays with you */ if (bag) this.s.bags--; this.s.banked += n; this.s.carry = keep + held; this.s.tailsHeld = keep; if (!plates) this.dropStack(); if (n) { this.s.binned = true; this.emit('deposit', { n }); } if (bag) this.emit('bagout', { left: this.s.bags }); return n; }

  // A used plate goes in the bin like anything else
  binPlate() {
    if (!this.usedPlate) return 0; const s = this.s, raw = this.plateWorth, keep = this.plateTails, n = this.banks(raw - keep);
    this.deposit(); s.tailsHeld = this.tails + keep; s.carry += keep; s.havePlate = s.dirty = s.sauced = false; s.tails = 0; s.cup = null;
    if (s.deal) { s.banked += n; s.binned = true; this.respect(raw); this.emit('deposit', { n }); }
    return n;
  }

  // ---- Bathroom runs ----
  startRun(cause) {
    const s = this.s;
    if (s.run) {
      if (!s.run.causes.includes(cause) && (cause === 'pee') !== (s.run.causes[0] === 'pee')) {
        s.run.causes.push(cause); s.run.t *= TUNE.mergeFactor; this.emit('run', s.run);
      }
      return;
    }
    s.tongs = null; if (s.seat) this.stand(true);
    const max = s.step < 6 ? TUNE.tutorialRun : TUNE.runTime + (this.has('grace') ? TUNE.runTimeBonus : 0);
    s.run = { causes: [cause], t: max, max, over: 0, queasy: s.nausea > 25, empty: s.bank < TUNE.bitesPerSip }; this.emit('run', s.run);
  }
  // where: 'bathroom' | 'pot' | 'floor' | 'edge' (off the roof: only whoever is on the sidewalk counts, and you can go before you have to). watch: {count, hr}
  relieve(where, watch) {
    const s = this.s, r = s.run, res = { where, puked: false, peed: false, lost: 0, seen: watch.count };
    const causes = r ? r.causes : []; s.run = null;
    const drank = causes.includes('drink'), bad = causes.includes('spoiled');
    if (drank || bad) {
      res.puked = true; res.shrimp = bad && !drank && s.ineb <= this.limit; if (s.step >= 8 && !res.shrimp) s.concern = Math.min(3, s.concern + 1);      // word gets around
      const k = drank ? clamp(0.5 * clamp(r.over / 25, 0, 1) + 0.5 * (1 - r.t / r.max), 0, 1) : 0;
      res.lost = Math.floor(s.shrimp * lerp(TUNE.lossMin, TUNE.lossMax, k)); s.shrimp -= res.lost;
      this.sober(drank ? Math.max(0, s.ineb - lerp(55, 0, k)) : 0);
      s.nausea = 0; s.nauseaIn = []; s.bank = 0; s.incoming = []; s.turning = null;
      if (where === 'bathroom') { if (drank && watch.count) { s.tells.push({ t: 8, amt: TUNE.bathroomPuke, why: 'sick' }); this.emit('noticed'); } }
      else this.incident((where === 'pot' ? TUNE.potPuke : TUNE.floorPuke) * (res.shrimp ? TUNE.shrimpPuke : 1), watch, 'sick');      // a bad shrimp happened to you; the drinking you did yourself
    }
    if (where === 'bathroom' || causes.includes('pee') || where === 'edge' && !causes.length) {
      res.peed = true; s.bladder = 0; s.bladderWarned = false;
      if (where !== 'bathroom') this.incident(where === 'pot' ? TUNE.potPee : TUNE.floorPee, watch, 'pee');
    }
    this.emit('relieved', res); return res;
  }
  useBathroom(door, watch) {            // door: 'm' | 'f'. (Old saves may hold a gender of 'n', for whom neither is wrong.)
    const s = this.s, first = !s.gender;
    if (first) s.gender = door;
    const wrong = !first && s.gender !== 'n' && door !== s.gender;
    const res = this.relieve('bathroom', watch);
    // Nothing that has been in there comes back out: plate, shrimp, sauce and all.
    let lostTrash = s.stack.reduce((a, n) => a + n, 0); s.carry -= lostTrash; const over = this.onPlate; lostTrash += over; s.carry -= over; this.s.stack = []; s.cap = 0; s.borrowed = false;
    const lostPlate = s.havePlate ? s.plate.length + s.hand.length : null;
    Object.assign(s, { havePlate: false, dirty: false, sauced: false, cup: null, tails: 0, plate: [], hand: [] });
    if (wrong) { s.wrongDoors = (s.wrongDoors || 0) + 1; this.incident(TUNE.wrongDoor, { count: Math.max(1, watch.count), hr: watch.hr }, 'door'); this.emit('wrongdoor'); }
    return { ...res, wrong, first, lostPlate, lostTrash };
  }

  // ---- Conversation ----
  reply(quality, who) {
    const s = this.s;
    if (s.time - s.lastChat > 120 || who !== s.lastWho) s.chats = 0;        // worth less until you talk to someone else
    s.lastWho = who;
    s.lastChat = s.time;
    const d = quality > 0 ? Math.max(1, TUNE.goodReply * quality - s.chats) : quality < 0 ? TUNE.badReply : 0;
    if (quality > 0) s.chats++;
    this.score(d, 'reply'); return d;
  }

  // ctx: {table, platter, watch:{count,hr}, chatting}
  update(dt, ctx) {
    const s = this.s; s.time += dt;
    if ((s.paceT = (s.paceT || 0) + dt) > 5) { s.pace = Math.max((s.lately || 0) / s.paceT, (s.pace || 0) * 0.98); s.lately = s.paceT = 0; }
    s.cooldown = Math.max(0, s.cooldown - dt); s.sipWait = Math.max(0, s.sipWait - dt);
    // A shrimp off the platter is only yours while you are looking at the platter
    if (s.hand.length && s.fromPlatter && s.pull === null && !s.run && !(ctx.platter && this.tier >= 2)) { if ((s.away = (s.away || 0) + dt) > 0.3) this.putBack(); } else s.away = 0;
    // The next bite shows in your hand before you can eat it, so you can inspect it.
    if (!s.hand.length && s.mop === null && !s.run && s.cooldown < 0.6 / this.eatRate && s.step !== 4) {
      const src = this.source(ctx), n = this.bitesPerBite;
      if (src === 'platter') {
        const b = s.setBack; s.setBack = null; s.fromPlatter = true;
        if (b && b.type === ctx.platter.type && s.time - b.at < 20) s.hand = b.items;      // the same one you put back, so looking away is no way to get a better one
        else for (let i = 0; i < n; i++) s.hand.push(this.fresh(ctx.platter.age, ctx.platter.type, ctx.platter));
        this.meet(ctx.platter.type);
      } else if (src === 'plate') { s.hand = s.plate.splice(0, n); s.fromPlatter = false; }
    }
    for (const h of s.hand) if (h.lit > 0) h.lit -= dt; this.burning(dt);
    // A skewer is one long pull. Let go halfway and it is gone.
    if (s.pull !== null) {
      if (s.hand[0]?.type !== 'skewer' || s.run) s.pull = null;
      else if (ctx.holding) { if ((s.pull += dt * this.eatRate / TUNE.pull) >= 1) { s.pull = null; s.cooldown = 0; this.eat({ ...ctx, pulled: true }); } }
      else { if (s.pull > TUNE.pullGrace) { s.hand = []; s.cooldown = 0.4; this.emit('wasted'); } s.pull = null; }
    }
    for (const id in ROOMS) if (!s.open[id] && s.deal && this.roomReady(id)) { s.open[id] = true; this.emit('roomopen', { id }); }
    // Doors you would never open sober: sober up inside and you realise where you are.
    if (ROOMS[s.room]?.tier && this.tier < ROOMS[s.room].tier && !s.run) { s.lost = (s.lost || 0) + dt; if (s.lost > TUNE.trespassGrace) { if (!s.noticed) { s.noticed = true; this.emit('trespass'); } this.score(-TUNE.trespass * dt, 'trespass'); } } else { s.lost = 0; s.noticed = false; }
    if (this.has('toss') && s.step !== 4 && s.hand.some(h => h.bad)) {
      const items = s.hand.filter(h => h.bad), n = items.length; s.hand = s.hand.filter(h => !h.bad); s.cooldown = Math.max(s.cooldown, TUNE.tossTime); this.emit('tossed', { n, items, auto: true, fromPlatter: s.fromPlatter });
    }
    for (const k in s.sauce) {
      s.sauce[k] = Math.min(100, s.sauce[k] + TUNE.sauceRefill * dt);
      s.tired[k] = Math.max(0, s.tired[k] - 0.02 * dt);
    }
    if (s.seat && s.step >= 8) {
      s.tables ??= {}; s.tables[s.seat.t] = (s.tables[s.seat.t] || 0) + dt / TUNE.regular.linger;
      if (!s.regular && this.familiar >= TUNE.regular.notice) { s.regular = true; this.emit('regular'); }
    }
    // Drinks soaking in, a little at a time. `t` is the time until a sip is fully absorbed, `over` how long that takes.
    for (const d of s.incoming) {
      d.t -= dt; const k = clamp(1 - d.t / (d.over || 0.1), 0, 1), due = d.points * k * k * (3 - 2 * k) - (d.given || 0);
      if (due > 0) {
        d.given = (d.given || 0) + due; s.ineb = Math.min(140, s.ineb + due); s.mix[d.kind] = (s.mix[d.kind] || 0) + due;
      }
      if (d.t <= 0) this.emit('landed', { kind: d.kind });
    }
    s.incoming = s.incoming.filter(d => d.t > 0);
    if (!s.incoming.some(d => d.lift)) this.sober(TUNE.soberScale * (s.ineb / 100) ** 2 * this.falloff * dt);
    // Nausea
    for (const q of s.nauseaIn) { s.nausea = clamp(s.nausea + q.rate * Math.min(dt, q.t)); q.t -= dt; }
    s.nauseaIn = s.nauseaIn.filter(q => q.t > 0);
    if (!s.run) s.nausea = Math.max(0, s.nausea - TUNE.nauseaDecay * dt);

    this.wobble(dt);
    // Say so the first time drink frees you from each manner, and the first time sobering up brings it back
    if (s.tongs !== null && this.free('tongs')) { s.tongs = null; this.emit('tongsdown'); }      // nowhere to put them back once you don't need them
    if (s.step >= 8) for (const m of ['seat', 'fork', 'tongs']) {
      if (this.has('m_' + m)) continue; const on = s.ineb >= TUNE.relax[m], was = s.eased[m] || 0;
      if (on && was === 0) { s.eased[m] = 1; this.emit('eased', { m }); } else if (!on && was === 1 && s.ineb < TUNE.relax[m] - 2) { s.eased[m] = 2; this.emit('uneased', { m }); }
    }
    if (this.tier > s.topTier) { s.topTier = this.tier; this.emit('newtier', { tier: this.tier }); }

    // Each HUD element appears the first time its mechanic matters, then stays.
    const show = { count: s.shrimp > 0, plate: s.havePlate, ineb: s.ineb > 0, cirr: s.cirTotal >= 10, edge: s.topTier >= 2,
      bladder: s.bladder >= 20, social: s.social < 99.95 || s.tells.length > 0 || s.pending > 0 || ctx.chatting, stomach: s.beers > 0, mess: s.carry > 0 || s.banked > 0, staff: s.rep > 0 };
    for (const k in show) if (show[k] && !s.shown[k]) { s.shown[k] = true; this.emit('reveal', { what: k }); }

    // Cirrhosis
    const lvl = this.cirLevel, could = this.progress >= this.cost;
    if (!s.run) s.cirTotal += dt * this.liverRate;
    if (this.cirLevel > lvl) this.emit('cirrhosis', { level: this.cirLevel });
    if (!could && this.progress >= this.cost) this.emit('canupgrade');

    // Social score
    if (this.eating && !s.run && s.step >= 8 && ctx.watch.count) {
      const o = TUNE.offense, per = s.lastBiteKind === 'platter' ? o.platter
        : (s.lastBiteKind === 'stand' ? o.stand : 0) + (this.free('fork') ? o.hands : 0);
      if (per) this.score(-per * this.strict * ctx.watch.count * dt / 60, s.lastBiteKind === 'platter' ? 'platter' : 'manners');
    }
    for (const t of s.tells) t.t -= dt;
    for (const t of s.tells.filter(t => t.t <= 0)) { s.pending += t.amt; const o = s.owed ??= {}; if (t.why) o[t.why] = (o[t.why] || 0) + t.amt; this.emit('told', t); }
    s.tells = s.tells.filter(t => t.t > 0);
    if (s.pending > 0) { const d = Math.min(s.pending, TUNE.drain * dt); const all = s.pending, o = s.owed || {}; for (const k in o) { const n = o[k] * d / all; o[k] -= n; this.blame(k, n); } s.pending -= d; if (s.pending <= 0) s.owed = {}; this.score(-d); }
    if (ctx.chatting) this.score(TUNE.listen * dt);

    s.concern = Math.max(0, s.concern - dt / TUNE.talk.concernFades);

    // Runs
    if (s.bladder >= TUNE.bladderWarn / 100 * this.bladderMax && !s.bladderWarned) { s.bladderWarned = true; this.emit('bladder'); }
    if (s.turning != null && (s.turning -= dt) <= 0) { s.turning = null; s.nausea = 100; this.startRun('spoiled'); }
    if (s.bladder >= this.bladderMax) this.startRun('pee');
    if (s.ineb > this.limit && !s.run && this.has('spare') && !s.spent) { s.spent = true; s.incoming = []; this.sober(s.ineb - this.limit + 3); this.emit('spare'); }
    if (s.ineb > this.limit && !(s.run && s.run.causes.includes('spoiled'))) this.startRun('drink');
    if (s.run) {
      if (s.run.causes.includes('drink')) s.run.over = Math.max(s.run.over, s.ineb - this.limit);
      s.run.t -= dt;
      if (s.run.t <= 0) {
        s.run.t = 0;
        // The first time costs nothing but a talk with HR. You still have to go and wash, which is where you choose a door.
        if (s.step < 6) { s.run = null; s.flunked = true; s.nausea = 0; s.nauseaIn = []; this.emit('flunked'); }
        else this.emit('toolate');
      }
    }
  }
  canSave() { const s = this.s; return !s.run && s.turning == null && s.ineb <= this.limit && this.unsafeScore >= 10 && s.step !== 4; }
}
