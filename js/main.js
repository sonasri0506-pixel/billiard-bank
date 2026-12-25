import { initializeGame } from "./modules/game-engine.js";

const canvas = document.querySelector("#game-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The game canvas was not found");
}

const powerInput = document.querySelector("#shot-power");
const powerOutput = document.querySelector("#shot-power-value");
const shootButton = document.querySelector("#shoot-button");
const playerScore = document.querySelector("#player-score");
const opponentScore = document.querySelector("#opponent-score");
const shotStatus = document.querySelector("#shot-status");
const remainingBalls = document.querySelector("#remaining-balls");
const levelTitle = document.querySelector("#level-title");
const levelEnvironment = document.querySelector("#level-environment");
const challengeProgress = document.querySelector("#challenge-progress");
const challengeObjective = document.querySelector("#challenge-objective");
const aimingTutorial = document.querySelector("#aiming-tutorial");
const tutorialDismiss = document.querySelector("#tutorial-dismiss");
const timerValue = document.querySelector("#timer-value");
const difficultyValue = document.querySelector("#difficulty-value");
const matchStatusText = document.querySelector("#match-status-text");
const menuButton = document.querySelector("#menu-button");
const gameMenu = document.querySelector("#game-menu");
const menuClose = document.querySelector("#menu-close");
const levelSelect = document.querySelector("#level-select");
const difficultySelect = document.querySelector("#difficulty-select");
const startLevelButton = document.querySelector("#start-level-button");
const resetButton = document.querySelector("#reset-button");
const outcomePanel = document.querySelector("#outcome-panel");
const outcomeEyebrow = document.querySelector("#outcome-eyebrow");
const outcomeTitle = document.querySelector("#outcome-title");
const outcomeDescription = document.querySelector("#outcome-description");
const outcomeRestart = document.querySelector("#outcome-restart");
const outcomeNext = document.querySelector("#outcome-next");
if (!(powerInput instanceof HTMLInputElement)
  || !(powerOutput instanceof HTMLOutputElement)
  || !(shootButton instanceof HTMLButtonElement)
  || !(playerScore instanceof HTMLElement)
  || !(opponentScore instanceof HTMLElement)
  || !(shotStatus instanceof HTMLElement)
  || !(remainingBalls instanceof HTMLElement)
  || !(levelTitle instanceof HTMLElement)
  || !(levelEnvironment instanceof HTMLElement)
  || !(challengeProgress instanceof HTMLElement)
  || !(challengeObjective instanceof HTMLElement)
  || !(aimingTutorial instanceof HTMLElement)
  || !(tutorialDismiss instanceof HTMLButtonElement)
  || !(timerValue instanceof HTMLElement)
  || !(difficultyValue instanceof HTMLElement)
  || !(matchStatusText instanceof HTMLElement)
  || !(menuButton instanceof HTMLButtonElement)
  || !(gameMenu instanceof HTMLElement)
  || !(menuClose instanceof HTMLButtonElement)
  || !(levelSelect instanceof HTMLSelectElement)
  || !(difficultySelect instanceof HTMLSelectElement)
  || !(startLevelButton instanceof HTMLButtonElement)
  || !(resetButton instanceof HTMLButtonElement)
  || !(outcomePanel instanceof HTMLElement)
  || !(outcomeEyebrow instanceof HTMLElement)
  || !(outcomeTitle instanceof HTMLElement)
  || !(outcomeDescription instanceof HTMLElement)
  || !(outcomeRestart instanceof HTMLButtonElement)
  || !(outcomeNext instanceof HTMLButtonElement)) {
  throw new Error("The game controls or scoreboard were not found");
}

tutorialDismiss.addEventListener("click", () => {
  aimingTutorial.hidden = true;
  canvas.focus();
});

const urlParams = new URLSearchParams(window.location.search);
levelSelect.value = urlParams.get("level") === "2" ? "2" : "1";
difficultySelect.value = ["easy", "normal", "hard"].includes(urlParams.get("difficulty"))
  ? urlParams.get("difficulty")
  : "normal";

function openMenu(open = true) {
  gameMenu.hidden = !open;
  if (open) {
    levelSelect.focus();
  }
}

function startSelectedLevel() {
  const params = new URLSearchParams({
    level: levelSelect.value,
    difficulty: difficultySelect.value
  });
  window.location.search = params.toString();
}

menuButton.addEventListener("click", () => openMenu(gameMenu.hidden));
menuClose.addEventListener("click", () => openMenu(false));
startLevelButton.addEventListener("click", startSelectedLevel);
resetButton.addEventListener("click", () => window.location.reload());
outcomeRestart.addEventListener("click", () => window.location.reload());
outcomeNext.addEventListener("click", () => {
  const params = new URLSearchParams({
    level: "2",
    difficulty: difficultySelect.value
  });
  window.location.search = params.toString();
});

initializeGame(canvas, {
  powerInput,
  powerOutput,
  shootButton,
  playerScore,
  opponentScore,
  shotStatus,
  remainingBalls,
  levelTitle,
  levelEnvironment,
  challengeProgress,
  challengeObjective,
  timerValue,
  difficultyValue,
  matchStatusText,
  outcomePanel,
  outcomeEyebrow,
  outcomeTitle,
  outcomeDescription,
  outcomeNext
});
