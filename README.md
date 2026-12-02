# The Gravity of Ink

A browser-based 2D puzzle adventure foundation with an illuminated medieval manuscript aesthetic. The responsive main menu includes level selection, instructions, settings, and game information. The first folio opens a hand-illustrated Canvas mountain pass with a winding stone path, pause controls, and an interactive plumb-bob. Advanced puzzle mechanics are intentionally not implemented yet.

## Run locally

Open `index.html` in a modern browser. No backend, build step, or package installation is required. The display typography is loaded from Google Fonts when an internet connection is available; local system serif fonts are used as fallbacks.

## Project structure

```text
.
├── index.html       # Page structure and game canvas
├── style.css        # Responsive parchment-inspired interface
├── script.js        # Game state, canvas renderer, and animation loop
├── assets/
│   ├── images/      # Future illustrations and backgrounds
│   ├── audio/       # Future sound effects and music
│   └── sprites/     # Future game sprites
└── README.md
```

## Foundation notes

- The canvas scales to its displayed size and supports high-density screens.
- Rendering is kept separate from the `GameState` model and coordinated by `Game`.
- The state model reserves fields for five levels, action counts, gravity turns, and loads without implementing their mechanics. Only the first level is available in this phase.
- The Canvas renderer draws the parchment, terrain, switchback path, platforms, decorations, and inclinometer in separate layers while preserving the scene's aspect ratio.
- A single `requestAnimationFrame` loop starts and stops with gameplay; pausing, resuming, or restarting does not create duplicate loops.
- The plumb-bob can be selected and dragged with a mouse or touch, or moved from the focused Canvas with Space/Enter and the arrow keys (Shift + arrow moves farther). Its position is confined to the playable area.
- Plumb-bob selection and movement are disabled outside active gameplay, including while paused. The HUD reports its interaction state.
- Sound, music, and animation preferences are stored in local storage.
