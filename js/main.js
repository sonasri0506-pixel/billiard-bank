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
if (!(powerInput instanceof HTMLInputElement)
  || !(powerOutput instanceof HTMLOutputElement)
  || !(shootButton instanceof HTMLButtonElement)
  || !(playerScore instanceof HTMLElement)
  || !(opponentScore instanceof HTMLElement)
  || !(shotStatus instanceof HTMLElement)
  || !(remainingBalls instanceof HTMLElement)) {
  throw new Error("The game controls or scoreboard were not found");
}

initializeGame(canvas, {
  powerInput,
  powerOutput,
  shootButton,
  playerScore,
  opponentScore,
  shotStatus,
  remainingBalls
});
