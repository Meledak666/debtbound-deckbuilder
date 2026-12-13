# DEBTBOUND — The Ledger Below

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Meledak666/debtbound-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Meledak666/debtbound-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You are the debt collector of the city beneath the city. Every card is a
**contract**: the strongest ones pay now and bill you later. Taking a powerful
contract adds **Debt tokens** (the red § orb beside your Energy); at the end
of every turn the collector bills **2 damage per unpaid Debt**. **Settle**
cards erase Debt for Block, damage and healing bonuses — so the whole game is
one question: how much can you borrow before the bill kills you?

## The run

- One dense act: **13 floors** of branching rooms — battles, elites (relic
  rewards), events, rests (heal or upgrade a card), a pawn-vault shop
  (buy / burn / heal), treasure vaults, and **THE LEDGER KING** at the end.
- Combat: 3 Energy, draw 5, draw/discard/exhaust piles, Block, Vulnerable,
  Weak, Strength, and enemy **intents** you can read before the hit lands.
- **32 contracts** to draft (1 of 3 after every battle), 8 debtors, 2 elites,
  1 boss, 10 passive relics, 4 events. Every run drafts a different deck.
- Pay 10 gold mid-battle to erase a Debt token when the bill gets scary.

## Controls

- **Mouse:** click a card to sign it, click an enemy to target it
- **Keys 1–9** play cards · **E** end turn · **D** view deck · **Esc** close

## Run it

Static and fully offline — no network requests, no libraries, procedural
WebAudio sound (coin clinks, paper snaps, wax-seal thumps). Play locally with
`node serve.ts`, then open http://localhost:8080 — or serve `game/` with any
static server. Hand-in program: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
(Node 22, standard library only) copies `game/` + `screenshots/` to the output
and writes `dossier.json` via the vendored make.fun library.

Source is split by job under `game/js/` — `data/cards.js` (the contract
catalogue), `data/enemies.js` (intents), `systems/combat.js` (turn engine +
Debt billing), `systems/map.js` (branching act), `systems/rewards.js`
(drafting), `systems/autopilot.js` (greedy balance simulator), `ui/render.js`
(every screen), `audio/sfx.js`.

MIT licensed. Built by @meledak (Meledak666) with Muse.
