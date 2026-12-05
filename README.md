# The Gravity of Ink

A browser-based 2D puzzle adventure foundation with an illuminated medieval manuscript aesthetic. The responsive main menu includes level selection, instructions, settings, and game information. The first folio opens a hand-illustrated Canvas mountain pass with a winding stone path, pause controls, an interactive plumb-bob, a working inclinometer, a weight-balance model, route navigation, cargo transportation, and gravity that turns clockwise after every five completed player actions.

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
- The state model tracks four gravity directions, their vectors, and a five-action rotation threshold. Completed load placements or moves, plumb-bob repositioning, and route passages count once; selecting controls, pointer motion, and canceled interactions do not count.
- Gravity turns clockwise from down to left, up, and right. Each turn updates the shared balance-physics vector, smoothly reorients the plumb-bob, tether, and cargo without displacing loads, and reports a temporary balance recalculation in the HUD.
- The gravity HUD shows the current direction, completed actions, and actions remaining until the next turn. Starting or restarting the playable folio resets gravity and its action count.
- The Canvas renderer draws the parchment, terrain, switchback path, platforms, decorations, and inclinometer in separate layers while preserving the scene's aspect ratio.
- A single `requestAnimationFrame` loop starts and stops with gameplay; pausing, resuming, or restarting does not create duplicate loops.
- The plumb-bob can be selected and dragged with a mouse or touch, or moved from the focused Canvas with Space/Enter and the arrow keys (Shift + arrow moves farther). Its position is confined to the playable area.
- Plumb-bob selection and movement are disabled outside active gameplay, including while paused. The HUD reports its interaction state.
- The mountain route is built from connected line and cubic-Bezier segments. Each segment carries endpoint coordinates, sampled travel points, arc length, inclination, type, neighboring segment IDs, and current availability state.
- Choose only a passage connected to the player's current junction, then travel it using the route control. A separate manuscript token follows the sampled trail geometry; completed passages and the destination update the route meter. Restart route returns the token to the start without recreating the game loop.
- The route's connected passage is the inclinometer's active measurement segment. Selecting or finishing a passage updates the needle and balance physics; plumb-bob movement still adjusts the vertical reference without selecting disconnected trail segments.
- Click or tap the highlighted connected switchback segment to select the next passage. The semicircular brass inclinometer has a -90° to +90° scale, minor and major divisions, and a smoothly moving needle.
- Segment inclination is calculated with `atan2` from its route endpoints; the plumb-bob's existing cord angle from its anchor supplies the vertical-reference correction. The resulting reading is clamped to the dial range and categorized as level, ascending, or descending.
- Dragging the existing plumb-bob changes the reference reading for the active route segment. Reset reference aligns the bob with current gravity while preserving route progress.
- A gentle descent on the upper traverse lets the instrument demonstrate descending readings alongside the level shelves and ascending switchbacks.
- Balance calculations combine the active objects' weights and positions into a center of mass, project it onto the selected route segment, then calculate a gravity-adjusted moment from the inclinometer's current reading. The plumb-bob and selected or transported cargo use the same balance model; staged and delivered loads do not affect stability.
- Stability is reported as STABLE, UNSTABLE, or CRITICAL with separate enter/recovery thresholds to reduce flicker. The HUD shows total weight, center-of-mass offset, a directional balance marker, and concise feedback while the bob moves.
- The movable plumb-bob eases toward pointer or keyboard targets through the existing animation loop. Disabling animations keeps movement immediate; pausing stops updates and resumes the pending motion with the current physics state.
- Balance thresholds and the slope-bias distance are defined near the top of `script.js` so the simplified model can be tuned without changing rendering code.
- The cargo manifest provides parchment, supply, heavy-box, and sealed-case loads with distinct weights. Loads can be selected and repositioned within the Canvas bounds; the active selection and caravan loads participate in the existing weight-distribution calculation.
- Load selected cargo to add it to the level-configured caravan, then use the existing route travel control. Aboard cargo follows the sampled connected route at fixed spacing, contributes its weight to balancing, and is delivered at the destination zone. Delivered loads are excluded from active balance calculations and remain marked on the map.
- The cargo HUD tracks staged, transported, and delivered counts, current caravan weight, selection, and each load's route progress. Restarting a route returns aboard loads to the start while preserving already delivered cargo.
- Environmental state is kept separate from rendering and includes uniquely identified marginalia, fading ink zones, and five manuscript-inspired obstacle types. Their positions, affected route passages, visibility, opacity, active state, and interaction status are updated without changing load weights or route progress.
- Fading ink uses each marking or zone's own rate and advances in the existing animation loop. It pauses with gameplay, resumes without adding a loop, and does not count as a player action.
- The pathway HUD reports safe passage, nearby obstacles, ink warnings, and blocked-route feedback. Route selection and travel both reject any obstacle-marked blocked segment and offer another connected safe passage when one exists. The current switchback is a single linear route, so its environmental obstacles remain warnings rather than closing the only playable passage.
- The Canvas draws fading marginalia, subtle ink washes, and parchment, stone, seal, ink, and wooden obstacles over the existing manuscript landscape.
- Phase 11 adds reusable circle-circle, circle-rectangle, and rectangle-rectangle collision checks, small-step movement resolution, edge clamping, and wall sliding for the plumb-bob and movable cargo. Ink remains a warning-only visual; active solid obstacles stop movement.
- Cargo staging and convoy spacing avoid overlap through the switchbacks; reaching the destination delivers the full caravan into separated platform positions. Route travel is refused if the player token or carried cargo would intersect a solid obstacle. Collision status appears briefly in the environmental HUD with an antique-gold outline on affected objects; collision correction does not count as a player action or alter load weights.
- Phase 12 arranges the route on the left and gravity/environment readouts on the right at desktop widths, then stacks panels on smaller screens. It reports game status, route sections completed and remaining, and live total/delivered/remaining/aboard load counts from the existing game state.
- A single temporary feedback message announces meaningful gameplay events, including actions, gravity shifts, balance changes, route progress, environmental warnings, collisions, and deliveries. Repeated identical feedback is suppressed and messages expire automatically; pause/resume and restart retain their existing update-loop behavior.
- Phase 13 adds the Level 1 introduction, seven-step skippable/replayable tutorial, six live objectives, and a shorter five-section beginner route with two light bundles and reduced environmental hazards.
- Phase 14 adds Level 2, The Crooked Path: an intermediate eight-section switchback with narrower passages, curved turns, three distinct cargo weights, steep-section balance gates, and warning-marked environmental hazards. It uses the same route, cargo, collision, balance, gravity, and HUD systems as Level 1.
- Phase 15 adds Level 3, Weight of Secrets: a ten-section advanced route with narrow platforms, three decorative balance seals/checkpoints, four distinct load weights, steep inclination gates, restricted manuscript obstacles, and repeated gravity adaptation. It reuses the same balance, load, route, collision, inclinometer, and five-action gravity systems.
- Level 1 requires a repositioned bundle and stable loaded caravan at the middle traverse, then requires both bundles aboard before the final ledge. Completing it unlocks Level 2. Level 2 requires all three cargo pieces repositioned and aboard, stable balance at marked sections, two gravity shifts, safe passage past each marked hazard section, and arrival at the destination.
- Level completion is saved in local storage under `gravity-of-ink-progress`. Level 1 completion unlocks Level 2, Level 2 completion unlocks Level 3, and Level 3 completion unlocks Level 4's selection card, while Level 4 gameplay remains unavailable. Replaying a level resets only its current run and preserves saved unlocks.
- Sound, music, and animation preferences are stored in local storage.
