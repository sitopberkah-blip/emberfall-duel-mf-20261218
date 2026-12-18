# Emberfall — Duel of the Four Suits

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sitopberkah-blip/emberfall-duel-mf-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sitopberkah-blip/emberfall-duel-mf-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original lane-duel card game, built for the
[make.fun best-card-game-20261218-0000](https://make.fun/bounty/best-card-game-20261218-0000)
bounty. Three lanes, four suits, one rival who never blinks: you are the
Keeper of the Hearth, and Marrow, the Ashen Rival, wants your 20 life.

## The game

- **Four suits, told apart by colour and shape** — Ember ▲ (orange),
  Tide ● (blue), Thorn ◆ (green), Star ✦ (violet). Every card shows its
  energy cost, power, health and one special rule: Swift, Guard, Rebirth,
  Thorns, Drain, Arrival draw, and spells that burn, mend, grow or sweep.
- **Three favoured lanes** — a beast standing in its suit's lane fights
  with **+1 power**, so where a card lands matters as much as when.
- **Suit chains** — play two cards of one suit in a turn and the second
  **refunds 1 energy**, so a hand is sequenced, not just spent.
- **A readable rival** — Marrow favours lane bonuses, chains suits, burns
  beasts it can kill and mends when low. Its hand, life, deck and every
  move are on the table and in the duel log.
- **Feel** — cards fan in your hand, lift when playable, snap into their
  lane; hits shake the table, damage numbers float, embers drift behind
  the felt, and every sound is synthesised live (no audio files).

## How to play

Click a glowing card, then a lane — or use the keyboard: **1–7** pick a
card, **←/→** choose a lane, **Enter** plays it, **Space** ends the turn
and your ready beasts strike. Beasts clash with the foe across their lane
(a Guard must be struck before the hero); an empty lane lets the strike
through to the hero's life. First hero to 0 life loses.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only, no build step, no network requests: `game/index.html`
plus its ES modules and stylesheet. `main.ts` hands the game in by copying
`game/` and `screenshots/` to `/output` and writing the dossier with the
kit's `vendor/makefun-game.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ahb5nxpg&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
