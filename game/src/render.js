// Rendering: builds the whole table as DOM so cards can flip, fan and
// snap with CSS. Every card face is drawn here — suit colour and shape,
// cost gem, power and health badges, and a small original SVG creature.

import { LANES, SUITS, cardById } from "./cards.js";
import { canPlay, effectivePower } from "./state.js";

const ART_SHAPES = {
  imp: '<circle cx="50" cy="46" r="20"/><path d="M32 34 L20 14 L42 26 Z"/><path d="M68 34 L80 14 L58 26 Z"/><circle cx="43" cy="44" r="3.4" fill="#fff"/><circle cx="57" cy="44" r="3.4" fill="#fff"/>',
  hound: '<ellipse cx="50" cy="58" rx="26" ry="15"/><circle cx="76" cy="44" r="13"/><path d="M70 34 L64 18 L80 28 Z"/><path d="M26 52 L10 38 L14 60 Z"/><rect x="36" y="68" width="7" height="16"/><rect x="58" y="68" width="7" height="16"/>',
  turtle: '<path d="M16 66 A34 26 0 0 1 84 66 Z"/><circle cx="88" cy="62" r="8"/><path d="M34 48 L50 36 L66 48 L58 62 L42 62 Z" fill="rgba(255,255,255,.45)"/>',
  phoenix: '<path d="M50 22 C58 38 58 52 50 70 C42 52 42 38 50 22 Z"/><path d="M46 44 C28 30 16 32 8 44 C22 50 34 54 46 54 Z"/><path d="M54 44 C72 30 84 32 92 44 C78 50 66 54 54 54 Z"/><path d="M42 72 L50 90 L58 72 L50 78 Z"/>',
  lance: '<path d="M50 6 L60 44 L50 38 L40 44 Z"/><rect x="47" y="40" width="6" height="40"/><path d="M34 84 L66 84 L58 94 L42 94 Z"/>',
  sprite: '<circle cx="50" cy="40" r="15"/><path d="M36 36 C18 22 8 28 6 42 C18 48 30 48 38 46 Z"/><path d="M64 36 C82 22 92 28 94 42 C82 48 70 48 62 46 Z"/><path d="M42 58 L50 84 L58 58 Z"/>',
  knight: '<path d="M34 20 L66 20 L66 52 C66 70 58 80 50 88 C42 80 34 70 34 52 Z"/><rect x="44" y="34" width="12" height="26" fill="rgba(255,255,255,.5)"/><path d="M50 6 L56 20 L44 20 Z"/>',
  serpent: '<path d="M14 78 C34 78 30 52 50 52 C70 52 66 28 84 24" fill="none" stroke-width="11" stroke-linecap="round"/><circle cx="86" cy="24" r="9"/><path d="M92 18 L104 12 L96 26 Z"/>',
  whale: '<path d="M8 56 C24 34 62 28 84 44 C92 50 92 60 84 66 C60 80 24 76 8 56 Z"/><path d="M84 46 L98 32 L96 56 L98 74 L82 62 Z"/><circle cx="30" cy="54" r="3.4" fill="#fff"/>',
  wave: '<path d="M6 66 C22 44 38 44 50 62 C62 80 80 78 94 58 L94 84 L6 84 Z"/><path d="M14 46 C28 28 44 28 54 42" fill="none" stroke-width="8" stroke-linecap="round"/>',
  scout: '<path d="M50 12 L64 44 L50 38 L36 44 Z"/><path d="M28 84 C34 60 44 50 50 44 C56 50 66 60 72 84 Z"/><circle cx="50" cy="34" r="4" fill="#fff"/>',
  bear: '<circle cx="50" cy="52" r="27"/><circle cx="28" cy="30" r="11"/><circle cx="72" cy="30" r="11"/><ellipse cx="50" cy="62" rx="13" ry="9" fill="rgba(255,255,255,.5)"/><circle cx="40" cy="46" r="3.4" fill="#fff"/><circle cx="60" cy="46" r="3.4" fill="#fff"/>',
  treant: '<path d="M42 92 L46 56 L54 56 L58 92 Z"/><circle cx="50" cy="36" r="25"/><circle cx="28" cy="48" r="14"/><circle cx="72" cy="48" r="14"/><circle cx="43" cy="38" r="3" fill="#fff"/><circle cx="57" cy="38" r="3" fill="#fff"/>',
  dart: '<path d="M18 82 L72 28 L82 18 L76 40 L40 76 Z"/><path d="M72 28 L92 8 L88 34 Z"/><circle cx="30" cy="70" r="6" fill="rgba(255,255,255,.55)"/>',
  seed: '<ellipse cx="50" cy="62" rx="17" ry="23"/><path d="M50 42 C50 26 40 16 24 14 C26 30 36 40 50 42 Z"/><path d="M50 42 C50 26 60 16 76 14 C74 30 64 40 50 42 Z"/>',
  moth: '<ellipse cx="50" cy="54" rx="9" ry="24"/><path d="M44 40 C24 18 8 24 10 44 C12 60 32 60 44 52 Z"/><path d="M56 40 C76 18 92 24 90 44 C88 60 68 60 56 52 Z"/><path d="M46 32 C40 20 32 14 24 12" fill="none" stroke-width="4" stroke-linecap="round"/><path d="M54 32 C60 20 68 14 76 12" fill="none" stroke-width="4" stroke-linecap="round"/>',
  comet: '<circle cx="66" cy="36" r="17"/><path d="M56 48 L14 88 L34 86 L28 70 L46 72 L42 56 Z"/><circle cx="60" cy="30" r="4" fill="rgba(255,255,255,.6)"/>',
  oracle: '<circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="17" fill="rgba(255,255,255,.4)"/><circle cx="50" cy="50" r="7" fill="#fff"/><path d="M50 6 L56 20 L44 20 Z"/><path d="M50 94 L56 80 L44 80 Z"/>',
  dragon: '<path d="M30 74 C26 48 42 30 64 30 L84 18 L78 38 C88 48 84 66 70 74 C54 82 36 84 30 74 Z"/><path d="M44 40 C30 22 14 18 6 26 C16 38 30 46 44 48 Z"/><circle cx="66" cy="42" r="3.6" fill="#fff"/><path d="M76 56 L88 60 L75 64 Z" fill="#fff"/>',
  fall: '<path d="M30 14 L38 34 L58 36 L42 48 L48 68 L30 56 L12 68 L18 48 L2 36 L22 34 Z" transform="translate(14,-4) scale(.9)"/><path d="M62 62 L70 84 M78 50 L88 76 M46 70 L50 90" stroke-width="5" stroke-linecap="round"/>',
};

export function creatureArt(card) {
  const suit = SUITS[card.suit];
  const shape = ART_SHAPES[card.art] || ART_SHAPES.oracle;
  return `<svg viewBox="0 0 100 100" class="card-art" aria-hidden="true">
    <defs><linearGradient id="g-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${suit.hue}"/><stop offset="1" stop-color="${suit.deep}"/>
    </linearGradient></defs>
    <rect x="2" y="2" width="96" height="96" rx="12" fill="url(#g-${card.id})"/>
    <circle cx="82" cy="16" r="22" fill="rgba(255,255,255,.16)"/>
    <g fill="rgba(10,8,20,.78)" stroke="rgba(10,8,20,.78)">${shape}</g>
    <text x="88" y="92" font-size="17" fill="rgba(255,255,255,.85)" text-anchor="middle">${suit.glyph}</text>
  </svg>`;
}

export function cardFace(card, options = {}) {
  const suit = SUITS[card.suit];
  const hp = options.hp ?? card.health;
  const power = options.power ?? card.power;
  const hurt = card.kind === "beast" && hp < card.health;
  const stats = card.kind === "beast"
    ? `<span class="badge power" title="Power">${power}</span><span class="badge health ${hurt ? "hurt" : ""}" title="Health">${hp}</span>`
    : `<span class="badge spell-badge">SPELL</span>`;
  return `<div class="card-face suit-${card.suit}" style="--suit:${suit.hue};--deep:${suit.deep};--soft:${suit.soft}">
    <div class="card-top"><span class="cost" title="Energy cost">${card.cost}</span>
      <span class="card-name">${card.name}</span><span class="suit-glyph">${suit.glyph}</span></div>
    ${creatureArt(card)}
    <div class="card-rule">${card.text}</div>
    <div class="card-stats">${stats}<span class="suit-name">${suit.glyph} ${suit.name}</span></div>
  </div>`;
}

function cardBack() {
  return `<div class="card-back"><span class="back-sigil">✦</span><span class="back-ring"></span></div>`;
}

function heroPanel(side, who) {
  const hearts = "♥".repeat(Math.max(0, Math.min(10, Math.ceil(side.life / 2))));
  return `<section class="hero hero-${who}">
    <div class="hero-portrait">${who === "foe" ? "♞" : "♜"}</div>
    <div class="hero-meta">
      <div class="hero-name">${side.name} <small>${side.title}</small></div>
      <div class="hero-life"><span class="life-num">${side.life}</span> LIFE <span class="hearts">${hearts}</span></div>
      <div class="hero-sub">Deck ${side.deck.length} · Hand ${side.hand.length}</div>
    </div>
  </section>`;
}

function energyGems(side) {
  let gems = "";
  for (let i = 0; i < 8; i++) {
    gems += `<span class="gem ${i < side.energy ? "lit" : i < side.maxEnergy ? "spent" : "dark"}">◆</span>`;
  }
  return `<div class="energy" title="Energy">${gems}<b>${side.energy}/${side.maxEnergy} energy</b></div>`;
}

function boardRow(state, who) {
  const side = state[who];
  const cells = side.board.map((beast, lane) => {
    const laneInfo = LANES[lane];
    const favoured = beast && laneInfo.suit === beast.suit;
    const inner = beast
      ? `<div class="board-card ${beast.ready ? "ready" : "spent-card"}">${cardFace(beast, { hp: beast.hp, power: effectivePower(beast, lane) })}
           ${favoured ? '<span class="lane-bonus">+1 lane</span>' : ""}</div>`
      : `<div class="empty-slot"><span>${SUITS[laneInfo.suit].glyph}</span><small>${laneInfo.name}</small></div>`;
    const targetable = who === "player" && state.selected !== null && state.phase === "play";
    return `<button class="lane lane-${laneInfo.suit} ${state.cursorLane === lane ? "cursor" : ""}"
      data-lane="${lane}" data-side="${who}" ${targetable ? "" : "tabindex='-1'"}
      aria-label="${laneInfo.name}, ${who} side">${inner}</button>`;
  }).join("");
  return `<div class="board-row board-${who}">${cells}</div>`;
}

function foeHand(state) {
  const backs = state.foe.hand.map((_, i) =>
    `<div class="hand-card foe-card" style="--tilt:${(i - (state.foe.hand.length - 1) / 2) * 5}deg">${cardBack()}</div>`).join("");
  return `<div class="foe-hand" aria-label="Opponent hand, ${state.foe.hand.length} cards">${backs}</div>`;
}

function playerHand(state) {
  const cards = state.player.hand.map((id, i) => {
    const card = cardById(id);
    const playable = state.phase === "play" && card.cost <= state.player.energy;
    const tilt = (i - (state.player.hand.length - 1) / 2) * 4;
    return `<button class="hand-card player-card ${playable ? "playable" : "dim"} ${state.selected === i ? "selected" : ""}"
      style="--tilt:${tilt}deg" data-hand="${i}" aria-label="Play ${card.name}, cost ${card.cost}">
      ${cardFace(card)}<span class="key-hint">${i + 1}</span></button>`;
  }).join("");
  return `<div class="player-hand" aria-label="Your hand">${cards}</div>`;
}

function logPanel(state) {
  const lines = state.log.slice(-6).map((line) => `<li>${line}</li>`).join("");
  return `<aside class="log-panel"><h3>Duel Log</h3><ul>${lines}</ul></aside>`;
}

export function renderTable(state) {
  const chain = state.player.lastSuit
    ? `<span class="chain-note">Chain live: next ${SUITS[state.player.lastSuit].glyph} ${SUITS[state.player.lastSuit].name} card refunds 1 ◆</span>`
    : `<span class="chain-note">Chain: play two cards of one suit, the second refunds 1 ◆</span>`;
  return `<div class="table">
    <header class="top-bar">
      <div class="brand">EMBERFALL <small>Duel of the Four Suits</small></div>
      <div class="turn-pill">Turn ${state.turn} · ${state.phase === "play" ? "Your move" : "Marrow moves…"}</div>
      <div class="score-pill">Score — You ${state.player.life} ♥ : ${state.foe.life} ♥ Marrow</div>
    </header>
    <div class="duel-grid">
      <div class="table-main">
        <div class="foe-zone">${heroPanel(state.foe, "foe")}${foeHand(state)}</div>
        ${boardRow(state, "foe")}
        <div class="lane-divider"><span>▲ Ember Lane</span><span>● Tide Lane</span><span>◆ Thorn Lane</span></div>
        ${boardRow(state, "player")}
        <div class="player-zone">
          ${heroPanel(state.player, "player")}
          <div class="controls">
            ${energyGems(state.player)}
            ${chain}
            <button id="end-turn" ${state.phase === "play" ? "" : "disabled"}>End Turn — Strike! <small>Space</small></button>
            <button id="mute" class="ghost-btn">Sound</button>
          </div>
        </div>
        ${playerHand(state)}
        <p class="hint">Click a glowing card, then a lane — or keys 1–7, ←/→ lane, Enter to play, Space to strike.</p>
      </div>
      ${logPanel(state)}
    </div>
  </div>`;
}

export function renderTitle() {
  const suits = Object.values(SUITS).map((suit) =>
    `<span class="title-suit" style="--suit:${suit.hue}">${suit.glyph} ${suit.name}</span>`).join("");
  return `<div class="screen title-screen">
    <div class="title-suits">${suits}</div>
    <h1>EMBERFALL</h1>
    <h2>Duel of the Four Suits</h2>
    <p class="tagline">Three lanes. Four suits. One rival who never blinks.<br>
    Play beasts into their favoured lane for +1 power, chain one suit to
    refund energy, and strike Marrow's 20 life down before yours falls.</p>
    <div class="title-cards">
      ${["phoenix-warden", "deep-leviathan", "elder-treant", "nova-dragon"].map((id) =>
        `<div class="title-card">${cardFace(cardById(id))}</div>`).join("")}
    </div>
    <button id="start-duel" class="big-btn">Begin the Duel</button>
    <p class="hint">Mouse or keyboard · 1–7 pick a card · ←/→ choose lane · Enter play · Space end turn</p>
  </div>`;
}

export function renderEnd(state, won) {
  const s = state.stats;
  return `<div class="screen end-screen ${won ? "win-screen" : "loss-screen"}">
    <div class="end-sigil">${won ? "✦" : "♞"}</div>
    <h1>${won ? "VICTORY" : "DEFEAT"}</h1>
    <h2>${won ? "The hearth burns on — Marrow's ashes scatter." : "Marrow takes the table. The embers dim… this time."}</h2>
    <div class="final-score">
      <span>You <b>${state.player.life} ♥</b></span><span class="vs">—</span><span>Marrow <b>${state.foe.life} ♥</b></span>
    </div>
    <div class="stat-grid">
      <div><b>${state.turn}</b><small>turns</small></div>
      <div><b>${s.played}</b><small>cards played</small></div>
      <div><b>${s.chains}</b><small>suit chains</small></div>
      <div><b>${s.biggestHit}</b><small>biggest strike</small></div>
    </div>
    <button id="again" class="big-btn">${won ? "Duel Again" : "Rise and Rematch"}</button>
  </div>`;
}
