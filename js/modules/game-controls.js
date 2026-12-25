import { BALL_STOP_SPEED, TABLE_HEIGHT, TABLE_WIDTH } from "./game-constants.js";
import { shootCueBall } from "./game-update.js";

export function attachAimControls(canvas, state, elements = {}) {
  const { powerInput, powerOutput, shootButton } = elements;

  if (powerInput) {
    const inputPower = Number(powerInput.value);
    if (!Number.isFinite(inputPower)) {
      throw new RangeError("Power control must contain a numeric value");
    }
    state.shot.power = Math.max(0, Math.min(1, inputPower / 100));
  }

  function updatePowerIndicator() {
    const percentage = Math.round(state.shot.power * 100);
    if (powerInput) {
      powerInput.style.setProperty("--power-level", `${percentage}%`);
    }
    if (powerOutput) {
      powerOutput.value = `${percentage}%`;
      powerOutput.textContent = `${percentage}%`;
    }
    if (shootButton) {
      shootButton.disabled = state.status !== "playing"
        || state.completedChallenges >= state.level.challenges.length
        || !state.balls.some((ball) => ball.number === 0)
        || state.balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= BALL_STOP_SPEED);
    }
  }

  function updateAim(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }

    const cueBall = state.balls.find((ball) => ball.number === 0);
    if (!cueBall) {
      return;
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

  function handleCanvasShot(event) {
    if (event.button !== 0) {
      return;
    }
    if (!state.balls.some((ball) => ball.number === 0)) {
      event.preventDefault();
      updatePowerIndicator();
      return;
    }
    updateAim(event);
    shootCueBall(state);
    updatePowerIndicator();
    event.preventDefault();
  }

  function handlePowerInput() {
    const inputPower = Number(powerInput.value);
    if (!Number.isFinite(inputPower)) {
      throw new RangeError("Power control must contain a numeric value");
    }
    state.shot.power = Math.max(0, Math.min(1, inputPower / 100));
    updatePowerIndicator();
  }

  function handleShootButton() {
    if (!state.balls.some((ball) => ball.number === 0)) {
      updatePowerIndicator();
      return;
    }
    shootCueBall(state);
    updatePowerIndicator();
  }

  canvas.addEventListener("pointermove", updateAim);
  canvas.addEventListener("pointerdown", handleCanvasShot);
  powerInput?.addEventListener("input", handlePowerInput);
  shootButton?.addEventListener("click", handleShootButton);
  updatePowerIndicator();

  return {
    update: updatePowerIndicator,
    destroy() {
      canvas.removeEventListener("pointermove", updateAim);
      canvas.removeEventListener("pointerdown", handleCanvasShot);
      powerInput?.removeEventListener("input", handlePowerInput);
      shootButton?.removeEventListener("click", handleShootButton);
    }
  };
}
