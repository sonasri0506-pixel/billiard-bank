import { initializeGame } from "./modules/game-engine.js";

const canvas = document.querySelector("#game-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The game canvas was not found");
}

const powerInput = document.querySelector("#shot-power");
const powerOutput = document.querySelector("#shot-power-value");
const shootButton = document.querySelector("#shoot-button");
if (!(powerInput instanceof HTMLInputElement)
  || !(powerOutput instanceof HTMLOutputElement)
  || !(shootButton instanceof HTMLButtonElement)) {
  throw new Error("The shot power controls were not found");
}

initializeGame(canvas, { powerInput, powerOutput, shootButton });
