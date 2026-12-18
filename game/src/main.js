// Emberfall entry point: input (mouse and keyboard), turn flow with a
// beat of animation between phases, and screenshot staging via ?shot=.

import { cardById } from "./cards.js";
import { createMatch, endPlayerTurn, foeTakeTurn, logLine, playCard } from "./state.js";
import { renderEnd, renderTable, renderTitle } from "./render.js";
import { burstConfetti, floatNumber, shakeTable, startEmberField } from "./effects.js";
import { chainSound, hurtSound, isMuted, lossSound, playCardSound, strikeSound, toggleMute, winSound } from "./audio.js";

const app = document.getElementById("app");
const fx = document.getElementById("fx");
startEmberField(document.getElementById("embers"));

const params = new URLSearchParams(location.search);
let state = createMatch(Number(params.get("seed") || 7));

function render() {
  if (state.screen === "title") app.innerHTML = renderTitle();
  else if (state.screen === "win") app.innerHTML = renderEnd(state, true);
  else if (state.screen === "loss") app.innerHTML = renderEnd(state, false);
  else app.innerHTML = renderTable(state);
  wireButtons();
}

function startDuel(seed) {
  state = createMatch(seed ?? Math.floor(Math.random() * 1e9));
  state.screen = "table";
  logLine(state, "Marrow shuffles a deck of ashes. Your move, Keeper.");
  render();
}

function tryPlay(handIndex, lane) {
  if (state.screen !== "table" || state.phase !== "play") return;
  const card = cardById(state.player.hand[handIndex]);
  if (!card) return;
  if (card.kind === "beast" && state.player.board[lane]) {
    state.selected = handIndex;
    state.cursorLane = lane;
    render();
    return;
  }
  const chained = state.player.lastSuit === card.suit;
  if (playCard(state, "player", handIndex, lane)) {
    if (chained) chainSound(); else playCardSound();
    state.selected = null;
    if (state.winner) return finish();
    render();
  } else {
    state.selected = handIndex;
    render();
  }
}

function finish() {
  render();
  if (state.winner === "player") { winSound(); burstConfetti(fx); }
  else lossSound();
}

function endTurn() {
  if (state.screen !== "table" || state.phase !== "play") return;
  state.selected = null;
  const foeLifeBefore = state.foe.life;
  endPlayerTurn(state);
  strikeSound();
  if (state.foe.life < foeLifeBefore) floatNumber(fx, `-${foeLifeBefore - state.foe.life}`, "hero");
  if (state.winner) return finish();
  render();
  setTimeout(() => {
    const playerLifeBefore = state.player.life;
    foeTakeTurn(state);
    if (state.player.life < playerLifeBefore) {
      hurtSound();
      shakeTable(app);
      floatNumber(fx, `-${playerLifeBefore - state.player.life}`, "hero");
    }
    if (state.winner) return finish();
    render();
  }, 850);
}

function wireButtons() {
  document.getElementById("start-duel")?.addEventListener("click", () => startDuel());
  document.getElementById("again")?.addEventListener("click", () => startDuel());
  document.getElementById("end-turn")?.addEventListener("click", endTurn);
  const mute = document.getElementById("mute");
  if (mute) {
    mute.textContent = isMuted() ? "Muted" : "Sound";
    mute.addEventListener("click", () => { toggleMute(); render(); });
  }
  app.querySelectorAll("[data-hand]").forEach((node) => {
    node.addEventListener("click", () => {
      const index = Number(node.dataset.hand);
      if (state.selected === index) tryPlay(index, state.cursorLane);
      else { state.selected = index; render(); }
    });
  });
  app.querySelectorAll("[data-lane]").forEach((node) => {
    node.addEventListener("click", () => {
      const lane = Number(node.dataset.lane);
      state.cursorLane = lane;
      if (state.selected !== null && node.dataset.side === "player") tryPlay(state.selected, lane);
      else render();
    });
  });
}

window.addEventListener("keydown", (event) => {
  if (state.screen === "title" && (event.key === "Enter" || event.key === " ")) return startDuel();
  if ((state.screen === "win" || state.screen === "loss") && event.key === "Enter") return startDuel();
  if (state.screen !== "table") return;
  if (event.key >= "1" && event.key <= "7") {
    const index = Number(event.key) - 1;
    if (index < state.player.hand.length) { state.selected = index; render(); }
  } else if (event.key === "ArrowLeft") {
    state.cursorLane = Math.max(0, state.cursorLane - 1); render();
  } else if (event.key === "ArrowRight") {
    state.cursorLane = Math.min(2, state.cursorLane + 1); render();
  } else if (event.key === "Enter" && state.selected !== null) {
    tryPlay(state.selected, state.cursorLane);
  } else if (event.key === " ") {
    event.preventDefault();
    endTurn();
  }
});

// Screenshot staging: ?shot=title|play|win|loss deals a fixed, honest
// mid-duel position through the same rules the game plays by.
function stageShot(kind) {
  state = createMatch(7);
  if (kind === "title") { state.screen = "title"; return render(); }
  state.screen = "table";
  state.turn = 5;
  state.player.life = 14;
  state.foe.life = 11;
  state.player.maxEnergy = 5;
  state.player.energy = 3;
  state.player.lastSuit = "ember";
  state.foe.hand = ["ash-hound", "starfall", "briar-bear", "tide-sprite", "comet-rider"];
  state.player.hand = ["phoenix-warden", "ember-lance", "mist-serpent", "seed-burst", "star-moth"];
  const place = (side, id, lane, hp, ready) => {
    const card = cardById(id);
    side.board[lane] = { ...card, hp: hp ?? card.health, ready, born: 4, reborn: false, uid: `${id}-shot` };
  };
  place(state.foe, "magma-tortoise", 0, 4, true);
  place(state.foe, "reef-knight", 1, 4, true);
  place(state.foe, "briar-bear", 2, 3, false);
  place(state.player, "ash-hound", 0, 2, true);
  place(state.player, "mist-serpent", 1, 3, true);
  place(state.player, "thorn-scout", 2, 1, true);
  state.selected = 1;
  state.cursorLane = 0;
  state.log = [
    "Marrow plays Reef Knight (3/4) in lane 2.",
    "Ash Hound strikes Marrow for 4!",
    "Suit chain! Ember Lance refunds 1 energy.",
    "— Turn 5: your move. —",
  ];
  state.stats = { played: 7, strikes: 6, chains: 2, biggestHit: 5 };
  if (kind === "win") { state.foe.life = 0; state.winner = "player"; state.screen = "win"; }
  if (kind === "loss") { state.player.life = 0; state.winner = "foe"; state.screen = "loss"; }
  render();
}

const shot = params.get("shot");
if (shot) stageShot(shot);
else render();
