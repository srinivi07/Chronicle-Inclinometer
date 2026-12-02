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
    this.scene = "title";
    this.levelIndex = 0;
    this.actionCount = 0;
    this.gravityQuarterTurns = 0;
    this.loads = [];
  }

  openFolio() {
    this.scene = "folio";
  }
}

class FolioRenderer {
  constructor(context) {
    this.context = context;
  }

  render(width, height, time = 0) {
    const ctx = this.context;
    ctx.clearRect(0, 0, width, height);
    this.drawPaper(ctx, width, height);
    this.drawLandscape(ctx, width, height);
    this.drawInclinometer(ctx, width, height, time);
    this.drawIlluminatedInitial(ctx, width, height);
  }

  drawPaper(ctx, width, height) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#f5ecd7");
    gradient.addColorStop(0.52, "#eee1c4");
    gradient.addColorStop(1, "#e7d8b8");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(113, 79, 43, 0.12)";
    ctx.lineWidth = 1;
    const spacing = 23;
    for (let y = 16; y < height; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y - 5);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(139, 103, 53, 0.38)";
    ctx.lineWidth = 1;
    ctx.strokeRect(17.5, 17.5, width - 35, height - 35);
    ctx.strokeStyle = "rgba(139, 103, 53, 0.2)";
    ctx.strokeRect(22.5, 22.5, width - 45, height - 45);
  }

  drawLandscape(ctx, width, height) {
    const unit = Math.min(width / 760, height / 390);
    const centerX = width * 0.52;
    const baseY = height * 0.75;

    ctx.save();
    ctx.translate(centerX, baseY);
    ctx.scale(unit, unit);

    ctx.fillStyle = "rgba(106, 73, 52, 0.1)";
    ctx.beginPath();
    ctx.moveTo(-315, 33);
    ctx.lineTo(-205, -71);
    ctx.lineTo(-145, -18);
    ctx.lineTo(-35, -164);
    ctx.lineTo(22, -99);
    ctx.lineTo(131, -207);
    ctx.lineTo(205, -108);
    ctx.lineTo(288, -143);
    ctx.lineTo(337, 33);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(112, 47, 57, 0.77)";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-270, 20);
    ctx.lineTo(-211, 20);
    ctx.lineTo(-211, -17);
    ctx.lineTo(-155, -17);
    ctx.lineTo(-155, -54);
    ctx.lineTo(-99, -54);
    ctx.lineTo(-99, -91);
    ctx.lineTo(-43, -91);
    ctx.lineTo(-43, -128);
    ctx.lineTo(14, -128);
    ctx.lineTo(14, -165);
    ctx.lineTo(72, -165);
    ctx.stroke();

    ctx.fillStyle = "rgba(168, 132, 72, 0.65)";
    for (const [x, y] of [[-270, 20], [-155, -17], [-43, -91], [72, -165]]) {
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawInclinometer(ctx, width, height, time) {
    const x = width * 0.76;
    const y = height * 0.46;
    const radius = Math.min(width, height) * 0.12;
    const shimmer = 0.92 + Math.sin(time / 1600) * 0.04;

    ctx.save();
    ctx.translate(x, y);

    ctx.strokeStyle = "rgba(139, 103, 53, 0.76)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, Math.PI * 0.78, Math.PI * 2.22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 7, Math.PI * 0.78, Math.PI * 2.22);
    ctx.stroke();

    ctx.strokeStyle = "rgba(112, 47, 57, 0.68)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i += 1) {
      const angle = Math.PI * 0.78 + (Math.PI * 1.44 * i) / 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * (radius - 2), Math.sin(angle) * (radius - 2));
      ctx.lineTo(Math.cos(angle) * (radius - (i % 2 === 0 ? 11 : 7)), Math.sin(angle) * (radius - (i % 2 === 0 ? 11 : 7)));
      ctx.stroke();
    }

    ctx.globalAlpha = shimmer;
    ctx.fillStyle = "#a88448";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#702f39";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, radius * 0.66);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.66);
    ctx.lineTo(-5, radius * 0.52);
    ctx.lineTo(5, radius * 0.52);
    ctx.closePath();
    ctx.fillStyle = "#702f39";
    ctx.fill();

    ctx.restore();
  }

  drawIlluminatedInitial(ctx, width, height) {
    const size = Math.min(width, height) * 0.13;
    ctx.save();
    ctx.font = `${size}px "IM Fell English", Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(139, 103, 53, 0.76)";
    ctx.fillStyle = "rgba(112, 47, 57, 0.88)";
    ctx.strokeText("I", width * 0.18, height * 0.34);
    ctx.fillText("I", width * 0.18, height * 0.34);
    ctx.restore();
  }
}

class Game {
  constructor(canvas, message, openButton) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    if (!this.context) {
      throw new Error("A 2D canvas context could not be created.");
    }

    this.state = new GameState();
    this.renderer = new FolioRenderer(this.context);
    this.message = message;
    this.openButton = openButton;
    this.width = 0;
    this.height = 0;
    this.pixelRatio = 1;
    this.frameRequest = null;
    this.resizeObserver = new ResizeObserver(() => this.resize());

    this.openButton.addEventListener("click", () => this.openFolio());
    this.resizeObserver.observe(this.canvas);
    this.resize();
    this.frameRequest = requestAnimationFrame((time) => this.frame(time));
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
    this.renderer.render(this.width, this.height);
  }

  openFolio() {
    if (this.state.scene !== "title") return;
    this.state.openFolio();
    this.message.textContent = "Folio I is open. The first challenge will arrive in a later chapter.";
    this.openButton.disabled = true;
    this.openButton.querySelector("span:first-child").textContent = "Folio opened";
  }

  frame(time) {
    this.renderer.render(this.width, this.height, time);
    this.frameRequest = requestAnimationFrame((nextTime) => this.frame(nextTime));
  }
}

function initializeGame() {
  const canvas = document.querySelector("#game-canvas");
  const message = document.querySelector("#folio-message");
  const openButton = document.querySelector("#open-folio");

  if (!(canvas instanceof HTMLCanvasElement) || !message || !(openButton instanceof HTMLButtonElement)) {
    throw new Error("The game interface could not be initialized: required page elements are missing.");
  }

  return new Game(canvas, message, openButton);
}

window.addEventListener("DOMContentLoaded", initializeGame, { once: true });
