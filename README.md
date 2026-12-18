# Lantern Market Duel 🏮🃏

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Octha86/makefun-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Octha86/makefun-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete, original card duel set in an Indonesian night market. You are the
Stall Keeper; across the table sits Baron Bara, who wants your corner of the
market. Bring him from 20 Life to 0 with 16 original cards in four suits —
🔥 Api, 🌊 Laut, 🌿 Rempah, 🪁 Angin.

![Title screen](screenshots/1-title.jpg)
![The table mid-duel](screenshots/2-battle.jpg)

## How to play

Open `game/index.html` in a desktop browser — it plays fully offline from
static files, no network requests, mouse and keyboard.

- 🏮 **Lanterns** are mana: +1 each turn (max 8), refilled every turn.
  Baron Bara opens first, so his lanterns ramp one turn ahead.
- 🃏 Click a card in your hand to play it (keys **1–8** work too).
  Allies wait a turn unless they have **Haste**; **Taunt** allies must be
  attacked first. Board limit is 4 allies per side.
- ⚔️ Click a glowing ally, then an enemy ally or Baron Bara himself.
  Allies deal their attack to each other; spells burn, heal, draw, and sweep.
- 🎚️ Three difficulties (Baron at 16/20/24 Life), a battle log, score,
  sound toggle, win and loss screens, and one-click rematch (**R**).

## Build & test

Requires Node.js 22.18+.

```sh
node main.ts   # inlines game/logic.js into game/index.html (+ out/)
node test.mjs  # rules tests + 60-game balance simulation
```

Balance check: a greedy face-rush bot beats the AI 29/60 — the duel is
winnable but never free. Game logic is pure (`game/logic.js`, no DOM) and
shared verbatim between the page and the tests.

## Layout

- `main.ts` — build entry, writes the self-contained `game/index.html`
- `game/logic.js` — cards, rules, AI (pure, testable)
- `game/template.html` — page, styles, rendering, input
- `game/index.html` — built game, plays offline from `file://`
- `screenshots/` — title, battle, win, loss (real renders)
- `test.mjs` — validation

MIT licensed. Original idea, names, art direction, and code.
