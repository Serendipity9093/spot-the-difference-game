# spot-the-difference-game

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Serendipity9093/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Serendipity9093/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Mirror Market — Spot the Difference.** Six illustrated places, each shown twice: an original and its mirror twin with a handful of quiet changes. A roof cat slips away, a lighthouse band turns blue, a panda eats its bamboo, the aurora fades, a coconut drops, an octopus swaps its book. Tap either picture where they disagree — the marker lands on both — and clear every difference before the clock runs out.

## The six places

- **Lantern Market** — dusk in the old lane, 6 differences: a whole moon, a teal lantern, a missing cat.
- **Harbour Morning** — first light over the pier, 6 differences: gulls, sails, a repainted buoy.
- **Panda Tea Garden** — a quiet hour by the pond, 7 differences: blossom, koi, a stone lantern gone out.
- **Alpine Observatory** — aurora over the snowfield, 7 differences: a shut dome slit, a snowman's scarf.
- **Desert Oasis** — shade, dates and a patient camel, 7 differences: tent pennant, saddle blanket, rug stripe.
- **Coral Library** — the octopus is reading again, 8 differences: jellyfish, bubbles, a missing gem.

41 differences in all, every scene painted procedurally on canvas — no image files, no libraries, no network.

## How it plays

- **Tap either twin.** Markers, hints and your mirrored cursor always show on both pictures, so your eyes never lose their place.
- **The counter rules.** A big "differences left" counter with found-pips, a timer bar that turns red under 30 seconds, score and streak.
- **Mistakes sting.** A wrong tap costs 50 points and 5 seconds and breaks your streak; streaks pay bonus points, and leftover time converts to score.
- **Hints are scarce.** Four to start, one more per level cleared; a hint pulses on both pictures where something changed.
- **Keyboard too.** Arrows/WASD move a reticle, Tab switches picture, Enter marks, H hints, R restarts, M mutes. Progress and best score persist between visits.
- **Sound is synthesised** live with WebAudio — chimes that climb with your streak, a low buzz for a miss, a fanfare per picture cleared.

## Play it

Serve `game/` with any static server and open `index.html` in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Needs Node.js 22.18 or later, standard library only. It copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. The run is deterministic.

## Layout

- `main.ts` — the hand-in program
- `vendor/makefun-game.ts` — make.fun's dossier library, as the kit ships it
- `game/index.html`, `game/style.css` — the page shell
- `game/src/art.js` — drawing primitives (lanterns, pines, crates, gulls…)
- `game/src/scenes.js` — the six paired pictures and their 41 differences
- `game/src/game.js` — the rules: taps, timer, hints, streaks, grading
- `game/src/main.js` — rendering, HUD, input, overlays
- `game/src/audio.js` — synthesised sound
- `game/src/shots.js` — the screenshot scenes (`?shot=cover|harbour|observatory|win`)
- `screenshots/` — the market, the harbour, the observatory, the win screen

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
