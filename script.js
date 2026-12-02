"use strict";

const GAME_CONFIG = Object.freeze({
  levelCount: 5,
  actionsPerGravityTurn: 5,
  gravityQuarterTurns: 4,
});

class GameState {
  constructor() {
    this.levelCount = GAME_CONFIG.levelCount;
    this.actionsPerGravityTurn = GAME_CONFIG.actionsPerGravityTurn;
    this.gravityRotationSteps = GAME_CONFIG.gravityQuarterTurns;
    this.scene = "menu";
    this.levelIndex = -1;
    this.unlockedLevels = 1;
    this.gameRunning = false;
    this.gamePaused = false;
    this.environment = { width: 1000, height: 560, name: "The Mountain Pass" };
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
    this.levelIndex = levelIndex;
    this.gameRunning = true;
    this.gamePaused = false;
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

  render(width, height, time = 0) {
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
    this.drawStartingPlatform(ctx);
    this.drawDestinationPlatform(ctx);
    this.drawEnvironmentalDecorations(ctx);
    this.drawInclinometer(ctx, time);
    this.drawGameplayInterface(ctx);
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
    ctx.lineTo(696, 241);
    ctx.bezierCurveTo(728, 241, 724, 213, 724, 194);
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
      [505, 265, 543, 265], [610, 219, 610, 263], [659, 219, 659, 263],
      [707, 220, 743, 220], [707, 193, 743, 193], [806, 132, 806, 175],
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

  drawInclinometer(ctx, time) {
    const centerX = 880;
    const centerY = 382;
    const radius = 43;
    const shimmer = 0.94 + Math.sin(time / 1600) * 0.035;

    ctx.save();
    ctx.fillStyle = "rgba(56, 41, 31, 0.13)";
    ctx.beginPath();
    ctx.ellipse(centerX, 435, 47, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#806647";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(centerX - 18, 432);
    ctx.lineTo(centerX, 400);
    ctx.lineTo(centerX + 18, 432);
    ctx.stroke();

    ctx.strokeStyle = "#a88448";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 3, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.fillStyle = "#e7d9bb";
    ctx.strokeStyle = "#72583e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#8b6c48";
    ctx.lineWidth = 1;
    for (let index = 0; index <= 10; index += 1) {
      const angle = Math.PI + (Math.PI * index) / 10;
      const outer = radius - 4;
      const inner = radius - (index % 2 === 0 ? 13 : 9);
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(angle) * outer, centerY + Math.sin(angle) * outer);
      ctx.lineTo(centerX + Math.cos(angle) * inner, centerY + Math.sin(angle) * inner);
      ctx.stroke();
    }

    ctx.globalAlpha = shimmer;
    ctx.fillStyle = "#a88448";
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#702f39";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX - 20, centerY - 19);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#725b49";
    ctx.font = '12px "Crimson Pro", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText("THE MEASURE", centerX, 459);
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
    this.resizeObserver = new ResizeObserver(() => this.resize());

    this.app.addEventListener("click", (event) => this.handleClick(event));
    this.resizeObserver.observe(this.canvas);
    this.updatePreferenceControls();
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

  showScreen(screen, focusHeading = true) {
    const nextPanel = this.screenPanels.get(screen);
    if (!nextPanel) {
      console.error(`Cannot navigate to unknown game screen: ${screen}`);
      return;
    }

    if (screen !== "gameplay") {
      this.state.gameRunning = false;
      this.state.gamePaused = false;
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
    this.updatePauseOverlay();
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
      "Your first folio is open. The path awaits its first mark.";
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
        this.preferences.animations ? this.lastRenderTime : 0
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

    this.lastRenderTime = time;
    this.renderer.render(this.width, this.height, this.preferences.animations ? time : 0);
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
