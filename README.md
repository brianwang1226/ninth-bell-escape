# The Ninth Bell — an escape room

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/brianwang1226/ninth-bell-escape/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/brianwang1226/ninth-bell-escape/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

Entered in the make.fun [best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600).

You woke in the clockmaker's study. One room, one frame, and a door
with three locks: a four-digit keypad, four symbol dials under a
chain, and a brass keyhole. Everything you need is already in the
room — buried in the fern's soil, locked in the desk drawer, hidden
in plain sight inside the harbour painting, screwed behind the vent,
and carved inside a music-box lid.

## The chain

1. **Soil to drawer.** Something glints in the fern. A small iron key
   opens the desk drawer: a violet torch, a screwdriver, and a note.
2. **Painting to keypad.** Violet light wakes hidden ink in
   *The Ninth Bell*: four moons, each ringed with stars. Count them,
   left to right — that is the keypad code, and lock one opens.
3. **Vent to music box.** The screwdriver opens the vent and finds a
   crank. Winding the music box plays its tune and reveals four
   carved symbols, in tune order, plus a brass door key.
4. **Dials to dawn.** Set the door dials to the carving and the chain
   falls. One lock left, and the brass key was made for it.

Hints arrive when the room stalls (or press H); they cost score, and
so do wrong codes and dawdling. Escape fast for the rating of
*Master clockmaker*.

## Controls

- **Mouse** — click objects to search them; click a bag item to hold
  it, then click where it belongs; click it again to put it down
- **Tab / arrows + Enter** — move the focus ring and search
- **1–6** — hold a bag item · **H** hint · **M** mute · **R** restart
- **Keypad** — type digits, Backspace, C to clear · **Dials** — 1–4
  then arrow keys · **Esc** closes any close-up

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `index.html`.
`node main.ts` copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

## Layout

- `game/src/config.js` — palette, items, hotspots, the two codes
- `game/src/state.js` — puzzle rules: the whole chain, hints, score
- `game/src/art.js` — the room, HUD, inventory, icons and symbols
- `game/src/overlays.js` — title, keypad, dials, note, painting, win
- `game/src/audio.js` — synthesized WebAudio: bells, clunks, the tune
- `game/src/shots.js` — deterministic screenshot staging (`?shot=`)
- `game/src/main.js` — input and the frame loop that wires it together

Hand-drawn canvas art and synthesized sound; no libraries, no assets,
no network. MIT licensed.
