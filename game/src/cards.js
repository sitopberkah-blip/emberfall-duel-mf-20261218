// The four suits of Emberfall and every card that can be dealt.
// A suit is told apart by colour AND shape, never by its name alone:
// Ember is an orange triangle, Tide a blue disc, Thorn a green diamond,
// Star a violet four-point spark.

export const SUITS = {
  ember: { name: "Ember", glyph: "▲", hue: "#ff7a2f", deep: "#7a2405", soft: "#ffd9b0" },
  tide:  { name: "Tide",  glyph: "●", hue: "#2fb9ff", deep: "#064a75", soft: "#c4ecff" },
  thorn: { name: "Thorn", glyph: "◆", hue: "#43d66b", deep: "#14532a", soft: "#cdf5d6" },
  star:  { name: "Star",  glyph: "✦", hue: "#b07bff", deep: "#3d1a73", soft: "#e7dbff" },
};

// kind: "beast" fights in a lane; "spell" fires once and leaves.
// rule: the one special behaviour a card carries into the duel.
export const CARD_POOL = [
  { id: "cinder-imp",     name: "Cinder Imp",     suit: "ember", kind: "beast", cost: 1, power: 2, health: 1, art: "imp",     rule: "swift",   text: "Swift — strikes the turn it lands." },
  { id: "ash-hound",      name: "Ash Hound",      suit: "ember", kind: "beast", cost: 2, power: 3, health: 2, art: "hound",   rule: "none",    text: "It remembers every fire it ran through." },
  { id: "magma-tortoise", name: "Magma Tortoise", suit: "ember", kind: "beast", cost: 3, power: 2, health: 6, art: "turtle",  rule: "guard",   text: "Guard — foes must strike it first." },
  { id: "phoenix-warden", name: "Phoenix Warden", suit: "ember", kind: "beast", cost: 5, power: 5, health: 5, art: "phoenix", rule: "rebirth", text: "Rebirth — returns once with 2 health." },
  { id: "ember-lance",    name: "Ember Lance",    suit: "ember", kind: "spell", cost: 2, power: 3, health: 0, art: "lance",   rule: "burn",    text: "Burn — deal 3 to the foe across." },
  { id: "tide-sprite",    name: "Tide Sprite",    suit: "tide",  kind: "beast", cost: 1, power: 1, health: 3, art: "sprite",  rule: "draw",    text: "Arrival — draw a card." },
  { id: "reef-knight",    name: "Reef Knight",    suit: "tide",  kind: "beast", cost: 3, power: 3, health: 4, art: "knight",  rule: "guard",   text: "Guard — foes must strike it first." },
  { id: "mist-serpent",   name: "Mist Serpent",   suit: "tide",  kind: "beast", cost: 4, power: 5, health: 3, art: "serpent", rule: "swift",   text: "Swift — strikes the turn it lands." },
  { id: "deep-leviathan", name: "Deep Leviathan", suit: "tide",  kind: "beast", cost: 6, power: 7, health: 7, art: "whale",   rule: "none",    text: "The table tilts when it surfaces." },
  { id: "tidal-mend",     name: "Tidal Mend",     suit: "tide",  kind: "spell", cost: 2, power: 0, health: 0, art: "wave",    rule: "mend",    text: "Mend — restore 4 life to your hero." },
  { id: "thorn-scout",    name: "Thorn Scout",    suit: "thorn", kind: "beast", cost: 1, power: 2, health: 2, art: "scout",   rule: "none",    text: "First through the briar, every time." },
  { id: "briar-bear",     name: "Briar Bear",     suit: "thorn", kind: "beast", cost: 3, power: 4, health: 4, art: "bear",    rule: "thorns",  text: "Thorns — attackers take 1 back." },
  { id: "elder-treant",   name: "Elder Treant",   suit: "thorn", kind: "beast", cost: 5, power: 4, health: 8, art: "treant",  rule: "guard",   text: "Guard — foes must strike it first." },
  { id: "venom-dart",     name: "Venom Dart",     suit: "thorn", kind: "spell", cost: 1, power: 2, health: 0, art: "dart",    rule: "burn",    text: "Burn — deal 2 to the foe across." },
  { id: "seed-burst",     name: "Seed Burst",     suit: "thorn", kind: "spell", cost: 3, power: 0, health: 0, art: "seed",    rule: "grow",    text: "Grow — your beasts gain +1/+1." },
  { id: "star-moth",      name: "Star Moth",      suit: "star",  kind: "beast", cost: 2, power: 2, health: 3, art: "moth",    rule: "draw",    text: "Arrival — draw a card." },
  { id: "comet-rider",    name: "Comet Rider",    suit: "star",  kind: "beast", cost: 4, power: 6, health: 3, art: "comet",   rule: "swift",   text: "Swift — strikes the turn it lands." },
  { id: "void-oracle",    name: "Void Oracle",    suit: "star",  kind: "beast", cost: 4, power: 3, health: 5, art: "oracle",  rule: "drain",   text: "Drain — its strikes heal your hero." },
  { id: "nova-dragon",    name: "Nova Dragon",    suit: "star",  kind: "beast", cost: 7, power: 8, health: 8, art: "dragon",  rule: "none",    text: "A small sun, taught to bite." },
  { id: "starfall",       name: "Starfall",       suit: "star",  kind: "spell", cost: 4, power: 2, health: 0, art: "fall",    rule: "sweep",   text: "Sweep — deal 2 to every foe beast." },
];

export function cardById(id) {
  return CARD_POOL.find((card) => card.id === id);
}

// A duel deck: two copies of every card, shuffled by the match seed so a
// screenshot staging and a replay deal the same hands every time.
export function buildDeck(random) {
  const deck = [];
  for (const card of CARD_POOL) deck.push(card.id, card.id);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// The three lanes each favour one suit. A beast standing in its favoured
// lane fights with +1 power: reading the lanes is half the game.
export const LANES = [
  { name: "Ember Lane", suit: "ember" },
  { name: "Tide Lane", suit: "tide" },
  { name: "Thorn Lane", suit: "thorn" },
];

export function laneBonus(card, laneIndex) {
  return LANES[laneIndex].suit === card.suit ? 1 : 0;
}

// Suit chain: playing a card whose suit matches the last card you played
// this turn refunds 1 energy, so a hand can be sequenced, not just spent.
export function chainRefund(previousSuit, card) {
  return previousSuit === card.suit ? 1 : 0;
}
