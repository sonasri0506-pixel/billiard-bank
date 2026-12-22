import {
  BANK_SHOT_POINTS,
  FIXED_TIME_STEP,
  MAX_FRAME_DELTA,
  TABLE_HEIGHT,
  TABLE_WIDTH
} from "./game-constants.js";
import { attachAimControls } from "./game-controls.js";
import { renderGame } from "./game-renderer.js";
import { createInitialGameState } from "./game-state.js";
import { updateGameState } from "./game-update.js";

const SHOT_STATUS_MESSAGES = Object.freeze({
  ready: "Ready for shot",
  "in-progress": "Shot in progress",
  banked: `Bank shot! +${BANK_SHOT_POINTS} points`,
  "cue-pocketed": "Cue ball pocketed — waiting for balls to stop",
  "cue-respotted": "Cue ball respotted — ready for shot",
  "no-target": "No target contact",
  "no-bank": "Target hit — bank first for points"
});

function updateScoreHud(state, elements) {
  if (elements.remainingBalls) {
    const count = state.remainingObjectBalls;
    elements.remainingBalls.textContent = `${count} object ball${count === 1 ? "" : "s"} remaining`;
  }
  if (elements.playerScore) {
    elements.playerScore.textContent = String(state.score.player).padStart(2, "0");
  }
  if (elements.opponentScore) {
    elements.opponentScore.textContent = String(state.score.opponent).padStart(2, "0");
  }
  if (elements.shotStatus) {
    const message = SHOT_STATUS_MESSAGES[state.shot.result];
    if (!message) {
      throw new Error(`Unknown shot result: ${state.shot.result}`);
    }
    elements.shotStatus.textContent = message;
    elements.shotStatus.dataset.result = state.shot.result;
  }
}

function resizeCanvas(canvas, context) {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0) {
    return false;
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.max(1, Math.round(bounds.width * pixelRatio));
  const pixelHeight = Math.max(1, Math.round(bounds.height * pixelRatio));
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  context.setTransform(pixelWidth / TABLE_WIDTH, 0, 0, pixelHeight / TABLE_HEIGHT, 0, 0);
  return true;
}

export function initializeGame(canvas, controlElements = {}) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new TypeError("initializeGame requires a canvas element");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("A 2D canvas context is not available");
  }

  const state = createInitialGameState();
  const controls = attachAimControls(canvas, state, controlElements);
  let animationFrameId = 0;
  let lastFrameTime = null;
  let accumulator = 0;
  let running = false;

  function renderFrame() {
    controls.update();
    updateScoreHud(state, controlElements);
    if (resizeCanvas(canvas, context)) {
      renderGame(context, state);
    }
  }

  function frame(timestamp) {
    if (!running) {
      return;
    }

    if (lastFrameTime !== null) {
      const frameDelta = Math.min((timestamp - lastFrameTime) / 1000, MAX_FRAME_DELTA);
      accumulator += frameDelta;
      while (accumulator >= FIXED_TIME_STEP) {
        updateGameState(state, FIXED_TIME_STEP);
        accumulator -= FIXED_TIME_STEP;
      }
    }

    lastFrameTime = timestamp;
    renderFrame();
    animationFrameId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running) {
      return;
    }
    running = true;
    lastFrameTime = null;
    renderFrame();
    animationFrameId = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (!running) {
      return;
    }
    running = false;
    window.cancelAnimationFrame(animationFrameId);
    lastFrameTime = null;
    accumulator = 0;
  }

  function destroy() {
    stop();
    controls.destroy();
  }

  start();
  return { state, start, stop, destroy };
}
