import { initializeGame } from "./modules/game-engine.js";

const canvas = document.querySelector("#game-canvas");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The game canvas was not found");
}

initializeGame(canvas);
