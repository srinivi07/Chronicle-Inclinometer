"use strict";

const GAME_CONFIG = Object.freeze({
  levelCount: 5,
  actionsPerGravityTurn: 5,
  gravityQuarterTurns: 4,
});

const GRAVITY_DIRECTIONS = Object.freeze([
  Object.freeze({ id: "down", label: "DOWN", vector: Object.freeze({ x: 0, y: 1 }) }),
  Object.freeze({ id: "left", label: "LEFT", vector: Object.freeze({ x: -1, y: 0 }) }),
  Object.freeze({ id: "up", label: "UP", vector: Object.freeze({ x: 0, y: -1 }) }),
  Object.freeze({ id: "right", label: "RIGHT", vector: Object.freeze({ x: 1, y: 0 }) }),
]);

const PATH_SEGMENT_DEFINITIONS = Object.freeze([
  {
    id: "first-ledge",
    label: "First ledge",
    type: "level",
    start: { x: 138, y: 420 },
    geometry: [{ type: "line", end: { x: 282, y: 420 } }],
  },
  {
    id: "lower-ascent",
    label: "Lower ascent",
    type: "uphill",
    start: { x: 282, y: 420 },
    geometry: [
      { type: "cubic", control1: { x: 312, y: 420 }, control2: { x: 312, y: 392 }, end: { x: 312, y: 370 } },
      { type: "line", end: { x: 312, y: 357 } },
      { type: "cubic", control1: { x: 312, y: 331 }, control2: { x: 340, y: 329 }, end: { x: 364, y: 329 } },
    ],
  },
  {
    id: "middle-traverse",
    label: "Middle traverse",
    type: "level",
    start: { x: 364, y: 329 },
    geometry: [{ type: "line", end: { x: 494, y: 329 } }],
  },
  {
    id: "crooked-rise",
    label: "Crooked rise",
    type: "uphill",
    start: { x: 494, y: 329 },
    geometry: [
      { type: "cubic", control1: { x: 529, y: 329 }, control2: { x: 524, y: 301 }, end: { x: 524, y: 281 } },
      { type: "line", end: { x: 524, y: 269 } },
      { type: "cubic", control1: { x: 524, y: 244 }, control2: { x: 552, y: 241 }, end: { x: 578, y: 241 } },
    ],
  },
  {
    id: "upper-descent",
    label: "Upper descent",
    type: "downhill",
    start: { x: 578, y: 241 },
    geometry: [
      { type: "cubic", control1: { x: 616, y: 241 }, control2: { x: 650, y: 268 }, end: { x: 696, y: 268 } },
    ],
  },
  {
    id: "summit-ascent",
    label: "Summit ascent",
    type: "uphill",
    start: { x: 696, y: 268 },
    geometry: [
      { type: "cubic", control1: { x: 728, y: 268 }, control2: { x: 724, y: 213 }, end: { x: 724, y: 194 } },
      { type: "line", end: { x: 724, y: 182 } },
      { type: "cubic", control1: { x: 724, y: 157 }, control2: { x: 752, y: 153 }, end: { x: 779, y: 153 } },
    ],
  },
  {
    id: "final-ledge",
    label: "Final ledge",
    type: "level",
    start: { x: 779, y: 153 },
    geometry: [{ type: "line", end: { x: 847, y: 153 } }],
  },
]);

const LEVEL_ONE_ROUTE_DEFINITIONS = Object.freeze([
  {
    id: "first-ledge",
    label: "First ledge",
    type: "level",
    start: { x: 138, y: 420 },
    geometry: [{ type: "line", end: { x: 280, y: 420 } }],
  },
  {
    id: "gentle-ascent",
    label: "Gentle ascent",
    type: "uphill",
    start: { x: 280, y: 420 },
    geometry: [{
      type: "cubic",
      control1: { x: 322, y: 420 },
      control2: { x: 330, y: 370 },
      end: { x: 380, y: 370 },
    }],
  },
  {
    id: "middle-traverse",
    label: "Middle traverse",
    type: "level",
    start: { x: 380, y: 370 },
    geometry: [{ type: "line", end: { x: 530, y: 370 } }],
    balanceRequired: true,
  },
  {
    id: "gentle-descent",
    label: "Gentle descent",
    type: "downhill",
    start: { x: 530, y: 370 },
    geometry: [{
      type: "cubic",
      control1: { x: 574, y: 370 },
      control2: { x: 596, y: 398 },
      end: { x: 650, y: 398 },
    }],
  },
  {
    id: "final-ledge",
    label: "Final ledge",
    type: "uphill",
    start: { x: 650, y: 398 },
    geometry: [{
      type: "cubic",
      control1: { x: 710, y: 398 },
      control2: { x: 782, y: 360 },
      end: { x: 847, y: 360 },
    }],
  },
]);

const LEVEL_TWO_ROUTE_DEFINITIONS = Object.freeze([
  {
    id: "crooked-approach",
    label: "Crooked approach",
    type: "level",
    start: { x: 138, y: 420 },
    halfWidth: 34,
    geometry: [{ type: "line", end: { x: 255, y: 420 } }],
  },
  {
    id: "broken-ascent",
    label: "Broken ascent",
    type: "uphill",
    start: { x: 255, y: 420 },
    halfWidth: 30,
    geometry: [{
      type: "cubic",
      control1: { x: 306, y: 420 },
      control2: { x: 292, y: 365 },
      end: { x: 346, y: 365 },
    }],
  },
  {
    id: "narrow-west-ledge",
    label: "Narrow west ledge",
    type: "level",
    start: { x: 346, y: 365 },
    halfWidth: 27,
    balanceRequired: true,
    geometry: [{ type: "line", end: { x: 454, y: 365 } }],
  },
  {
    id: "crooked-switchback",
    label: "Crooked switchback",
    type: "uphill",
    start: { x: 454, y: 365 },
    halfWidth: 29,
    balanceRequired: true,
    geometry: [{
      type: "cubic",
      control1: { x: 494, y: 365 },
      control2: { x: 479, y: 311 },
      end: { x: 529, y: 311 },
    }],
  },
  {
    id: "sealed-needle-pass",
    label: "Sealed needle pass",
    type: "level",
    start: { x: 529, y: 311 },
    halfWidth: 27,
    balanceRequired: true,
    geometry: [{ type: "line", end: { x: 625, y: 311 } }],
  },
  {
    id: "upper-crook",
    label: "Upper crook",
    type: "uphill",
    start: { x: 625, y: 311 },
    halfWidth: 28,
    balanceRequired: true,
    geometry: [{
      type: "cubic",
      control1: { x: 674, y: 311 },
      control2: { x: 650, y: 245 },
      end: { x: 704, y: 245 },
    }],
  },
  {
    id: "tilted-shelf",
    label: "Tilted shelf",
    type: "downhill",
    start: { x: 704, y: 245 },
    halfWidth: 31,
    geometry: [{
      type: "cubic",
      control1: { x: 744, y: 245 },
      control2: { x: 728, y: 282 },
      end: { x: 778, y: 282 },
    }],
  },
  {
    id: "final-turn",
    label: "Final turn",
    type: "uphill",
    start: { x: 778, y: 282 },
    halfWidth: 32,
    geometry: [{
      type: "cubic",
      control1: { x: 815, y: 282 },
      control2: { x: 800, y: 170 },
      end: { x: 847, y: 153 },
    }],
  },
]);

const PATH_HIT_RADIUS = 42;
const PATHWAY_HALF_WIDTH = 37;
const PATH_CURVE_SAMPLES = 16;
const COLLISION_STEP_SIZE = 5;
const ROUTE_PLAYER_COLLISION_BODY = Object.freeze({
  id: "route-player",
  collisionKind: "player",
  collisionShape: "circle",
  radius: 11,
});
const ROUTE_SPEED = 185;
const ROUTE_NODE_TOLERANCE = 0.01;
const LOAD_CARAVAN_SPACING = 60;
const LOAD_STAGING_LANE_OFFSET = 34;
const LOAD_STAGING_TRANSITION_DISTANCE = 20;
const MAX_CARAVAN_LOADS = 2;
const LOAD_DELIVERY_SPACING = 52;
const NEEDLE_TRANSITION_MS = 260;
const LEVEL_ANGLE_TOLERANCE = 5;
const BALANCE_THRESHOLDS = Object.freeze({
  stableMoment: 30,
  stableRecoveryMoment: 22,
  criticalMoment: 105,
  criticalRecoveryMoment: 82,
});
const BALANCE_SLOPE_BIAS_DISTANCE = 16;
const BALANCE_INDICATOR_RANGE = 160;
const BOB_MOVEMENT = Object.freeze({
  spring: 90,
  damping: 20,
  maxSpeed: 720,
  snapDistance: 0.3,
  snapSpeed: 3,
});
const LOAD_MOVEMENT = Object.freeze({
  spring: 110,
  damping: 22,
  maxSpeed: 620,
  snapDistance: 0.35,
  snapSpeed: 3,
});
const LOAD_DEFINITIONS = Object.freeze([
  {
    id: "parchment-bundle",
    label: "Parchment bundle",
    type: "bundle",
    weight: 0.65,
    dimensions: { width: 32, height: 24 },
    position: { x: 142, y: 454 },
  },
  {
    id: "supply-crate",
    label: "Supply crate",
    type: "crate",
    weight: 1.4,
    dimensions: { width: 36, height: 30 },
    position: { x: 184, y: 454 },
  },
  {
    id: "heavy-cargo-box",
    label: "Heavy cargo box",
    type: "heavy",
    weight: 2.7,
    dimensions: { width: 42, height: 34 },
    position: { x: 228, y: 454 },
  },
  {
    id: "sealed-manuscript-case",
    label: "Sealed manuscript case",
    type: "folio",
    weight: 1.8,
    dimensions: { width: 40, height: 26 },
    position: { x: 275, y: 454 },
  },
]);
const LEVEL_ONE_LOAD_DEFINITIONS = Object.freeze([
  {
    id: "parchment-bundle",
    label: "Parchment bundle",
    type: "bundle",
    weight: 0.55,
    dimensions: { width: 32, height: 24 },
    position: { x: 142, y: 454 },
  },
  {
    id: "small-parchment-bundle",
    label: "Small parchment bundle",
    type: "bundle",
    weight: 0.7,
    dimensions: { width: 32, height: 24 },
    position: { x: 184, y: 454 },
  },
]);

const LEVEL_TWO_LOAD_DEFINITIONS = Object.freeze([
  {
    id: "crooked-parchment-bundle",
    label: "Parchment bundle",
    type: "bundle",
    weight: 0.6,
    dimensions: { width: 32, height: 24 },
    position: { x: 139, y: 462 },
  },
  {
    id: "crooked-waycrate",
    label: "Wayfarer's crate",
    type: "crate",
    weight: 1.45,
    dimensions: { width: 36, height: 30 },
    position: { x: 184, y: 462 },
  },
  {
    id: "crooked-sealed-case",
    label: "Sealed manuscript case",
    type: "folio",
    weight: 2.35,
    dimensions: { width: 40, height: 28 },
    position: { x: 231, y: 462 },
  },
]);

const LEVEL_THREE_ROUTE_DEFINITIONS = Object.freeze([
  {
    id: "secret-approach",
    label: "Secret approach",
    type: "level",
    start: { x: 138, y: 420 },
    halfWidth: 34,
    geometry: [{ type: "line", end: { x: 238, y: 420 } }],
  },
  {
    id: "hidden-ascent",
    label: "Hidden ascent",
    type: "uphill",
    start: { x: 238, y: 420 },
    halfWidth: 30,
    geometry: [{
      type: "cubic",
      control1: { x: 278, y: 420 },
      control2: { x: 274, y: 354 },
      end: { x: 326, y: 354 },
    }],
  },
  {
    id: "cipher-ledge",
    label: "Cipher ledge",
    type: "level",
    start: { x: 326, y: 354 },
    halfWidth: 25,
    balanceRequired: true,
    geometry: [{ type: "line", end: { x: 420, y: 354 } }],
  },
  {
    id: "forgotten-switchback",
    label: "Forgotten switchback",
    type: "uphill",
    start: { x: 420, y: 354 },
    halfWidth: 27,
    geometry: [{
      type: "cubic",
      control1: { x: 454, y: 354 },
      control2: { x: 448, y: 298 },
      end: { x: 500, y: 298 },
    }],
  },
  {
    id: "sealed-narrow",
    label: "Sealed narrow",
    type: "level",
    start: { x: 500, y: 298 },
    halfWidth: 22,
    balanceRequired: true,
    geometry: [{ type: "line", end: { x: 596, y: 298 } }],
  },
  {
    id: "knowledge-descent",
    label: "Knowledge descent",
    type: "downhill",
    start: { x: 596, y: 298 },
    halfWidth: 29,
    geometry: [{
      type: "cubic",
      control1: { x: 632, y: 298 },
      control2: { x: 646, y: 348 },
      end: { x: 690, y: 348 },
    }],
  },
  {
    id: "archive-shelf",
    label: "Archive shelf",
    type: "level",
    start: { x: 690, y: 348 },
    halfWidth: 26,
    balanceRequired: true,
    geometry: [{ type: "line", end: { x: 758, y: 348 } }],
  },
  {
    id: "mountain-cipher",
    label: "Mountain cipher",
    type: "uphill",
    start: { x: 758, y: 348 },
    halfWidth: 27,
    geometry: [{
      type: "cubic",
      control1: { x: 792, y: 348 },
      control2: { x: 780, y: 270 },
      end: { x: 820, y: 270 },
    }],
  },
  {
    id: "descending-vault",
    label: "Descending vault",
    type: "downhill",
    start: { x: 820, y: 270 },
    halfWidth: 24,
    balanceRequired: true,
    geometry: [{
      type: "cubic",
      control1: { x: 855, y: 270 },
      control2: { x: 840, y: 208 },
      end: { x: 870, y: 196 },
    }],
  },
  {
    id: "final-chamber",
    label: "Final chamber",
    type: "level",
    start: { x: 870, y: 196 },
    halfWidth: 30,
    geometry: [{ type: "line", end: { x: 847, y: 196 } }],
  },
]);

const LEVEL_TWO_ENVIRONMENT_DEFINITIONS = Object.freeze({
  inkMarkings: Object.freeze([
    Object.freeze({
      id: "crooked-path-rune",
      type: "rune",
      position: Object.freeze({ x: 372, y: 321 }),
      text: "II",
      rotation: -0.15,
      opacity: 0.86,
      fadeRate: 0.014,
    }),
    Object.freeze({
      id: "crooked-path-note",
      type: "note",
      position: Object.freeze({ x: 743, y: 198 }),
      text: "CAVE",
      rotation: 0.1,
      opacity: 0.82,
      fadeRate: 0.022,
    }),
  ]),
  inkZones: Object.freeze([
    Object.freeze({
      id: "ink-zone-crooked-switchback",
      position: Object.freeze({ x: 493, y: 336 }),
      radius: 22,
      segmentId: "crooked-switchback",
      opacity: 0.78,
      fadeRate: 0.024,
    }),
    Object.freeze({
      id: "ink-zone-tilted-shelf",
      position: Object.freeze({ x: 751, y: 265 }),
      radius: 24,
      segmentId: "tilted-shelf",
      opacity: 0.82,
      fadeRate: 0.019,
    }),
  ]),
  obstacles: Object.freeze([
    Object.freeze({
      id: "level-two-fallen-fragment",
      type: "fallen-parchment",
      label: "Fallen parchment fragment",
      position: Object.freeze({ x: 313, y: 319 }),
      dimensions: Object.freeze({ width: 25, height: 17 }),
      segmentId: "broken-ascent",
      warningRadius: 62,
      solid: true,
    }),
    Object.freeze({
      id: "level-two-stone-block",
      type: "stone-block",
      label: "Narrow passage stone",
      position: Object.freeze({ x: 574, y: 356 }),
      dimensions: Object.freeze({ width: 20, height: 20 }),
      segmentId: "sealed-needle-pass",
      warningRadius: 58,
      solid: true,
    }),
    Object.freeze({
      id: "level-two-broken-seal",
      type: "broken-seal",
      label: "Broken manuscript seal",
      position: Object.freeze({ x: 674, y: 196 }),
      dimensions: Object.freeze({ width: 20, height: 20 }),
      segmentId: "upper-crook",
      warningRadius: 60,
      solid: true,
    }),
    Object.freeze({
      id: "level-two-fallen-barrier",
      type: "wooden-barrier",
      label: "Fallen path barrier",
      position: Object.freeze({ x: 829, y: 302 }),
      dimensions: Object.freeze({ width: 28, height: 9 }),
      segmentId: "final-turn",
      warningRadius: 60,
      solid: true,
    }),
  ]),
});

const LEVEL_THREE_LOAD_DEFINITIONS = Object.freeze([
  {
    id: "cipher-pouch",
    label: "Cipher parchment bundle",
    type: "bundle",
    weight: 0.5,
    dimensions: { width: 30, height: 22 },
    position: { x: 128, y: 462 },
  },
  {
    id: "archive-crate",
    label: "Archive wooden crate",
    type: "crate",
    weight: 1.75,
    dimensions: { width: 38, height: 30 },
    position: { x: 172, y: 462 },
  },
  {
    id: "sealed-knowledge-case",
    label: "Sealed knowledge case",
    type: "heavy",
    weight: 2.8,
    dimensions: { width: 44, height: 34 },
    position: { x: 222, y: 462 },
  },
  {
    id: "secret-weighted-seal",
    label: "Secret weighted seal",
    type: "ornament",
    weight: 3.25,
    dimensions: { width: 34, height: 34 },
    position: { x: 270, y: 462 },
  },
]);

const LEVEL_FOUR_ROUTE_DEFINITIONS = Object.freeze([
  { id: "rotating-approach", label: "Rotating approach", type: "level", start: { x: 138, y: 420 }, halfWidth: 34, geometry: [{ type: "line", end: { x: 230, y: 420 } }] },
  { id: "descending-orbit", label: "Descending orbit", type: "downhill", start: { x: 230, y: 420 }, halfWidth: 30, geometry: [{ type: "cubic", control1: { x: 270, y: 420 }, control2: { x: 265, y: 376 }, end: { x: 310, y: 376 } }] },
  { id: "leftward-ledger", label: "Leftward ledger", type: "level", start: { x: 310, y: 376 }, halfWidth: 24, balanceRequired: true, geometry: [{ type: "line", end: { x: 398, y: 376 } }] },
  { id: "ascending-ring", label: "Ascending ring", type: "uphill", start: { x: 398, y: 376 }, halfWidth: 27, geometry: [{ type: "cubic", control1: { x: 432, y: 376 }, control2: { x: 428, y: 318 }, end: { x: 478, y: 318 } }] },
  { id: "upward-vault", label: "Upward vault", type: "level", start: { x: 478, y: 318 }, halfWidth: 23, balanceRequired: true, geometry: [{ type: "line", end: { x: 562, y: 318 } }] },
  { id: "rightward-turn", label: "Rightward turn", type: "uphill", start: { x: 562, y: 318 }, halfWidth: 28, geometry: [{ type: "cubic", control1: { x: 602, y: 318 }, control2: { x: 594, y: 260 }, end: { x: 646, y: 260 } }] },
  { id: "rightward-shelf", label: "Rightward shelf", type: "level", start: { x: 646, y: 260 }, halfWidth: 22, balanceRequired: true, geometry: [{ type: "line", end: { x: 724, y: 260 } }] },
  { id: "downward-spire", label: "Downward spire", type: "downhill", start: { x: 724, y: 260 }, halfWidth: 29, geometry: [{ type: "cubic", control1: { x: 762, y: 260 }, control2: { x: 750, y: 206 }, end: { x: 790, y: 206 } }] },
  { id: "gravity-return", label: "Gravity return", type: "downhill", start: { x: 790, y: 206 }, halfWidth: 25, balanceRequired: true, geometry: [{ type: "cubic", control1: { x: 820, y: 206 }, control2: { x: 818, y: 156 }, end: { x: 850, y: 156 } }] },
  { id: "final-orbit", label: "Final orbit", type: "level", start: { x: 850, y: 156 }, halfWidth: 31, geometry: [{ type: "line", end: { x: 920, y: 156 } }] },
]);

const LEVEL_THREE_CHECKPOINT_DEFINITIONS = Object.freeze([
  Object.freeze({
    id: "cipher-ledger-seal",
    label: "Cipher ledger",
    segmentId: "cipher-ledge",
    position: Object.freeze({ x: 373, y: 354 }),
  }),
  Object.freeze({
    id: "sealed-archive-seal",
    label: "Sealed archive",
    segmentId: "sealed-narrow",
    position: Object.freeze({ x: 548, y: 298 }),
  }),
  Object.freeze({
    id: "hidden-vault-seal",
    label: "Hidden vault",
    segmentId: "descending-vault",
    position: Object.freeze({ x: 854, y: 238 }),
  }),
]);

const LEVEL_FOUR_LOAD_DEFINITIONS = Object.freeze([
  { id: "gravity-bundle", label: "Gravity parchment bundle", type: "bundle", weight: 0.55, dimensions: { width: 30, height: 22 }, position: { x: 128, y: 462 } },
  { id: "orbit-crate", label: "Orbit wooden crate", type: "crate", weight: 1.8, dimensions: { width: 38, height: 30 }, position: { x: 172, y: 462 } },
  { id: "rotating-manuscript", label: "Rotating manuscript case", type: "heavy", weight: 3.1, dimensions: { width: 44, height: 34 }, position: { x: 222, y: 462 } },
  { id: "fourfold-seal", label: "Fourfold weighted seal", type: "ornament", weight: 3.65, dimensions: { width: 34, height: 34 }, position: { x: 270, y: 462 } },
]);

const LEVEL_FOUR_CHECKPOINT_DEFINITIONS = Object.freeze([
  Object.freeze({ id: "left-gravity-seal", label: "Leftward measure", segmentId: "leftward-ledger", requiredDirection: "left", position: Object.freeze({ x: 354, y: 376 }) }),
  Object.freeze({ id: "up-gravity-seal", label: "Upward measure", segmentId: "upward-vault", requiredDirection: "up", position: Object.freeze({ x: 520, y: 318 }) }),
  Object.freeze({ id: "right-gravity-seal", label: "Rightward measure", segmentId: "rightward-shelf", requiredDirection: "right", position: Object.freeze({ x: 684, y: 260 }) }),
  Object.freeze({ id: "down-gravity-seal", label: "Downward measure", segmentId: "gravity-return", requiredDirection: "down", position: Object.freeze({ x: 820, y: 206 }) }),
]);

const LEVEL_THREE_ENVIRONMENT_DEFINITIONS = Object.freeze({
  inkMarkings: Object.freeze([
    Object.freeze({
      id: "secret-rune-I",
      type: "rune",
      position: Object.freeze({ x: 308, y: 318 }),
      text: "III",
      rotation: -0.08,
      opacity: 0.88,
      fadeRate: 0.012,
    }),
    Object.freeze({
      id: "secret-vault-note",
      type: "note",
      position: Object.freeze({ x: 832, y: 332 }),
      text: "SECRET",
      rotation: 0.12,
      opacity: 0.82,
      fadeRate: 0.018,
    }),
  ]),
  inkZones: Object.freeze([
    Object.freeze({
      id: "ink-zone-cipher",
      position: Object.freeze({ x: 382, y: 354 }),
      radius: 21,
      segmentId: "cipher-ledge",
      opacity: 0.76,
      fadeRate: 0.022,
    }),
    Object.freeze({
      id: "ink-zone-vault",
      position: Object.freeze({ x: 862, y: 220 }),
      radius: 24,
      segmentId: "descending-vault",
      opacity: 0.84,
      fadeRate: 0.016,
    }),
  ]),
  obstacles: Object.freeze([
    Object.freeze({
      id: "secret-fallen-fragments",
      type: "fallen-parchment",
      label: "Fallen manuscript fragments",
      position: Object.freeze({ x: 291, y: 330 }),
      dimensions: Object.freeze({ width: 26, height: 17 }),
      segmentId: "hidden-ascent",
      warningRadius: 58,
      solid: false,
    }),
    Object.freeze({
      id: "secret-narrow-stone",
      type: "stone-block",
      label: "Narrow stone passage",
      position: Object.freeze({ x: 520, y: 220 }),
      dimensions: Object.freeze({ width: 18, height: 24 }),
      segmentId: "sealed-narrow",
      warningRadius: 60,
      solid: true,
    }),
    Object.freeze({
      id: "secret-broken-seal",
      type: "broken-seal",
      label: "Broken archive seal",
      position: Object.freeze({ x: 714, y: 290 }),
      dimensions: Object.freeze({ width: 22, height: 22 }),
      segmentId: "archive-shelf",
      warningRadius: 58,
      solid: true,
    }),
    Object.freeze({
      id: "secret-decorative-barrier",
      type: "wooden-barrier",
      label: "Decorative vault barrier",
      position: Object.freeze({ x: 884, y: 130 }),
      dimensions: Object.freeze({ width: 30, height: 10 }),
      segmentId: "final-chamber",
      warningRadius: 62,
      solid: true,
    }),
  ]),
});

const LEVEL_FOUR_ENVIRONMENT_DEFINITIONS = Object.freeze({
  inkMarkings: Object.freeze([
    Object.freeze({ id: "turning-rune-left", type: "rune", position: Object.freeze({ x: 346, y: 330 }), text: "LEFT", rotation: -0.12, opacity: 0.88, fadeRate: 0.014 }),
    Object.freeze({ id: "turning-rune-up", type: "rune", position: Object.freeze({ x: 522, y: 270 }), text: "UP", rotation: 0.08, opacity: 0.86, fadeRate: 0.014 }),
    Object.freeze({ id: "turning-rune-right", type: "note", position: Object.freeze({ x: 705, y: 218 }), text: "RIGHT", rotation: -0.08, opacity: 0.82, fadeRate: 0.018 }),
  ]),
  inkZones: Object.freeze([
    Object.freeze({ id: "ink-zone-left-orbit", position: Object.freeze({ x: 354, y: 376 }), radius: 20, segmentId: "leftward-ledger", opacity: 0.78, fadeRate: 0.02 }),
    Object.freeze({ id: "ink-zone-right-orbit", position: Object.freeze({ x: 684, y: 260 }), radius: 22, segmentId: "rightward-shelf", opacity: 0.82, fadeRate: 0.018 }),
  ]),
  obstacles: Object.freeze([
    Object.freeze({ id: "turning-fallen-seal", type: "fallen-parchment", label: "Fallen rotating seal", position: Object.freeze({ x: 266, y: 350 }), dimensions: Object.freeze({ width: 26, height: 18 }), segmentId: "descending-orbit", warningRadius: 58, solid: false }),
    Object.freeze({ id: "turning-narrow-stone", type: "stone-block", label: "Narrow gravity platform", position: Object.freeze({ x: 590, y: 318 }), dimensions: Object.freeze({ width: 18, height: 24 }), segmentId: "upward-vault", warningRadius: 60, solid: true }),
    Object.freeze({ id: "turning-suspended-bridge", type: "wooden-barrier", label: "Suspended parchment bridge", position: Object.freeze({ x: 755, y: 260 }), dimensions: Object.freeze({ width: 32, height: 10 }), segmentId: "rightward-shelf", warningRadius: 62, solid: true }),
    Object.freeze({ id: "turning-broken-seal", type: "broken-seal", label: "Broken rotating seal", position: Object.freeze({ x: 858, y: 156 }), dimensions: Object.freeze({ width: 22, height: 22 }), segmentId: "final-orbit", warningRadius: 58, solid: true }),
  ]),
});

const INK_MARKING_DEFINITIONS = Object.freeze([
  {
    id: "marginal-note-memento",
    type: "note",
    position: { x: 103, y: 318 },
    text: "memento",
    rotation: -0.12,
    opacity: 0.86,
    fadeRate: 0.012,
  },
  {
    id: "flourish-middle-shelf",
    type: "flourish",
    position: { x: 398, y: 278 },
    rotation: 0.18,
    opacity: 0.94,
    fadeRate: 0.026,
  },
  {
    id: "rune-summit-seal",
    type: "rune",
    position: { x: 835, y: 215 },
    rotation: -0.2,
    opacity: 0.9,
    fadeRate: 0.008,
  },
  {
    id: "scribe-note-vigil",
    type: "note",
    position: { x: 558, y: 375 },
    text: "VIGIL",
    rotation: 0.08,
    opacity: 0.82,
    fadeRate: 0.034,
  },
]);

const INK_ZONE_DEFINITIONS = Object.freeze([
  {
    id: "ink-zone-first-ledge",
    position: { x: 244, y: 420 },
    radius: 27,
    segmentId: "first-ledge",
    opacity: 0.82,
    fadeRate: 0.018,
  },
  {
    id: "ink-zone-middle-traverse",
    position: { x: 430, y: 329 },
    radius: 25,
    segmentId: "middle-traverse",
    opacity: 0.94,
    fadeRate: 0.029,
  },
  {
    id: "ink-zone-upper-descent",
    position: { x: 642, y: 255 },
    radius: 29,
    segmentId: "upper-descent",
    opacity: 0.9,
    fadeRate: 0.012,
  },
]);

const ENVIRONMENTAL_OBSTACLE_DEFINITIONS = Object.freeze([
  {
    id: "fallen-parchment-lower-ascent",
    type: "fallen-parchment",
    label: "Fallen parchment",
    position: { x: 330, y: 463 },
    dimensions: { width: 30, height: 20 },
    segmentId: "lower-ascent",
    warningRadius: 56,
    solid: true,
  },
  {
    id: "stone-block-middle-traverse",
    type: "stone-block",
    label: "Stone block",
    position: { x: 438, y: 368 },
    dimensions: { width: 22, height: 19 },
    segmentId: "middle-traverse",
    warningRadius: 58,
    solid: true,
  },
  {
    id: "broken-seal-upper-descent",
    type: "broken-seal",
    label: "Broken manuscript seal",
    position: { x: 636, y: 303 },
    dimensions: { width: 21, height: 21 },
    segmentId: "upper-descent",
    warningRadius: 58,
    solid: true,
  },
  {
    id: "ink-stain-crooked-rise",
    type: "ink-stain",
    label: "Ink-stained pathway",
    position: { x: 525, y: 282 },
    dimensions: { width: 31, height: 17 },
    segmentId: "crooked-rise",
    warningRadius: 60,
    solid: false,
  },
  {
    id: "wooden-barrier-summit-ascent",
    type: "wooden-barrier",
    label: "Ancient wooden barrier",
    position: { x: 780, y: 225 },
    dimensions: { width: 35, height: 10 },
    segmentId: "summit-ascent",
    warningRadius: 62,
    solid: true,
  },
]);

const LEVEL_ONE_ENVIRONMENT_DEFINITIONS = Object.freeze({
  inkMarkings: Object.freeze(INK_MARKING_DEFINITIONS.slice(0, 2)),
  inkZones: Object.freeze([
    Object.freeze({
      id: "ink-zone-first-ledge",
      position: Object.freeze({ x: 235, y: 420 }),
      radius: 22,
      segmentId: "first-ledge",
      opacity: 0.72,
      fadeRate: 0.028,
    }),
  ]),
  obstacles: Object.freeze([
    Object.freeze({
      id: "level-one-fallen-parchment",
      type: "fallen-parchment",
      label: "Loose parchment",
      position: Object.freeze({ x: 450, y: 405 }),
      dimensions: Object.freeze({ width: 24, height: 15 }),
      segmentId: "middle-traverse",
      warningRadius: 46,
      solid: false,
    }),
  ]),
});

const LEVEL_ONE_CONFIG = Object.freeze({
  number: "01",
  title: "The First Balance",
  difficulty: "Beginner",
  description: "Every journey begins with balance. Guide the ancient weights safely across the manuscript path.",
  routeDefinitions: LEVEL_ONE_ROUTE_DEFINITIONS,
  loadDefinitions: LEVEL_ONE_LOAD_DEFINITIONS,
  environmentDefinitions: LEVEL_ONE_ENVIRONMENT_DEFINITIONS,
  requiredDeliveryCount: LEVEL_ONE_LOAD_DEFINITIONS.length,
  finalSegmentId: "final-ledge",
  maxCaravanLoads: MAX_CARAVAN_LOADS,
});

const LEVEL_TWO_CONFIG = Object.freeze({
  number: "02",
  title: "The Crooked Path",
  difficulty: "Intermediate",
  description: "Beyond the first balance lies a crooked trail. Every turn tests your patience, precision and control.",
  routeDefinitions: LEVEL_TWO_ROUTE_DEFINITIONS,
  loadDefinitions: LEVEL_TWO_LOAD_DEFINITIONS,
  environmentDefinitions: LEVEL_TWO_ENVIRONMENT_DEFINITIONS,
  requiredDeliveryCount: LEVEL_TWO_LOAD_DEFINITIONS.length,
  maxCaravanLoads: LEVEL_TWO_LOAD_DEFINITIONS.length,
  finalSegmentId: "final-turn",
});

const LEVEL_THREE_CONFIG = Object.freeze({
  number: "03",
  title: "Weight of Secrets",
  difficulty: "Advanced",
  description: "Every weight carries a secret. Discover the right balance to unlock the path through the forgotten manuscript.",
  routeDefinitions: LEVEL_THREE_ROUTE_DEFINITIONS,
  loadDefinitions: LEVEL_THREE_LOAD_DEFINITIONS,
  environmentDefinitions: LEVEL_THREE_ENVIRONMENT_DEFINITIONS,
  checkpointDefinitions: LEVEL_THREE_CHECKPOINT_DEFINITIONS,
  requiredDeliveryCount: LEVEL_THREE_LOAD_DEFINITIONS.length,
  maxCaravanLoads: LEVEL_THREE_LOAD_DEFINITIONS.length,
  finalSegmentId: "final-chamber",
});

const LEVEL_FOUR_CONFIG = Object.freeze({
  number: "04",
  title: "Turning Gravity",
  difficulty: "Expert",
  description: "When the world turns, balance must follow. Master every direction of gravity to uncover the path hidden within the ancient manuscript.",
  routeDefinitions: LEVEL_FOUR_ROUTE_DEFINITIONS,
  loadDefinitions: LEVEL_FOUR_LOAD_DEFINITIONS,
  environmentDefinitions: LEVEL_FOUR_ENVIRONMENT_DEFINITIONS,
  checkpointDefinitions: LEVEL_FOUR_CHECKPOINT_DEFINITIONS,
  requiredDeliveryCount: LEVEL_FOUR_LOAD_DEFINITIONS.length,
  maxCaravanLoads: LEVEL_FOUR_LOAD_DEFINITIONS.length,
  finalSegmentId: "final-orbit",
});

const PLAYABLE_LEVEL_CONFIGS = Object.freeze([
  LEVEL_ONE_CONFIG,
  LEVEL_TWO_CONFIG,
  LEVEL_THREE_CONFIG,
  LEVEL_FOUR_CONFIG,
]);

const LEVEL_ONE_TUTORIAL_STEPS = Object.freeze([
  Object.freeze({
    title: "Meet the plumb-bob",
    text: "The bob follows gravity. Its position gives the inclinometer a steady vertical reference.",
    selectors: [".plumb-bob-hud"],
  }),
  Object.freeze({
    title: "Reposition the bob",
    text: "Drag the bob inside the canvas, or focus it and use Space with the arrow keys to move it.",
    selectors: [".plumb-bob-hud", "#game-canvas"],
  }),
  Object.freeze({
    title: "Read the inclinometer",
    text: "The angle and needle show the selected path's incline. Choose a connected passage to read it.",
    selectors: [".measurement-readout", ".route-hud"],
  }),
  Object.freeze({
    title: "Move a bundle",
    text: "Select a parchment bundle, drag it to reposition, then choose Load selected to add it to the caravan.",
    selectors: [".load-hud"],
  }),
  Object.freeze({
    title: "Find a steady balance",
    text: "Watch the balance meter. Shift the bob or bundle until the status returns to STABLE before the middle traverse.",
    selectors: [".balance-hud"],
  }),
  Object.freeze({
    title: "Follow the switchback",
    text: "Travel only along the highlighted connected passage. The route tracker counts each completed section.",
    selectors: [".route-hud"],
  }),
  Object.freeze({
    title: "Expect gravity to turn",
    text: "Every five completed actions, gravity turns clockwise. Watch the arrow and reposition the bob when it shifts.",
    selectors: [".gravity-hud"],
  }),
]);

const LEVEL_ONE_OBJECTIVE_DEFINITIONS = Object.freeze([
  Object.freeze({ id: "tutorial", label: "Complete the tutorial" }),
  Object.freeze({ id: "reposition", label: "Reposition a parchment bundle" }),
  Object.freeze({ id: "balance", label: "Stabilize the loaded caravan" }),
  Object.freeze({ id: "route", label: "Navigate the switchback" }),
  Object.freeze({ id: "destination", label: "Reach the destination" }),
  Object.freeze({ id: "deliveries", label: "Deliver both bundles" }),
]);

const LEVEL_TWO_OBJECTIVE_DEFINITIONS = Object.freeze([
  Object.freeze({ id: "route", label: "Navigate the complete crooked pathway" }),
  Object.freeze({ id: "reposition", label: "Reposition the required cargo" }),
  Object.freeze({ id: "balance", label: "Balance the load on steep sections" }),
  Object.freeze({ id: "gravity", label: "Adapt to two gravity changes" }),
  Object.freeze({ id: "obstacles", label: "Pass each hazard-marked section safely" }),
  Object.freeze({ id: "deliveries", label: "Deliver all three loads" }),
  Object.freeze({ id: "destination", label: "Reach the final destination" }),
]);

const LEVEL_THREE_OBJECTIVE_DEFINITIONS = Object.freeze([
  Object.freeze({ id: "route", label: "Complete the advanced route" }),
  Object.freeze({ id: "distribution", label: "Strategically reposition the required loads" }),
  Object.freeze({ id: "checkpoints", label: "Complete all three balance checkpoints" }),
  Object.freeze({ id: "gravity", label: "Adapt to at least three gravity changes" }),
  Object.freeze({ id: "obstacles", label: "Navigate the environmental hazards" }),
  Object.freeze({ id: "deliveries", label: "Deliver all four loads" }),
  Object.freeze({ id: "destination", label: "Reach the hidden chamber" }),
]);

const LEVEL_FOUR_OBJECTIVE_DEFINITIONS = Object.freeze([
  Object.freeze({ id: "route", label: "Complete the advanced switchback route" }),
  Object.freeze({ id: "directions", label: "Experience all four gravity directions" }),
  Object.freeze({ id: "checkpoints", label: "Complete all four gravity checkpoints" }),
  Object.freeze({ id: "reposition", label: "Reposition the four gravity loads" }),
  Object.freeze({ id: "balance", label: "Restore balance after gravity shifts" }),
  Object.freeze({ id: "obstacles", label: "Navigate the gravity obstacles" }),
  Object.freeze({ id: "deliveries", label: "Deliver all four loads" }),
  Object.freeze({ id: "destination", label: "Reach the final orbit" }),
]);

const INK_VISIBILITY_THRESHOLD = 0.04;
const INK_WARNING_THRESHOLD = 0.12;

function clampValue(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function createInkMarkings(definitions = INK_MARKING_DEFINITIONS) {
  return definitions.map((definition) => ({
    ...definition,
    position: { ...definition.position },
    visible: true,
    active: true,
  }));
}

function createInkZones(definitions = INK_ZONE_DEFINITIONS) {
  return definitions.map((definition) => ({
    ...definition,
    position: { ...definition.position },
    visible: true,
    active: true,
    interactionStatus: "idle",
  }));
}

function createEnvironmentalObstacles(definitions = ENVIRONMENTAL_OBSTACLE_DEFINITIONS) {
  return definitions.map((definition) => ({
    ...definition,
    position: { ...definition.position },
    dimensions: { ...definition.dimensions },
    collisionKind: "obstacle",
    active: true,
    blocksRoute: false,
    solid: definition.solid !== false,
    interactionStatus: "idle",
  }));
}

function createEnvironmentalState(definitions = {}) {
  return {
    inkMarkings: createInkMarkings(definitions.inkMarkings),
    inkZones: createInkZones(definitions.inkZones),
    obstacles: createEnvironmentalObstacles(definitions.obstacles),
    status: "safe",
    headline: "SAFE PATHWAY",
    message: "Safe Passage Available.",
    blockedSegmentSignature: "",
  };
}

function updateInkOpacity(environmental, deltaTime) {
  if (deltaTime <= 0) return;

  for (const marking of environmental.inkMarkings) {
    if (!marking.active || marking.fadeRate <= 0) continue;
    marking.opacity = clampValue(marking.opacity - marking.fadeRate * deltaTime, 0, 1);
    if (marking.opacity <= INK_VISIBILITY_THRESHOLD) {
      marking.opacity = 0;
      marking.visible = false;
      marking.active = false;
    }
  }

  for (const zone of environmental.inkZones) {
    if (!zone.active || zone.fadeRate <= 0) continue;
    zone.opacity = clampValue(zone.opacity - zone.fadeRate * deltaTime, 0, 1);
    if (zone.opacity <= INK_VISIBILITY_THRESHOLD) {
      zone.opacity = 0;
      zone.visible = false;
      zone.active = false;
    }
  }
}

function isRouteSegmentBlocked(environmental, segmentId, segment = null) {
  const explicitlyBlocked = environmental.obstacles.some((obstacle) =>
    obstacle.active && obstacle.blocksRoute && obstacle.segmentId === segmentId
  );
  return explicitlyBlocked
    || Boolean(segment && detectSegmentObstacleCollision(segment, ROUTE_PLAYER_COLLISION_BODY, environmental.obstacles));
}

function getBlockedRouteSegmentIds(environmental) {
  return new Set(
    environmental.obstacles
      .filter((obstacle) => obstacle.active && obstacle.blocksRoute)
      .map((obstacle) => obstacle.segmentId)
  );
}

function getTraversableRouteSegments(route, environmental) {
  return getAvailableRouteSegments(route).filter(
    (segment) => !isRouteSegmentBlocked(environmental, segment.id, segment)
  );
}

function isPositionNear(first, second, radius) {
  return Math.hypot(first.x - second.x, first.y - second.y) <= radius;
}

function updateEnvironmentalInteractions(environmental, route, loads, plumbBob) {
  const activeSegmentId = route.activeSegmentId || route.selectedSegmentId;
  const objectPositions = [
    route.playerPosition,
    plumbBob.position,
    ...loads.filter((load) => load.active && load.status !== "delivered").map((load) => load.position),
  ];

  for (const obstacle of environmental.obstacles) {
    if (!obstacle.active) {
      obstacle.interactionStatus = "inactive";
      continue;
    }
    const approaching = obstacle.segmentId === activeSegmentId
      || objectPositions.some((position) =>
        isPositionNear(position, obstacle.position, obstacle.warningRadius)
      );
    obstacle.interactionStatus = obstacle.blocksRoute && approaching
      ? "blocked"
      : approaching ? "nearby" : "idle";
  }

  for (const zone of environmental.inkZones) {
    if (!zone.active || zone.opacity < INK_WARNING_THRESHOLD) {
      zone.interactionStatus = "faded";
      continue;
    }
    const approaching = zone.segmentId === activeSegmentId
      || objectPositions.some((position) => isPositionNear(position, zone.position, zone.radius + 22));
    zone.interactionStatus = approaching ? "nearby" : "idle";
  }
}

function getEnvironmentalFeedback(state) {
  const { route, environmental } = state;
  const currentSegmentId = route.activeSegmentId || route.selectedSegmentId;
  const nearbyObstacle = environmental.obstacles.find((obstacle) =>
    obstacle.active
    && obstacle.interactionStatus === "nearby"
  );
  const nearbyInk = environmental.inkZones.find((zone) =>
    zone.active
    && zone.opacity >= INK_WARNING_THRESHOLD
    && zone.interactionStatus === "nearby"
  );
  const currentSegment = route.segments.find((segment) => segment.id === currentSegmentId);
  const blocked = currentSegmentId && (
    isRouteSegmentBlocked(environmental, currentSegmentId, currentSegment)
    || environmental.obstacles.some((obstacle) =>
      obstacle.active
      && obstacle.blocksRoute
      && obstacle.interactionStatus === "blocked"
    )
  );
  const safeAvailable = getTraversableRouteSegments(route, environmental).length > 0;

  if (blocked) {
    const messages = ["Route Section Blocked."];
    if (nearbyInk) messages.push("Fading Ink Ahead!");
    if (safeAvailable) messages.push("Safe Passage Available.");
    return {
      status: "blocked",
      headline: "ROUTE BLOCKED",
      message: messages.join(" "),
    };
  }

  if (nearbyObstacle && nearbyInk) {
    const segment = route.segments.find((candidate) => candidate.id === nearbyInk.segmentId);
    return {
      status: "obstacle",
      headline: "INK & OBSTACLE AHEAD",
      message: `Fading Ink Ahead! · Obstacle on Pathway · ${nearbyObstacle.label} · ${segment?.label ?? "Manuscript path"}.`,
    };
  }

  if (nearbyObstacle) {
    return {
      status: "obstacle",
      headline: "OBSTACLE AHEAD",
      message: `Obstacle on Pathway · ${nearbyObstacle.label}.`,
    };
  }

  if (nearbyInk) {
    const segment = route.segments.find((candidate) => candidate.id === nearbyInk.segmentId);
    return {
      status: "ink",
      headline: "INK ZONE AHEAD",
      message: `Fading Ink Ahead! · ${segment?.label ?? "Manuscript path"}.`,
    };
  }

  return {
    status: "safe",
    headline: "SAFE PATHWAY",
    message: route.completed ? "Destination reached." : "Safe Passage Available.",
  };
}

function createCollisionState() {
  return {
    activeByObject: new Map(),
    highlightedUntil: new Map(),
    feedback: "",
    feedbackUntil: 0,
  };
}

function createCollisionBoundary(object, position = object.position) {
  const shape = object.collisionShape
    ?? (Number.isFinite(object.radius) ? "circle" : "rectangle");
  return {
    id: object.id,
    collisionKind: object.collisionKind ?? "object",
    shape,
    x: position.x,
    y: position.y,
    radius: shape === "circle" ? object.radius : 0,
    width: shape === "rectangle" ? object.dimensions.width : 0,
    height: shape === "rectangle" ? object.dimensions.height : 0,
  };
}

function detectRectangularIntersection(first, second) {
  const overlapX = (first.width + second.width) / 2 - Math.abs(first.x - second.x);
  const overlapY = (first.height + second.height) / 2 - Math.abs(first.y - second.y);
  if (overlapX <= 0 || overlapY <= 0) return null;

  return {
    penetration: Math.min(overlapX, overlapY),
    normal: overlapX < overlapY
      ? { x: first.x < second.x ? -1 : 1, y: 0 }
      : { x: 0, y: first.y < second.y ? -1 : 1 },
  };
}

function detectCircularIntersection(first, second) {
  const deltaX = first.x - second.x;
  const deltaY = first.y - second.y;
  const distance = Math.hypot(deltaX, deltaY);
  const penetration = first.radius + second.radius - distance;
  if (penetration <= 0) return null;

  return {
    penetration,
    normal: distance > 0
      ? { x: deltaX / distance, y: deltaY / distance }
      : { x: 1, y: 0 },
  };
}

function detectCircleRectangleIntersection(circle, rectangle) {
  const halfWidth = rectangle.width / 2;
  const halfHeight = rectangle.height / 2;
  const closestX = clampValue(circle.x, rectangle.x - halfWidth, rectangle.x + halfWidth);
  const closestY = clampValue(circle.y, rectangle.y - halfHeight, rectangle.y + halfHeight);
  const deltaX = circle.x - closestX;
  const deltaY = circle.y - closestY;
  const distance = Math.hypot(deltaX, deltaY);

  if (distance > 0) {
    const penetration = circle.radius - distance;
    if (penetration <= 0) return null;
    return {
      penetration,
      normal: { x: deltaX / distance, y: deltaY / distance },
    };
  }

  const escapeOptions = [
    { distance: circle.x - (rectangle.x - halfWidth), normal: { x: -1, y: 0 } },
    { distance: rectangle.x + halfWidth - circle.x, normal: { x: 1, y: 0 } },
    { distance: circle.y - (rectangle.y - halfHeight), normal: { x: 0, y: -1 } },
    { distance: rectangle.y + halfHeight - circle.y, normal: { x: 0, y: 1 } },
  ];
  const escape = escapeOptions.reduce((nearest, option) =>
    option.distance < nearest.distance ? option : nearest
  );
  return {
    penetration: circle.radius + escape.distance,
    normal: escape.normal,
  };
}

function detectObjectCollision(first, second) {
  let intersection;
  if (first.shape === "circle" && second.shape === "circle") {
    intersection = detectCircularIntersection(first, second);
  } else if (first.shape === "circle" && second.shape === "rectangle") {
    intersection = detectCircleRectangleIntersection(first, second);
  } else if (first.shape === "rectangle" && second.shape === "circle") {
    intersection = detectCircleRectangleIntersection(second, first);
    if (intersection) {
      intersection.normal = { x: -intersection.normal.x, y: -intersection.normal.y };
    }
  } else {
    intersection = detectRectangularIntersection(first, second);
  }

  if (!intersection) return null;
  return {
    firstObjectId: first.id,
    secondObjectId: second.id,
    objectIds: [first.id, second.id],
    kind: second.collisionKind,
    penetration: intersection.penetration,
    normal: intersection.normal,
  };
}

function detectSegmentObstacleCollision(segment, object, obstacles) {
  for (const point of segment.points) {
    const movingBoundary = createCollisionBoundary(object, point);
    for (const obstacle of obstacles) {
      if (!obstacle.active || !obstacle.solid) continue;
      const collision = detectObjectCollision(
        movingBoundary,
        createCollisionBoundary(obstacle)
      );
      if (collision) {
        return {
          ...collision,
          kind: "obstacle",
          otherObjectId: obstacle.id,
          segmentId: segment.id,
        };
      }
    }
  }
  return null;
}

function detectPlayableBoundaryCollision(object, position, bounds) {
  const boundary = createCollisionBoundary(object, position);
  const extentX = boundary.shape === "circle" ? boundary.radius : boundary.width / 2;
  const extentY = boundary.shape === "circle" ? boundary.radius : boundary.height / 2;
  const sides = [];
  if (position.x - extentX < bounds.left) sides.push("left");
  if (position.x + extentX > bounds.right) sides.push("right");
  if (position.y - extentY < bounds.top) sides.push("top");
  if (position.y + extentY > bounds.bottom) sides.push("bottom");
  if (sides.length === 0) return null;

  return {
    firstObjectId: object.id,
    secondObjectId: "playable-boundary",
    objectIds: [object.id, "playable-boundary"],
    kind: "boundary",
    sides,
    penetration: Math.max(
      bounds.left - (position.x - extentX),
      position.x + extentX - bounds.right,
      bounds.top - (position.y - extentY),
      position.y + extentY - bounds.bottom,
      0
    ),
    normal: { x: 0, y: 0 },
  };
}

function detectPathwayBoundaryCollision(object, position, segments) {
  const nearest = findNearestPathSegment(position, segments);
  if (!nearest.point) return null;
  const boundary = createCollisionBoundary(object, position);
  const supportRadius = boundary.shape === "circle"
    ? boundary.radius
    : Math.hypot(boundary.width / 2, boundary.height / 2);
  const clearance = (segments[nearest.index]?.halfWidth ?? PATHWAY_HALF_WIDTH) - supportRadius;
  const penetration = nearest.distance - clearance;
  if (penetration <= 0) return null;

  return {
    firstObjectId: object.id,
    secondObjectId: "pathway-boundary",
    objectIds: [object.id, "pathway-boundary"],
    kind: "pathway",
    penetration,
    normal: {
      x: nearest.distance > 0 ? (nearest.point.x - position.x) / nearest.distance : 0,
      y: nearest.distance > 0 ? (nearest.point.y - position.y) / nearest.distance : 0,
    },
  };
}

function getCollisionPartners(state, movingObject) {
  const objects = [state.plumbBob, ...state.loads]
    .filter((object) => object.id !== movingObject.id && object.visible !== false);
  const obstacles = state.environmental.obstacles
    .filter((obstacle) => obstacle.active && obstacle.solid);
  return [...objects, ...obstacles];
}

function resolveCollisionMovement(state, object, from, desired, pathSegments = null) {
  const bounds = state.environment.playableBounds;
  const boundary = createCollisionBoundary(object);
  const minimumX = bounds.left + (boundary.shape === "circle" ? boundary.radius : boundary.width / 2);
  const maximumX = bounds.right - (boundary.shape === "circle" ? boundary.radius : boundary.width / 2);
  const minimumY = bounds.top + (boundary.shape === "circle" ? boundary.radius : boundary.height / 2);
  const maximumY = bounds.bottom - (boundary.shape === "circle" ? boundary.radius : boundary.height / 2);
  const clampToWorld = (position) => ({
    x: clampValue(position.x, minimumX, maximumX),
    y: clampValue(position.y, minimumY, maximumY),
  });
  const resolved = clampToWorld(from);
  const target = clampToWorld(desired);
  const collisions = [];
  const boundaryHit = detectPlayableBoundaryCollision(object, desired, bounds);
  if (boundaryHit) collisions.push(boundaryHit);
  const partners = getCollisionPartners(state, object);

  const getBlockingCollisions = (position) => {
    const movingBoundary = createCollisionBoundary(object, position);
    const hits = [];
    for (const partner of partners) {
      const partnerBoundary = createCollisionBoundary(partner);
      const hit = detectObjectCollision(movingBoundary, partnerBoundary);
      if (hit) hits.push({ ...hit, otherObjectId: partner.id });
    }
    if (object.requiresPath && pathSegments) {
      const pathHit = detectPathwayBoundaryCollision(object, position, pathSegments);
      if (pathHit) hits.push(pathHit);
    }
    return hits;
  };

  const moveAxis = (axis, destination) => {
    const delta = destination - resolved[axis];
    const steps = Math.max(1, Math.ceil(Math.abs(delta) / COLLISION_STEP_SIZE));
    const start = resolved[axis];
    for (let step = 1; step <= steps; step += 1) {
      const candidate = {
        ...resolved,
        [axis]: start + delta * (step / steps),
      };
      const hits = getBlockingCollisions(candidate);
      const blocking = hits.filter((hit) => {
        if (hit.kind === "boundary") {
          collisions.push(hit);
          return true;
        }
        const currentHit = getBlockingCollisions(resolved)
          .find((current) => current.secondObjectId === hit.secondObjectId);
        if (currentHit) {
          const movementAlongNormal = (candidate[axis] - resolved[axis])
            * (currentHit.normal?.[axis] ?? 0);
          const movingAway = movementAlongNormal > 0.01;
          const movingTangentially = Math.abs(movementAlongNormal) <= 0.01;
          const penetrationNotWorsening = hit.penetration <= currentHit.penetration + 0.05;
          if (movingAway || (movingTangentially && penetrationNotWorsening)) return false;
        }
        collisions.push(hit);
        return true;
      });
      if (blocking.length > 0) break;
      resolved.x = candidate.x;
      resolved.y = candidate.y;
    }
  };

  moveAxis("x", target.x);
  moveAxis("y", target.y);
  const uniqueCollisions = new Map(
    collisions.map((collision) => [
      `${collision.kind}:${collision.objectIds.slice().sort().join(":")}`,
      collision,
    ])
  );
  return {
    position: resolved,
    collisions: [...uniqueCollisions.values()],
  };
}

function initializeGravityDirection() {
  const direction = GRAVITY_DIRECTIONS[0];
  return {
    direction: direction.id,
    vector: { ...direction.vector },
  };
}

function updateGravityVector(state) {
  const direction = GRAVITY_DIRECTIONS.find((candidate) => candidate.id === state.gravityDirection);
  if (!direction) throw new Error(`Unknown gravity direction: ${state.gravityDirection}`);
  state.gravityVector = { ...direction.vector };
  return state.gravityVector;
}

function checkGravityActionThreshold(state) {
  return state.actionCount >= state.actionsPerGravityTurn;
}

function rotateGravityClockwise(state) {
  const currentIndex = GRAVITY_DIRECTIONS.findIndex(
    (direction) => direction.id === state.gravityDirection
  );
  if (currentIndex < 0) throw new Error(`Unknown gravity direction: ${state.gravityDirection}`);
  const nextIndex = (currentIndex + 1) % GRAVITY_DIRECTIONS.length;
  state.gravityDirection = GRAVITY_DIRECTIONS[nextIndex].id;
  state.gravityQuarterTurns = nextIndex;
  state.gravityRotationCount += 1;
  return updateGravityVector(state);
}

function getPlumbBobGravityTarget(state) {
  const bob = state.plumbBob;
  const bounds = state.environment.playableBounds;
  const reach = 150;
  return {
    x: clampValue(
      bob.cordAnchor.x + state.gravityVector.x * reach,
      bounds.left + bob.radius,
      bounds.right - bob.radius
    ),
    y: clampValue(
      bob.cordAnchor.y + state.gravityVector.y * reach,
      bounds.top + bob.radius * 1.3,
      bounds.bottom - bob.radius * 1.4
    ),
  };
}

function updatePlumbBobGravityBehaviour(state, animationsEnabled) {
  const bob = state.plumbBob;
  const desired = getPlumbBobGravityTarget(state);
  const movement = resolveCollisionMovement(state, bob, bob.position, desired);
  const distance = Math.hypot(
    movement.position.x - bob.position.x,
    movement.position.y - bob.position.y
  );
  bob.targetPosition.x = movement.position.x;
  bob.targetPosition.y = movement.position.y;
  bob.velocity.x = 0;
  bob.velocity.y = 0;

  if (!animationsEnabled) {
    bob.previousPosition.x = bob.position.x;
    bob.previousPosition.y = bob.position.y;
    bob.position.x = movement.position.x;
    bob.position.y = movement.position.y;
    bob.isSettling = false;
    return movement;
  }

  bob.isSettling = distance > BOB_MOVEMENT.snapDistance;
  return movement;
}

function createLoadObjects(definitions = LOAD_DEFINITIONS) {
  return definitions.map((definition) => {
    const position = { ...definition.position };
    return {
      id: definition.id,
      collisionKind: "load",
      label: definition.label,
      type: definition.type,
      weight: definition.weight,
      dimensions: { ...definition.dimensions },
      position,
      previousPosition: { ...position },
      targetPosition: { ...position },
      velocity: { x: 0, y: 0 },
      dragOffset: { x: 0, y: 0 },
      isMoving: false,
      isSettling: false,
      isSelected: false,
      visible: true,
      active: false,
      requiresPath: false,
      status: "available",
      movementStatus: "staged",
      routeDistance: 0,
      caravanOrder: 0,
    };
  });
}

function pointsMatch(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y) <= ROUTE_NODE_TOLERANCE;
}

function createPathSegments(definitions = PATH_SEGMENT_DEFINITIONS) {
  const sampled = definitions.map((definition) => {
    const points = [{ ...definition.start }];
    let current = { ...definition.start };

    for (const command of definition.geometry) {
      if (command.type === "line") {
        current = { ...command.end };
        points.push(current);
        continue;
      }

      for (let step = 1; step <= PATH_CURVE_SAMPLES; step += 1) {
        const progress = step / PATH_CURVE_SAMPLES;
        const inverse = 1 - progress;
        points.push({
          x: inverse ** 3 * current.x
            + 3 * inverse ** 2 * progress * command.control1.x
            + 3 * inverse * progress ** 2 * command.control2.x
            + progress ** 3 * command.end.x,
          y: inverse ** 3 * current.y
            + 3 * inverse ** 2 * progress * command.control1.y
            + 3 * inverse * progress ** 2 * command.control2.y
            + progress ** 3 * command.end.y,
        });
      }
      current = { ...command.end };
    }

    const cumulativeLengths = [0];
    let length = 0;
    for (let index = 1; index < points.length; index += 1) {
      length += Math.hypot(
        points[index].x - points[index - 1].x,
        points[index].y - points[index - 1].y
      );
      cumulativeLengths.push(length);
    }
    const start = points[0];
    const end = points[points.length - 1];
    const angle = clampValue(
      Math.atan2(start.y - end.y, end.x - start.x) * (180 / Math.PI),
      -90,
      90
    );

    return {
      id: definition.id,
      label: definition.label,
      type: definition.type,
      start: { ...start },
      end: { ...end },
      points,
      cumulativeLengths,
      length,
      angle,
      curved: definition.geometry.some((command) => command.type === "cubic"),
      balanceRequired: definition.balanceRequired === true,
      halfWidth: definition.halfWidth ?? PATHWAY_HALF_WIDTH,
    };
  });

  return sampled.map((segment) => ({
    ...segment,
    previousSegmentIds: sampled
      .filter((other) => other.id !== segment.id && pointsMatch(other.end, segment.start))
      .map((other) => other.id),
    nextSegmentIds: sampled
      .filter((other) => other.id !== segment.id && pointsMatch(segment.end, other.start))
      .map((other) => other.id),
    active: false,
    selected: false,
    available: false,
    completed: false,
  }));
}

function getPointOnPathSegment(segment, progress) {
  if (progress <= 0) return { ...segment.start };
  if (progress >= 1) return { ...segment.end };

  const targetDistance = segment.length * progress;
  for (let index = 1; index < segment.cumulativeLengths.length; index += 1) {
    if (segment.cumulativeLengths[index] < targetDistance) continue;

    const previousDistance = segment.cumulativeLengths[index - 1];
    const sectionLength = segment.cumulativeLengths[index] - previousDistance;
    const sectionProgress = sectionLength === 0
      ? 0
      : (targetDistance - previousDistance) / sectionLength;
    const start = segment.points[index - 1];
    const end = segment.points[index];
    return {
      x: start.x + (end.x - start.x) * sectionProgress,
      y: start.y + (end.y - start.y) * sectionProgress,
    };
  }

  return { ...segment.end };
}

function getRoutePositionAtDistance(route, distance) {
  const firstSegment = route.segments[0];
  if (distance <= 0) {
    return {
      x: route.startPoint.x + distance,
      y: route.startPoint.y,
    };
  }
  if (distance >= route.totalLength) return { ...route.destinationPoint };

  const segment = route.segments.find((candidate) =>
    distance >= candidate.routeStartDistance
    && distance <= candidate.routeEndDistance
  );
  if (!segment) return { ...firstSegment.start };
  const segmentDistance = distance - segment.routeStartDistance;
  return getPointOnPathSegment(segment, segmentDistance / segment.length);
}

function getCaravanLoadPosition(route, load) {
  const distance = load.routeDistance;
  if (distance >= 0) return getRoutePositionAtDistance(route, distance);

  const start = route.startPoint;
  const stagingX = start.x - LOAD_CARAVAN_SPACING;
  const laneOffset = LOAD_STAGING_LANE_OFFSET * Math.max(0, load.caravanOrder - 1);
  if (load.caravanOrder <= 1) {
    return {
      x: clampValue(start.x + distance, stagingX, start.x),
      y: start.y,
    };
  }
  if (distance <= -LOAD_CARAVAN_SPACING) {
    return { x: stagingX, y: start.y + laneOffset };
  }
  if (distance < -LOAD_CARAVAN_SPACING + LOAD_STAGING_TRANSITION_DISTANCE) {
    const progress = clampValue(
      (distance + LOAD_CARAVAN_SPACING) / LOAD_STAGING_TRANSITION_DISTANCE,
      0,
      1
    );
    return {
      x: start.x + distance,
      y: start.y + laneOffset * (1 - progress),
    };
  }
  return { x: start.x + distance, y: start.y };
}

function getAvailableRouteSegments(route) {
  return route.segments.filter((segment) =>
    !route.completedSegmentIds.includes(segment.id)
    && pointsMatch(segment.start, route.nodePosition)
  );
}

function refreshRouteSegmentStates(route) {
  const availableIds = new Set(getAvailableRouteSegments(route).map((segment) => segment.id));
  for (const segment of route.segments) {
    segment.active = segment.id === route.activeSegmentId;
    segment.selected = segment.id === route.selectedSegmentId;
    segment.available = availableIds.has(segment.id);
    segment.completed = route.completedSegmentIds.includes(segment.id);
  }
}

function updateRouteProgress(route) {
  const completedDistance = route.completedSegmentIds.reduce((total, id) => {
    const segment = route.segments.find((candidate) => candidate.id === id);
    return total + (segment ? segment.length : 0);
  }, 0);
  const activeSegment = route.segments.find((segment) => segment.id === route.activeSegmentId);
  const traversedDistance = completedDistance
    + (activeSegment ? activeSegment.length * route.segmentProgress : 0);
  route.traveledDistance = traversedDistance;
  route.progress = route.totalLength > 0
    ? clampValue(traversedDistance / route.totalLength, 0, 1)
    : 0;
}

function createRouteState(segments) {
  const startSegment = segments.find((segment) => segment.previousSegmentIds.length === 0);
  const destinationSegment = segments.find((segment) => segment.nextSegmentIds.length === 0);
  if (!startSegment || !destinationSegment) {
    throw new Error("The mountain route needs a connected start and destination.");
  }
  if (new Set(segments.map((segment) => segment.id)).size !== segments.length) {
    throw new Error("Mountain route segment identifiers must be unique.");
  }

  const reachableIds = new Set();
  const pendingSegments = [startSegment];
  while (pendingSegments.length > 0) {
    const segment = pendingSegments.pop();
    if (reachableIds.has(segment.id)) continue;
    reachableIds.add(segment.id);
    pendingSegments.push(
      ...segment.nextSegmentIds
        .map((id) => segments.find((candidate) => candidate.id === id))
        .filter(Boolean)
    );
  }
  if (reachableIds.size !== segments.length) {
    throw new Error("Every mountain route passage must connect to the starting trail.");
  }

  let totalLength = 0;
  for (const segment of segments) {
    segment.routeStartDistance = totalLength;
    totalLength += segment.length;
    segment.routeEndDistance = totalLength;
  }

  const startPoint = { ...startSegment.start };
  const destinationPoint = { ...destinationSegment.end };
  const route = {
    segments,
    startPoint,
    destinationPoint,
    playerPosition: { ...startPoint },
    nodePosition: { ...startPoint },
    currentSegmentId: null,
    selectedSegmentId: startSegment.id,
    activeSegmentId: null,
    completedSegmentIds: [],
    totalLength,
    progress: 0,
    traveledDistance: 0,
    segmentProgress: 0,
    movementDuration: 0,
    movementElapsed: 0,
    isMoving: false,
    completed: false,
    message: "Choose the highlighted passage, then travel along it.",
  };
  refreshRouteSegmentStates(route);
  return route;
}

function createInclinometer() {
  return {
    activeSegmentIndex: 0,
    hoveredSegmentIndex: -1,
    angle: 0,
    fromAngle: 0,
    pathAngle: 0,
    referenceAngle: 0,
    status: "LEVEL",
    direction: "Level section",
    transitionStartedAt: 0,
    activatedAt: 0,
  };
}

function getPathSegmentAngle(segment) {
  if (Number.isFinite(segment.angle)) return segment.angle;
  const start = segment.points[0];
  const end = segment.points[segment.points.length - 1];
  return clampValue(
    Math.atan2(start.y - end.y, end.x - start.x) * (180 / Math.PI),
    -90,
    90
  );
}

function getPlumbReferenceAngle(plumbBob, gravityVector = { x: 0, y: 1 }) {
  const horizontalOffset = plumbBob.position.x - plumbBob.cordAnchor.x;
  const verticalOffset = plumbBob.position.y - plumbBob.cordAnchor.y;
  if (Math.hypot(horizontalOffset, verticalOffset) < 1) return 0;
  const bobAngle = Math.atan2(horizontalOffset, verticalOffset);
  const gravityAngle = Math.atan2(gravityVector.x, gravityVector.y);
  return (bobAngle - gravityAngle) * (180 / Math.PI);
}

function calculateInclinometerReading(segment, plumbBob, gravityVector) {
  const pathAngle = getPathSegmentAngle(segment);
  const referenceAngle = getPlumbReferenceAngle(plumbBob, gravityVector);
  const angle = clampValue(pathAngle - referenceAngle, -90, 90);
  const status = Math.abs(angle) <= LEVEL_ANGLE_TOLERANCE
    ? "LEVEL"
    : angle > 0 ? "ASCENDING" : "DESCENDING";

  return {
    angle,
    pathAngle,
    referenceAngle,
    status,
    direction: status === "LEVEL"
      ? "Level section"
      : status === "ASCENDING" ? "Ascending section" : "Descending section",
  };
}

function findNearestPathSegment(point, segments) {
  let nearest = { index: -1, distance: Infinity, point: null };

  segments.forEach((segment, index) => {
    for (let pointIndex = 0; pointIndex < segment.points.length - 1; pointIndex += 1) {
      const start = segment.points[pointIndex];
      const end = segment.points[pointIndex + 1];
      const deltaX = end.x - start.x;
      const deltaY = end.y - start.y;
      const lengthSquared = deltaX * deltaX + deltaY * deltaY;
      const projection = lengthSquared === 0
        ? 0
        : clampValue(
          ((point.x - start.x) * deltaX + (point.y - start.y) * deltaY) / lengthSquared,
          0,
          1
        );
      const closestX = start.x + projection * deltaX;
      const closestY = start.y + projection * deltaY;
      const distance = Math.hypot(point.x - closestX, point.y - closestY);
      if (distance < nearest.distance) {
        nearest = {
          index,
          distance,
          point: { x: closestX, y: closestY },
        };
      }
    }
  });

  return nearest;
}

function findNearestNavigableSegment(point, route) {
  const nearestAny = findNearestPathSegment(point, route.segments);
  const nearestAnySegment = route.segments[nearestAny.index] ?? null;
  const available = getAvailableRouteSegments(route);
  const nearestAvailable = findNearestPathSegment(point, available);
  const nearestAvailableSegment = available[nearestAvailable.index] ?? null;

  if (
    nearestAvailableSegment
    && nearestAvailable.distance <= nearestAny.distance + ROUTE_NODE_TOLERANCE
  ) {
    return { segment: nearestAvailableSegment, distance: nearestAvailable.distance, available: true };
  }
  return {
    segment: nearestAnySegment,
    distance: nearestAny.distance,
    available: Boolean(nearestAnySegment?.available),
  };
}

function createBalancePhysics(environment) {
  const supportPoint = {
    x: environment.width * 0.5,
    y: environment.height * 0.52,
  };
  return {
    supportPoint,
    gravityDirection: { x: 0, y: 1 },
    thresholds: { ...BALANCE_THRESHOLDS },
    slopeBiasDistance: BALANCE_SLOPE_BIAS_DISTANCE,
    totalWeight: 0,
    centerOfMass: { ...supportPoint },
    leverArm: 0,
    moment: 0,
    stability: "STABLE",
    trend: "steady",
    message: "Balance maintained.",
    hasCalculated: false,
  };
}

function getBalancingObjects(state) {
  return [state.plumbBob, ...state.loads].filter((object) =>
    object.active !== false
    && Number.isFinite(object.weight)
    && object.weight > 0
    && object.position
    && Number.isFinite(object.position.x)
    && Number.isFinite(object.position.y)
  );
}

function calculateWeightDistribution(objects, fallbackPosition) {
  let totalWeight = 0;
  let weightedX = 0;
  let weightedY = 0;

  for (const object of objects) {
    totalWeight += object.weight;
    weightedX += object.position.x * object.weight;
    weightedY += object.position.y * object.weight;
  }

  return {
    totalWeight,
    centerOfMass: totalWeight > 0
      ? { x: weightedX / totalWeight, y: weightedY / totalWeight }
      : { ...fallbackPosition },
  };
}

function getBalanceStability(moment, previousStability, thresholds) {
  const magnitude = Math.abs(moment);
  if (previousStability === "CRITICAL") {
    if (magnitude >= thresholds.criticalRecoveryMoment) return "CRITICAL";
    return magnitude <= thresholds.stableRecoveryMoment ? "STABLE" : "UNSTABLE";
  }
  if (previousStability === "UNSTABLE") {
    if (magnitude >= thresholds.criticalMoment) return "CRITICAL";
    return magnitude <= thresholds.stableRecoveryMoment ? "STABLE" : "UNSTABLE";
  }
  if (magnitude >= thresholds.criticalMoment) return "CRITICAL";
  return magnitude > thresholds.stableMoment ? "UNSTABLE" : "STABLE";
}

function calculateBalancePhysics(physics, objects, inclinationDegrees) {
  const distribution = calculateWeightDistribution(objects, physics.supportPoint);
  const radians = clampValue(inclinationDegrees, -90, 90) * (Math.PI / 180);
  const tangent = { x: Math.cos(radians), y: -Math.sin(radians) };
  const normal = { x: Math.sin(radians), y: Math.cos(radians) };
  const gravity = physics.gravityDirection;
  const gravityAlongPath = gravity.x * tangent.x + gravity.y * tangent.y;
  const gravityIntoPath = Math.max(0, gravity.x * normal.x + gravity.y * normal.y);
  const offsetX = distribution.centerOfMass.x - physics.supportPoint.x;
  const offsetY = distribution.centerOfMass.y - physics.supportPoint.y;
  const leverArm = offsetX * tangent.x + offsetY * tangent.y;
  const moment = distribution.totalWeight * (
    leverArm * gravityIntoPath + gravityAlongPath * physics.slopeBiasDistance
  );
  const stability = getBalanceStability(moment, physics.stability, physics.thresholds);
  const previousMagnitude = Math.abs(physics.moment);
  const nextMagnitude = Math.abs(moment);
  const trend = !physics.hasCalculated
    ? "steady"
    : nextMagnitude < previousMagnitude - 0.25
      ? "improving"
      : nextMagnitude > previousMagnitude + 0.25 ? "worsening" : "steady";
  const message = stability === "CRITICAL"
    ? "Reposition the weight."
    : stability === "UNSTABLE"
      ? trend === "improving"
        ? "Balance improving."
        : trend === "worsening" && nextMagnitude >= physics.thresholds.criticalMoment * 0.68
          ? "Stability decreasing."
          : trend === "steady" ? "Reposition the weight." : "Weight distribution shifting."
      : trend === "improving" && physics.stability !== "STABLE"
        ? "Balance improving."
        : trend === "worsening" && nextMagnitude > 1
          ? "Weight distribution shifting."
          : "Balance maintained.";

  return {
    totalWeight: distribution.totalWeight,
    centerOfMass: distribution.centerOfMass,
    leverArm,
    moment,
    stability,
    trend,
    message,
    hasCalculated: true,
  };
}

function applyGravityToPhysics(physics, gravityVector, objects, inclinationDegrees) {
  physics.gravityDirection = { ...gravityVector };
  return calculateBalancePhysics(physics, objects, inclinationDegrees);
}

function createPlumbBob(environment) {
  const position = {
    x: environment.width * 0.5,
    y: environment.height * 0.74,
  };

  return {
    id: "plumb-bob",
    collisionKind: "plumb-bob",
    collisionShape: "circle",
    position,
    previousPosition: { ...position },
    targetPosition: { ...position },
    velocity: { x: 0, y: 0 },
    radius: 18,
    isMoving: false,
    isSettling: false,
    isSelected: false,
    isHovered: false,
    movementState: "idle",
    weight: 1.25,
    visible: true,
    active: false,
    cordAnchor: { x: environment.width * 0.5, y: environment.height * 0.5 },
    dragOffset: { x: 0, y: 0 },
    releasedAt: null,
    requiresPath: false,
  };
}

function createLevelOneProgress() {
  return {
    tutorialComplete: false,
    repositionedLoadIds: new Set(),
    balanceMaintained: false,
    deliveredLoadIds: new Set(),
    completionShown: false,
  };
}

function createLevelThreeProgress() {
  return {
    repositionedLoadIds: new Set(),
    balanceMaintained: false,
    deliveredLoadIds: new Set(),
    completedCheckpointIds: new Set(),
    completionShown: false,
  };
}

function createLevelFourProgress() {
  return {
    repositionedLoadIds: new Set(),
    balanceMaintained: false,
    deliveredLoadIds: new Set(),
    completedCheckpointIds: new Set(),
    visitedGravityDirections: new Set(["down"]),
    completionShown: false,
  };
}

class GameState {
  constructor() {
    this.levelCount = GAME_CONFIG.levelCount;
    this.actionsPerGravityTurn = GAME_CONFIG.actionsPerGravityTurn;
    this.gravityRotationSteps = GAME_CONFIG.gravityQuarterTurns;
    this.scene = "menu";
    this.mode = "menu";
    this.levelIndex = -1;
    this.unlockedLevels = 1;
    this.gameRunning = false;
    this.gamePaused = false;
    this.environment = {
      width: 1000,
      height: 560,
      name: "The First Balance",
      playableBounds: { left: 55, top: 140, right: 945, bottom: 490 },
      pathSegments: createPathSegments(LEVEL_ONE_CONFIG.routeDefinitions),
    };
    this.plumbBob = createPlumbBob(this.environment);
    this.inclinometer = createInclinometer();
    this.balancePhysics = createBalancePhysics(this.environment);
    this.route = createRouteState(this.environment.pathSegments);
    this.playerPosition = this.route.playerPosition;
    this.loads = createLoadObjects(LEVEL_ONE_CONFIG.loadDefinitions);
    this.environmental = createEnvironmentalState(LEVEL_ONE_CONFIG.environmentDefinitions);
    this.collisionState = createCollisionState();
    this.levelOneProgress = createLevelOneProgress();
    this.levelTwoProgress = createLevelOneProgress();
    this.levelThreeProgress = createLevelThreeProgress();
    this.levelFourProgress = createLevelFourProgress();
    this.maxCaravanLoads = LEVEL_ONE_CONFIG.maxCaravanLoads;
    this.selectedLoadId = null;
    this.objectPositions = {
      start: { x: 0.12, y: 0.74 },
      destination: { x: 0.85, y: 0.27 },
      inclinometer: { x: 0.88, y: 0.67 },
    };
    this.actionCount = 0;
    this.gravityQuarterTurns = 0;
    this.gravityRotationCount = 0;
    const gravity = initializeGravityDirection();
    this.gravityDirection = gravity.direction;
    this.gravityVector = gravity.vector;
  }  

  startLevel(levelIndex) {
    const config = PLAYABLE_LEVEL_CONFIGS[levelIndex];
    if (!config || levelIndex >= this.unlockedLevels) {
      return false;
    }

    this.scene = "gameplay";
    this.mode = "playing";
    this.levelIndex = levelIndex;
    this.gameRunning = true;
    this.gamePaused = false;
    this.environment.pathSegments = createPathSegments(config.routeDefinitions);
    this.environment.name = config.title;
    this.route = createRouteState(this.environment.pathSegments);
    this.playerPosition = this.route.playerPosition;
    this.loads = createLoadObjects(config.loadDefinitions);
    this.environmental = createEnvironmentalState(config.environmentDefinitions);
    this.collisionState = createCollisionState();
    this.levelOneProgress = createLevelOneProgress();
    this.levelTwoProgress = createLevelOneProgress();
    this.levelThreeProgress = createLevelThreeProgress();
    this.levelFourProgress = createLevelFourProgress();
    if (levelIndex === 1) this.levelTwoProgress.tutorialComplete = true;
    this.maxCaravanLoads = config.maxCaravanLoads;
    this.selectedLoadId = null;
    this.plumbBob = createPlumbBob(this.environment);
    this.plumbBob.active = true;
    this.inclinometer = createInclinometer();
    this.balancePhysics = createBalancePhysics(this.environment);
    this.actionCount = 0;
    this.gravityQuarterTurns = 0;
    this.gravityRotationCount = 0;
    const gravity = initializeGravityDirection();
    this.gravityDirection = gravity.direction;
    this.gravityVector = gravity.vector;
    return true;
  }
}

class FolioRenderer {
  constructor(context, environment) {
    this.context = context;
    this.environment = environment;
    this.sceneWidth = environment.width;
    this.sceneHeight = environment.height;
  }

  render(
    width,
    height,
    time = 0,
    plumbBob = null,
    inclinometer = null,
    route = null,
    loads = [],
    gravityAngle = 0,
    environmental = null,
    collisionState = null
  ) {
    const ctx = this.context;
    ctx.clearRect(0, 0, width, height);
    this.drawBackground(ctx, width, height);

    const scale = Math.min(width / this.sceneWidth, height / this.sceneHeight);
    ctx.save();
    ctx.translate(
      (width - this.sceneWidth * scale) / 2,
      (height - this.sceneHeight * scale) / 2
    );
    ctx.scale(scale, scale);
    this.drawTerrain(ctx);
    this.drawSwitchbackPath(ctx);
    this.drawInkZones(ctx, environmental?.inkZones ?? []);
    this.drawRouteNavigation(ctx, route, environmental?.obstacles ?? []);
    this.drawMeasuredPathSegment(ctx, inclinometer);
    this.drawStartingPlatform(ctx);
    this.drawDestinationPlatform(ctx);
    this.drawRouteLandmarks(ctx, route);
    this.drawEnvironmentalDecorations(ctx);
    this.drawInkMarkings(ctx, environmental?.inkMarkings ?? []);
    this.drawEnvironmentalObstacles(ctx, environmental?.obstacles ?? [], collisionState);
    this.drawInclinometer(ctx, time, inclinometer);
    this.drawGameplayInterface(ctx);
    this.drawRoutePlayer(ctx, route, collisionState);
    this.drawLoads(ctx, loads, time, gravityAngle, collisionState);
    if (plumbBob && plumbBob.visible) {
      this.drawRope(ctx, plumbBob, gravityAngle);
      this.drawPlumbBob(ctx, plumbBob, time, gravityAngle, collisionState);
    }
    ctx.restore();
  }

  drawBackground(ctx, width, height) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#f5ecd7");
    gradient.addColorStop(0.52, "#eee1c4");
    gradient.addColorStop(1, "#e7d8b8");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = "rgba(113, 79, 43, 0.12)";
    ctx.lineWidth = 1;
    for (let y = 16; y < height; y += 27) {
      ctx.beginPath();
      ctx.moveTo(0, y + 3);
      ctx.lineTo(width, y - 4);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(115, 82, 48, 0.3)";
    for (const [x, y, radius] of [
      [0.08, 0.2, 1.6], [0.18, 0.72, 1.1], [0.31, 0.13, 1.3], [0.45, 0.84, 1.5],
      [0.6, 0.24, 1.2], [0.74, 0.68, 1.6], [0.88, 0.38, 1.1], [0.93, 0.82, 1.4],
    ]) {
      ctx.beginPath();
      ctx.arc(width * x, height * y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(139, 103, 53, 0.38)";
    ctx.lineWidth = 1;
    ctx.strokeRect(17.5, 17.5, width - 35, height - 35);
    ctx.strokeStyle = "rgba(139, 103, 53, 0.2)";
    ctx.strokeRect(22.5, 22.5, width - 45, height - 45);
    this.drawCornerMark(ctx, 34, 34, 1, 1);
    this.drawCornerMark(ctx, width - 34, 34, -1, 1);
    this.drawCornerMark(ctx, 34, height - 34, 1, -1);
    this.drawCornerMark(ctx, width - 34, height - 34, -1, -1);
  }

  drawCornerMark(ctx, x, y, directionX, directionY) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(directionX, directionY);
    ctx.strokeStyle = "rgba(139, 103, 53, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(3, 13);
    ctx.quadraticCurveTo(7, 7, 13, 3);
    ctx.stroke();
    ctx.restore();
  }

  drawTerrain(ctx) {
    const distant = ctx.createLinearGradient(0, 25, 0, 390);
    distant.addColorStop(0, "#d7c7a9");
    distant.addColorStop(1, "#e4d7bd");
    ctx.fillStyle = distant;
    ctx.beginPath();
    ctx.moveTo(24, 268);
    ctx.lineTo(120, 171);
    ctx.lineTo(180, 218);
    ctx.lineTo(304, 90);
    ctx.lineTo(378, 174);
    ctx.lineTo(504, 64);
    ctx.lineTo(597, 171);
    ctx.lineTo(704, 102);
    ctx.lineTo(812, 186);
    ctx.lineTo(956, 111);
    ctx.lineTo(976, 286);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(112, 83, 55, 0.48)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 268);
    ctx.lineTo(120, 171);
    ctx.lineTo(180, 218);
    ctx.lineTo(304, 90);
    ctx.lineTo(378, 174);
    ctx.lineTo(504, 64);
    ctx.lineTo(597, 171);
    ctx.lineTo(704, 102);
    ctx.lineTo(812, 186);
    ctx.lineTo(956, 111);
    ctx.stroke();

    const nearHill = ctx.createLinearGradient(0, 250, 0, 560);
    nearHill.addColorStop(0, "#ddcfb3");
    nearHill.addColorStop(1, "#d1c09f");
    ctx.fillStyle = nearHill;
    ctx.beginPath();
    ctx.moveTo(20, 338);
    ctx.bezierCurveTo(138, 279, 217, 313, 296, 344);
    ctx.bezierCurveTo(376, 376, 433, 347, 513, 333);
    ctx.bezierCurveTo(620, 313, 721, 365, 806, 341);
    ctx.bezierCurveTo(869, 323, 924, 285, 980, 302);
    ctx.lineTo(980, 540);
    ctx.lineTo(20, 540);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(117, 86, 56, 0.32)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(28, 338);
    ctx.bezierCurveTo(138, 279, 217, 313, 296, 344);
    ctx.bezierCurveTo(376, 376, 433, 347, 513, 333);
    ctx.bezierCurveTo(620, 313, 721, 365, 806, 341);
    ctx.bezierCurveTo(869, 323, 924, 285, 973, 302);
    ctx.stroke();

    ctx.save();
    ctx.strokeStyle = "rgba(110, 82, 54, 0.16)";
    ctx.lineWidth = 1;
    for (const [x, y, width] of [[46, 278, 78], [220, 277, 59], [383, 236, 69], [618, 276, 84], [793, 271, 72]]) {
      for (let offset = 0; offset < 4; offset += 1) {
        ctx.beginPath();
        ctx.moveTo(x + offset * 3, y + offset * 8);
        ctx.lineTo(x + width + offset * 3, y - 10 + offset * 8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawSwitchbackPath(ctx) {
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const stone = ctx.createLinearGradient(0, 170, 0, 445);
    stone.addColorStop(0, "#ddceb0");
    stone.addColorStop(0.48, "#d3c09d");
    stone.addColorStop(1, "#c8b28d");
    for (const segment of this.environment.pathSegments) {
      ctx.beginPath();
      ctx.moveTo(segment.points[0].x, segment.points[0].y);
      for (const point of segment.points.slice(1)) ctx.lineTo(point.x, point.y);
      ctx.shadowColor = "rgba(58, 42, 30, 0.26)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.strokeStyle = "#8b7557";
      ctx.lineWidth = segment.halfWidth * 2 + 14;
      ctx.stroke();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = "#a58b63";
      ctx.lineWidth = segment.halfWidth * 2 + 8;
      ctx.stroke();
      ctx.strokeStyle = stone;
      ctx.lineWidth = segment.halfWidth * 2;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 247, 225, 0.72)";
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.strokeStyle = "rgba(105, 78, 51, 0.46)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([2, 9]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    if (this.environment.name !== LEVEL_ONE_CONFIG.title) return;
    const joints = [
      [190, 398, 190, 441], [238, 398, 238, 441], [284, 398, 284, 441],
      [294, 380, 330, 380], [294, 354, 330, 354], [385, 307, 385, 350],
      [437, 307, 437, 350], [490, 307, 490, 350], [505, 292, 543, 292],
      [505, 265, 543, 265], [610, 224, 610, 268], [659, 230, 659, 274],
      [707, 237, 743, 237], [707, 210, 743, 210], [806, 132, 806, 175],
    ];
    ctx.save();
    ctx.strokeStyle = "rgba(107, 81, 55, 0.34)";
    ctx.lineWidth = 1;
    for (const [x1, y1, x2, y2] of joints) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRouteNavigation(ctx, route, obstacles = []) {
    if (!route) return;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const segment of route.segments) {
      if (isRouteSegmentBlocked({ obstacles }, segment.id, segment)) {
        this.traceRouteSegment(ctx, segment);
        ctx.strokeStyle = "rgba(112, 47, 57, 0.72)";
        ctx.lineWidth = 5;
        ctx.setLineDash([5, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
        const marker = getPointOnPathSegment(segment, 0.5);
        ctx.strokeStyle = "#702f39";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(marker.x - 6, marker.y - 6);
        ctx.lineTo(marker.x + 6, marker.y + 6);
        ctx.moveTo(marker.x + 6, marker.y - 6);
        ctx.lineTo(marker.x - 6, marker.y + 6);
        ctx.stroke();
      } else if (segment.completed) {
        this.traceRouteSegment(ctx, segment);
        ctx.strokeStyle = "rgba(112, 47, 57, 0.34)";
        ctx.lineWidth = 2;
        ctx.setLineDash([2, 8]);
        ctx.stroke();
      } else if (segment.active) {
        this.traceRouteSegment(ctx, segment);
        ctx.shadowColor = "rgba(168, 132, 72, 0.62)";
        ctx.shadowBlur = 10;
        ctx.strokeStyle = "rgba(168, 132, 72, 0.95)";
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.shadowBlur = 0;
        this.drawRouteArrow(ctx, segment, 0.7);
      } else if (segment.selected) {
        this.traceRouteSegment(ctx, segment);
        ctx.strokeStyle = "rgba(168, 132, 72, 0.92)";
        ctx.lineWidth = 4;
        ctx.stroke();
        this.drawRouteArrow(ctx, segment, 0.68);
      } else if (segment.available) {
        this.traceRouteSegment(ctx, segment);
        ctx.strokeStyle = "rgba(168, 132, 72, 0.74)";
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 9]);
        ctx.stroke();
        ctx.setLineDash([]);
        this.drawRouteArrow(ctx, segment, 0.68);
      } else {
        this.traceRouteSegment(ctx, segment);
        ctx.strokeStyle = "rgba(56, 41, 31, 0.12)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (this.environment.name === LEVEL_THREE_CONFIG.title) {
      for (const checkpoint of LEVEL_THREE_CHECKPOINT_DEFINITIONS) {
        const completed = route.completedSegmentIds.includes(checkpoint.segmentId);
        ctx.save();
        ctx.translate(checkpoint.position.x, checkpoint.position.y - 18);
        ctx.strokeStyle = completed ? "#526247" : "#702f39";
        ctx.fillStyle = completed ? "rgba(82,98,71,0.16)" : "rgba(112,47,57,0.14)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let index = 0; index < 8; index += 1) {
          const angle = -Math.PI / 2 + index * Math.PI / 4;
          const radius = index % 2 === 0 ? 12 : 9;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = completed ? "#526247" : "#702f39";
        ctx.font = '700 9px "Crimson Pro", Georgia, serif';
        ctx.textAlign = "center";
        ctx.fillText(completed ? "✓" : "III", 0, 3);
        ctx.restore();
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  drawInkZones(ctx, zones) {
    for (const zone of zones) {
      if (!zone.active || !zone.visible || zone.opacity <= INK_VISIBILITY_THRESHOLD) continue;

      ctx.save();
      ctx.translate(zone.position.x, zone.position.y);
      ctx.globalAlpha = zone.opacity;
      ctx.fillStyle = "#392821";
      ctx.beginPath();
      ctx.ellipse(0, 0, zone.radius, zone.radius * 0.38, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = zone.opacity * 0.48;
      ctx.fillStyle = "#702f39";
      ctx.beginPath();
      ctx.ellipse(-zone.radius * 0.31, -1, zone.radius * 0.34, zone.radius * 0.18, 0.2, 0, Math.PI * 2);
      ctx.ellipse(zone.radius * 0.38, 1, zone.radius * 0.26, zone.radius * 0.13, -0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = zone.opacity * 0.6;
      ctx.strokeStyle = "#9c7948";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.ellipse(0, 0, zone.radius + 3, zone.radius * 0.48, -0.08, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawInkMarkings(ctx, markings) {
    for (const marking of markings) {
      if (!marking.visible || marking.opacity <= INK_VISIBILITY_THRESHOLD) continue;

      ctx.save();
      ctx.translate(marking.position.x, marking.position.y);
      ctx.rotate(marking.rotation);
      ctx.globalAlpha = marking.opacity;
      ctx.strokeStyle = "#493126";
      ctx.fillStyle = "#493126";
      ctx.lineWidth = 1.35;

      if (marking.type === "note") {
        ctx.font = marking.text === "VIGIL"
          ? 'italic 12px "IM Fell English", Georgia, serif'
          : 'italic 15px "IM Fell English", Georgia, serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(marking.text, 0, 0);
        ctx.strokeStyle = "rgba(112, 47, 57, 0.72)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-25, 10);
        ctx.quadraticCurveTo(0, 14, 25, 9);
        ctx.stroke();
      } else if (marking.type === "flourish") {
        ctx.beginPath();
        ctx.moveTo(-25, 3);
        ctx.bezierCurveTo(-11, -18, 14, 17, 26, -5);
        ctx.bezierCurveTo(13, -22, -9, -18, -4, -7);
        ctx.bezierCurveTo(1, 3, 17, 2, 24, 13);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-25, 3, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(26, -5, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (marking.type === "rune") {
        ctx.strokeStyle = "rgba(139, 103, 53, 0.88)";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0.2, Math.PI * 1.8);
        ctx.stroke();
        ctx.fillStyle = "#702f39";
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(3, -2);
        ctx.lineTo(10, 0);
        ctx.lineTo(3, 3);
        ctx.lineTo(0, 10);
        ctx.lineTo(-3, 3);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-3, -2);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }
  }

  drawCollisionOutline(ctx, object, collisionState) {
    const expiresAt = collisionState?.highlightedUntil.get(object.id) ?? 0;
    const remaining = expiresAt - performance.now();
    if (remaining <= 0) return;

    ctx.save();
    ctx.strokeStyle = `rgba(193, 165, 111, ${0.42 + Math.sin(performance.now() / 55) * 0.1})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    if ((object.collisionShape ?? (object.radius ? "circle" : "rectangle")) === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, object.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeRect(
        -object.dimensions.width / 2 - 4,
        -object.dimensions.height / 2 - 4,
        object.dimensions.width + 8,
        object.dimensions.height + 8
      );
    }
    ctx.restore();
  }

  drawEnvironmentalObstacles(ctx, obstacles, collisionState = null) {
    for (const obstacle of obstacles) {
      if (!obstacle.active) continue;

      const { x, y } = obstacle.position;
      const halfWidth = obstacle.dimensions.width / 2;
      const halfHeight = obstacle.dimensions.height / 2;
      ctx.save();
      ctx.translate(x, y);

      if (obstacle.interactionStatus === "nearby" || obstacle.interactionStatus === "blocked") {
        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = obstacle.blocksRoute ? "#702f39" : "#a88448";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.ellipse(0, 0, halfWidth + 8, halfHeight + 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      if (obstacle.type === "fallen-parchment") {
        ctx.rotate(-0.18);
        ctx.fillStyle = "#e7d8b8";
        ctx.strokeStyle = "#8b7557";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-halfWidth, -halfHeight + 2);
        ctx.lineTo(halfWidth - 5, -halfHeight);
        ctx.lineTo(halfWidth, halfHeight - 3);
        ctx.lineTo(-halfWidth + 4, halfHeight);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(112, 47, 57, 0.64)";
        ctx.beginPath();
        ctx.moveTo(-halfWidth + 5, -2);
        ctx.quadraticCurveTo(0, -5, halfWidth - 7, 1);
        ctx.stroke();
        ctx.fillStyle = "#f4e9d1";
        ctx.beginPath();
        ctx.moveTo(halfWidth - 7, -halfHeight + 1);
        ctx.lineTo(halfWidth - 2, -halfHeight + 1);
        ctx.lineTo(halfWidth - 2, -halfHeight + 6);
        ctx.closePath();
        ctx.fill();
      } else if (obstacle.type === "stone-block") {
        ctx.fillStyle = "#9e8a68";
        ctx.strokeStyle = "#66503b";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-halfWidth, halfHeight - 2);
        ctx.lineTo(-halfWidth + 3, -halfHeight + 2);
        ctx.lineTo(-3, -halfHeight);
        ctx.lineTo(halfWidth - 2, -halfHeight + 4);
        ctx.lineTo(halfWidth, halfHeight - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 245, 221, 0.62)";
        ctx.beginPath();
        ctx.moveTo(-halfWidth + 5, -halfHeight + 4);
        ctx.lineTo(-2, -halfHeight + 3);
        ctx.stroke();
      } else if (obstacle.type === "broken-seal") {
        ctx.fillStyle = "#702f39";
        ctx.strokeStyle = "#4c2b28";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, halfWidth, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c8a667";
        ctx.beginPath();
        ctx.arc(0, 0, halfWidth * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#4c2b28";
        ctx.beginPath();
        ctx.moveTo(-2, -halfHeight + 2);
        ctx.lineTo(2, -2);
        ctx.lineTo(-4, 3);
        ctx.lineTo(1, halfHeight - 2);
        ctx.stroke();
      } else if (obstacle.type === "ink-stain") {
        ctx.fillStyle = "#30241e";
        ctx.beginPath();
        ctx.ellipse(0, 0, halfWidth, halfHeight * 0.72, -0.12, 0, Math.PI * 2);
        ctx.fill();
        for (const [dotX, dotY, radius] of [
          [-halfWidth - 3, -4, 2.4],
          [halfWidth + 3, 1, 2],
          [-halfWidth + 1, halfHeight, 1.8],
        ]) {
          ctx.beginPath();
          ctx.arc(dotX, dotY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "rgba(168, 132, 72, 0.75)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-halfWidth + 5, 0);
        ctx.lineTo(halfWidth - 5, -1);
        ctx.stroke();
      } else if (obstacle.type === "wooden-barrier") {
        ctx.rotate(-0.12);
        ctx.fillStyle = "#76543a";
        ctx.strokeStyle = "#493126";
        ctx.lineWidth = 1.2;
        ctx.fillRect(-halfWidth, -halfHeight, obstacle.dimensions.width, obstacle.dimensions.height);
        ctx.strokeRect(-halfWidth, -halfHeight, obstacle.dimensions.width, obstacle.dimensions.height);
        ctx.strokeStyle = "rgba(233, 211, 171, 0.72)";
        ctx.lineWidth = 0.8;
        for (const offset of [-halfWidth + 5, 0, halfWidth - 5]) {
          ctx.beginPath();
          ctx.moveTo(offset, -halfHeight + 2);
          ctx.lineTo(offset - 1, halfHeight - 2);
          ctx.stroke();
        }
      }

      this.drawCollisionOutline(ctx, obstacle, collisionState);
      ctx.restore();
    }
  }

  traceRouteSegment(ctx, segment) {
    ctx.beginPath();
    ctx.moveTo(segment.points[0].x, segment.points[0].y);
    for (const point of segment.points.slice(1)) {
      ctx.lineTo(point.x, point.y);
    }
  }

  drawRouteArrow(ctx, segment, progress) {
    const point = getPointOnPathSegment(segment, progress);
    const nextPoint = getPointOnPathSegment(segment, Math.min(1, progress + 0.03));
    const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x);
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(angle);
    ctx.fillStyle = "#8b6a3e";
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawMeasuredPathSegment(ctx, inclinometer) {
    if (!inclinometer) return;

    const segments = this.environment.pathSegments;
    const paintSegment = (index, color, width, dashed = false) => {
      const segment = segments[index];
      if (!segment) return;
      ctx.beginPath();
      ctx.moveTo(segment.points[0].x, segment.points[0].y);
      for (const point of segment.points.slice(1)) {
        ctx.lineTo(point.x, point.y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dashed ? [3, 5] : []);
      ctx.stroke();
    };

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (
      inclinometer.hoveredSegmentIndex >= 0
      && inclinometer.hoveredSegmentIndex !== inclinometer.activeSegmentIndex
    ) {
      paintSegment(inclinometer.hoveredSegmentIndex, "rgba(112, 47, 57, 0.72)", 3, true);
    }
    paintSegment(inclinometer.activeSegmentIndex, "rgba(168, 132, 72, 0.94)", 4);
    ctx.setLineDash([]);

    const active = segments[inclinometer.activeSegmentIndex];
    if (active) {
      const { x, y } = getPointOnPathSegment(active, 0.5);
      ctx.fillStyle = "#f4e8ce";
      ctx.strokeStyle = "#8b6a3e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#702f39";
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawRouteLandmarks(ctx, route) {
    if (!route) return;

    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#8b6a3e";
    ctx.fillStyle = "#f4e8ce";
    ctx.beginPath();
    ctx.arc(route.startPoint.x, route.startPoint.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#702f39";
    ctx.beginPath();
    ctx.arc(route.startPoint.x, route.startPoint.y, 2.5, 0, Math.PI * 2);
    ctx.fill();

    const destination = route.destinationPoint;
    ctx.strokeStyle = "#8b6a3e";
    ctx.fillStyle = "#c1a56f";
    ctx.beginPath();
    for (let point = 0; point < 8; point += 1) {
      const angle = -Math.PI / 2 + point * Math.PI / 4;
      const radius = point % 2 === 0 ? 9 : 4;
      const x = destination.x + Math.cos(angle) * radius;
      const y = destination.y + Math.sin(angle) * radius;
      if (point === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawRoutePlayer(ctx, route, collisionState = null) {
    if (!route) return;
    const { x, y } = route.playerPosition;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(56, 41, 31, 0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 7, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#702f39";
    ctx.strokeStyle = "#8b6a3e";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, -4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5, 5);
    ctx.quadraticCurveTo(-4, -1, 0, -1);
    ctx.quadraticCurveTo(4, -1, 5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    this.drawCollisionOutline(ctx, ROUTE_PLAYER_COLLISION_BODY, collisionState);
    ctx.restore();
  }

  drawLoads(ctx, loads, time, gravityAngle, collisionState = null) {
    if (!Array.isArray(loads)) return;
    for (const load of loads) {
      if (!load.visible) continue;

      const { x, y } = load.position;
      const { width, height } = load.dimensions;
      const left = -width / 2;
      const top = -height / 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(gravityAngle);
      if (load.isSelected) {
        const pulse = 0.62 + Math.sin(time / 360) * 0.08;
        ctx.strokeStyle = `rgba(168, 132, 72, ${pulse})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, height * 0.62, width * 0.72, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.shadowColor = "rgba(56, 41, 31, 0.28)";
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 3;

      if (load.type === "bundle") {
        ctx.fillStyle = "#d8c49c";
        ctx.strokeStyle = "#80623c";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(-5, 0, width * 0.34, height * 0.42, -0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(6, 1, width * 0.3, height * 0.4, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "#8b6a3e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-2, top + 3);
        ctx.lineTo(-2, top + height - 3);
        ctx.moveTo(6, top + 3);
        ctx.lineTo(6, top + height - 3);
        ctx.stroke();
      } else {
        const wood = ctx.createLinearGradient(left, top, -left, -top);
        wood.addColorStop(0, load.type === "heavy" ? "#68472b" : "#987044");
        wood.addColorStop(0.52, load.type === "heavy" ? "#845a32" : "#b18a57");
        wood.addColorStop(1, load.type === "heavy" ? "#583b27" : "#89633d");
        ctx.fillStyle = wood;
        ctx.strokeStyle = "#503923";
        ctx.lineWidth = 1.6;
        ctx.fillRect(left, top, width, height);
        ctx.strokeRect(left, top, width, height);
        ctx.shadowColor = "transparent";

        if (load.type === "ornament") {
          ctx.fillStyle = "#b79a62";
          ctx.strokeStyle = "#702f39";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, top);
          ctx.lineTo(width * 0.42, top * 0.18);
          ctx.lineTo(width * 0.42, -top * 0.18);
          ctx.lineTo(0, -top);
          ctx.lineTo(-width * 0.42, -top * 0.18);
          ctx.lineTo(-width * 0.42, top * 0.18);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#702f39";
          ctx.beginPath();
          ctx.arc(0, 0, 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (load.type === "crate") {
          ctx.strokeStyle = "rgba(239, 216, 171, 0.58)";
          ctx.lineWidth = 1.2;
          ctx.strokeRect(left + 4, top + 4, width - 8, height - 8);
          ctx.beginPath();
          ctx.moveTo(left + 5, top + 5);
          ctx.lineTo(-left - 5, -top - 5);
          ctx.moveTo(-left - 5, top + 5);
          ctx.lineTo(left + 5, -top - 5);
          ctx.stroke();
          ctx.fillStyle = "#c1a56f";
          for (const [studX, studY] of [
            [left + 3, top + 3], [-left - 3, top + 3],
            [left + 3, -top - 3], [-left - 3, -top - 3],
          ]) {
            ctx.beginPath();
            ctx.arc(studX, studY, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (load.type === "heavy") {
          ctx.strokeStyle = "#c1a56f";
          ctx.lineWidth = 3;
          ctx.strokeRect(left + 4, top + 4, width - 8, height - 8);
          ctx.strokeStyle = "rgba(239, 216, 171, 0.72)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(left + 6, top + 7);
          ctx.lineTo(-left - 6, -top - 7);
          ctx.moveTo(-left - 6, top + 7);
          ctx.lineTo(left + 6, -top - 7);
          ctx.stroke();
          ctx.fillStyle = "#d6bb7c";
          for (const [studX, studY] of [
            [left + 3, top + 3], [-left - 3, top + 3],
            [left + 3, -top - 3], [-left - 3, -top - 3],
          ]) {
            ctx.beginPath();
            ctx.arc(studX, studY, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.fillStyle = "#ead9b5";
          ctx.fillRect(left + 4, top + 4, width - 8, height - 8);
          ctx.strokeStyle = "#a88448";
          ctx.lineWidth = 1;
          ctx.strokeRect(left + 4, top + 4, width - 8, height - 8);
          ctx.strokeStyle = "#8b6a3e";
          ctx.beginPath();
          ctx.moveTo(left + 8, -2);
          ctx.lineTo(-left - 7, -2);
          ctx.moveTo(left + 8, 2);
          ctx.lineTo(-left - 10, 2);
          ctx.stroke();
          ctx.fillStyle = "#702f39";
          ctx.beginPath();
          ctx.arc(width * 0.27, 0, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#d6bb7c";
          ctx.stroke();
        }
      }

      if (load.status === "delivered") {
        ctx.fillStyle = "#526247";
        ctx.font = '600 8px "Crimson Pro", Georgia, serif';
        ctx.textAlign = "center";
        ctx.fillText("DELIVERED", 0, height * 0.82);
      }
      this.drawCollisionOutline(ctx, load, collisionState);
      ctx.restore();
    }
  }

  drawStartingPlatform(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(56, 41, 31, 0.16)";
    ctx.beginPath();
    ctx.ellipse(111, 437, 72, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8a7052";
    ctx.beginPath();
    ctx.moveTo(64, 405);
    ctx.lineTo(144, 405);
    ctx.lineTo(162, 420);
    ctx.lineTo(82, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#cbb894";
    ctx.beginPath();
    ctx.moveTo(64, 387);
    ctx.lineTo(139, 387);
    ctx.lineTo(158, 402);
    ctx.lineTo(82, 402);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#a88448";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.strokeStyle = "#702f39";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(93, 386);
    ctx.lineTo(93, 354);
    ctx.stroke();
    ctx.fillStyle = "#702f39";
    ctx.beginPath();
    ctx.moveTo(94, 355);
    ctx.lineTo(116, 361);
    ctx.lineTo(94, 368);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#725b49";
    ctx.font = '12px "Crimson Pro", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText("FIRST MARK", 113, 465);
    ctx.restore();
  }

  drawDestinationPlatform(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(56, 41, 31, 0.17)";
    ctx.beginPath();
    ctx.ellipse(858, 177, 80, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#84694c";
    ctx.beginPath();
    ctx.moveTo(801, 166);
    ctx.lineTo(890, 166);
    ctx.lineTo(911, 180);
    ctx.lineTo(821, 180);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d0bd9a";
    ctx.beginPath();
    ctx.moveTo(801, 151);
    ctx.lineTo(887, 151);
    ctx.lineTo(905, 164);
    ctx.lineTo(820, 164);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#a88448";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    this.drawTower(ctx, 858, 151, 0.82);
    ctx.strokeStyle = "rgba(112, 47, 57, 0.8)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(888, 119);
    ctx.lineTo(888, 90);
    ctx.stroke();
    ctx.fillStyle = "#702f39";
    ctx.beginPath();
    ctx.moveTo(889, 91);
    ctx.lineTo(910, 97);
    ctx.lineTo(889, 104);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawEnvironmentalDecorations(ctx) {
    this.drawTower(ctx, 72, 264, 0.72);
    this.drawPine(ctx, 206, 367, 0.82);
    this.drawPine(ctx, 402, 414, 0.74);
    this.drawPine(ctx, 606, 366, 0.88);
    this.drawPine(ctx, 794, 299, 0.78);
    this.drawRock(ctx, 257, 480, 1.15);
    this.drawRock(ctx, 454, 412, 0.86);
    this.drawRock(ctx, 684, 367, 1.1);
    this.drawRock(ctx, 927, 256, 1.25);
    this.drawSprig(ctx, 344, 438, 1);
    this.drawSprig(ctx, 563, 394, 0.9);
    this.drawSprig(ctx, 766, 356, 0.85);
    this.drawSprig(ctx, 938, 400, 1.1);
    this.drawMarginalia(ctx);
  }

  drawTower(ctx, x, baseY, scale) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#a58b66";
    ctx.strokeStyle = "#73583f";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-18, -55);
    ctx.lineTo(-23, -61);
    ctx.lineTo(-13, -58);
    ctx.lineTo(-8, -64);
    ctx.lineTo(-2, -58);
    ctx.lineTo(7, -61);
    ctx.lineTo(11, -56);
    ctx.lineTo(19, -59);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#553d31";
    ctx.beginPath();
    ctx.moveTo(-5, -31);
    ctx.quadraticCurveTo(0, -39, 5, -31);
    ctx.lineTo(5, -14);
    ctx.lineTo(-5, -14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(245, 232, 205, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-13, -48);
    ctx.lineTo(-13, -8);
    ctx.moveTo(13, -46);
    ctx.lineTo(13, -8);
    ctx.stroke();
    ctx.restore();
  }

  drawPine(ctx, x, baseY, scale) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    ctx.strokeStyle = "#66503b";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1, -45);
    ctx.stroke();
    ctx.fillStyle = "#8b8060";
    for (const [top, width] of [[-50, 9], [-38, 14], [-25, 19]]) {
      ctx.beginPath();
      ctx.moveTo(0, top - 15);
      ctx.lineTo(-width, top + 8);
      ctx.lineTo(width, top + 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(83, 68, 47, 0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRock(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#b5a080";
    ctx.strokeStyle = "#786247";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(-13, -4);
    ctx.lineTo(-4, -11);
    ctx.lineTo(7, -8);
    ctx.lineTo(16, 1);
    ctx.lineTo(19, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 245, 221, 0.62)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9, -2);
    ctx.lineTo(-3, -7);
    ctx.lineTo(3, -6);
    ctx.stroke();
    ctx.restore();
  }

  drawSprig(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = "#786747";
    ctx.fillStyle = "#9b8a63";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-3, -17, 4, -32);
    ctx.stroke();
    for (const [leafX, leafY, direction] of [[-3, -9, -1], [1, -16, 1], [-1, -23, -1], [3, -29, 1]]) {
      ctx.beginPath();
      ctx.ellipse(leafX + direction * 4, leafY, 5, 2.4, direction * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  drawMarginalia(ctx) {
    ctx.save();
    ctx.strokeStyle = "rgba(139, 103, 53, 0.62)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(945, 76, 19, 0.3, Math.PI * 1.75);
    ctx.arc(945, 76, 14, Math.PI * 1.15, Math.PI * 2.5);
    ctx.stroke();
    ctx.fillStyle = "#702f39";
    ctx.beginPath();
    ctx.moveTo(945, 64);
    ctx.lineTo(948, 73);
    ctx.lineTo(957, 76);
    ctx.lineTo(948, 79);
    ctx.lineTo(945, 88);
    ctx.lineTo(942, 79);
    ctx.lineTo(933, 76);
    ctx.lineTo(942, 73);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawInclinometer(ctx, time, inclinometer) {
    const centerX = 878;
    const centerY = 410;
    const radius = 67;
    const shimmer = 0.96 + Math.sin(time / 1800) * 0.025;
    let needleAngle = inclinometer?.angle ?? 0;

    if (inclinometer && time > 0) {
      const progress = clampValue(
        (time - inclinometer.transitionStartedAt) / NEEDLE_TRANSITION_MS,
        0,
        1
      );
      const eased = progress * progress * (3 - 2 * progress);
      needleAngle = inclinometer.fromAngle
        + (inclinometer.angle - inclinometer.fromAngle) * eased;
    }

    ctx.save();
    ctx.fillStyle = "rgba(56, 41, 31, 0.17)";
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + 45, radius + 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#70563c";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(centerX - 26, centerY + 21);
    ctx.lineTo(centerX, centerY + 48);
    ctx.lineTo(centerX + 26, centerY + 21);
    ctx.stroke();
    ctx.strokeStyle = "#a88448";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 29, centerY + 24);
    ctx.lineTo(centerX, centerY + 51);
    ctx.lineTo(centerX + 29, centerY + 24);
    ctx.stroke();

    const face = ctx.createLinearGradient(0, centerY - radius, 0, centerY + 30);
    face.addColorStop(0, "#f5ebd4");
    face.addColorStop(1, "#d8c49e");
    ctx.fillStyle = face;
    ctx.strokeStyle = "#624b34";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(centerX - radius, centerY);
    ctx.arc(centerX, centerY, radius, Math.PI, Math.PI * 2);
    ctx.lineTo(centerX + radius, centerY + 15);
    ctx.quadraticCurveTo(centerX, centerY + 32, centerX - radius, centerY + 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#a88448";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 7, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 246, 221, 0.84)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 3, Math.PI + 0.08, Math.PI * 1.92);
    ctx.stroke();

    for (let degrees = -90; degrees <= 90; degrees += 5) {
      const radians = -Math.PI / 2 + degrees * (Math.PI / 180);
      const isMajor = degrees % 30 === 0;
      const isMedium = degrees % 10 === 0;
      const innerRadius = radius - (isMajor ? 25 : isMedium ? 17 : 10);
      const outerRadius = radius - 5;
      ctx.strokeStyle = degrees === 0 ? "#702f39" : "#806343";
      ctx.lineWidth = degrees === 0 ? 2 : isMajor ? 1.5 : 0.8;
      ctx.beginPath();
      ctx.moveTo(
        centerX + Math.cos(radians) * outerRadius,
        centerY + Math.sin(radians) * outerRadius
      );
      ctx.lineTo(
        centerX + Math.cos(radians) * innerRadius,
        centerY + Math.sin(radians) * innerRadius
      );
      ctx.stroke();
    }

    ctx.fillStyle = "#614a31";
    ctx.font = '9px "Crimson Pro", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let degrees = -90; degrees <= 90; degrees += 30) {
      const radians = -Math.PI / 2 + degrees * (Math.PI / 180);
      const labelRadius = radius - 38;
      const label = degrees > 0 ? `+${degrees}` : `${degrees}`;
      ctx.fillStyle = degrees === 0 ? "#702f39" : "#614a31";
      ctx.fillText(
        label,
        centerX + Math.cos(radians) * labelRadius,
        centerY + Math.sin(radians) * labelRadius
      );
    }

    if (inclinometer && time > 0 && inclinometer.activatedAt > 0) {
      const pulse = 1 - clampValue((time - inclinometer.activatedAt) / 520, 0, 1);
      if (pulse > 0) {
        ctx.strokeStyle = `rgba(168, 132, 72, ${pulse * 0.45})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + 13, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
    }

    const needleRadians = -Math.PI / 2 + needleAngle * (Math.PI / 180);
    const needleLength = radius - 26;
    const tipX = centerX + Math.cos(needleRadians) * needleLength;
    const tipY = centerY + Math.sin(needleRadians) * needleLength;
    ctx.save();
    ctx.shadowColor = "rgba(57, 41, 28, 0.28)";
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    ctx.strokeStyle = "#702f39";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = "#a88448";
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(
      centerX + Math.cos(needleRadians + Math.PI * 0.84) * 7,
      centerY + Math.sin(needleRadians + Math.PI * 0.84) * 7
    );
    ctx.lineTo(
      centerX + Math.cos(needleRadians - Math.PI * 0.84) * 7,
      centerY + Math.sin(needleRadians - Math.PI * 0.84) * 7
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.globalAlpha = shimmer;
    ctx.fillStyle = "#a88448";
    ctx.beginPath();
    ctx.arc(centerX, centerY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#553d2d";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = "#f4e3b5";
    ctx.beginPath();
    ctx.arc(centerX, centerY, 2, 0, Math.PI * 2);
    ctx.fill();

    const roundedAngle = Math.round(needleAngle);
    const angleLabel = roundedAngle > 0 ? `+${roundedAngle}°` : `${roundedAngle}°`;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#4f3929";
    ctx.font = '600 13px "Crimson Pro", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(angleLabel, centerX, centerY + 24);
    ctx.fillStyle = "#725b49";
    ctx.font = '8px "Crimson Pro", Georgia, serif';
    ctx.fillText("THE MEASURE", centerX, centerY + 39);
    ctx.restore();
  }

  drawRope(ctx, plumbBob, gravityAngle) {
    const anchor = plumbBob.cordAnchor;
    const position = plumbBob.position;
    const gravity = { x: -Math.sin(gravityAngle), y: Math.cos(gravityAngle) };
    const endX = position.x - gravity.x * plumbBob.radius * 1.12;
    const endY = position.y - gravity.y * plumbBob.radius * 1.12;
    const bend = Math.max(4, Math.hypot(position.x - anchor.x, position.y - anchor.y) * 0.025);
    const traceRope = () => {
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.quadraticCurveTo(
        (anchor.x + endX) / 2 - gravity.y * bend,
        (anchor.y + endY) / 2 + gravity.x * bend,
        endX,
        endY
      );
    };

    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(57, 41, 28, 0.24)";
    ctx.lineWidth = 4;
    traceRope();
    ctx.stroke();
    ctx.strokeStyle = "#614a31";
    ctx.lineWidth = 2;
    traceRope();
    ctx.stroke();
    ctx.strokeStyle = "rgba(239, 218, 172, 0.88)";
    ctx.lineWidth = 0.65;
    traceRope();
    ctx.stroke();

    ctx.fillStyle = "#8b6a3e";
    ctx.strokeStyle = "#513a27";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(anchor.x - 10, anchor.y - 7, 20, 7, 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#a88448";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(anchor.x, anchor.y + 2, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawPlumbBob(ctx, plumbBob, time, gravityAngle, collisionState = null) {
    const { x, y } = plumbBob.position;
    const radius = plumbBob.radius;
    const releaseAge = plumbBob.releasedAt === null ? Infinity : time - plumbBob.releasedAt;
    const releaseProgress = Math.max(0, Math.min(1, releaseAge / 300));
    const releaseScale = 1 + Math.sin(releaseProgress * Math.PI) * 0.07;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(gravityAngle);
    ctx.scale(releaseScale, releaseScale);

    if (plumbBob.isSelected || plumbBob.isHovered) {
      ctx.fillStyle = plumbBob.isSelected ? "rgba(193, 165, 111, 0.22)" : "rgba(193, 165, 111, 0.12)";
      ctx.beginPath();
      ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = plumbBob.isSelected ? "#a88448" : "rgba(168, 132, 72, 0.72)";
      ctx.lineWidth = plumbBob.isSelected ? 1.8 : 1.2;
      ctx.setLineDash(plumbBob.isSelected ? [] : [2, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, radius + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = "rgba(52, 37, 25, 0.2)";
    ctx.beginPath();
    ctx.ellipse(2, radius * 1.38, radius * 0.82, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = "rgba(56, 41, 31, 0.32)";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    const metal = ctx.createLinearGradient(-radius, 0, radius, 0);
    metal.addColorStop(0, "#79501e");
    metal.addColorStop(0.23, "#bd8a39");
    metal.addColorStop(0.48, "#f1d58b");
    metal.addColorStop(0.67, "#c09140");
    metal.addColorStop(1, "#70481d");
    ctx.fillStyle = metal;
    ctx.strokeStyle = "#4d3827";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.2);
    ctx.bezierCurveTo(radius * 0.22, -radius * 0.97, radius * 0.77, -radius * 0.72, radius * 0.72, -radius * 0.2);
    ctx.bezierCurveTo(radius * 0.66, radius * 0.38, radius * 0.3, radius * 0.83, 0, radius * 1.36);
    ctx.bezierCurveTo(-radius * 0.3, radius * 0.83, -radius * 0.66, radius * 0.38, -radius * 0.72, -radius * 0.2);
    ctx.bezierCurveTo(-radius * 0.77, -radius * 0.72, -radius * 0.22, -radius * 0.97, 0, -radius * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 239, 190, 0.84)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.43, -radius * 0.48);
    ctx.quadraticCurveTo(-radius * 0.3, -radius * 0.83, -radius * 0.08, -radius * 0.9);
    ctx.stroke();

    ctx.strokeStyle = "rgba(79, 53, 27, 0.7)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.52);
    ctx.lineTo(0, radius * 0.84);
    ctx.moveTo(-radius * 0.34, -radius * 0.1);
    ctx.quadraticCurveTo(0, radius * 0.04, radius * 0.34, -radius * 0.1);
    ctx.moveTo(-radius * 0.25, radius * 0.36);
    ctx.quadraticCurveTo(0, radius * 0.49, radius * 0.25, radius * 0.36);
    ctx.stroke();

    ctx.fillStyle = "#5f4022";
    ctx.beginPath();
    ctx.arc(0, -radius * 1.08, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f0d48a";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -radius * 1.08, 3.1, 0, Math.PI * 2);
    ctx.stroke();
    this.drawCollisionOutline(ctx, plumbBob, collisionState);
    ctx.restore();
  }

  drawGameplayInterface(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(56, 41, 31, 0.66)";
    ctx.font = '600 13px "Crimson Pro", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText(this.environment.name.toUpperCase(), 500, 48);
    ctx.strokeStyle = "rgba(139, 103, 53, 0.58)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(405, 57);
    ctx.lineTo(468, 57);
    ctx.moveTo(532, 57);
    ctx.lineTo(595, 57);
    ctx.stroke();
    ctx.fillStyle = "#a88448";
    ctx.beginPath();
    ctx.moveTo(500, 52);
    ctx.lineTo(503, 57);
    ctx.lineTo(500, 62);
    ctx.lineTo(497, 57);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#702f39";
    ctx.font = 'italic 13px "IM Fell English", Georgia, serif';
    ctx.textAlign = "left";
    ctx.fillText(
      this.environment.name === LEVEL_ONE_CONFIG.title ? "The first foothold" : "The crooked ascent",
      72,
      487
    );
    ctx.textAlign = "right";
    ctx.fillText(
      this.environment.name === LEVEL_ONE_CONFIG.title ? "A sure measure" : "Keep a careful measure",
      927,
      487
    );
    ctx.restore();
  }
}

class Game {
  constructor(app, canvas) {
    this.app = app;
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) {
      throw new Error("A 2D canvas context could not be created.");
    }

    this.state = new GameState();
    this.progress = this.loadProgress();
    this.state.unlockedLevels = this.progress.unlockedLevels;
    this.renderer = new FolioRenderer(this.context, this.state.environment);
    this.screenPanels = new Map(
      Array.from(this.app.querySelectorAll("[data-screen-panel]"), (panel) => [panel.dataset.screenPanel, panel])
    );
    this.preferences = this.loadPreferences();
    this.width = 0;
    this.height = 0;
    this.pixelRatio = 1;
    this.frameRequest = null;
    this.lastRenderTime = 0;
    this.activePointerId = null;
    this.activeLoadId = null;
    this.activeInteractionStartPosition = null;
    this.keyboardInteractionStartPosition = null;
    this.collisionFeedbackTimer = null;
    this.collisionRenderTimer = null;
    this.gameFeedbackTimer = null;
    this.gameFeedbackSequence = 0;
    this.gameFeedbackPriority = 0;
    this.gravityRotation = {
      fromAngle: 0,
      toAngle: 0,
      startedAt: 0,
      duration: 620,
      active: false,
      pendingTurns: 0,
      messageUntil: 0,
    };
    this.routeOptionSignature = "";
    this.loadCardSignature = "";
    this.objectiveStatusSignature = "";
    this.tutorialStepIndex = 0;
    this.pendingLevelIndex = 0;
    this.resizeObserver = new ResizeObserver(() => this.resize());

    this.app.addEventListener("click", (event) => this.handleClick(event));
    this.canvas.addEventListener("pointerdown", (event) => this.handlePointerDown(event));
    this.canvas.addEventListener("pointermove", (event) => this.handlePointerMove(event));
    this.canvas.addEventListener("pointerleave", () => this.handlePointerLeave());
    this.canvas.addEventListener("pointerup", (event) => this.handlePointerUp(event));
    this.canvas.addEventListener("pointercancel", () => this.cancelPlumbBobInteraction());
    this.canvas.addEventListener("lostpointercapture", (event) => this.handleLostPointerCapture(event));
    this.canvas.addEventListener("keydown", (event) => this.handleCanvasKeyDown(event));
    this.resizeObserver.observe(this.canvas);
    this.updatePreferenceControls();
    this.updateLevelCards();
    this.updateInclinometerReading();
    this.updateGravityHUD();
    this.updateEnvironmentalHUD();
    this.updateRouteHUD();
    this.updateLoadHUD();
    this.showScreen("menu", false);
    this.resize();
    this.scheduleFrame();
  }

  loadPreferences() {
    const defaults = {
      soundEffects: true,
      backgroundMusic: true,
      animations: true,
    };

    try {
      const saved = window.localStorage.getItem("gravity-of-ink-settings");
      if (!saved) return defaults;

      const parsed = JSON.parse(saved);
      for (const key of Object.keys(defaults)) {
        if (typeof parsed[key] === "boolean") {
          defaults[key] = parsed[key];
        }
      }
    } catch (error) {
      console.error("Could not load saved game settings.", error);
    }

    return defaults;
  }

  loadProgress() {
    try {
      const saved = window.localStorage.getItem("gravity-of-ink-progress");
      if (!saved) {
        return {
          level1Completed: false,
          level2Completed: false,
          level3Completed: false,
          level4Completed: false,
          unlockedLevels: 1,
        };
      }

      const parsed = JSON.parse(saved);
      const level1Completed = parsed.level1Completed === true;
      const level2Completed = level1Completed && parsed.level2Completed === true;
      const level3Completed = level2Completed && parsed.level3Completed === true;
      const level4Completed = level3Completed && parsed.level4Completed === true;
      return {
        level1Completed,
        level2Completed,
        level3Completed,
        level4Completed,
        unlockedLevels: level4Completed ? 5 : level3Completed ? 4 : level2Completed ? 3 : level1Completed ? 2 : 1,
      };
    } catch (error) {
      console.error("Could not load saved level progress.", error);
      return {
        level1Completed: false,
        level2Completed: false,
        level3Completed: false,
        level4Completed: false,
        unlockedLevels: 1,
      };
    }
  }

  saveProgress() {
    try {
      window.localStorage.setItem("gravity-of-ink-progress", JSON.stringify(this.progress));
    } catch (error) {
      console.error("Could not save level progress.", error);
      const message = this.app.querySelector("#level-selection-message");
      if (message) message.textContent = "Level progress could not be saved in this browser.";
    }
  }

  updateLevelCards() {
    for (const card of this.app.querySelectorAll("[data-level]")) {
      const levelIndex = Number(card.dataset.level);
      const unlocked = levelIndex < this.state.unlockedLevels;
      const status = card.querySelector(".level-status");
      card.disabled = !unlocked;
      card.classList.toggle("level-available", unlocked);
      card.classList.toggle("level-locked", !unlocked);
      if (levelIndex === 0 && status) {
        status.textContent = this.progress.level1Completed
          ? "Completed · replay any time"
          : "Available to play";
      } else if (levelIndex === 1 && status) {
        status.textContent = this.progress.level2Completed
          ? "Completed · replay any time"
          : unlocked ? "Unlocked · ready to play" : "Complete Level 1 to unlock";
      } else if (levelIndex === 2 && status) {
        status.textContent = this.progress.level3Completed
          ? "Completed · replay any time"
          : unlocked ? "Unlocked · ready to play" : "Complete Level 2 to unlock";
      } else if (levelIndex === 3 && status) {
        status.textContent = this.progress.level4Completed
          ? "Completed · replay any time"
          : unlocked ? "Unlocked · ready to play" : "Complete Level 3 to unlock";
      } else if (levelIndex === 4 && status) {
        status.textContent = unlocked ? "Unlocked · future folio" : "Sealed";
      }
      const name = card.querySelector(".level-name")?.textContent ?? `Level ${levelIndex + 1}`;
      card.setAttribute(
        "aria-label",
        unlocked
          ? `Level ${levelIndex + 1}, ${name}, unlocked`
          : `Level ${levelIndex + 1}, ${name}, locked. Complete the previous level to unlock.`
      );
    }
  }

  showLevelIntroduction(levelIndex) {
    const config = PLAYABLE_LEVEL_CONFIGS[levelIndex];
    if (levelIndex >= this.state.unlockedLevels) {
      const message = this.app.querySelector("#level-selection-message");
      if (message) {
        message.textContent = `Complete Level ${levelIndex} to unlock this folio.`;
      }
      this.showScreen("levels");
      return;
    }
    if (!config) {
      const message = this.app.querySelector("#level-selection-message");
      if (message) message.textContent = "This folio is unlocked, but its journey is not yet available.";
      this.showScreen("levels");
      return;
    }

    this.pendingLevelIndex = levelIndex;
    const screen = this.app.querySelector("#screen-level-intro");
    const number = this.app.querySelector("#level-intro-number");
    const difficulty = this.app.querySelector("#level-intro-difficulty");
    const title = this.app.querySelector("#level-intro-title");
    const description = this.app.querySelector("#level-intro-description");
    const illustration = this.app.querySelector(".level-intro-illustration");
    const startButton = this.app.querySelector('[data-action="start-level"]');
    if (screen) screen.dataset.level = String(levelIndex + 1);
    if (number) number.textContent = `LEVEL ${config.number}`;
    if (difficulty) difficulty.textContent = config.difficulty;
    if (title) title.textContent = config.title;
    if (description) description.textContent = config.description;
    if (illustration) {
      illustration.classList.toggle("level-two-illustration", levelIndex === 1);
      illustration.classList.toggle("level-three-illustration", levelIndex === 2);
      illustration.classList.toggle("level-four-illustration", levelIndex === 3);
    }
    if (startButton) startButton.disabled = levelIndex >= this.state.unlockedLevels;
    this.showScreen("level-intro");
  }

  getCurrentLevelConfig() {
    return PLAYABLE_LEVEL_CONFIGS[this.state.levelIndex] ?? LEVEL_ONE_CONFIG;
  }

  getCurrentLevelProgress() {
    if (this.state.levelIndex === 3) return this.state.levelFourProgress;
    if (this.state.levelIndex === 2) return this.state.levelThreeProgress;
    if (this.state.levelIndex === 1) return this.state.levelTwoProgress;
    return this.state.levelOneProgress;
  }

  getCurrentObjectiveDefinitions() {
    if (this.state.levelIndex === 3) return LEVEL_FOUR_OBJECTIVE_DEFINITIONS;
    if (this.state.levelIndex === 2) return LEVEL_THREE_OBJECTIVE_DEFINITIONS;
    if (this.state.levelIndex === 1) return LEVEL_TWO_OBJECTIVE_DEFINITIONS;
    return LEVEL_ONE_OBJECTIVE_DEFINITIONS;
  }

  getCurrentObjectiveStatus() {
    const progress = this.getCurrentLevelProgress();
    const route = this.state.route;
    if (this.state.levelIndex === 3) {
      const hazardSegments = new Set(
        this.state.environmental.obstacles
          .filter((obstacle) => obstacle.active)
          .map((obstacle) => obstacle.segmentId)
      );
      return {
        route: route.completedSegmentIds.length === route.segments.length,
        directions: progress.visitedGravityDirections.size >= 4,
        checkpoints: progress.completedCheckpointIds.size
          >= this.getCurrentLevelConfig().checkpointDefinitions.length,
        reposition: this.getCurrentLevelConfig().loadDefinitions
          .every((load) => progress.repositionedLoadIds.has(load.id)),
        balance: progress.balanceMaintained,
        obstacles: [...hazardSegments].every((id) =>
          route.completedSegmentIds.includes(id)
        ),
        deliveries: progress.deliveredLoadIds.size
          >= this.getCurrentLevelConfig().requiredDeliveryCount,
        destination: route.completed,
      };
    }
    if (this.state.levelIndex === 2) {
      const hazardSegments = new Set(
        this.state.environmental.obstacles
          .filter((obstacle) => obstacle.active)
          .map((obstacle) => obstacle.segmentId)
      );
      const checkpointCount = progress.completedCheckpointIds.size;
      const requiredLoads = this.getCurrentLevelConfig().loadDefinitions;
      return {
        route: route.completedSegmentIds.length === route.segments.length,
        distribution: requiredLoads.every((load) =>
          progress.repositionedLoadIds.has(load.id)
        ),
        checkpoints: checkpointCount
          >= this.getCurrentLevelConfig().checkpointDefinitions.length,
        gravity: this.state.gravityRotationCount >= 3,
        obstacles: [...hazardSegments].every((id) =>
          route.completedSegmentIds.includes(id)
        ),
        deliveries: progress.deliveredLoadIds.size
          >= this.getCurrentLevelConfig().requiredDeliveryCount,
        destination: route.completed,
      };
    }
    if (this.state.levelIndex === 1) {
      const hazardSegments = new Set(
        this.state.environmental.obstacles
          .filter((obstacle) => obstacle.active)
          .map((obstacle) => obstacle.segmentId)
      );
      return {
        route: route.completedSegmentIds.length === route.segments.length,
        reposition: this.getCurrentLevelConfig().loadDefinitions
          .every((load) => progress.repositionedLoadIds.has(load.id)),
        balance: progress.balanceMaintained,
        gravity: this.state.gravityRotationCount >= 2,
        obstacles: [...hazardSegments].every((id) => route.completedSegmentIds.includes(id)),
        deliveries: progress.deliveredLoadIds.size
          >= this.getCurrentLevelConfig().requiredDeliveryCount,
        destination: route.completed,
      };
    }

    return {
      tutorial: progress.tutorialComplete,
      reposition: progress.repositionedLoadIds.size > 0,
      balance: progress.balanceMaintained,
      route: route.completedSegmentIds.length >= Math.max(1, route.segments.length - 1),
      destination: route.completed,
      deliveries: progress.deliveredLoadIds.size >= LEVEL_ONE_CONFIG.requiredDeliveryCount,
    };
  }

  updateObjectivesHUD() {
    const list = this.app.querySelector("#objectives-list");
    const progressElement = this.app.querySelector("#objectives-progress");
    if (!list || !progressElement) return;

    const definitions = this.getCurrentObjectiveDefinitions();
    const completed = this.getCurrentObjectiveStatus();
    const completedCount = Object.values(completed).filter(Boolean).length;
    progressElement.textContent = `${completedCount} / ${definitions.length} complete`;
    const signature = definitions
      .map((objective) => `${objective.id}:${completed[objective.id]}`)
      .join("|");
    if (signature === this.objectiveStatusSignature) return;
    this.objectiveStatusSignature = signature;
    list.replaceChildren(...definitions.map((objective) => {
      const item = document.createElement("li");
      item.dataset.complete = String(completed[objective.id]);
      const mark = document.createElement("span");
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = completed[objective.id] ? "✓" : "○";
      const label = document.createElement("span");
      label.textContent = objective.label;
      item.append(mark, label);
      return item;
    }));
  }

  updateTutorialHUD() {
    const panel = this.app.querySelector("#tutorial-panel");
    const title = this.app.querySelector("#tutorial-title");
    const text = this.app.querySelector("#tutorial-text");
    const progress = this.app.querySelector("#tutorial-progress");
    const nextButton = this.app.querySelector("#tutorial-next");
    const skipButton = this.app.querySelector('[data-action="tutorial-skip"]');
    const replayButton = this.app.querySelector('[data-action="replay-tutorial"]');
    if (!panel || !title || !text || !progress || !nextButton) return;

    this.app.querySelectorAll(".tutorial-highlight").forEach((element) => {
      element.classList.remove("tutorial-highlight");
    });
    nextButton.disabled = this.state.gamePaused;
    if (skipButton) skipButton.disabled = this.state.gamePaused;
    if (replayButton) {
      replayButton.disabled = this.state.gamePaused;
      replayButton.hidden = this.state.levelIndex !== 0;
    }
    const step = LEVEL_ONE_TUTORIAL_STEPS[this.tutorialStepIndex];
    if (this.state.levelIndex !== 0 || !step || this.state.levelOneProgress.tutorialComplete) {
      panel.hidden = true;
      this.updateObjectivesHUD();
      return;
    }

    panel.hidden = false;
    title.textContent = step.title;
    text.textContent = step.text;
    progress.textContent = `Tutorial · ${this.tutorialStepIndex + 1} of ${LEVEL_ONE_TUTORIAL_STEPS.length}`;
    nextButton.textContent = this.tutorialStepIndex === LEVEL_ONE_TUTORIAL_STEPS.length - 1
      ? "Finish tutorial"
      : "Next";
    for (const selector of step.selectors) {
      this.app.querySelectorAll(selector).forEach((element) => element.classList.add("tutorial-highlight"));
    }
  }

  advanceTutorial(skip = false) {
    if (
      this.state.scene !== "gameplay"
      || this.state.gamePaused
      || this.state.levelOneProgress.tutorialComplete
    ) return;
    if (skip || this.tutorialStepIndex >= LEVEL_ONE_TUTORIAL_STEPS.length - 1) {
      this.state.levelOneProgress.tutorialComplete = true;
      this.tutorialStepIndex = LEVEL_ONE_TUTORIAL_STEPS.length;
      this.updateTutorialHUD();
      this.showGameFeedback(skip ? "Tutorial skipped. The objectives remain in view." : "Tutorial complete. Your journey begins.");
      this.updateObjectivesHUD();
      return;
    }
    this.tutorialStepIndex += 1;
    this.updateTutorialHUD();
  }

  replayTutorial() {
    if (this.state.scene !== "gameplay" || !this.state.gameRunning || this.state.gamePaused) return;
    this.state.levelOneProgress.tutorialComplete = false;
    this.tutorialStepIndex = 0;
    this.updateTutorialHUD();
    this.updateObjectivesHUD();
  }

  completeCurrentLevel() {
    const progress = this.getCurrentLevelProgress();
    if (progress.completionShown || !this.state.route.completed) return;
    const config = this.getCurrentLevelConfig();
    const definitions = this.getCurrentObjectiveDefinitions();
    if (!Object.values(this.getCurrentObjectiveStatus()).every(Boolean)) return;
    progress.completionShown = true;
    if (this.state.levelIndex === 0) this.progress.level1Completed = true;
    if (this.state.levelIndex === 1) this.progress.level2Completed = true;
    if (this.state.levelIndex === 2) this.progress.level3Completed = true;
    if (this.state.levelIndex === 3) this.progress.level4Completed = true;
    this.progress.unlockedLevels = Math.max(
      this.progress.unlockedLevels,
      this.state.levelIndex + 2
    );
    this.state.unlockedLevels = this.progress.unlockedLevels;
    this.saveProgress();
    this.updateLevelCards();
    const list = this.app.querySelector("#completion-objectives");
    if (list) {
      list.replaceChildren(...definitions.map((objective) => {
        const item = document.createElement("li");
        item.textContent = `✓ ${objective.label}`;
        return item;
      }));
    }
    const title = this.app.querySelector("#level-complete-title");
    const name = this.app.querySelector("#completion-level-name");
    const lede = this.app.querySelector("#completion-lede");
    if (title) title.textContent = `LEVEL ${config.number} COMPLETED`;
    if (name) name.textContent = config.title;
    if (lede) {
      lede.textContent = this.state.levelIndex === 0
        ? "You found your footing and carried the manuscript's weights safely home."
        : this.state.levelIndex === 1
          ? "You mastered the crooked trail and carried its varied cargo safely home."
          : this.state.levelIndex === 2
            ? "You read the hidden measure and unlocked the secrets of the forgotten chamber."
            : "You mastered every direction of gravity and set the rotating manuscript chamber in balance.";
    }
    const summary = this.app.querySelector("#completion-summary");
    if (summary) {
      const deliveries = progress.deliveredLoadIds.size;
      const deliveredText = this.state.levelIndex === 0
        ? `${deliveries} parchment bundles delivered`
        : this.state.levelIndex === 1
          ? `${deliveries} varied loads delivered`
          : this.state.levelIndex === 2
            ? `${deliveries} secret weights delivered`
            : `${deliveries} gravity loads delivered`;
      const nextFolio = this.state.levelIndex === 0
        ? "The Crooked Path is now unlocked."
        : this.state.levelIndex === 1
          ? "Weight of Secrets is now unlocked."
          : this.state.levelIndex === 2
            ? "Turning Gravity is now unlocked."
            : "The Final Manuscript is now unlocked.";
      summary.textContent = `${deliveredText} · ${this.state.route.completedSegmentIds.length} of ${this.state.route.segments.length} pathway sections completed. ${nextFolio}`;
    }
    this.showScreen("level-complete");
  }

  savePreferences() {
    try {
      window.localStorage.setItem("gravity-of-ink-settings", JSON.stringify(this.preferences));
      const message = this.app.querySelector("#settings-message");
      if (message) message.textContent = "Preferences are saved on this device.";
    } catch (error) {
      console.error("Could not save game settings.", error);
      const message = this.app.querySelector("#settings-message");
      if (message) message.textContent = "Settings changed, but could not be saved in this browser.";
    }
  }

  updatePreferenceControls() {
    for (const [setting, enabled] of Object.entries(this.preferences)) {
      const control = this.app.querySelector(`[data-setting="${setting}"]`);
      if (!control) continue;

      control.setAttribute("aria-checked", String(enabled));
      const stateLabel = control.querySelector(".toggle-state");
      if (stateLabel) stateLabel.textContent = enabled ? "ON" : "OFF";
    }

    this.app.classList.toggle("animations-disabled", !this.preferences.animations);
  }

  updateGameStatus() {
    const statusElement = this.app.querySelector("#game-status");
    if (!statusElement) return;

    const status = this.state.gamePaused
      ? "Paused"
      : this.state.scene === "gameplay" && this.state.route.completed
        ? "Level Completed"
        : this.state.scene === "gameplay" && this.state.gameRunning
          ? "Playing"
          : "Folio Prepared";
    if (statusElement.textContent !== status) statusElement.textContent = status;
    const statusKey = status.toLowerCase().replaceAll(" ", "-");
    if (statusElement.dataset.status !== statusKey) statusElement.dataset.status = statusKey;
  }

  showGameFeedback(message, duration = 2400, priority = 0) {
    if (
      !message
      || this.state.scene !== "gameplay"
      || !this.state.gameRunning
    ) return;

    const feedbackElement = this.app.querySelector("#game-feedback");
    if (!feedbackElement) return;
    if (!feedbackElement.hidden && feedbackElement.textContent === message) return;
    if (!feedbackElement.hidden && priority < this.gameFeedbackPriority) return;

    if (this.gameFeedbackTimer !== null) {
      window.clearTimeout(this.gameFeedbackTimer);
    }
    const sequence = ++this.gameFeedbackSequence;
    this.gameFeedbackPriority = priority;
    feedbackElement.textContent = message;
    feedbackElement.hidden = false;
    this.gameFeedbackTimer = window.setTimeout(() => {
      if (sequence !== this.gameFeedbackSequence) return;
      feedbackElement.hidden = true;
      feedbackElement.textContent = "";
      this.gameFeedbackTimer = null;
      this.gameFeedbackPriority = 0;
    }, duration);
  }

  clearGameFeedback() {
    if (this.gameFeedbackTimer !== null) {
      window.clearTimeout(this.gameFeedbackTimer);
      this.gameFeedbackTimer = null;
    }
    this.gameFeedbackSequence += 1;
    this.gameFeedbackPriority = 0;
    const feedbackElement = this.app.querySelector("#game-feedback");
    if (feedbackElement) {
      feedbackElement.hidden = true;
      feedbackElement.textContent = "";
    }
  }

  handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest("[data-action], [data-screen], [data-setting], [data-level], [data-route-segment], [data-load-id], [data-load-action]");
    if (!(control instanceof HTMLButtonElement) || !this.app.contains(control)) return;

    if (control.dataset.loadId) {
      this.selectLoad(control.dataset.loadId);
      return;
    }

    if (control.dataset.loadAction === "toggle") {
      this.toggleSelectedLoadTransport();
      return;
    }

    if (control.dataset.routeSegment) {
      this.selectRouteSegment(control.dataset.routeSegment);
      return;
    }

    if (control.dataset.screen) {
      this.showScreen(control.dataset.screen);
      return;
    }

    if (control.dataset.action === "begin") {
      this.showLevelIntroduction(0);
    } else if (control.dataset.action === "start-level") {
      this.startLevel(this.pendingLevelIndex);
    } else if (control.dataset.action === "level-intro-back") {
      this.showScreen("levels");
    } else if (control.dataset.action === "back") {
      this.showScreen("menu");
    } else if (control.dataset.action === "pause") {
      this.setPaused(true);
    } else if (control.dataset.action === "resume") {
      this.setPaused(false);
    } else if (control.dataset.action === "restart") {
      this.startLevel(this.state.levelIndex);
    } else if (control.dataset.action === "reset-measurement") {
      this.resetInclinometerToReference();
    } else if (control.dataset.action === "travel-route") {
      this.startRouteTravel();
    } else if (control.dataset.action === "restart-route") {
      this.restartRoute();
    } else if (control.dataset.action === "tutorial-next") {
      this.advanceTutorial();
    } else if (control.dataset.action === "tutorial-skip") {
      this.advanceTutorial(true);
    } else if (control.dataset.action === "replay-tutorial") {
      this.replayTutorial();
    } else if (control.dataset.action === "continue-level" || control.dataset.action === "level-selection") {
      this.showScreen("levels");
    } else if (control.dataset.action === "replay-level") {
      this.startLevel(this.state.levelIndex);
    } else if (control.dataset.setting) {
      this.toggleSetting(control.dataset.setting);
    } else if (control.dataset.level !== undefined) {
      const levelIndex = Number(control.dataset.level);
      this.showLevelIntroduction(levelIndex);
    }
  }

  toggleSetting(setting) {
    if (!Object.hasOwn(this.preferences, setting)) return;
    this.preferences[setting] = !this.preferences[setting];
    this.updatePreferenceControls();
    this.savePreferences();
  }

  canInteractWithPlumbBob() {
    const plumbBob = this.state.plumbBob;
    return this.state.mode === "playing"
      && this.state.scene === "gameplay"
      && this.state.gameRunning
      && !this.state.gamePaused
      && plumbBob.active
      && plumbBob.visible;
  }

  registerPlayerAction(feedback = null) {
    this.state.actionCount += 1;
    if (feedback) this.showGameFeedback(feedback);
    if (this.state.actionCount === this.state.actionsPerGravityTurn - 1) {
      this.showGameFeedback(
        "Gravity will shift clockwise after your next action. Prepare to adjust.",
        4500,
        1
      );
    }
    if (checkGravityActionThreshold(this.state)) {
      this.rotateGravityClockwise();
      return;
    }
    this.updateGravityHUD();
  }

  rotateGravityClockwise() {
    const now = performance.now();
    rotateGravityClockwise(this.state);
    if (this.state.levelIndex === 3) {
      this.state.levelFourProgress.visitedGravityDirections.add(this.state.gravityDirection);
    }
    this.state.actionCount = 0;
    if (this.gravityRotation.active && this.preferences.animations) {
      this.gravityRotation.pendingTurns += 1;
    } else {
      const currentAngle = this.getGravityVisualAngle(now);
      this.gravityRotation.fromAngle = currentAngle;
      this.gravityRotation.toAngle = currentAngle + Math.PI / 2;
      this.gravityRotation.startedAt = now;
      this.gravityRotation.active = this.preferences.animations;
      this.gravityRotation.pendingTurns = 0;
    }
    this.gravityRotation.messageUntil = this.preferences.animations ? now + 1300 : 0;
    if (!this.gravityRotation.active) {
      this.gravityRotation.fromAngle = this.gravityRotation.toAngle;
    }

    const bobMovement = updatePlumbBobGravityBehaviour(this.state, this.preferences.animations);
    this.updateCollisionFeedback(this.state.plumbBob, bobMovement.collisions);
    this.updateGravityHUD();
    this.updateInclinometerReading();
    this.requestRender();
    const shiftMessages = {
      left: "Gravity Turns Left!",
      up: "Gravity Turns Upward!",
      right: "Gravity Turns Right!",
      down: "Gravity Turns Down!",
    };
    this.showGameFeedback(
      shiftMessages[this.state.gravityDirection] || "Gravity Shifted!",
      3000,
      2
    );
  }

  getGravityVisualAngle(time) {
    const rotation = this.gravityRotation;
    if (!rotation.active) return rotation.toAngle;
    if (time <= rotation.startedAt) return rotation.fromAngle;
    const progress = clampValue((time - rotation.startedAt) / rotation.duration, 0, 1);
    const eased = progress * progress * (3 - 2 * progress);
    return rotation.fromAngle + (rotation.toAngle - rotation.fromAngle) * eased;
  }

  advanceGravityRotation(time) {
    if (this.gravityRotation.active && time - this.gravityRotation.startedAt >= this.gravityRotation.duration) {
      this.gravityRotation.fromAngle = this.gravityRotation.toAngle;
      if (this.gravityRotation.pendingTurns > 0) {
        this.gravityRotation.pendingTurns -= 1;
        this.gravityRotation.toAngle += Math.PI / 2;
        this.gravityRotation.startedAt = time;
      } else {
        this.gravityRotation.active = false;
      }
      this.updateGravityHUD();
      if (!this.gravityRotation.active) this.updateBalanceHUD();
    }
    if (
      !this.gravityRotation.active
      && this.gravityRotation.messageUntil > 0
      && time >= this.gravityRotation.messageUntil
    ) {
      this.gravityRotation.messageUntil = 0;
      this.updateGravityHUD();
    }
  }

  updateGravityHUD() {
    const directionElement = this.app.querySelector("#gravity-direction");
    const arrowElement = this.app.querySelector("#gravity-arrow");
    const actionCountElement = this.app.querySelector("#gravity-action-count");
    const remainingElement = this.app.querySelector("#gravity-next-shift");
    const feedbackElement = this.app.querySelector("#gravity-feedback");
    const panel = this.app.querySelector("#gravity-hud");
    if (
      !directionElement
      || !arrowElement
      || !actionCountElement
      || !remainingElement
      || !feedbackElement
      || !panel
    ) return;

    const direction = GRAVITY_DIRECTIONS.find(
      (candidate) => candidate.id === this.state.gravityDirection
    );
    if (!direction) throw new Error(`Unknown gravity direction: ${this.state.gravityDirection}`);

    directionElement.textContent = direction.label;
    arrowElement.textContent = "↓";
    arrowElement.style.setProperty(
      "--gravity-rotation",
      `${this.state.gravityRotationCount * 90}deg`
    );
    actionCountElement.textContent = String(this.state.actionCount);
    const remaining = this.state.actionsPerGravityTurn - this.state.actionCount;
    remainingElement.textContent = `Next shift: ${remaining} ${remaining === 1 ? "action" : "actions"}`;
    panel.dataset.direction = direction.id;
    panel.classList.toggle("is-shifting", this.gravityRotation.active);
    const compass = this.app.querySelector("#gravity-compass");
    if (compass) {
      compass.querySelectorAll("[data-direction]").forEach((indicator) => {
        indicator.classList.toggle(
          "is-current",
          indicator.dataset.direction === direction.id
        );
      });
    }
    feedbackElement.textContent = this.gravityRotation.active
      ? "Gravity Shifted! Recalculating balance."
      : performance.now() < this.gravityRotation.messageUntil
        ? "Gravity Shifted!"
        : "A clockwise shift follows every five actions.";
  }

  updateEnvironmentalHUD() {
    const environmental = this.state.environmental;
    const route = this.state.route;
    updateEnvironmentalInteractions(
      environmental,
      route,
      this.state.loads,
      this.state.plumbBob
    );

    const blockedSignature = [...getBlockedRouteSegmentIds(environmental)].sort().join("|");
    if (blockedSignature !== environmental.blockedSegmentSignature) {
      environmental.blockedSegmentSignature = blockedSignature;
      this.routeOptionSignature = "";
      if (this.state.scene === "gameplay") this.updateRouteHUD();
    }

    const feedback = getEnvironmentalFeedback(this.state);
    const previousStatus = environmental.status;
    const previousMessage = environmental.message;
    environmental.status = feedback.status;
    environmental.headline = feedback.headline;
    environmental.message = feedback.message;
    if (
      feedback.status !== "safe"
      && (feedback.status !== previousStatus || feedback.message !== previousMessage)
    ) {
      this.showGameFeedback(feedback.message);
    }

    const panel = this.app.querySelector("#environment-hud");
    const headline = this.app.querySelector("#environment-status");
    const message = this.app.querySelector("#environment-message");
    if (panel && panel.dataset.status !== feedback.status) {
      panel.dataset.status = feedback.status;
    }
    if (headline && headline.textContent !== feedback.headline) {
      headline.textContent = feedback.headline;
    }
    if (message && message.textContent !== feedback.message) {
      message.textContent = feedback.message;
    }
  }

  updateCollisionFeedback(object, collisions, now = performance.now(), transient = false) {
    const state = this.state.collisionState;
    const previous = state.activeByObject.get(object.id);
    const previousFeedbackUntil = state.feedbackUntil;
    if (collisions.length > 0) {
      const signature = collisions
        .flatMap((collision) => collision.objectIds)
        .sort()
        .join("|");
      if (!transient) {
        state.activeByObject.set(object.id, {
          signature,
          position: { ...object.position },
        });
      }
      state.highlightedUntil.set(object.id, now + 650);
      for (const collision of collisions) {
        if (collision.otherObjectId) {
          state.highlightedUntil.set(collision.otherObjectId, now + 650);
        }
      }

      if (!previous || previous.signature !== signature) {
        const hasBoundary = collisions.some((collision) =>
          collision.kind === "boundary" || collision.kind === "pathway"
        );
        state.feedback = hasBoundary
          ? "Pathway Blocked!"
          : object.collisionKind === "load"
            ? "Load Movement Restricted."
            : "Obstacle Contact Detected.";
        state.feedbackUntil = now + 1200;
        this.showGameFeedback(state.feedback);
      }
    } else if (
      !transient
      && previous
      && Math.hypot(
        object.position.x - previous.position.x,
        object.position.y - previous.position.y
      ) > COLLISION_STEP_SIZE
      && state.activeByObject.delete(object.id)
      && state.activeByObject.size === 0
    ) {
      state.feedback = "Safe Movement Restored.";
      state.feedbackUntil = now + 850;
      this.showGameFeedback(state.feedback);
    }

    if (state.feedbackUntil !== previousFeedbackUntil) {
      if (this.collisionFeedbackTimer !== null) {
        window.clearTimeout(this.collisionFeedbackTimer);
      }
      const scheduledUntil = state.feedbackUntil;
      this.collisionFeedbackTimer = window.setTimeout(() => {
        this.collisionFeedbackTimer = null;
        if (this.state.collisionState.feedbackUntil !== scheduledUntil) return;
        this.updateCollisionHUD(performance.now());
      }, Math.max(0, scheduledUntil - now));
    }
    if (!this.preferences.animations) {
      if (this.collisionRenderTimer !== null) {
        window.clearTimeout(this.collisionRenderTimer);
      }
      this.collisionRenderTimer = window.setTimeout(() => {
        this.collisionRenderTimer = null;
        this.requestRender();
      }, 660);
    }
    this.updateCollisionHUD(now);
  }

  updateCollisionHUD(now = performance.now()) {
    const state = this.state.collisionState;
    const feedbackElement = this.app.querySelector("#collision-feedback");
    const panel = this.app.querySelector("#environment-hud");
    if (!feedbackElement || !panel) return;
    const visible = Boolean(state.feedback) && now < state.feedbackUntil;
    feedbackElement.hidden = !visible;
    feedbackElement.textContent = visible ? state.feedback : "";
    panel.classList.toggle("has-collision", visible);
  }

  canvasPointToScene(clientX, clientY) {
    const bounds = this.canvas.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return null;

    const { width, height } = this.state.environment;
    const scale = Math.min(bounds.width / width, bounds.height / height);
    const offsetX = (bounds.width - width * scale) / 2;
    const offsetY = (bounds.height - height * scale) / 2;
    return {
      x: (clientX - bounds.left - offsetX) / scale,
      y: (clientY - bounds.top - offsetY) / scale,
    };
  }

  isPlumbBobHit(point) {
    const plumbBob = this.state.plumbBob;
    const dx = point.x - plumbBob.position.x;
    const dy = point.y - plumbBob.position.y;
    const hitRadius = plumbBob.radius + 13;
    return dx * dx + dy * dy <= hitRadius * hitRadius;
  }

  getLoadAt(point) {
    return [...this.state.loads].reverse().find((load) =>
      load.visible
      && load.status !== "delivered"
      && Math.abs(point.x - load.position.x) <= load.dimensions.width / 2 + 8
      && Math.abs(point.y - load.position.y) <= load.dimensions.height / 2 + 8
    ) ?? null;
  }

  handlePointerDown(event) {
    if (
      !this.canInteractWithPlumbBob()
      || !event.isPrimary
      || (event.pointerType === "mouse" && event.button !== 0)
    ) return;

    const point = this.canvasPointToScene(event.clientX, event.clientY);
    if (!point) return;

    if (!this.isPlumbBobHit(point)) {
      const load = this.getLoadAt(point);
      if (load) {
        event.preventDefault();
        this.canvas.focus({ preventScroll: true });
        this.selectLoad(load.id);
        if (load.status !== "available" || this.state.route.isMoving) return;

        this.activePointerId = event.pointerId;
        this.activeLoadId = load.id;
        this.activeInteractionStartPosition = { ...load.position };
        load.isSelected = true;
        load.isMoving = true;
        load.isSettling = false;
        load.targetPosition.x = load.position.x;
        load.targetPosition.y = load.position.y;
        load.velocity.x = 0;
        load.velocity.y = 0;
        load.movementStatus = "dragging";
        load.dragOffset = {
          x: load.position.x - point.x,
          y: load.position.y - point.y,
        };
        this.canvas.classList.add("is-load-dragging");
        this.canvas.setPointerCapture(event.pointerId);
        this.updateLoadHUD(`${load.label} selected. Drag to reposition.`);
        this.requestRender();
        return;
      }

      const nearest = findNearestNavigableSegment(point, this.state.route);
      if (!nearest.segment || nearest.distance > PATH_HIT_RADIUS) return;
      event.preventDefault();
      this.canvas.focus({ preventScroll: true });
      this.selectRouteSegment(nearest.segment.id);
      this.requestRender();
      return;
    }

    event.preventDefault();
    const plumbBob = this.state.plumbBob;
    this.activePointerId = event.pointerId;
    this.activeInteractionStartPosition = { ...plumbBob.position };
    plumbBob.isSelected = true;
    plumbBob.isMoving = true;
    plumbBob.isSettling = false;
    plumbBob.targetPosition.x = plumbBob.position.x;
    plumbBob.targetPosition.y = plumbBob.position.y;
    plumbBob.velocity.x = 0;
    plumbBob.velocity.y = 0;
    plumbBob.movementState = "dragging";
    plumbBob.dragOffset.x = plumbBob.position.x - point.x;
    plumbBob.dragOffset.y = plumbBob.position.y - point.y;
    this.canvas.classList.add("is-plumb-bob-dragging");
    this.canvas.setPointerCapture(event.pointerId);
    this.canvas.focus({ preventScroll: true });
    this.updatePlumbBobHUD("Selected · drag to position");
    this.requestRender();
  }

  handlePointerMove(event) {
    if (!this.canInteractWithPlumbBob()) return;

    if (this.activePointerId !== null) {
      if (event.pointerId !== this.activePointerId) return;
      const point = this.canvasPointToScene(event.clientX, event.clientY);
      if (!point) return;
      if (this.activeLoadId) {
        const load = this.state.loads.find((candidate) => candidate.id === this.activeLoadId);
        if (!load) throw new Error("The selected cargo load is missing from game state.");
        this.updateLoadPosition(load, {
          x: point.x + load.dragOffset.x,
          y: point.y + load.dragOffset.y,
        });
        this.updateLoadHUD();
        this.requestRender();
        return;
      }
      const plumbBob = this.state.plumbBob;
      this.updatePlumbBobPosition({
        x: point.x + plumbBob.dragOffset.x,
        y: point.y + plumbBob.dragOffset.y,
      });
      this.requestRender();
      return;
    }

    if (event.pointerType === "touch") return;
    const point = this.canvasPointToScene(event.clientX, event.clientY);
    if (!point) return;
    const plumbBob = this.state.plumbBob;
    const isBobHovered = this.isPlumbBobHit(point);
    const nearest = findNearestNavigableSegment(point, this.state.route);
    const canSelectRoute = !this.state.route.isMoving
      && !this.state.route.completed
      && nearest.available;
    const hoveredSegmentIndex = isBobHovered || nearest.distance > PATH_HIT_RADIUS || !canSelectRoute
      ? -1
      : this.state.route.segments.indexOf(nearest.segment);
    const bobHoverChanged = plumbBob.isHovered !== isBobHovered;
    const segmentHoverChanged = this.state.inclinometer.hoveredSegmentIndex !== hoveredSegmentIndex;
    if (!bobHoverChanged && !segmentHoverChanged) return;

    plumbBob.isHovered = isBobHovered;
    this.state.inclinometer.hoveredSegmentIndex = hoveredSegmentIndex;
    this.canvas.classList.toggle("is-plumb-bob-hovered", isBobHovered);
    this.canvas.classList.toggle("is-measuring-segment-hovered", hoveredSegmentIndex >= 0);
    this.requestRender();
  }

  handlePointerLeave() {
    if (
      this.activePointerId !== null
      || (!this.state.plumbBob.isHovered && this.state.inclinometer.hoveredSegmentIndex < 0)
    ) return;
    this.state.plumbBob.isHovered = false;
    this.state.inclinometer.hoveredSegmentIndex = -1;
    this.canvas.classList.remove("is-plumb-bob-hovered", "is-measuring-segment-hovered");
    this.requestRender();
  }

  canUseRouteControls() {
    return this.state.scene === "gameplay"
      && this.state.gameRunning
      && !this.state.gamePaused;
  }

  showRouteCollisionFeedback(segment) {
    const collision = detectSegmentObstacleCollision(
      segment,
      ROUTE_PLAYER_COLLISION_BODY,
      this.state.environmental.obstacles
    );
    if (collision) {
      this.updateCollisionFeedback(ROUTE_PLAYER_COLLISION_BODY, [collision], performance.now(), true);
    }
  }

  selectRouteSegment(segmentId) {
    const route = this.state.route;
    if (!this.canUseRouteControls()) return false;
    if (route.isMoving) {
      route.message = "Finish crossing this passage before choosing another.";
      this.updateRouteHUD();
      return false;
    }
    if (route.completed) {
      route.message = "The destination has been reached. Restart the route to travel again.";
      this.updateRouteHUD();
      return false;
    }

    const segment = getAvailableRouteSegments(route).find((candidate) => candidate.id === segmentId);
    if (!segment) {
      route.message = "That passage is not connected yet. Follow the highlighted route.";
      this.updateRouteHUD();
      this.requestRender();
      return false;
    }
    if (isRouteSegmentBlocked(this.state.environmental, segment.id, segment)) {
      route.message = "Route section blocked. Choose another connected passage.";
      this.showRouteCollisionFeedback(segment);
      this.updateEnvironmentalHUD();
      this.updateRouteHUD();
      this.requestRender();
      return false;
    }

    route.selectedSegmentId = segment.id;
    route.message = this.getRouteSelectionMessage(segment);
    refreshRouteSegmentStates(route);
    this.state.inclinometer.activeSegmentIndex = route.segments.indexOf(segment);
    this.state.inclinometer.activatedAt = performance.now();
    this.updateInclinometerReading();
    this.updateEnvironmentalHUD();
    this.updateRouteHUD();
    this.requestRender();
    return true;
  }

  selectLoad(loadId) {
    if (!this.canUseRouteControls()) return false;
    if (this.state.route.isMoving) {
      this.updateLoadHUD("Wait for the route passage to finish before changing cargo.");
      return false;
    }

    const load = this.state.loads.find((candidate) => candidate.id === loadId);
    if (!load || load.status === "delivered") return false;

    const previous = this.state.loads.find((candidate) => candidate.id === this.state.selectedLoadId);
    if (previous && previous !== load) {
      previous.isSelected = false;
      if (previous.status === "available") previous.active = false;
    }
    this.state.selectedLoadId = load.id;
    load.isSelected = true;
    if (load.status === "available") load.active = true;
    this.updateBalanceState();
    this.updateLoadHUD(`${load.label} selected.`);
    this.showGameFeedback(`${load.label} selected.`);
    this.requestRender();
    return true;
  }

  updateLoadPosition(load, position, immediate = false) {
    const movement = resolveCollisionMovement(
      this.state,
      load,
      load.position,
      position,
      this.state.route.segments
    );
    load.targetPosition.x = movement.position.x;
    load.targetPosition.y = movement.position.y;
    load.active = true;

    if (immediate || !this.preferences.animations) {
      load.previousPosition.x = load.position.x;
      load.previousPosition.y = load.position.y;
      load.position.x = load.targetPosition.x;
      load.position.y = load.targetPosition.y;
      load.velocity.x = 0;
      load.velocity.y = 0;
      load.isSettling = false;
      load.movementStatus = "resting";
    } else {
      load.isSettling = true;
      load.movementStatus = "settling";
    }
    this.updateCollisionFeedback(load, movement.collisions);
    this.updateBalanceState();
  }

  toggleSelectedLoadTransport() {
    if (!this.canUseRouteControls()) return;
    const load = this.state.loads.find((candidate) => candidate.id === this.state.selectedLoadId);
    if (!load || load.status === "delivered") {
      this.updateLoadHUD("Select an available load before changing the caravan.");
      return;
    }
    if (this.state.route.isMoving || this.state.route.completed) {
      this.updateLoadHUD("Finish or restart the route before changing cargo.");
      return;
    }

    if (load.status === "available") {
      const aboardLoads = this.state.loads
        .filter((candidate) => candidate.status === "aboard")
        .sort((first, second) => first.caravanOrder - second.caravanOrder);
      aboardLoads.forEach((candidate, index) => {
        candidate.caravanOrder = index + 1;
      });
      const aboardCount = aboardLoads.length;
      if (aboardCount >= this.state.maxCaravanLoads) {
        this.updateLoadHUD(`The caravan holds ${this.state.maxCaravanLoads} loads. Deliver its cargo first.`);
        return;
      }

      load.caravanOrder = aboardCount + 1;
      load.status = "aboard";
      load.active = true;
      load.requiresPath = true;
      load.movementStatus = "loaded";
      load.routeDistance = this.state.route.traveledDistance - load.caravanOrder * LOAD_CARAVAN_SPACING;
      const position = getCaravanLoadPosition(this.state.route, load);
      load.position.x = position.x;
      load.position.y = position.y;
      load.targetPosition.x = position.x;
      load.targetPosition.y = position.y;
      load.velocity.x = 0;
      load.velocity.y = 0;
      this.updateCarriedLoadPositions();
      this.updateLoadHUD(`${load.label} loaded. Transportation ready.`);
    } else {
      load.status = "available";
      load.active = load.isSelected;
      load.requiresPath = false;
      load.movementStatus = "staged";
      load.caravanOrder = 0;
      const remainingLoads = this.state.loads
        .filter((candidate) => candidate.status === "aboard")
        .sort((first, second) => first.caravanOrder - second.caravanOrder);
      remainingLoads.forEach((candidate, index) => {
        candidate.caravanOrder = index + 1;
      });
      this.updateCarriedLoadPositions();
      this.updateLoadHUD(`${load.label} returned to staging.`);
    }
    this.updateBalanceState();
    this.registerPlayerAction(
      load.status === "aboard" ? "Load added to the caravan." : "Load returned to staging."
    );
  }

  updateCarriedLoadPositions() {
    const route = this.state.route;
    const aboardLoads = this.state.loads
      .filter((load) => load.status === "aboard")
      .sort((first, second) => first.caravanOrder - second.caravanOrder);
    const deliveredLoads = [];

    for (const load of aboardLoads) {
      load.routeDistance = route.traveledDistance - load.caravanOrder * LOAD_CARAVAN_SPACING;
      const position = getCaravanLoadPosition(route, load);
      load.previousPosition.x = load.position.x;
      load.previousPosition.y = load.position.y;
      load.position.x = position.x;
      load.position.y = position.y;
      load.targetPosition.x = position.x;
      load.targetPosition.y = position.y;
      load.velocity.x = 0;
      load.velocity.y = 0;
      load.isSettling = false;
      load.requiresPath = load.routeDistance >= 0;
      load.movementStatus = route.isMoving ? "transporting" : "loaded";
      if (load.requiresPath) {
        const pathBoundary = detectPathwayBoundaryCollision(load, position, route.segments);
        if (pathBoundary) {
          const nearest = findNearestPathSegment(position, route.segments);
          if (nearest.point) {
            load.position.x = nearest.point.x;
            load.position.y = nearest.point.y;
            load.targetPosition.x = nearest.point.x;
            load.targetPosition.y = nearest.point.y;
          }
          this.updateCollisionFeedback(load, [pathBoundary]);
        }
      }
      if (route.completed) {
        load.status = "delivered";
        this.getCurrentLevelProgress().deliveredLoadIds.add(load.id);
        load.active = false;
        load.requiresPath = false;
        load.isSelected = false;
        load.movementStatus = "delivered";
        load.routeDistance = route.totalLength;
        const deliveryOffset =
          (load.caravanOrder - (aboardLoads.length + 1) / 2) * LOAD_DELIVERY_SPACING;
        const deliveryX = clampValue(
          route.destinationPoint.x + deliveryOffset,
          this.state.environment.playableBounds.left + load.dimensions.width / 2,
          this.state.environment.playableBounds.right - load.dimensions.width / 2
        );
        load.position.x = deliveryX;
        load.position.y = route.destinationPoint.y + 13;
        load.targetPosition.x = deliveryX;
        load.targetPosition.y = load.position.y;
        if (this.state.selectedLoadId === load.id) this.state.selectedLoadId = null;
        deliveredLoads.push(load);
      }
    }

    const deliveryMessage = deliveredLoads
      .map((load) => `${load.label} successfully transported.`)
      .join(" ");
    this.updateLoadHUD(deliveryMessage || null);
    this.updateObjectivesHUD();
    if (deliveredLoads.length > 0) {
      this.showGameFeedback(
        deliveredLoads.length === 1
          ? "Load successfully delivered."
          : `${deliveredLoads.length} loads successfully delivered.`
      );
    }
  }

  advanceLoadMovement(deltaTime) {
    for (const load of this.state.loads) {
      if ((!load.isMoving && !load.isSettling) || deltaTime <= 0) continue;

      const delta = Math.min(deltaTime, 0.05);
      const accelerationX =
        (load.targetPosition.x - load.position.x) * LOAD_MOVEMENT.spring
        - load.velocity.x * LOAD_MOVEMENT.damping
        + this.state.gravityVector.x * load.weight * 4;
      const accelerationY =
        (load.targetPosition.y - load.position.y) * LOAD_MOVEMENT.spring
        - load.velocity.y * LOAD_MOVEMENT.damping
        + this.state.gravityVector.y * load.weight * 4;
      load.velocity.x += accelerationX * delta;
      load.velocity.y += accelerationY * delta;

      const speed = Math.hypot(load.velocity.x, load.velocity.y);
      if (speed > LOAD_MOVEMENT.maxSpeed) {
        const speedScale = LOAD_MOVEMENT.maxSpeed / speed;
        load.velocity.x *= speedScale;
        load.velocity.y *= speedScale;
      }

      load.previousPosition.x = load.position.x;
      load.previousPosition.y = load.position.y;
      const desired = {
        x: load.position.x + load.velocity.x * delta,
        y: load.position.y + load.velocity.y * delta,
      };
      const movement = resolveCollisionMovement(
        this.state,
        load,
        load.position,
        desired,
        this.state.route.segments
      );
      const blockedX = Math.abs(movement.position.x - desired.x) > 0.05;
      const blockedY = Math.abs(movement.position.y - desired.y) > 0.05;
      load.position.x = movement.position.x;
      load.position.y = movement.position.y;
      if (blockedX) {
        load.velocity.x = 0;
        load.targetPosition.x = movement.position.x;
      }
      if (blockedY) {
        load.velocity.y = 0;
        load.targetPosition.y = movement.position.y;
      }
      this.updateCollisionFeedback(load, movement.collisions);

      const remainingDistance = Math.hypot(
        load.targetPosition.x - load.position.x,
        load.targetPosition.y - load.position.y
      );
      const remainingSpeed = Math.hypot(load.velocity.x, load.velocity.y);
      if (
        remainingDistance <= LOAD_MOVEMENT.snapDistance
        && remainingSpeed <= LOAD_MOVEMENT.snapSpeed
      ) {
        load.position.x = load.targetPosition.x;
        load.position.y = load.targetPosition.y;
        load.velocity.x = 0;
        load.velocity.y = 0;
        load.isSettling = false;
        load.movementStatus = load.isMoving ? "dragging" : "resting";
      }
    }
  }

  updateLoadHUD(feedback = null) {
    const loads = this.state.loads;
    const list = this.app.querySelector("#load-list");
    const totalCount = this.app.querySelector("#load-total-count");
    const deliveredCount = this.app.querySelector("#load-delivered-count");
    const remainingCount = this.app.querySelector("#load-remaining-count");
    const aboardCount = this.app.querySelector("#load-aboard-count");
    const transportedWeight = this.app.querySelector("#load-transported-weight");
    const selectedName = this.app.querySelector("#load-selected-name");
    const feedbackElement = this.app.querySelector("#load-feedback");
    const actionButton = this.app.querySelector("#load-action");
    if (
      !list
      || !totalCount
      || !deliveredCount
      || !remainingCount
      || !aboardCount
      || !transportedWeight
      || !selectedName
      || !feedbackElement
      || !actionButton
    ) return;

    const signature = loads.map((load) => load.id).join("|");
    if (signature !== this.loadCardSignature) {
      list.replaceChildren();
      for (const load of loads) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "load-card";
        card.dataset.loadId = load.id;
        card.setAttribute("aria-pressed", "false");

        const glyph = document.createElement("span");
        glyph.className = "load-glyph";
        glyph.dataset.type = load.type;
        glyph.setAttribute("aria-hidden", "true");
        glyph.textContent = load.type === "bundle"
          ? "❧"
          : load.type === "folio"
            ? "✣"
            : load.type === "ornament"
              ? "◆"
              : "▧";
        const copy = document.createElement("span");
        copy.className = "load-card-copy";
        const name = document.createElement("strong");
        name.className = "load-card-name";
        name.textContent = load.label;
        const detail = document.createElement("span");
        detail.className = "load-card-detail";
        detail.textContent = `${load.weight.toFixed(2)} weight`;
        const status = document.createElement("span");
        status.className = "load-card-status";
        const progress = document.createElement("span");
        progress.className = "load-card-progress";
        const fill = document.createElement("span");
        fill.className = "load-card-progress-fill";
        progress.append(fill);
        copy.append(name, detail, status, progress);
        card.append(glyph, copy);
        list.append(card);
      }
      this.loadCardSignature = signature;
    }

    const available = loads.filter((load) => load.status === "available");
    const aboard = loads.filter((load) => load.status === "aboard");
    const delivered = loads.filter((load) => load.status === "delivered");
    const aboardWeight = aboard.reduce((total, load) => total + load.weight, 0);
    const selected = loads.find((load) => load.id === this.state.selectedLoadId);
    const values = [
      [totalCount, String(loads.length)],
      [deliveredCount, String(delivered.length)],
      [remainingCount, String(available.length + aboard.length)],
      [aboardCount, String(aboard.length)],
      [transportedWeight, aboardWeight.toFixed(2)],
      [selectedName, selected ? selected.label : "None"],
    ];
    for (const [element, value] of values) {
      if (element.textContent !== value) element.textContent = value;
    }
    if (feedback && feedbackElement.textContent !== feedback) feedbackElement.textContent = feedback;

    for (const load of loads) {
      const card = list.querySelector(`[data-load-id="${load.id}"]`);
      if (!card) continue;
      card.disabled = !this.canUseRouteControls()
        || this.state.route.isMoving
        || load.status === "delivered";
      card.setAttribute("aria-pressed", String(load.isSelected));
      card.dataset.status = load.status;
      const status = card.querySelector(".load-card-status");
      const fill = card.querySelector(".load-card-progress-fill");
      if (status) {
        const percent = load.status === "delivered"
          ? 100
          : load.status === "aboard"
            ? Math.round(clampValue(load.routeDistance / this.state.route.totalLength, 0, 1) * 100)
            : load.isSelected ? 0 : null;
        const text = load.status === "delivered"
          ? "Delivered"
          : load.status === "aboard"
            ? `Caravan · ${percent}%`
              : load.isMoving
                ? "Dragging"
                : load.isSelected ? "Selected · staged" : "Staged";
        if (status.textContent !== text) status.textContent = text;
        if (fill) {
          const progressWidth = `${percent ?? 0}%`;
          if (fill.style.width !== progressWidth) fill.style.width = progressWidth;
        }
      }
    }

    actionButton.textContent = selected?.status === "aboard"
      ? "Unload selected"
      : selected?.status === "available" ? "Load selected" : "Select a load";
    actionButton.disabled = !this.canUseRouteControls()
      || this.state.route.isMoving
      || this.state.route.completed
      || !selected
      || selected.status === "delivered";
  }

  getRouteSelectionMessage(segment) {
    const angle = Math.round(segment.angle);
    const direction = segment.type === "uphill"
      ? "Uphill passage ahead."
      : segment.type === "downhill" ? "Descending pathway." : "Level passage ahead.";
    if (Math.abs(angle) >= 30) {
      const slope = segment.type === "uphill"
        ? "uphill"
        : segment.type === "downhill" ? "descending" : "level";
      return `Steep ${slope} passage ahead · ${angle > 0 ? "+" : ""}${angle}°.`;
    }
    return direction;
  }

  startRouteTravel() {
    const route = this.state.route;
    if (!this.canUseRouteControls() || route.isMoving || route.completed) return;

    const segment = getAvailableRouteSegments(route)
      .find((candidate) => candidate.id === route.selectedSegmentId);
    if (!segment) {
      route.message = "Choose a connected passage before setting out.";
      this.updateRouteHUD();
      return;
    }
    if (segment.balanceRequired) {
      const progress = this.getCurrentLevelProgress();
      const aboardCount = this.state.loads.filter((load) => load.status === "aboard").length;
      if (this.state.levelIndex === 0 && !progress.tutorialComplete) {
        route.message = "Complete or skip the tutorial before crossing the middle traverse.";
      } else if (this.state.levelIndex === 2
        && progress.repositionedLoadIds.size < LEVEL_THREE_CONFIG.loadDefinitions.length) {
        route.message = "Reposition all four weighted secrets before crossing a balance checkpoint.";
      } else if (this.state.levelIndex === 2
        && aboardCount < LEVEL_THREE_CONFIG.requiredDeliveryCount) {
        route.message = "Load all four secrets onto the caravan before crossing a balance checkpoint.";
      } else if (this.state.levelIndex === 3
        && progress.repositionedLoadIds.size < LEVEL_FOUR_CONFIG.loadDefinitions.length) {
        route.message = "Reposition all four gravity loads before crossing a gravity checkpoint.";
      } else if (this.state.levelIndex === 3
        && aboardCount < LEVEL_FOUR_CONFIG.requiredDeliveryCount) {
        route.message = "Load all four gravity loads before crossing a gravity checkpoint.";
      } else if (progress.repositionedLoadIds.size === 0) {
        route.message = "Reposition cargo before crossing this balance challenge.";
      } else if (aboardCount === 0) {
        route.message = "Load cargo onto the caravan before crossing this balance challenge.";
      } else if (!progress.balanceMaintained || this.state.balancePhysics.stability !== "STABLE") {
        route.message = "Stabilize the loaded caravan before crossing this balance challenge.";
      } else {
        route.message = "";
      }
      if (route.message) {
        this.updateRouteHUD();
        this.showGameFeedback(route.message, 2800, 1);
        return;
      }
    }
    const levelConfig = this.getCurrentLevelConfig();
    if (segment.id === levelConfig.finalSegmentId) {
      const aboardCount = this.state.loads.filter((load) => load.status === "aboard").length;
      const progress = this.getCurrentLevelProgress();
      const missingTutorial = this.state.levelIndex === 0 && !progress.tutorialComplete;
      const repositionedRequiredLoads = this.state.levelIndex === 1
        ? levelConfig.loadDefinitions.every((load) => progress.repositionedLoadIds.has(load.id))
        : this.state.levelIndex === 2
          ? levelConfig.loadDefinitions.every((load) => progress.repositionedLoadIds.has(load.id))
        : this.state.levelIndex === 3
          ? levelConfig.loadDefinitions.every((load) => progress.repositionedLoadIds.has(load.id))
        : progress.repositionedLoadIds.size > 0;
      const checkpointsComplete = this.state.levelIndex !== 2
        && this.state.levelIndex !== 3
        || progress.completedCheckpointIds.size
          >= levelConfig.checkpointDefinitions.length;
      const allDirectionsVisited = this.state.levelIndex !== 3
        || progress.visitedGravityDirections.size >= 4;
      if (
        missingTutorial
        || !repositionedRequiredLoads
        || !progress.balanceMaintained
        || this.state.balancePhysics.stability !== "STABLE"
        || aboardCount < levelConfig.requiredDeliveryCount
        || !checkpointsComplete
        || !allDirectionsVisited
        || (this.state.levelIndex === 2 && this.state.gravityRotationCount < 3)
      ) {
        route.message = this.state.levelIndex === 1
          ? "Before the final turn, reposition every load, steady the caravan, and board all three cargo pieces."
          : this.state.levelIndex === 2
            ? "Before the final chamber, complete all three seals, reposition and load all four weights, and experience three gravity shifts."
            : this.state.levelIndex === 3
              ? "Before the final orbit, secure all four gravity measures, visit every gravity direction, and deliver all four loads."
              : "Before the final ledge, finish the tutorial, steady the loaded caravan, and load both bundles.";
        this.updateRouteHUD();
        this.showGameFeedback(route.message, 2800, 1);
        return;
      }
    }
    if (isRouteSegmentBlocked(this.state.environmental, segment.id, segment)) {
      route.message = "Route section blocked. Choose another connected passage.";
      this.showRouteCollisionFeedback(segment);
      this.updateEnvironmentalHUD();
      this.updateRouteHUD();
      this.requestRender();
      return;
    }

    const blockedLoad = this.state.loads
      .filter((load) => load.status === "aboard")
      .map((load) => ({
        load,
        collision: detectSegmentObstacleCollision(
          segment,
          load,
          this.state.environmental.obstacles
        ),
      }))
      .find((entry) => entry.collision);
    if (blockedLoad) {
      this.updateCollisionFeedback(
        blockedLoad.load,
        [blockedLoad.collision],
        performance.now(),
        true
      );
      route.message = `${blockedLoad.load.label} cannot pass this obstacle. Unload the cargo before proceeding.`;
      this.updateLoadHUD("Load movement restricted by a solid obstacle.");
      this.updateRouteHUD();
      this.requestRender();
      return;
    }

    route.isMoving = true;
    route.activeSegmentId = segment.id;
    route.movementElapsed = 0;
    route.movementDuration = segment.length / ROUTE_SPEED;
    route.segmentProgress = 0;
    route.message = `Following ${segment.label.toLowerCase()}…`;
    refreshRouteSegmentStates(route);
    this.state.inclinometer.activeSegmentIndex = route.segments.indexOf(segment);
    this.state.inclinometer.activatedAt = performance.now();
    this.updateInclinometerReading();
    this.updateEnvironmentalHUD();
    this.updateRouteHUD();
    if (this.state.loads.some((load) => load.status === "aboard")) {
      this.updateLoadHUD("Transportation started.");
    }

    if (this.preferences.animations) {
      this.scheduleFrame();
    } else {
      this.advanceRouteMovement(route.movementDuration);
      this.requestRender();
    }
  }

  advanceRouteMovement(deltaTime) {
    const route = this.state.route;
    if (!route.isMoving || deltaTime <= 0) return;
    let passageCompleted = false;

    const segment = route.segments.find((candidate) => candidate.id === route.activeSegmentId);
    if (!segment) {
      throw new Error("The active route segment is missing from the pathway.");
    }

    route.movementElapsed = Math.min(route.movementDuration, route.movementElapsed + deltaTime);
    route.segmentProgress = route.movementDuration > 0
      ? clampValue(route.movementElapsed / route.movementDuration, 0, 1)
      : 1;
    const nextPosition = getPointOnPathSegment(segment, route.segmentProgress);
    route.playerPosition.x = nextPosition.x;
    route.playerPosition.y = nextPosition.y;
    this.state.playerPosition = route.playerPosition;
    updateRouteProgress(route);

    if (route.segmentProgress >= 1) {
      passageCompleted = true;
      route.nodePosition = { ...segment.end };
      route.currentSegmentId = segment.id;
      if (!route.completedSegmentIds.includes(segment.id)) {
        route.completedSegmentIds.push(segment.id);
      }
      if (this.state.levelIndex === 2) {
        const checkpoint = this.getCurrentLevelConfig().checkpointDefinitions
          .find((candidate) => candidate.segmentId === segment.id);
        const progress = this.getCurrentLevelProgress();
        if (
          checkpoint
          && progress.balanceMaintained
          && this.state.loads.filter((load) => load.status === "aboard").length
            >= this.getCurrentLevelConfig().requiredDeliveryCount
        ) {
          const newlyCompleted = !progress.completedCheckpointIds.has(checkpoint.id);
          progress.completedCheckpointIds.add(checkpoint.id);
          if (newlyCompleted) {
            this.showGameFeedback(
              `Checkpoint reached · ${checkpoint.label} seal secured.`,
              2800,
              2
            );
          }
        }
      }
      if (this.state.levelIndex === 3) {
        const checkpoint = this.getCurrentLevelConfig().checkpointDefinitions
          .find((candidate) => candidate.segmentId === segment.id);
        const progress = this.getCurrentLevelProgress();
        if (
          checkpoint
          && progress.balanceMaintained
          && this.state.gravityDirection === checkpoint.requiredDirection
          && this.state.loads.filter((load) => load.status === "aboard").length
            >= this.getCurrentLevelConfig().requiredDeliveryCount
        ) {
          const newlyCompleted = !progress.completedCheckpointIds.has(checkpoint.id);
          progress.completedCheckpointIds.add(checkpoint.id);
          if (newlyCompleted) {
            this.showGameFeedback(
              `Gravity checkpoint secured · ${checkpoint.label} · ${checkpoint.requiredDirection.toUpperCase()} gravity.`,
              3000,
              2
            );
          }
        }
      }
      route.activeSegmentId = null;
      route.isMoving = false;
      route.segmentProgress = 0;
      route.movementDuration = 0;
      route.movementElapsed = 0;
      route.completed = pointsMatch(route.nodePosition, route.destinationPoint);

      if (route.completed) {
        route.selectedSegmentId = null;
        route.message = "Destination reached. This mountain route is complete.";
      } else {
        const nextSegments = getAvailableRouteSegments(route);
        const safeSegments = nextSegments.filter(
          (candidate) => !isRouteSegmentBlocked(this.state.environmental, candidate.id, candidate)
        );
        route.selectedSegmentId = safeSegments[0]?.id ?? null;
        route.message = route.selectedSegmentId
          ? this.getRouteSelectionMessage(safeSegments[0])
          : nextSegments.length > 0
            ? "The next route section is blocked. Choose another connected passage."
            : "No connected passage continues from here.";
      }
      refreshRouteSegmentStates(route);
      this.updateInclinometerReading();
      this.registerPlayerAction();
    }

    if (passageCompleted && !route.completed) {
      this.showGameFeedback("Route progress updated.");
    }
    updateRouteProgress(route);
    this.updateCarriedLoadPositions();
    this.updateBalanceState();
    this.updateEnvironmentalHUD();
    this.updateRouteHUD();
    if (passageCompleted && route.completed) {
      const deliveredCount = this.state.loads.filter((load) => load.status === "delivered").length;
      this.showGameFeedback(
        deliveredCount > 0
          ? `Level Completed · ${deliveredCount} ${deliveredCount === 1 ? "load" : "loads"} delivered.`
          : "Level Completed · destination reached.",
        2400,
        3
      );
      this.updateObjectivesHUD();
      this.completeCurrentLevel();
    } else {
      this.updateObjectivesHUD();
    }
  }

  restartRoute() {
    if (!this.canUseRouteControls()) return;

    this.state.route = createRouteState(this.state.environment.pathSegments);
    this.state.playerPosition = this.state.route.playerPosition;
    this.updateCarriedLoadPositions();
    this.state.inclinometer.activeSegmentIndex = 0;
    this.state.inclinometer.activatedAt = performance.now();
    this.updateInclinometerReading();
    this.routeOptionSignature = "";
    this.updateEnvironmentalHUD();
    this.updateRouteHUD();
    this.updateBalanceState();
    this.requestRender();
  }

  updateRouteHUD() {
    const route = this.state.route;
    const currentElement = this.app.querySelector("#route-current-segment");
    const typeElement = this.app.querySelector("#route-current-type");
    const statusElement = this.app.querySelector("#route-status");
    const optionsElement = this.app.querySelector("#route-options");
    const travelButton = this.app.querySelector("#route-travel");
    const restartButton = this.app.querySelector("#route-restart");
    const completeElement = this.app.querySelector("#route-complete");
    const progressTrack = this.app.querySelector("#route-progress-meter");
    const progressFill = this.app.querySelector("#route-progress-fill");
    const progressMarker = this.app.querySelector("#route-progress-marker");
    const progressPercent = this.app.querySelector("#route-progress-percent");
    const progressCopy = this.app.querySelector("#route-progress-copy");
    const checkpointProgress = this.app.querySelector("#checkpoint-progress");
    if (
      !currentElement
      || !typeElement
      || !statusElement
      || !optionsElement
      || !travelButton
      || !restartButton
      || !completeElement
      || !progressTrack
      || !progressFill
      || !progressMarker
      || !progressPercent
      || !progressCopy
    ) return;

    const activeSegment = route.segments.find((segment) =>
      segment.id === (route.activeSegmentId || route.selectedSegmentId)
    );
    currentElement.textContent = route.completed
      ? "Destination reached"
      : activeSegment
        ? activeSegment.label
        : route.currentSegmentId
          ? route.segments.find((segment) => segment.id === route.currentSegmentId)?.label ?? "Mountain trail"
          : "Mountain trail";
    typeElement.textContent = route.completed
      ? "Route complete"
      : activeSegment
        ? `${activeSegment.type} · ${activeSegment.angle > 0 ? "+" : ""}${Math.round(activeSegment.angle)}°`
        : "Awaiting the next passage";
    statusElement.textContent = route.message;
    if (checkpointProgress) {
      if (this.state.levelIndex === 2 || this.state.levelIndex === 3) {
        const progress = this.getCurrentLevelProgress();
        const total = this.getCurrentLevelConfig().checkpointDefinitions.length;
        const count = progress.completedCheckpointIds.size;
        checkpointProgress.hidden = false;
        checkpointProgress.textContent = this.state.levelIndex === 3
          ? `Gravity checkpoints · ${count} / ${total} measures secured`
          : `Checkpoints · ${count} / ${total} seals secured`;
      } else {
        checkpointProgress.hidden = true;
      }
    }

    const connected = getAvailableRouteSegments(route);
    const available = connected.filter(
      (segment) => !isRouteSegmentBlocked(this.state.environmental, segment.id, segment)
    );
    const optionSignature = `${route.selectedSegmentId || ""}|${available.map((segment) => segment.id).join(",")}`;
    if (optionSignature !== this.routeOptionSignature) {
      optionsElement.replaceChildren();
      if (available.length === 0) {
        const note = document.createElement("span");
        note.className = "route-no-options";
        note.textContent = route.completed
          ? "The destination seal is reached."
          : connected.some((segment) =>
            isRouteSegmentBlocked(this.state.environmental, segment.id, segment)
          )
            ? "Route section blocked. No safe connected passage is available."
            : "No connected passage is available.";
        optionsElement.append(note);
      } else {
        for (const segment of available) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "route-choice";
          button.dataset.routeSegment = segment.id;
          button.setAttribute("aria-pressed", String(route.selectedSegmentId === segment.id));
          button.disabled = !this.canUseRouteControls() || route.isMoving;

          const marker = document.createElement("span");
          marker.className = "route-choice-mark";
          marker.setAttribute("aria-hidden", "true");
          marker.textContent = route.segments.indexOf(segment) + 1;
          const copy = document.createElement("span");
          copy.className = "route-choice-copy";
          const label = document.createElement("strong");
          label.textContent = segment.label;
          const detail = document.createElement("small");
          detail.textContent = `${segment.type} · ${segment.angle > 0 ? "+" : ""}${Math.round(segment.angle)}°`;
          copy.append(label, detail);
          button.append(marker, copy);
          optionsElement.append(button);
        }
      }
      this.routeOptionSignature = optionSignature;
    } else {
      for (const button of optionsElement.querySelectorAll("[data-route-segment]")) {
        button.disabled = !this.canUseRouteControls() || route.isMoving;
        button.setAttribute("aria-pressed", String(button.dataset.routeSegment === route.selectedSegmentId));
      }
    }

    const percent = Math.round(route.progress * 100);
    const progressLabel = `${percent}%`;
    progressPercent.textContent = progressLabel;
    progressFill.style.width = progressLabel;
    progressMarker.style.left = progressLabel;
    progressTrack.setAttribute("aria-valuenow", String(percent));
    const completedPassages = route.completedSegmentIds.length;
    const remainingPassages = Math.max(0, route.segments.length - completedPassages);
    progressTrack.setAttribute(
      "aria-valuetext",
      `${completedPassages} of ${route.segments.length} passages complete; ${remainingPassages} remaining`
    );
    progressCopy.textContent =
      `${completedPassages} complete · ${remainingPassages} remaining`;

    const selectedSegment = route.segments.find((segment) => segment.id === route.selectedSegmentId);
    travelButton.textContent = route.isMoving
      ? "Following the path…"
      : route.completed
        ? "Destination reached"
        : selectedSegment ? `Travel ${selectedSegment.label}` : "Choose a passage";
    travelButton.disabled = !this.canUseRouteControls()
      || route.isMoving
      || route.completed
      || !route.selectedSegmentId
      || isRouteSegmentBlocked(this.state.environmental, route.selectedSegmentId, selectedSegment);
    restartButton.disabled = !this.canUseRouteControls();
    completeElement.hidden = !route.completed;
    this.updateGameStatus();
  }

  handlePointerUp(event) {
    this.finishPlumbBobInteraction(event.pointerId);
  }

  handleLostPointerCapture(event) {
    if (this.activePointerId === event.pointerId) this.cancelPlumbBobInteraction();
  }

  finishPlumbBobInteraction(pointerId) {
    if (this.activePointerId !== pointerId) return;

    if (this.activeLoadId) {
      const load = this.state.loads.find((candidate) => candidate.id === this.activeLoadId);
      const startPosition = this.activeInteractionStartPosition;
      const finalPosition = load?.isSettling ? load.targetPosition : load?.position;
      this.activePointerId = null;
      this.activeLoadId = null;
      this.activeInteractionStartPosition = null;
      if (load) {
        load.isMoving = false;
        load.movementStatus = load.isSettling ? "settling" : "resting";
      }
      this.canvas.classList.remove("is-load-dragging");
      if (this.canvas.hasPointerCapture(pointerId)) this.canvas.releasePointerCapture(pointerId);
      this.updateBalanceState();
      this.updateLoadHUD("Weight distribution updated.");
      if (
        startPosition
        && finalPosition
        && Math.hypot(finalPosition.x - startPosition.x, finalPosition.y - startPosition.y) > 1
      ) {
        this.getCurrentLevelProgress().repositionedLoadIds.add(load.id);
        this.registerPlayerAction("Load repositioned.");
        this.updateObjectivesHUD();
      }
      this.requestRender();
      return;
    }

    const plumbBob = this.state.plumbBob;
    const startPosition = this.activeInteractionStartPosition
      ?? this.keyboardInteractionStartPosition;
    const finalPosition = plumbBob.isSettling ? plumbBob.targetPosition : plumbBob.position;
    this.activePointerId = null;
    this.activeInteractionStartPosition = null;
    plumbBob.isMoving = false;
    plumbBob.isSelected = false;
    plumbBob.movementState = "resting";
    plumbBob.releasedAt = performance.now();
    this.canvas.classList.remove("is-plumb-bob-dragging");
    this.updatePlumbBobHUD("Position set");
    if (this.canvas.hasPointerCapture(pointerId)) {
      this.canvas.releasePointerCapture(pointerId);
    }
    if (
      startPosition
      && Math.hypot(finalPosition.x - startPosition.x, finalPosition.y - startPosition.y) > 1
    ) {
      this.registerPlayerAction("Plumb-bob repositioned.");
    }
    this.requestRender();
  }

  cancelPlumbBobInteraction() {
    const pointerId = this.activePointerId;
    const activeLoad = this.state.loads.find((load) => load.id === this.activeLoadId);
    const plumbBob = this.state.plumbBob;
    const startPosition = this.activeInteractionStartPosition
      ?? this.keyboardInteractionStartPosition;
    this.activePointerId = null;
    this.activeLoadId = null;
    this.activeInteractionStartPosition = null;
    if (startPosition && activeLoad) {
      activeLoad.position.x = startPosition.x;
      activeLoad.position.y = startPosition.y;
      activeLoad.previousPosition.x = startPosition.x;
      activeLoad.previousPosition.y = startPosition.y;
      activeLoad.targetPosition.x = startPosition.x;
      activeLoad.targetPosition.y = startPosition.y;
    } else if (startPosition) {
      plumbBob.position.x = startPosition.x;
      plumbBob.position.y = startPosition.y;
      plumbBob.previousPosition.x = startPosition.x;
      plumbBob.previousPosition.y = startPosition.y;
      plumbBob.targetPosition.x = startPosition.x;
      plumbBob.targetPosition.y = startPosition.y;
      plumbBob.velocity.x = 0;
      plumbBob.velocity.y = 0;
      plumbBob.isSettling = false;
    }
    plumbBob.isMoving = false;
    plumbBob.isSelected = false;
    plumbBob.isHovered = false;
    plumbBob.movementState = "idle";
    plumbBob.releasedAt = null;
    if (activeLoad) {
      activeLoad.isMoving = false;
      activeLoad.isSettling = false;
      activeLoad.velocity.x = 0;
      activeLoad.velocity.y = 0;
      activeLoad.movementStatus = "resting";
      this.updateCollisionFeedback(activeLoad, []);
    } else {
      this.updateCollisionFeedback(plumbBob, []);
    }
    this.keyboardInteractionStartPosition = null;
    this.updateInclinometerReading();
    this.updateBalanceState();
    this.state.inclinometer.hoveredSegmentIndex = -1;
    this.canvas.classList.remove(
      "is-plumb-bob-dragging",
      "is-load-dragging",
      "is-plumb-bob-hovered",
      "is-measuring-segment-hovered"
    );
    if (pointerId !== null && this.canvas.hasPointerCapture(pointerId)) {
      this.canvas.releasePointerCapture(pointerId);
    }
  }

  updatePlumbBobPosition(position, immediate = false) {
    const plumbBob = this.state.plumbBob;
    const movement = resolveCollisionMovement(
      this.state,
      plumbBob,
      plumbBob.position,
      position
    );
    plumbBob.targetPosition.x = movement.position.x;
    plumbBob.targetPosition.y = movement.position.y;

    if (immediate || !this.preferences.animations) {
      plumbBob.previousPosition.x = plumbBob.position.x;
      plumbBob.previousPosition.y = plumbBob.position.y;
      plumbBob.position.x = plumbBob.targetPosition.x;
      plumbBob.position.y = plumbBob.targetPosition.y;
      plumbBob.velocity.x = 0;
      plumbBob.velocity.y = 0;
      plumbBob.isSettling = false;
    } else {
      plumbBob.isSettling = true;
    }
    this.updateCollisionFeedback(plumbBob, movement.collisions);
    this.updateInclinometerReading();
  }

  advancePlumbBobMovement(deltaTime) {
    const plumbBob = this.state.plumbBob;
    if (!plumbBob.isSettling || deltaTime <= 0) return;

    const delta = Math.min(deltaTime, 0.05);
    const accelerationX =
      (plumbBob.targetPosition.x - plumbBob.position.x) * BOB_MOVEMENT.spring
      - plumbBob.velocity.x * BOB_MOVEMENT.damping
      + this.state.gravityVector.x * 9;
    const accelerationY =
      (plumbBob.targetPosition.y - plumbBob.position.y) * BOB_MOVEMENT.spring
      - plumbBob.velocity.y * BOB_MOVEMENT.damping
      + this.state.gravityVector.y * 9;
    plumbBob.velocity.x += accelerationX * delta;
    plumbBob.velocity.y += accelerationY * delta;

    const speed = Math.hypot(plumbBob.velocity.x, plumbBob.velocity.y);
    if (speed > BOB_MOVEMENT.maxSpeed) {
      const speedScale = BOB_MOVEMENT.maxSpeed / speed;
      plumbBob.velocity.x *= speedScale;
      plumbBob.velocity.y *= speedScale;
    }

    plumbBob.previousPosition.x = plumbBob.position.x;
    plumbBob.previousPosition.y = plumbBob.position.y;
    const desired = {
      x: plumbBob.position.x + plumbBob.velocity.x * delta,
      y: plumbBob.position.y + plumbBob.velocity.y * delta,
    };
    const movement = resolveCollisionMovement(
      this.state,
      plumbBob,
      plumbBob.position,
      desired
    );
    const blockedX = Math.abs(movement.position.x - desired.x) > 0.05;
    const blockedY = Math.abs(movement.position.y - desired.y) > 0.05;
    plumbBob.position.x = movement.position.x;
    plumbBob.position.y = movement.position.y;
    if (blockedX) {
      plumbBob.velocity.x = 0;
      plumbBob.targetPosition.x = movement.position.x;
    }
    if (blockedY) {
      plumbBob.velocity.y = 0;
      plumbBob.targetPosition.y = movement.position.y;
    }
    this.updateCollisionFeedback(plumbBob, movement.collisions);

    const remainingDistance = Math.hypot(
      plumbBob.targetPosition.x - plumbBob.position.x,
      plumbBob.targetPosition.y - plumbBob.position.y
    );
    const remainingSpeed = Math.hypot(plumbBob.velocity.x, plumbBob.velocity.y);
    if (remainingDistance <= BOB_MOVEMENT.snapDistance && remainingSpeed <= BOB_MOVEMENT.snapSpeed) {
      plumbBob.position.x = plumbBob.targetPosition.x;
      plumbBob.position.y = plumbBob.targetPosition.y;
      plumbBob.velocity.x = 0;
      plumbBob.velocity.y = 0;
      plumbBob.isSettling = false;
    }

    this.updateInclinometerReading();
  }

  handleCanvasKeyDown(event) {
    if (!this.canInteractWithPlumbBob()) return;
    const plumbBob = this.state.plumbBob;

    if (event.code === "Space" || event.key === "Enter") {
      if (event.repeat) return;
      event.preventDefault();
      if (plumbBob.isSelected && plumbBob.movementState === "keyboard") {
        const startPosition = this.keyboardInteractionStartPosition;
        const finalPosition = plumbBob.isSettling ? plumbBob.targetPosition : plumbBob.position;
        plumbBob.isMoving = false;
        plumbBob.isSelected = false;
        plumbBob.movementState = "resting";
        plumbBob.releasedAt = performance.now();
        this.keyboardInteractionStartPosition = null;
        this.updatePlumbBobHUD("Position set");
        if (
          startPosition
          && Math.hypot(finalPosition.x - startPosition.x, finalPosition.y - startPosition.y) > 1
        ) {
          this.registerPlayerAction("Plumb-bob repositioned.");
        }
      } else {
        plumbBob.isMoving = true;
        plumbBob.isSettling = false;
        plumbBob.targetPosition.x = plumbBob.position.x;
        plumbBob.targetPosition.y = plumbBob.position.y;
        plumbBob.velocity.x = 0;
        plumbBob.velocity.y = 0;
        plumbBob.isSelected = true;
        plumbBob.movementState = "keyboard";
        this.keyboardInteractionStartPosition = { ...plumbBob.position };
        this.updatePlumbBobHUD("Selected · use arrow keys, Enter to place");
      }
      this.requestRender();
      return;
    }

    const directions = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    if (!plumbBob.isSelected || plumbBob.movementState !== "keyboard") {
      this.updatePlumbBobHUD("Press Space to select · arrow keys to move");
      return;
    }

    const step = event.shiftKey ? 22 : 10;
    const movementOrigin = plumbBob.isSettling ? plumbBob.targetPosition : plumbBob.position;
    this.updatePlumbBobPosition({
      x: movementOrigin.x + direction[0] * step,
      y: movementOrigin.y + direction[1] * step,
    });
    this.requestRender();
  }

  updatePlumbBobHUD(status = null) {
    const plumbBob = this.state.plumbBob;
    const statusElement = this.app.querySelector("#plumb-bob-status");
    const readout = this.app.querySelector(".plumb-bob-readout");
    if (!statusElement || !readout) return;

    if (!status) {
      status = plumbBob.isSelected
        ? plumbBob.movementState === "keyboard" ? "Selected · arrow keys" : "Dragging"
        : this.state.gamePaused ? "Paused" : "Ready";
    }
    statusElement.textContent = status;
    readout.classList.toggle("is-selected", plumbBob.isSelected);
  }

  getNeedleAngleAt(time) {
    const inclinometer = this.state.inclinometer;
    if (time <= 0) return inclinometer.angle;

    const progress = clampValue(
      (time - inclinometer.transitionStartedAt) / NEEDLE_TRANSITION_MS,
      0,
      1
    );
    const eased = progress * progress * (3 - 2 * progress);
    return inclinometer.fromAngle + (inclinometer.angle - inclinometer.fromAngle) * eased;
  }

  updateInclinometerReading() {
    const inclinometer = this.state.inclinometer;
    const plumbBob = this.state.plumbBob;
    const segments = this.state.environment.pathSegments;
    const route = this.state.route;
    const activeRouteSegmentId = route.activeSegmentId
      || route.selectedSegmentId
      || route.currentSegmentId;
    if (activeRouteSegmentId) {
      const routeSegmentIndex = segments.findIndex((segment) => segment.id === activeRouteSegmentId);
      if (routeSegmentIndex >= 0) inclinometer.activeSegmentIndex = routeSegmentIndex;
    }

    const segment = segments[inclinometer.activeSegmentIndex];
    if (!segment) return;

    const reading = calculateInclinometerReading(segment, plumbBob, this.state.gravityVector);
    const now = performance.now();
    if (Math.abs(reading.angle - inclinometer.angle) > 0.01) {
      inclinometer.fromAngle = this.getNeedleAngleAt(now);
      inclinometer.transitionStartedAt = now;
      inclinometer.activatedAt = now;
    }
    Object.assign(inclinometer, reading);
    this.updateInclinometerHUD(segment);
    this.updateBalanceState();
  }

  updateBalanceState() {
    const physics = this.state.balancePhysics;
    const previousStability = physics.stability;
    const wasCalculated = physics.hasCalculated;
    const reading = applyGravityToPhysics(
      physics,
      this.state.gravityVector,
      getBalancingObjects(this.state),
      this.state.inclinometer.angle
    );
    Object.assign(physics, reading);
    if (
      wasCalculated
      && previousStability !== physics.stability
      && this.state.scene === "gameplay"
      && this.state.gameRunning
    ) {
      this.showGameFeedback(
        physics.stability === "STABLE"
          ? "Balance restored."
          : `Balance ${physics.stability.toLowerCase()}.`
      );
    }
    this.updateBalanceHUD();
    const aboardLoads = this.state.loads.filter((load) => load.status === "aboard");
    const objectsSettled = !this.state.route.isMoving
      && !this.state.plumbBob.isMoving
      && !this.state.plumbBob.isSettling
      && aboardLoads.every((load) => !load.isMoving && !load.isSettling);
    if (aboardLoads.length > 0 && objectsSettled && physics.stability === "STABLE") {
      this.getCurrentLevelProgress().balanceMaintained = true;
    }
    this.updateObjectivesHUD();
  }

  updateBalanceHUD() {
    const physics = this.state.balancePhysics;
    const statusElement = this.app.querySelector("#balance-status");
    const feedbackElement = this.app.querySelector("#balance-feedback");
    const weightElement = this.app.querySelector("#balance-weight");
    const distributionElement = this.app.querySelector("#balance-distribution");
    const panel = this.app.querySelector(".balance-hud");
    const meter = this.app.querySelector("#balance-meter");
    const marker = this.app.querySelector("#balance-marker");
    if (!statusElement || !feedbackElement || !weightElement || !distributionElement || !panel || !meter || !marker) return;

    const signedOffset = Math.round(physics.leverArm);
    const side = signedOffset < 0 ? "left" : signedOffset > 0 ? "right" : "center";
    const distribution = side === "center" ? "Centered" : `${Math.abs(signedOffset)} units ${side}`;
    const meterValue = Math.round(clampValue(physics.leverArm, -BALANCE_INDICATOR_RANGE, BALANCE_INDICATOR_RANGE));
    const markerPercent = 50 + (meterValue / BALANCE_INDICATOR_RANGE) * 50;
    const values = [
      [statusElement, this.gravityRotation.active ? "GRAVITY CHANGING" : physics.stability],
      [
        feedbackElement,
        this.gravityRotation.active ? "Recalculating balance…" : physics.message,
      ],
      [weightElement, physics.totalWeight.toFixed(2)],
      [distributionElement, distribution],
    ];
    for (const [element, value] of values) {
      if (element.textContent !== value) element.textContent = value;
    }

    const stability = this.gravityRotation.active ? "changing" : physics.stability.toLowerCase();
    if (panel.dataset.stability !== stability) panel.dataset.stability = stability;
    const markerPosition = `${markerPercent}%`;
    if (marker.style.left !== markerPosition) marker.style.left = markerPosition;
    if (meter.getAttribute("aria-valuenow") !== String(meterValue)) {
      meter.setAttribute("aria-valuenow", String(meterValue));
    }
    const accessibleValue = side === "center" ? "centered" : `${Math.abs(signedOffset)} units ${side}`;
    if (meter.getAttribute("aria-valuetext") !== accessibleValue) {
      meter.setAttribute("aria-valuetext", accessibleValue);
    }
  }

  updateInclinometerHUD(segment = this.state.environment.pathSegments[this.state.inclinometer.activeSegmentIndex]) {
    const inclinometer = this.state.inclinometer;
    const angleElement = this.app.querySelector("#measurement-angle");
    const segmentElement = this.app.querySelector("#measurement-segment");
    const directionElement = this.app.querySelector("#measurement-direction");
    const statusElement = this.app.querySelector("#measurement-status");
    const referenceElement = this.app.querySelector("#measurement-reference");
    const panel = this.app.querySelector(".measurement-readout");
    if (!segment || !angleElement || !segmentElement || !directionElement || !statusElement || !panel) return;

    const roundedAngle = Math.round(inclinometer.angle);
    const roundedReference = Math.round(inclinometer.referenceAngle);
    angleElement.textContent = `${roundedAngle > 0 ? "+" : ""}${roundedAngle}°`;
    segmentElement.textContent = segment.label;
    directionElement.textContent = inclinometer.direction;
    statusElement.textContent = inclinometer.status;
    if (referenceElement) {
      referenceElement.textContent =
        `Plumb reference ${roundedReference > 0 ? "+" : ""}${roundedReference}°`;
    }
    panel.dataset.status = inclinometer.status.toLowerCase();
  }

  resetInclinometerToReference() {
    if (!this.canInteractWithPlumbBob()) return;

    const plumbBob = this.state.plumbBob;
    const startPosition = { ...plumbBob.position };
    plumbBob.isMoving = false;
    plumbBob.isSettling = false;
    plumbBob.isSelected = false;
    plumbBob.movementState = "resting";
    plumbBob.isHovered = false;
    plumbBob.velocity.x = 0;
    plumbBob.velocity.y = 0;
    plumbBob.releasedAt = null;
    this.canvas.classList.remove(
      "is-plumb-bob-hovered",
      "is-plumb-bob-dragging",
      "is-measuring-segment-hovered"
    );
    this.updatePlumbBobPosition(getPlumbBobGravityTarget(this.state), true);
    this.state.inclinometer.hoveredSegmentIndex = -1;
    this.state.inclinometer.activatedAt = performance.now();
    this.updateInclinometerReading();
    this.updatePlumbBobHUD("Ready");
    if (Math.hypot(
      plumbBob.position.x - startPosition.x,
      plumbBob.position.y - startPosition.y
    ) > 1) {
      this.registerPlayerAction("Plumb-bob repositioned.");
    }
    this.requestRender();
  }

  requestRender() {
    if (!this.canInteractWithPlumbBob()) return;
    if (this.preferences.animations) {
      this.scheduleFrame();
    } else {
      this.renderCurrentFrame(0);
    }
  }

  renderCurrentFrame(time) {
    if (
      this.width === 0
      || this.height === 0
      || this.state.scene !== "gameplay"
      || !this.state.gameRunning
      || this.state.gamePaused
    ) return;

    this.updateEnvironmentalHUD();
    this.updateBalanceState();
    this.lastRenderTime = time;
    this.renderer.render(
      this.width,
      this.height,
      time,
      this.state.plumbBob,
      this.state.inclinometer,
      this.state.route,
      this.state.loads,
      this.getGravityVisualAngle(time),
      this.state.environmental,
      this.state.collisionState
    );
  }

  showScreen(screen, focusHeading = true) {
    const nextPanel = this.screenPanels.get(screen);
    if (!nextPanel) {
      console.error(`Cannot navigate to unknown game screen: ${screen}`);
      return;
    }

    if (screen !== "gameplay") {
      this.state.gameRunning = false;
      this.state.gamePaused = false;
      this.cancelPlumbBobInteraction();
      this.state.plumbBob.active = false;
      if (this.frameRequest !== null) {
        cancelAnimationFrame(this.frameRequest);
        this.frameRequest = null;
      }
      this.updatePauseOverlay();
    }

    for (const [name, panel] of this.screenPanels) {
      panel.classList.remove("screen-enter");
      panel.hidden = name !== screen;
    }

    this.state.scene = screen;
    this.state.mode = screen === "levels" ? "level_select" : screen === "gameplay" ? "playing" : "menu";
    if (screen !== "gameplay") this.clearGameFeedback();
    this.updateRouteHUD();
    this.updateLoadHUD();
    this.updateGameStatus();
    nextPanel.classList.add("screen-enter");

    if (focusHeading) {
      const heading = nextPanel.querySelector("h1");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }

    if (screen === "gameplay") {
      this.resize();
      this.scheduleFrame();
    }
  }

  setPaused(paused) {
    if (this.state.scene !== "gameplay" || !this.state.gameRunning) return;
    this.state.gamePaused = paused;
    this.state.mode = paused ? "paused" : "playing";
    this.updateGameStatus();
    if (paused) this.cancelPlumbBobInteraction();
    this.state.plumbBob.active = !paused;
    this.updatePauseOverlay();
    this.updatePlumbBobHUD(paused ? "Paused" : null);
    this.updateTutorialHUD();
    this.updateRouteHUD();
    this.updateLoadHUD();
    if (paused) {
      if (this.frameRequest !== null) {
        cancelAnimationFrame(this.frameRequest);
        this.frameRequest = null;
      }
    } else {
      this.scheduleFrame();
    }

    const focusTarget = this.app.querySelector(paused ? ".pause-resume" : ".pause-button");
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  updatePauseOverlay() {
    const overlay = this.app.querySelector("#pause-overlay");
    if (!overlay) return;
    overlay.hidden = !this.state.gamePaused;
    overlay.setAttribute("aria-hidden", String(!this.state.gamePaused));
  }

  scheduleFrame() {
    if (this.frameRequest !== null || !this.preferences.animations) return;
    this.frameRequest = requestAnimationFrame((time) => this.frame(time));
  }

  startLevel(levelIndex) {
    if (!this.state.startLevel(levelIndex)) return;
    const config = PLAYABLE_LEVEL_CONFIGS[levelIndex];
    if (this.collisionFeedbackTimer !== null) {
      window.clearTimeout(this.collisionFeedbackTimer);
      this.collisionFeedbackTimer = null;
    }
    if (this.collisionRenderTimer !== null) {
      window.clearTimeout(this.collisionRenderTimer);
      this.collisionRenderTimer = null;
    }
    this.clearGameFeedback();
    this.routeOptionSignature = "";
    this.gravityRotation.fromAngle = 0;
    this.gravityRotation.toAngle = 0;
    this.gravityRotation.startedAt = 0;
    this.gravityRotation.active = false;
    this.gravityRotation.pendingTurns = 0;
    this.gravityRotation.messageUntil = 0;
    this.objectiveStatusSignature = "";

    const romanNumerals = ["I", "II", "III", "IV", "V"];
    this.app.querySelector("#gameplay-title").textContent = config.title;
    this.app.querySelector("#gameplay-folio").textContent = `LEVEL ${romanNumerals[levelIndex]}`;
    this.app.querySelector("#canvas-level-number").textContent = `NO. ${config.number}`;
    this.app.querySelector("#canvas-level-title").textContent = config.title.toUpperCase();
    this.app.querySelector("#masthead-folio").textContent = `Folio ${romanNumerals[levelIndex]}`;
    this.app.querySelector("#gameplay-message").textContent =
      levelIndex === 0
        ? "Every journey begins with balance. Follow the short tutorial, then guide both parchment bundles along the marked trail."
        : levelIndex === 1
          ? "Balance three different loads, mind the marked hazards, and follow each sharp turn to the summit."
          : "Distribute four different weights, secure every manuscript seal, and adapt to changing gravity.";
    this.updateInclinometerReading();
    this.updatePlumbBobHUD();
    this.updateGravityHUD();
    this.updateEnvironmentalHUD();
    this.updateCollisionHUD();
    this.loadCardSignature = "";
    this.updateLoadHUD("Select a load from the cards or the trail to inspect it.");
    this.updateRouteHUD();
    this.updatePauseOverlay();
    this.showScreen("gameplay");
    this.tutorialStepIndex = levelIndex === 0 ? 0 : LEVEL_ONE_TUTORIAL_STEPS.length;
    this.updateTutorialHUD();
    this.updateObjectivesHUD();
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;

    this.width = bounds.width;
    this.height = bounds.height;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.pixelRatio);
    this.canvas.height = Math.round(this.height * this.pixelRatio);
    this.context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    if (this.state.scene === "gameplay" && this.state.gameRunning) {
      this.renderer.render(
        this.width,
        this.height,
        this.preferences.animations ? this.lastRenderTime : 0,
        this.state.plumbBob,
        this.state.inclinometer,
        this.state.route,
        this.state.loads,
        this.getGravityVisualAngle(
          this.preferences.animations ? this.lastRenderTime : 0
        ),
        this.state.environmental,
        this.state.collisionState
      );
    }
  }

  frame(time) {
    this.frameRequest = null;
    if (
      this.width === 0
      || this.height === 0
      || this.state.scene !== "gameplay"
      || !this.state.gameRunning
      || this.state.gamePaused
    ) return;

    const deltaTime = this.lastRenderTime > 0
      ? clampValue((time - this.lastRenderTime) / 1000, 0, 0.05)
      : 1 / 60;
    updateInkOpacity(this.state.environmental, deltaTime);
    this.advanceRouteMovement(deltaTime);
    this.advancePlumbBobMovement(deltaTime);
    this.advanceLoadMovement(deltaTime);
    this.advanceGravityRotation(time);
    this.updateEnvironmentalHUD();
    this.updateBalanceState();
    this.lastRenderTime = time;
    this.renderer.render(
      this.width,
      this.height,
      this.preferences.animations ? time : 0,
      this.state.plumbBob,
      this.state.inclinometer,
      this.state.route,
      this.state.loads,
      this.getGravityVisualAngle(this.preferences.animations ? time : 0),
      this.state.environmental,
      this.state.collisionState
    );
    this.scheduleFrame();
  }
}

function initializeGame() {
  const app = document.querySelector("#game-ui");
  const canvas = document.querySelector("#game-canvas");

  if (!(app instanceof HTMLElement) || !(canvas instanceof HTMLCanvasElement)) {
    throw new Error("The game interface could not be initialized: required page elements are missing.");
  }

  return new Game(app, canvas);
}

window.addEventListener("DOMContentLoaded", initializeGame, { once: true });
