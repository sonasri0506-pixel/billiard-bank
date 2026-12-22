import { TABLE_HEIGHT, TABLE_WIDTH } from "./game-constants.js";

function drawBall(context, ball) {
  const { radius } = ball;
  context.save();
  context.translate(ball.x, ball.y);
  context.shadowColor = "rgb(0 0 0 / 42%)";
  context.shadowBlur = 5;
  context.shadowOffsetX = 2;
  context.shadowOffsetY = 3;

  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  const baseGradient = context.createRadialGradient(
    -radius * 0.38, -radius * 0.42, radius * 0.04,
    0, 0, radius * 1.15
  );
  baseGradient.addColorStop(0, "#ffffff");
  baseGradient.addColorStop(0.16, ball.color);
  baseGradient.addColorStop(1, "#111613");
  context.fillStyle = ball.number === 8 ? "#303532" : baseGradient;
  context.fill();
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.shadowOffsetX = 0;
  context.shadowOffsetY = 0;

  if (ball.striped) {
    context.save();
    context.beginPath();
    context.arc(0, 0, radius * 0.84, 0, Math.PI * 2);
    context.clip();
    context.fillStyle = "#f5f1e5";
    context.fillRect(-radius, -radius * 0.38, radius * 2, radius * 0.76);
    context.restore();
  }

  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  const shadeGradient = context.createRadialGradient(
    -radius * 0.38, -radius * 0.42, radius * 0.08,
    0, 0, radius * 1.08
  );
  shadeGradient.addColorStop(0, "rgb(255 255 255 / 25%)");
  shadeGradient.addColorStop(0.58, "rgb(255 255 255 / 0%)");
  shadeGradient.addColorStop(1, "rgb(0 0 0 / 48%)");
  context.fillStyle = shadeGradient;
  context.fill();

  if (ball.number > 0) {
    context.beginPath();
    context.arc(0, 0, radius * 0.39, 0, Math.PI * 2);
    context.fillStyle = "#f5f2e8";
    context.fill();
    context.fillStyle = "#17201b";
    context.font = "700 10px Arial, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(String(ball.number), 0, 0.5);
  }

  context.beginPath();
  context.arc(0, 0, radius - 0.5, 0, Math.PI * 2);
  context.strokeStyle = "rgb(0 0 0 / 35%)";
  context.lineWidth = 1;
  context.stroke();
  context.restore();
}

export function renderGame(context, state) {
  context.clearRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  for (const ball of state.balls) {
    drawBall(context, ball);
  }
}
