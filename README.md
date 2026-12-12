[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tranquilnaturevista-code/prismfall-atelier/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tranquilnaturevista-code/prismfall-atelier/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

# Prismfall Atelier — a colour-chain deckbuilder

You are Wren the glassblower. The Kiln King has seized the stained-glass
atelier, and every card in your deck is a pane of coloured glass. Climb
10 floors of branching rooms — combat, elites, shops, rests and strange
events — build your deck card by card, and shatter the King with colour.

**Entry for the [make.fun bounty "Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)** ($100, 50 places, closes 2026-12-13 16:00 UTC).

## The signature mechanic: colour is the combo

Every card has a hue — **ruby ◆, teal ●, gold ▲**, plus wild **prism ✦**.

- **Same colour in a row = CHAIN.** Each link adds +2 damage and block to
  the card you play, and the chain counter and banner show it growing.
- **Break the colour at Chain ×2+ = PRISM BURST.** Switching hue fires
  4 damage per link into *every* enemy at once.
- Prism cards are wild: they keep your chain alive without breaking it.

So every turn is a sequencing puzzle: do you extend the ruby chain for one
huge hit, or break into teal early to burst the whole room and block?

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
http://localhost:8080). No network, no install, no build step.

- **Play cards:** click a card (or press 1–9); it hits the marked TARGET
  enemy — click another enemy or use ←/→ to re-mark. **E / Enter** ends turn.
- **Energy, piles, potions:** 3 energy a turn, draw/discard piles always
  visible, up to 3 potions (click to drink). **D** views your deck, **M** mutes.
- **Enemies telegraph intent** — ⚔ ATTACK 12, ▣ BLOCK, ↑ STRENGTH, ☠ POISON —
  so every turn is a readable decision. Statuses: Poison ticks, Vulnerable
  takes +50%, Weak deals −25%, Strength adds flat damage, Block absorbs.
- **The map:** 10 braided floors ending at the Kiln King (♛). Elites guard
  relics, shops sell cards/relics/potions and card removal, rests heal or
  upgrade, events trade HP/gold/cards. Rewards offer 1 of 3 cards (or skip).
- **30 cards, 8 relics, 4 potions, 10 enemy types**, seeded runs (type any
  seed on the title screen), synthesised glass-chime sound per hue, floating
  damage numbers, score and best-run saved in the browser.

## Files

- `game/index.html` — the game page (no network requests)
- `game/styles-atelier.css` — stained-glass workshop styling, fanned hand, banners
- `game/src/card-catalogue-hues-and-combos.js` — 30 cards in 3 hues + wild, relics, potions, enemies
- `game/src/combat-engine-energy-block-status.js` — run state, energy/block/status engine, chain & burst, rewards, shop, events
- `game/src/run-map-branching-rooms.js` — 10-floor braided map of combat/elite/rest/shop/event/boss rooms
- `game/src/render-cards-enemies-and-hud.js` — title, map, combat (intents, hand, piles), reward, shop, rest, deck
- `game/src/seeded-random.js` — deterministic RNG behind every seeded run
- `game/src/sound-synth-glass-chimes.js` — WebAudio bell tone per hue, no audio files
- `game/src/screenshot-scenes-staged-runs.js` — deterministic `?shot=` scenes built through the real engine
- `game/src/main-boot-input-keyboard-mouse.js` — boot, click + keyboard routing, floater timing
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `serve.ts` — serves `game/` on http://localhost:8080 for play-testing
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 4 real renders of the game's own code (cover first)
