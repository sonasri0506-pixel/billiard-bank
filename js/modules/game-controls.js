import { TABLE_HEIGHT, TABLE_WIDTH } from "./game-constants.js";

export function attachAimControls(canvas, state) {
  function updateAim(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }

    const cueBall = state.balls.find((ball) => ball.number === 0);
    if (!cueBall) {
      throw new Error("Cannot aim without a cue ball");
    }

    const pointerX = (event.clientX - rect.left) * TABLE_WIDTH / rect.width;
    const pointerY = (event.clientY - rect.top) * TABLE_HEIGHT / rect.height;
    const deltaX = pointerX - cueBall.x;
    const deltaY = pointerY - cueBall.y;
    if (deltaX === 0 && deltaY === 0) {
      return;
    }

    state.aim.angle = Math.atan2(deltaY, deltaX);
  }

  canvas.addEventListener("pointermove", updateAim);
  return () => canvas.removeEventListener("pointermove", updateAim);
}
