// Match state and rules for Emberfall. Pure logic, no DOM: the renderer
// reads this state, the input layer mutates it through these functions,
// and every mutation appends a line to the duel log the player can read.

import { buildDeck, cardById, chainRefund, laneBonus } from "./cards.js";

export function seededRandom(seed) {
  let value = seed >>> 0 || 1;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function makeSide(name, title, deck) {
  return {
    name, title, deck, hand: [], board: [null, null, null],
    life: 20, energy: 0, maxEnergy: 0, lastSuit: null, fatigue: 0,
  };
}

export function createMatch(seed = 1) {
  const random = seededRandom(seed);
  const state = {
    screen: "title",
    seed,
    random,
    turn: 1,
    active: "player",
    phase: "play",
    player: makeSide("You", "Keeper of the Hearth", buildDeck(random)),
    foe: makeSide("Marrow", "The Ashen Rival", buildDeck(random)),
    selected: null,
    cursorLane: 1,
    log: [],
    winner: null,
    stats: { played: 0, strikes: 0, chains: 0, biggestHit: 0 },
    banner: "",
  };
  for (let i = 0; i < 4; i++) { drawCard(state, state.player); drawCard(state, state.foe); }
  beginTurn(state, state.player);
  return state;
}

export function logLine(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

export function drawCard(state, side) {
  if (side.deck.length === 0) {
    side.fatigue += 1;
    side.life -= side.fatigue;
    logLine(state, `${side.name} has no cards left — fatigue ${side.fatigue}.`);
    return null;
  }
  const id = side.deck.pop();
  if (side.hand.length < 7) side.hand.push(id);
  return id;
}

export function beginTurn(state, side) {
  side.maxEnergy = Math.min(8, side.maxEnergy + 1);
  side.energy = side.maxEnergy;
  side.lastSuit = null;
  for (const beast of side.board) if (beast) beast.ready = true;
  drawCard(state, side);
}

export function effectivePower(beast, laneIndex) {
  return beast.power + laneBonus(beast, laneIndex);
}

export function canPlay(state, side, handIndex, laneIndex) {
  const card = cardById(side.hand[handIndex]);
  if (!card || side.energy < card.cost) return false;
  if (card.kind === "beast" && side.board[laneIndex]) return false;
  return true;
}

// Play a card from a hand into a lane. Spells resolve against the beast
// across that lane (or the whole board / hero, by their rule).
export function playCard(state, who, handIndex, laneIndex) {
  const side = state[who];
  const other = who === "player" ? state.foe : state.player;
  if (!canPlay(state, side, handIndex, laneIndex)) return false;
  const card = cardById(side.hand[handIndex]);
  side.hand.splice(handIndex, 1);
  side.energy -= card.cost;
  const refund = chainRefund(side.lastSuit, card);
  if (refund) {
    side.energy += refund;
    if (who === "player") state.stats.chains += 1;
    logLine(state, `Suit chain! ${card.name} refunds 1 energy.`);
  }
  side.lastSuit = card.suit;
  if (who === "player") state.stats.played += 1;

  if (card.kind === "beast") {
    side.board[laneIndex] = {
      ...card, hp: card.health, ready: card.rule === "swift", born: state.turn,
      reborn: false, uid: `${card.id}-${state.turn}-${laneIndex}-${who}`,
    };
    logLine(state, `${side.name} plays ${card.name} (${card.power}/${card.health}) in lane ${laneIndex + 1}.`);
    if (card.rule === "draw") { drawCard(state, side); logLine(state, `${card.name} draws a card.`); }
  } else {
    logLine(state, `${side.name} casts ${card.name}.`);
    resolveSpell(state, side, other, card, laneIndex);
  }
  sweepDead(state);
  checkWinner(state);
  return true;
}

function resolveSpell(state, side, other, card, laneIndex) {
  if (card.rule === "burn") {
    const target = other.board[laneIndex];
    if (target) { target.hp -= card.power; logLine(state, `${card.name} burns ${target.name} for ${card.power}.`); }
    else { other.life -= card.power; logLine(state, `${card.name} scorches ${other.name} for ${card.power}.`); }
  } else if (card.rule === "mend") {
    side.life = Math.min(24, side.life + 4);
    logLine(state, `${side.name} mends back to ${side.life} life.`);
  } else if (card.rule === "grow") {
    for (const beast of side.board) if (beast) { beast.power += 1; beast.hp += 1; beast.health += 1; }
    logLine(state, "Every friendly beast grows +1/+1.");
  } else if (card.rule === "sweep") {
    for (const beast of other.board) if (beast) beast.hp -= card.power;
    logLine(state, `Starfall rains ${card.power} on every foe beast.`);
  }
}

export function sweepDead(state) {
  for (const side of [state.player, state.foe]) {
    side.board = side.board.map((beast) => {
      if (!beast || beast.hp > 0) return beast;
      if (beast.rule === "rebirth" && !beast.reborn) {
        logLine(state, `${beast.name} rises from its own ashes with 2 health!`);
        return { ...beast, hp: 2, reborn: true, ready: false };
      }
      logLine(state, `${beast.name} falls.`);
      return null;
    });
  }
}

// Combat: each ready beast strikes the beast across its lane, or the hero
// behind an empty lane. A Guard anywhere must be struck before the hero.
export function resolveCombat(state, who) {
  const side = state[who];
  const other = who === "player" ? state.foe : state.player;
  const events = [];
  side.board.forEach((beast, lane) => {
    if (!beast || !beast.ready || beast.hp <= 0) return;
    const power = effectivePower(beast, lane);
    let targetLane = lane;
    if (!other.board[lane]) {
      const guardLane = other.board.findIndex((b) => b && b.rule === "guard");
      if (guardLane !== -1) targetLane = guardLane;
    }
    const target = other.board[targetLane];
    beast.ready = false;
    if (who === "player") {
      state.stats.strikes += 1;
      state.stats.biggestHit = Math.max(state.stats.biggestHit, power);
    }
    if (target) {
      target.hp -= power;
      beast.hp -= effectivePower(target, targetLane);
      if (target.rule === "thorns") beast.hp -= 1;
      logLine(state, `${beast.name} (${power}) clashes with ${target.name}.`);
      events.push({ lane, targetLane, amount: power, hero: false });
    } else {
      other.life -= power;
      logLine(state, `${beast.name} strikes ${other.name} for ${power}!`);
      events.push({ lane, targetLane, amount: power, hero: true });
    }
    if (beast.rule === "drain") side.life = Math.min(24, side.life + power);
    sweepDead(state);
  });
  checkWinner(state);
  return events;
}

export function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.foe.life <= 0 && state.player.life > 0) state.winner = "player";
  else if (state.player.life <= 0) state.winner = "foe";
  if (state.winner) state.screen = state.winner === "player" ? "win" : "loss";
  return state.winner;
}

export function endPlayerTurn(state) {
  resolveCombat(state, "player");
  if (state.winner) return;
  state.active = "foe";
  state.phase = "foe";
  beginTurn(state, state.foe);
}

// Marrow, the Ashen Rival: greedy but readable. It favours its lane bonus,
// chains suits when it can, burns a beast it can kill, and mends when low.
export function foeTakeTurn(state) {
  const foe = state.foe;
  let guard = 0;
  while (guard++ < 8 && !state.winner) {
    let best = null;
    foe.hand.forEach((id, handIndex) => {
      const card = cardById(id);
      for (let lane = 0; lane < 3; lane++) {
        if (!canPlay(state, foe, handIndex, lane)) continue;
        let score = card.cost * 2 + (card.power || 0);
        if (card.kind === "beast") score += laneBonus(card, lane) * 3 + card.health;
        if (card.suit === foe.lastSuit) score += 2.5;
        if (card.rule === "burn") {
          const target = state.player.board[lane];
          score += target && target.hp <= card.power ? 6 : target ? 1 : 3;
        }
        if (card.rule === "mend") score += foe.life <= 10 ? 7 : -4;
        if (card.rule === "sweep") score += state.player.board.filter(Boolean).length * 3;
        if (card.rule === "grow") score += foe.board.filter(Boolean).length * 2.5;
        if (!best || score > best.score) best = { handIndex, lane, score };
      }
    });
    if (!best || best.score < 2) break;
    if (!playCard(state, "foe", best.handIndex, best.lane)) break;
  }
  resolveCombat(state, "foe");
  if (state.winner) return;
  state.turn += 1;
  state.active = "player";
  state.phase = "play";
  beginTurn(state, state.player);
  logLine(state, `— Turn ${state.turn}: your move. —`);
}
