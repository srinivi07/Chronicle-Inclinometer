# The Inclinometer

A browser-based 2D puzzle game foundation with an illuminated medieval manuscript aesthetic. This phase establishes the responsive canvas, visual shell, and extensible game-state and renderer structure; puzzle mechanics are intentionally not implemented yet.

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
- The state model reserves fields for five levels, action counts, gravity turns, and loads without implementing their mechanics.
- The animation loop uses `requestAnimationFrame`; the canvas illustration is drawn with the Canvas 2D API.
