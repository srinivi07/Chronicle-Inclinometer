"use strict";

const GAME_CONFIG = Object.freeze({
  levelCount: 5,
  actionsPerGravityTurn: 5,
  gravityQuarterTurns: 4,
});

const PATH_SEGMENTS = Object.freeze([
  { id: "first-ledge", label: "First ledge", points: [{ x: 138, y: 420 }, { x: 282, y: 420 }] },
  { id: "lower-ascent", label: "Lower ascent", points: [{ x: 282, y: 420 }, { x: 312, y: 370 }, { x: 364, y: 329 }] },
  { id: "middle-traverse", label: "Middle traverse", points: [{ x: 364, y: 329 }, { x: 494, y: 329 }] },
  { id: "crooked-rise", label: "Crooked rise", points: [{ x: 494, y: 329 }, { x: 524, y: 281 }, { x: 578, y: 241 }] },
  { id: "upper-descent", label: "Upper descent", points: [{ x: 578, y: 241 }, { x: 637, y: 254.5 }, { x: 696, y: 268 }] },
  { id: "summit-ascent", label: "Summit ascent", points: [{ x: 696, y: 268 }, { x: 724, y: 194 }, { x: 779, y: 153 }] },
  { id: "final-ledge", label: "Final ledge", points: [{ x: 779, y: 153 }, { x: 847, y: 153 }] },
]);

const INITIAL_PATH_SEGMENT = 3;
const PATH_HIT_RADIUS = 42;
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

function clampValue(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function createInclinometer() {
  return {
    activeSegmentIndex: INITIAL_PATH_SEGMENT,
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
  const start = segment.points[0];
  const end = segment.points[segment.points.length - 1];
  return clampValue(
    Math.atan2(start.y - end.y, end.x - start.x) * (180 / Math.PI),
    -90,
    90
  );
}

function getPlumbReferenceAngle(plumbBob) {
  const horizontalOffset = plumbBob.position.x - plumbBob.cordAnchor.x;
  const verticalOffset = plumbBob.position.y - plumbBob.cordAnchor.y;
  if (Math.hypot(horizontalOffset, verticalOffset) < 1) return 0;
  return Math.atan2(horizontalOffset, verticalOffset) * (180 / Math.PI);
}

function calculateInclinometerReading(segment, plumbBob) {
  const pathAngle = getPathSegmentAngle(segment);
  const referenceAngle = getPlumbReferenceAngle(plumbBob);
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
  let nearest = { index: -1, distance: Infinity };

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
      if (distance < nearest.distance) nearest = { index, distance };
    }
  });

  return nearest;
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

function createPlumbBob(environment) {
  const position = {
    x: environment.width * 0.485,
    y: environment.height * 0.52,
  };

  return {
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
    cordAnchor: { x: environment.width * 0.5, y: environment.height * 0.21 },
    dragOffset: { x: 0, y: 0 },
    releasedAt: null,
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
      name: "The Mountain Pass",
      playableBounds: { left: 55, top: 140, right: 945, bottom: 490 },
      pathSegments: PATH_SEGMENTS,
    };
    this.plumbBob = createPlumbBob(this.environment);
    this.inclinometer = createInclinometer();
    this.balancePhysics = createBalancePhysics(this.environment);
    this.playerPosition = { x: 0.15, y: 0.74 };
    this.objectPositions = {
      start: { x: 0.12, y: 0.74 },
      destination: { x: 0.85, y: 0.27 },
      inclinometer: { x: 0.88, y: 0.67 },
    };
    this.actionCount = 0;
    this.gravityQuarterTurns = 0;
    this.loads = [];
  }  

  startLevel(levelIndex) {
    if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex >= this.unlockedLevels) {
      return false;
    }

    this.scene = "gameplay";
    this.mode = "playing";
    this.levelIndex = levelIndex;
    this.gameRunning = true;
    this.gamePaused = false;
    this.plumbBob = createPlumbBob(this.environment);
    this.plumbBob.active = true;
    this.inclinometer = createInclinometer();
    this.balancePhysics = createBalancePhysics(this.environment);
    this.actionCount = 0;
    this.gravityQuarterTurns = 0;
    this.loads = [];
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

  render(width, height, time = 0, plumbBob = null, inclinometer = null) {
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
    this.drawMeasuredPathSegment(ctx, inclinometer);
    this.drawStartingPlatform(ctx);
    this.drawDestinationPlatform(ctx);
    this.drawEnvironmentalDecorations(ctx);
    this.drawInclinometer(ctx, time, inclinometer);
    this.drawGameplayInterface(ctx);
    if (plumbBob && plumbBob.visible) {
      this.drawRope(ctx, plumbBob);
      this.drawPlumbBob(ctx, plumbBob, time);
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

  traceSwitchback(ctx) {
    ctx.beginPath();
    ctx.moveTo(138, 420);
    ctx.lineTo(282, 420);
    ctx.bezierCurveTo(316, 420, 312, 392, 312, 370);
    ctx.lineTo(312, 357);
    ctx.bezierCurveTo(312, 331, 340, 329, 364, 329);
    ctx.lineTo(494, 329);
    ctx.bezierCurveTo(529, 329, 524, 301, 524, 281);
    ctx.lineTo(524, 269);
    ctx.bezierCurveTo(524, 244, 552, 241, 578, 241);
    ctx.bezierCurveTo(616, 241, 650, 268, 696, 268);
    ctx.bezierCurveTo(728, 268, 724, 213, 724, 194);
    ctx.lineTo(724, 182);
    ctx.bezierCurveTo(724, 157, 752, 153, 779, 153);
    ctx.lineTo(847, 153);
  }

  drawSwitchbackPath(ctx) {
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    this.traceSwitchback(ctx);
    ctx.shadowColor = "rgba(58, 42, 30, 0.26)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    ctx.strokeStyle = "#8b7557";
    ctx.lineWidth = 88;
    ctx.stroke();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = "#a58b63";
    ctx.lineWidth = 82;
    ctx.stroke();

    const stone = ctx.createLinearGradient(0, 170, 0, 445);
    stone.addColorStop(0, "#ddceb0");
    stone.addColorStop(0.48, "#d3c09d");
    stone.addColorStop(1, "#c8b28d");
    ctx.strokeStyle = stone;
    ctx.lineWidth = 74;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 247, 225, 0.72)";
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.stroke();
    ctx.strokeStyle = "rgba(105, 78, 51, 0.46)";
    ctx.lineWidth = 1.25;
    ctx.setLineDash([2, 9]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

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
      const start = active.points[0];
      const end = active.points[active.points.length - 1];
      const x = (start.x + end.x) / 2;
      const y = (start.y + end.y) / 2;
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

  drawRope(ctx, plumbBob) {
    const anchor = plumbBob.cordAnchor;
    const position = plumbBob.position;
    const endY = position.y - plumbBob.radius * 1.12;
    const bend = Math.max(9, Math.abs(position.x - anchor.x) * 0.045);
    const traceRope = () => {
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.quadraticCurveTo(
        (anchor.x + position.x) / 2,
        anchor.y + bend,
        position.x,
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

  drawPlumbBob(ctx, plumbBob, time) {
    const { x, y } = plumbBob.position;
    const radius = plumbBob.radius;
    const releaseAge = plumbBob.releasedAt === null ? Infinity : time - plumbBob.releasedAt;
    const releaseProgress = Math.max(0, Math.min(1, releaseAge / 300));
    const releaseScale = 1 + Math.sin(releaseProgress * Math.PI) * 0.07;

    ctx.save();
    ctx.translate(x, y);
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
    ctx.fillText("The first foothold", 72, 487);
    ctx.textAlign = "right";
    ctx.fillText("A sure measure", 927, 487);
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
    this.resizeObserver = new ResizeObserver(() => this.resize());

    this.app.addEventListener("click", (event) => this.handleClick(event));
    this.canvas.addEventListener("pointerdown", (event) => this.handlePointerDown(event));
    this.canvas.addEventListener("pointermove", (event) => this.handlePointerMove(event));
    this.canvas.addEventListener("pointerleave", () => this.handlePointerLeave());
    this.canvas.addEventListener("pointerup", (event) => this.handlePointerUp(event));
    this.canvas.addEventListener("pointercancel", (event) => this.handlePointerUp(event));
    this.canvas.addEventListener("lostpointercapture", (event) => this.handleLostPointerCapture(event));
    this.canvas.addEventListener("keydown", (event) => this.handleCanvasKeyDown(event));
    this.resizeObserver.observe(this.canvas);
    this.updatePreferenceControls();
    this.updateInclinometerReading();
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

  handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest("[data-action], [data-screen], [data-setting], [data-level]");
    if (!(control instanceof HTMLButtonElement) || !this.app.contains(control)) return;

    if (control.dataset.screen) {
      this.showScreen(control.dataset.screen);
      return;
    }

    if (control.dataset.action === "begin") {
      this.startLevel(0);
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
    } else if (control.dataset.setting) {
      this.toggleSetting(control.dataset.setting);
    } else if (control.dataset.level !== undefined) {
      this.startLevel(Number(control.dataset.level));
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

  handlePointerDown(event) {
    if (
      !this.canInteractWithPlumbBob()
      || !event.isPrimary
      || (event.pointerType === "mouse" && event.button !== 0)
    ) return;

    const point = this.canvasPointToScene(event.clientX, event.clientY);
    if (!point) return;

    if (!this.isPlumbBobHit(point)) {
      const nearest = findNearestPathSegment(point, this.state.environment.pathSegments);
      if (nearest.distance > PATH_HIT_RADIUS) return;
      event.preventDefault();
      this.canvas.focus({ preventScroll: true });
      this.selectPathSegment(nearest.index);
      this.requestRender();
      return;
    }

    event.preventDefault();
    const plumbBob = this.state.plumbBob;
    this.activePointerId = event.pointerId;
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
    const nearest = findNearestPathSegment(point, this.state.environment.pathSegments);
    const hoveredSegmentIndex = isBobHovered || nearest.distance > PATH_HIT_RADIUS ? -1 : nearest.index;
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

  selectPathSegment(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.state.environment.pathSegments.length) return;
    if (this.state.inclinometer.activeSegmentIndex === index) return;
    this.state.inclinometer.activeSegmentIndex = index;
    this.state.inclinometer.activatedAt = performance.now();
    this.updateInclinometerReading();
  }

  handlePointerUp(event) {
    this.finishPlumbBobInteraction(event.pointerId);
  }

  handleLostPointerCapture(event) {
    this.finishPlumbBobInteraction(event.pointerId);
  }

  finishPlumbBobInteraction(pointerId) {
    if (this.activePointerId !== pointerId) return;

    const plumbBob = this.state.plumbBob;
    this.activePointerId = null;
    plumbBob.isMoving = false;
    plumbBob.isSelected = false;
    plumbBob.movementState = "resting";
    plumbBob.releasedAt = performance.now();
    this.canvas.classList.remove("is-plumb-bob-dragging");
    this.updatePlumbBobHUD("Position set");
    if (this.canvas.hasPointerCapture(pointerId)) {
      this.canvas.releasePointerCapture(pointerId);
    }
    this.requestRender();
  }

  cancelPlumbBobInteraction() {
    const pointerId = this.activePointerId;
    const plumbBob = this.state.plumbBob;
    this.activePointerId = null;
    plumbBob.isMoving = false;
    plumbBob.isSelected = false;
    plumbBob.isHovered = false;
    plumbBob.movementState = "idle";
    plumbBob.releasedAt = null;
    this.state.inclinometer.hoveredSegmentIndex = -1;
    this.canvas.classList.remove(
      "is-plumb-bob-dragging",
      "is-plumb-bob-hovered",
      "is-measuring-segment-hovered"
    );
    if (pointerId !== null && this.canvas.hasPointerCapture(pointerId)) {
      this.canvas.releasePointerCapture(pointerId);
    }
  }

  updatePlumbBobPosition(position, immediate = false) {
    const plumbBob = this.state.plumbBob;
    const bounds = this.state.environment.playableBounds;
    const radius = plumbBob.radius;
    plumbBob.targetPosition.x = clampValue(position.x, bounds.left + radius, bounds.right - radius);
    plumbBob.targetPosition.y = clampValue(position.y, bounds.top + radius * 1.3, bounds.bottom - radius * 1.4);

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
    this.updateInclinometerReading();
  }

  advancePlumbBobMovement(deltaTime) {
    const plumbBob = this.state.plumbBob;
    if (!plumbBob.isSettling || deltaTime <= 0) return;

    const delta = Math.min(deltaTime, 0.05);
    const accelerationX =
      (plumbBob.targetPosition.x - plumbBob.position.x) * BOB_MOVEMENT.spring
      - plumbBob.velocity.x * BOB_MOVEMENT.damping;
    const accelerationY =
      (plumbBob.targetPosition.y - plumbBob.position.y) * BOB_MOVEMENT.spring
      - plumbBob.velocity.y * BOB_MOVEMENT.damping;
    plumbBob.velocity.x += accelerationX * delta;
    plumbBob.velocity.y += accelerationY * delta;

    const speed = Math.hypot(plumbBob.velocity.x, plumbBob.velocity.y);
    if (speed > BOB_MOVEMENT.maxSpeed) {
      const speedScale = BOB_MOVEMENT.maxSpeed / speed;
      plumbBob.velocity.x *= speedScale;
      plumbBob.velocity.y *= speedScale;
    }

    const bounds = this.state.environment.playableBounds;
    const radius = plumbBob.radius;
    plumbBob.previousPosition.x = plumbBob.position.x;
    plumbBob.previousPosition.y = plumbBob.position.y;
    plumbBob.position.x = clampValue(
      plumbBob.position.x + plumbBob.velocity.x * delta,
      bounds.left + radius,
      bounds.right - radius
    );
    plumbBob.position.y = clampValue(
      plumbBob.position.y + plumbBob.velocity.y * delta,
      bounds.top + radius * 1.3,
      bounds.bottom - radius * 1.4
    );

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
        plumbBob.isMoving = false;
        plumbBob.isSelected = false;
        plumbBob.movementState = "resting";
        plumbBob.releasedAt = performance.now();
        this.updatePlumbBobHUD("Position set");
      } else {
        plumbBob.isMoving = true;
        plumbBob.isSettling = false;
        plumbBob.targetPosition.x = plumbBob.position.x;
        plumbBob.targetPosition.y = plumbBob.position.y;
        plumbBob.velocity.x = 0;
        plumbBob.velocity.y = 0;
        plumbBob.isSelected = true;
        plumbBob.movementState = "keyboard";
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

    if (plumbBob.isMoving || plumbBob.isSettling) {
      const nearest = findNearestPathSegment(plumbBob.targetPosition, segments);
      if (
        nearest.distance <= PATH_HIT_RADIUS
        && nearest.index !== inclinometer.activeSegmentIndex
      ) {
        inclinometer.activeSegmentIndex = nearest.index;
        inclinometer.activatedAt = performance.now();
      }
    }

    const segment = segments[inclinometer.activeSegmentIndex];
    if (!segment) return;

    const reading = calculateInclinometerReading(segment, plumbBob);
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
    const reading = calculateBalancePhysics(
      physics,
      getBalancingObjects(this.state),
      this.state.inclinometer.angle
    );
    Object.assign(physics, reading);
    this.updateBalanceHUD();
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
      [statusElement, physics.stability],
      [feedbackElement, physics.message],
      [weightElement, physics.totalWeight.toFixed(2)],
      [distributionElement, distribution],
    ];
    for (const [element, value] of values) {
      if (element.textContent !== value) element.textContent = value;
    }

    const stability = physics.stability.toLowerCase();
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
    const anchor = plumbBob.cordAnchor;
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
    this.updatePlumbBobPosition({
      x: anchor.x,
      y: this.state.environment.height * 0.52,
    }, true);
    this.state.inclinometer.activeSegmentIndex = 0;
    this.state.inclinometer.hoveredSegmentIndex = -1;
    this.state.inclinometer.activatedAt = performance.now();
    this.updateInclinometerReading();
    this.updatePlumbBobHUD("Ready");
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

    this.updateBalanceState();
    this.lastRenderTime = time;
    this.renderer.render(
      this.width,
      this.height,
      time,
      this.state.plumbBob,
      this.state.inclinometer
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
    if (paused) this.cancelPlumbBobInteraction();
    this.state.plumbBob.active = !paused;
    this.updatePauseOverlay();
    this.updatePlumbBobHUD(paused ? "Paused" : null);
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

    const levelNames = ["The First Balance", "The Crooked Path", "Weight of Secrets", "Turning Gravity", "The Final Manuscript"];
    const romanNumerals = ["I", "II", "III", "IV", "V"];
    const levelNumber = String(levelIndex + 1).padStart(2, "0");
    this.app.querySelector("#gameplay-title").textContent = levelNames[levelIndex];
    this.app.querySelector("#gameplay-folio").textContent = `LEVEL ${romanNumerals[levelIndex]}`;
    this.app.querySelector("#canvas-level-number").textContent = `NO. ${levelNumber}`;
    this.app.querySelector("#gameplay-message").textContent =
      "Select a marked path segment to read its incline; move the plumb-bob to adjust the vertical reference. Focus the canvas and press Space, then use arrow keys to move it.";
    this.updateInclinometerReading();
    this.updatePlumbBobHUD();
    this.updatePauseOverlay();
    this.showScreen("gameplay");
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
        this.state.inclinometer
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
    this.advancePlumbBobMovement(deltaTime);
    this.updateBalanceState();
    this.lastRenderTime = time;
    this.renderer.render(
      this.width,
      this.height,
      this.preferences.animations ? time : 0,
      this.state.plumbBob,
      this.state.inclinometer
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
