# LANTERNFALL — Deck of the Drowned Bell

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Boyoke-Encok/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Boyoke-Encok/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

A complete roguelike deckbuilder in vanilla JavaScript. The lighthouse drowned a
hundred years ago, but its bell still tolls under the water — and something vast
is answering. You are the Keeper: climb the flooded stair, build your deck room
by room, and ring the bell yourself before the Mother of Tides wakes.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no dependencies, no network: `game/index.html` plus ES modules,
inline SVG art drawn in code, and WebAudio sound synthesized at runtime.
Everything works offline in desktop Chrome.

## The game

- **Branching map** of 13 floors: battles, elites, rests, shops, events,
  treasure, and the boss room at the top. Every seed grows a different tower;
  the same seed always grows the same one (type it on the title screen).
- **Turn-based card combat**: draw 5, gain 3 Energy, read each enemy's
  **intent** (attack / defend / buff / debuff), and answer with Block, Poison,
  Weak, Vulnerable, Strength, Thorns and Plating. Draw, discard and exhaust
  piles are all inspectable; the full deck is one click (or `D`) away.
- **34 cards** across starter/common/uncommon/rare and attack/skill/power,
  every one upgradeable at rest sites; **14 relics** with real hooks (extra
  energy, first-attack bonus, poison amplification, a fourth reward choice…);
  **6 potions** on a three-slot belt; **12 enemies** including three elites
  and the Mother of Tides; **6 choice-driven events**; a shop with card
  removal; victory and defeat screens with run stats and score.
- **Controls**: mouse (click a card, click its target) and keyboard
  (`1`–`9` play a card, `E` end turn, `D` deck, `Esc` cancel, `M` mute).
  Runs auto-save on the map and can be continued from the title screen.
- Animated damage numbers, hit shake, hurt vignette, turn banners, drifting
  embers, and a synthesized ambient pad under synthesized effects.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes
  `dossier.json` via the vendored `vendor/makefun-game.ts`.
- `game/` — the static game (`index.html`, `style.css`, `src/main.js`,
  `src/data.js`, `src/art.js`, `src/audio.js`).
- `screenshots/` — four real renders of the game (combat, map, reward, boss),
  staged through the game's own `?shot=combat|map|reward|boss&seed=7` scenes.
- `serve.ts` — tiny local static server. `shots.json` — the screenshot list.

## License

MIT — see `LICENSE`.
