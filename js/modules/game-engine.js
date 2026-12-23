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
  "level-complete": "Level complete! All bank-shot challenges cleared.",
  "cue-pocketed": "Cue ball pocketed — waiting for balls to stop",
  "cue-respotted": "Cue ball respotted — ready for shot",
  "no-target": "No target contact",
  "no-bank": "Target hit — bank first for points"
});

function updateScoreHud(state, elements) {
  if (elements.levelTitle) {
    elements.levelTitle.textContent = `Level ${state.level.id}: ${state.level.title}`;
  }
  if (elements.levelEnvironment) {
    elements.levelEnvironment.textContent = `${state.level.roomName} · Low hazard · ${state.level.hazardCount} hazards`;
  }
  if (elements.challengeProgress) {
    elements.challengeProgress.textContent = state.completedChallenges >= state.level.challenges.length
      ? `Challenges ${state.level.challenges.length}/${state.level.challenges.length} complete`
      : `Challenge ${state.completedChallenges + 1}/${state.level.challenges.length}`;
  }
  if (elements.challengeObjective) {
    const challenge = state.level.challenges[state.completedChallenges];
    elements.challengeObjective.textContent = challenge
      ? `${challenge.title}: ${challenge.objective}`
      : "All Level 1 bank-shot challenges are complete.";
  }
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
