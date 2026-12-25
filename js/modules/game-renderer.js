import {
  BALL_STOP_SPEED,
  POCKETS,
  RAIL_RESTITUTION,
  RAIL_TANGENTIAL_RETENTION,
  TABLE_CUSHION_EDGE,
  TABLE_HEIGHT,
  TABLE_WIDTH
} from "./game-constants.js";

const MAX_AIM_GUIDE_DISTANCE = 1300;
const MAX_AIM_BANKS = 2;

function traceRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function fillCushion(context, points, gradientStart, gradientEnd) {
  context.save();
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    context.lineTo(points[index][0], points[index][1]);
  }
  context.closePath();
  const gradient = context.createLinearGradient(
    gradientStart[0],
    gradientStart[1],
    gradientEnd[0],
    gradientEnd[1]
  );
  gradient.addColorStop(0, "#153d2b");
  gradient.addColorStop(0.45, "#347449");
  gradient.addColorStop(1, "#7ea45b");
  context.fillStyle = gradient;
  context.shadowColor = "rgb(0 0 0 / 35%)";
  context.shadowBlur = 4;
  context.shadowOffsetY = 2;
  context.fill();
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.shadowOffsetY = 0;
  context.strokeStyle = "rgb(8 28 19 / 75%)";
  context.lineWidth = 1;
  context.stroke();
  context.restore();
}

function drawWoodGrain(context) {
  context.save();
  context.lineWidth = 1;
  for (let index = 0; index < 4; index += 1) {
    const offset = index * 5;
    context.beginPath();
    context.moveTo(36, 18 + offset);
    context.quadraticCurveTo(600, 20 + offset, 1164, 18 + offset);
    context.moveTo(36, 582 - offset);
    context.quadraticCurveTo(600, 580 - offset, 1164, 582 - offset);
    context.strokeStyle = index % 2 === 0
      ? "rgb(255 222 163 / 11%)"
      : "rgb(31 16 9 / 13%)";
    context.stroke();
  }
  context.restore();
}

function drawRailSights(context) {
  const horizontalSights = [145, 255, 365, 475, 725, 835, 945, 1055];
  const verticalSights = [150, 250, 350, 450];
  context.save();
  context.fillStyle = "#d7bf8c";
  context.strokeStyle = "rgb(46 28 17 / 75%)";
  context.lineWidth = 1;

  for (const x of horizontalSights) {
    for (const y of [29, 571]) {
      context.beginPath();
      context.moveTo(x, y - 4);
      context.lineTo(x + 4, y);
      context.lineTo(x, y + 4);
      context.lineTo(x - 4, y);
      context.closePath();
      context.fill();
      context.stroke();
    }
  }

  for (const y of verticalSights) {
    for (const x of [29, 1171]) {
      context.beginPath();
      context.moveTo(x - 4, y);
      context.lineTo(x, y - 4);
      context.lineTo(x + 4, y);
      context.lineTo(x, y + 4);
      context.closePath();
      context.fill();
      context.stroke();
    }
  }
  context.restore();
}

function drawPocket(context, pocket) {
  const { x, y, radius } = pocket;
  context.save();
  context.shadowColor = "rgb(0 0 0 / 82%)";
  context.shadowBlur = 9;
  context.shadowOffsetY = 4;
  context.beginPath();
  context.ellipse(x, y, radius, radius * 0.87, 0, 0, Math.PI * 2);
  const rim = context.createRadialGradient(
    x - radius * 0.2, y - radius * 0.3, radius * 0.1,
    x, y, radius
  );
  rim.addColorStop(0, "#51402e");
  rim.addColorStop(0.58, "#241c16");
  rim.addColorStop(1, "#0a0d0b");
  context.fillStyle = rim;
  context.fill();
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.shadowOffsetY = 0;

  context.beginPath();
  context.ellipse(x, y + radius * 0.03, radius * 0.72, radius * 0.62, 0, 0, Math.PI * 2);
  const opening = context.createRadialGradient(
    x - radius * 0.24, y - radius * 0.25, radius * 0.04,
    x, y, radius * 0.82
  );
  opening.addColorStop(0, "#010302");
  opening.addColorStop(0.72, "#050706");
  opening.addColorStop(1, "#17130f");
  context.fillStyle = opening;
  context.fill();

  context.beginPath();
  context.ellipse(x, y, radius * 0.9, radius * 0.77, 0, Math.PI * 1.12, Math.PI * 1.9);
  context.strokeStyle = "rgb(225 193 136 / 23%)";
  context.lineWidth = 1.5;
  context.stroke();
  context.restore();
}

function drawTable(context) {
  context.save();
  const wood = context.createLinearGradient(0, 8, 0, TABLE_HEIGHT - 8);
  wood.addColorStop(0, "#9a7040");
  wood.addColorStop(0.12, "#5d3921");
  wood.addColorStop(0.48, "#805530");
  wood.addColorStop(0.86, "#4b2e1c");
  wood.addColorStop(1, "#2c1b12");
  traceRoundedRect(context, 8, 8, TABLE_WIDTH - 16, TABLE_HEIGHT - 16, 34);
  context.fillStyle = wood;
  context.shadowColor = "rgb(0 0 0 / 60%)";
  context.shadowBlur = 18;
  context.shadowOffsetY = 8;
  context.fill();
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.shadowOffsetY = 0;
  context.strokeStyle = "rgb(227 186 122 / 65%)";
  context.lineWidth = 2;
  context.stroke();

  traceRoundedRect(context, 18, 18, TABLE_WIDTH - 36, TABLE_HEIGHT - 36, 30);
  context.strokeStyle = "rgb(34 19 12 / 75%)";
  context.lineWidth = 3;
  context.stroke();
  drawWoodGrain(context);

  traceRoundedRect(context, 37, 37, TABLE_WIDTH - 74, TABLE_HEIGHT - 74, 36);
  const bed = context.createLinearGradient(0, 38, 0, TABLE_HEIGHT - 38);
  bed.addColorStop(0, "#17452e");
  bed.addColorStop(0.5, "#0c2d20");
  bed.addColorStop(1, "#173e29");
  context.fillStyle = bed;
  context.fill();

  fillCushion(context, [[92, 42], [552, 42], [570, 76], [92, 76]], [0, 42], [0, 76]);
  fillCushion(context, [[648, 76], [630, 42], [1108, 42], [1108, 76]], [0, 76], [0, 42]);
  fillCushion(context, [[92, 524], [570, 524], [552, 558], [92, 558]], [0, 524], [0, 558]);
  fillCushion(context, [[630, 524], [648, 558], [1108, 558], [1108, 524]], [0, 558], [0, 524]);
  fillCushion(context, [[42, 92], [76, 76], [76, 524], [42, 508]], [42, 0], [76, 0]);
  fillCushion(context, [[1124, 76], [1158, 92], [1158, 508], [1124, 524]], [1124, 0], [1158, 0]);

  const felt = context.createRadialGradient(600, 285, 60, 600, 300, 660);
  felt.addColorStop(0, "#16804f");
  felt.addColorStop(0.55, "#0d6842");
  felt.addColorStop(1, "#08492f");
  traceRoundedRect(
    context,
    TABLE_CUSHION_EDGE.left,
    TABLE_CUSHION_EDGE.top,
    TABLE_CUSHION_EDGE.right - TABLE_CUSHION_EDGE.left,
    TABLE_CUSHION_EDGE.bottom - TABLE_CUSHION_EDGE.top,
    22
  );
  context.fillStyle = felt;
  context.fill();
  context.strokeStyle = "rgb(204 232 182 / 38%)";
  context.lineWidth = 1.5;
  context.stroke();

  drawRailSights(context);
  for (const pocket of POCKETS) {
    drawPocket(context, pocket);
  }
  context.restore();
}

function findAimIntercept(state, origin, direction, maxDistance, cueRadius) {
  const { bounds } = state;
  const distanceToVerticalRail = direction.x > 0
    ? (bounds.right - origin.x) / direction.x
    : direction.x < 0
      ? (bounds.left - origin.x) / direction.x
      : Infinity;
  const distanceToHorizontalRail = direction.y > 0
    ? (bounds.bottom - origin.y) / direction.y
    : direction.y < 0
      ? (bounds.top - origin.y) / direction.y
      : Infinity;
  const distanceToRail = Math.min(distanceToVerticalRail, distanceToHorizontalRail);
  const hitVerticalRail = Number.isFinite(distanceToVerticalRail)
    && distanceToVerticalRail <= distanceToRail + 1e-8;
  const hitHorizontalRail = Number.isFinite(distanceToHorizontalRail)
    && distanceToHorizontalRail <= distanceToRail + 1e-8;
  let targetDistance = Infinity;
  let targetBall = null;

  for (const ball of state.balls) {
    if (ball.number === 0) {
      continue;
    }

    const offsetX = ball.x - origin.x;
    const offsetY = ball.y - origin.y;
    const projection = offsetX * direction.x + offsetY * direction.y;
    if (projection <= 0) {
      continue;
    }

    const perpendicularSquared = Math.max(
      0,
      offsetX * offsetX + offsetY * offsetY - projection * projection
    );
    const combinedRadius = cueRadius + ball.radius;
    if (perpendicularSquared >= combinedRadius * combinedRadius) {
      continue;
    }

    const collisionDistance = projection - Math.sqrt(
      combinedRadius * combinedRadius - perpendicularSquared
    );
    if (collisionDistance > 0 && collisionDistance < targetDistance) {
      targetDistance = collisionDistance;
      targetBall = ball;
    }
  }

  if (targetBall && targetDistance <= Math.min(distanceToRail, maxDistance)) {
    return { distance: targetDistance, targetBall, hitVerticalRail: false, hitHorizontalRail: false };
  }
  if (distanceToRail <= maxDistance) {
    return { distance: distanceToRail, targetBall: null, hitVerticalRail, hitHorizontalRail };
  }
  return { distance: maxDistance, targetBall: null, hitVerticalRail: false, hitHorizontalRail: false };
}

function drawAimGuide(context, state, cueBall, direction) {
  let origin = { x: cueBall.x, y: cueBall.y };
  let remainingDistance = MAX_AIM_GUIDE_DISTANCE;
  let bankCount = 0;
  let firstSegment = true;

  while (remainingDistance > 0) {
    const intercept = findAimIntercept(state, origin, direction, remainingDistance, cueBall.radius);
    if (intercept.distance <= 0) {
      return;
    }

    const endX = origin.x + direction.x * intercept.distance;
    const endY = origin.y + direction.y * intercept.distance;
    const startDistance = firstSegment ? cueBall.radius + 3 : 0;
    const startX = origin.x + direction.x * startDistance;
    const startY = origin.y + direction.y * startDistance;

    context.save();
    context.beginPath();
    context.moveTo(startX, startY);
    context.lineTo(endX, endY);
    context.setLineDash([8, 7]);
    context.strokeStyle = "rgb(239 248 229 / 82%)";
    context.lineWidth = 1.5;
    context.shadowColor = "rgb(228 255 222 / 55%)";
    context.shadowBlur = 4;
    context.stroke();
    context.shadowColor = "transparent";
    context.shadowBlur = 0;
    context.setLineDash([]);

    if (intercept.targetBall) {
      context.beginPath();
      context.arc(endX, endY, cueBall.radius, 0, Math.PI * 2);
      context.setLineDash([4, 4]);
      context.strokeStyle = "rgb(245 248 229 / 75%)";
      context.lineWidth = 1;
      context.stroke();
      context.restore();
      return;
    }

    if (!intercept.hitVerticalRail && !intercept.hitHorizontalRail) {
      context.restore();
      return;
    }

    context.beginPath();
    context.arc(endX, endY, 3, 0, Math.PI * 2);
    context.fillStyle = "rgb(226 193 136 / 90%)";
    context.fill();
    context.restore();

    if (bankCount >= MAX_AIM_BANKS) {
      return;
    }
    if (intercept.hitVerticalRail) {
      direction.x = -direction.x * RAIL_RESTITUTION;
      direction.y *= RAIL_TANGENTIAL_RETENTION;
    }
    if (intercept.hitHorizontalRail) {
      direction.y = -direction.y * RAIL_RESTITUTION;
      direction.x *= RAIL_TANGENTIAL_RETENTION;
    }
    const reflectedLength = Math.hypot(direction.x, direction.y);
    direction.x /= reflectedLength;
    direction.y /= reflectedLength;
    origin = { x: endX, y: endY };
    remainingDistance -= intercept.distance;
    bankCount += 1;
    firstSegment = false;
  }
}

function drawCueStick(context, cueBall, direction, power) {
  const pullback = power * 36;
  const tipDistance = cueBall.radius + 5 + pullback;
  const buttDistance = 205 + pullback;
  const tip = {
    x: cueBall.x - direction.x * tipDistance,
    y: cueBall.y - direction.y * tipDistance
  };
  const butt = {
    x: cueBall.x - direction.x * buttDistance,
    y: cueBall.y - direction.y * buttDistance
  };
  const perpendicular = { x: -direction.y, y: direction.x };

  context.save();
  context.beginPath();
  context.moveTo(tip.x + perpendicular.x * 1.7, tip.y + perpendicular.y * 1.7);
  context.lineTo(butt.x + perpendicular.x * 5.8, butt.y + perpendicular.y * 5.8);
  context.lineTo(butt.x - perpendicular.x * 5.8, butt.y - perpendicular.y * 5.8);
  context.lineTo(tip.x - perpendicular.x * 1.7, tip.y - perpendicular.y * 1.7);
  context.closePath();
  const cueGradient = context.createLinearGradient(tip.x, tip.y, butt.x, butt.y);
  cueGradient.addColorStop(0, "#e6d5b0");
  cueGradient.addColorStop(0.08, "#d5b174");
  cueGradient.addColorStop(0.56, "#9a6339");
  cueGradient.addColorStop(0.88, "#38251a");
  cueGradient.addColorStop(1, "#17120f");
  context.fillStyle = cueGradient;
  context.shadowColor = "rgb(0 0 0 / 55%)";
  context.shadowBlur = 5;
  context.shadowOffsetY = 3;
  context.fill();
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.shadowOffsetY = 0;

  const axisX = -direction.x;
  const axisY = -direction.y;
  const ferruleEnd = {
    x: tip.x + axisX * 7,
    y: tip.y + axisY * 7
  };
  context.beginPath();
  context.moveTo(tip.x + perpendicular.x * 2, tip.y + perpendicular.y * 2);
  context.lineTo(ferruleEnd.x + perpendicular.x * 2, ferruleEnd.y + perpendicular.y * 2);
  context.lineTo(ferruleEnd.x - perpendicular.x * 2, ferruleEnd.y - perpendicular.y * 2);
  context.lineTo(tip.x - perpendicular.x * 2, tip.y - perpendicular.y * 2);
  context.closePath();
  context.fillStyle = "#e7e1cf";
  context.fill();

  context.beginPath();
  context.moveTo(tip.x + perpendicular.x * 1.7, tip.y + perpendicular.y * 1.7);
  context.lineTo(butt.x + perpendicular.x * 5.8, butt.y + perpendicular.y * 5.8);
  context.strokeStyle = "rgb(255 244 214 / 43%)";
  context.lineWidth = 1;
  context.stroke();
  context.restore();
}

function drawBall(context, ball) {
  const { radius } = ball;
  context.save();
  context.translate(ball.x, ball.y);
  context.shadowColor = "rgb(0 0 0 / 48%)";
  context.shadowBlur = 7;
  context.shadowOffsetX = 2.5;
  context.shadowOffsetY = 3.5;

  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  const baseGradient = context.createRadialGradient(
    -radius * 0.36, -radius * 0.42, radius * 0.02,
    0, 0, radius * 1.15
  );
  baseGradient.addColorStop(0, "#fffef5");
  baseGradient.addColorStop(0.12, ball.color);
  baseGradient.addColorStop(0.62, ball.color);
  baseGradient.addColorStop(1, "#080d0a");
  context.fillStyle = baseGradient;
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
    const stripeGradient = context.createLinearGradient(0, -radius * 0.38, 0, radius * 0.38);
    stripeGradient.addColorStop(0, "#d9d6cb");
    stripeGradient.addColorStop(0.42, "#fffdf2");
    stripeGradient.addColorStop(1, "#d6d2c6");
    context.fillStyle = stripeGradient;
    context.fillRect(-radius, -radius * 0.38, radius * 2, radius * 0.76);
    context.restore();
  }

  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  const shadeGradient = context.createRadialGradient(
    -radius * 0.36, -radius * 0.42, radius * 0.04,
    0, 0, radius * 1.08
  );
  shadeGradient.addColorStop(0, "rgb(255 255 255 / 27%)");
  shadeGradient.addColorStop(0.24, "rgb(255 255 255 / 12%)");
  shadeGradient.addColorStop(0.62, "rgb(255 255 255 / 0%)");
  shadeGradient.addColorStop(1, "rgb(0 0 0 / 54%)");
  context.fillStyle = shadeGradient;
  context.fill();

  context.beginPath();
  context.ellipse(-radius * 0.34, -radius * 0.43, radius * 0.3, radius * 0.12, -0.5, 0, Math.PI * 2);
  const specular = context.createLinearGradient(
    -radius * 0.56, -radius * 0.56,
    -radius * 0.12, -radius * 0.28
  );
  specular.addColorStop(0, "rgb(255 255 255 / 72%)");
  specular.addColorStop(1, "rgb(255 255 255 / 4%)");
  context.fillStyle = specular;
  context.fill();

  if (ball.number > 0) {
    context.beginPath();
    context.arc(0, 0, radius * 0.41, 0, Math.PI * 2);
    const badge = context.createRadialGradient(
      -radius * 0.1, -radius * 0.14, radius * 0.02,
      0, 0, radius * 0.45
    );
    badge.addColorStop(0, "#fffef7");
    badge.addColorStop(0.78, "#ece9dc");
    badge.addColorStop(1, "#b9b7aa");
    context.fillStyle = badge;
    context.fill();
    context.strokeStyle = "rgb(18 20 17 / 55%)";
    context.lineWidth = 0.65;
    context.stroke();
    context.fillStyle = "#17201b";
    context.font = `700 ${radius * 0.62}px Arial, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(String(ball.number), 0, 0.5);
  }

  context.beginPath();
  context.arc(0, 0, radius - 0.65, 0, Math.PI * 2);
  context.strokeStyle = "rgb(0 0 0 / 46%)";
  context.lineWidth = 1.3;
  context.stroke();
  context.restore();
}

function drawLevelGeometry(context, state) {
  for (const barrier of state.level.barriers || []) {
    context.save();
    const gradient = context.createLinearGradient(
      barrier.x, barrier.y,
      barrier.x, barrier.y + barrier.height
    );
    gradient.addColorStop(0, "#d9c49a");
    gradient.addColorStop(0.45, "#7a5a37");
    gradient.addColorStop(1, "#3e2a1b");
    context.fillStyle = gradient;
    context.shadowColor = "rgb(0 0 0 / 55%)";
    context.shadowBlur = 8;
    context.shadowOffsetY = 4;
    context.beginPath();
    context.roundRect(barrier.x, barrier.y, barrier.width, barrier.height, 8);
    context.fill();
    context.restore();
  }

  for (const obstacle of state.level.obstacles || []) {
    const offset = Math.sin(state.elapsedSeconds * obstacle.speed / 40 + obstacle.phase)
      * obstacle.distance;
    const x = obstacle.x + (obstacle.axis === "x" ? offset : 0);
    const y = obstacle.y + (obstacle.axis === "y" ? offset : 0);
    context.save();
    context.beginPath();
    context.arc(x, y, obstacle.radius, 0, Math.PI * 2);
    const gradient = context.createRadialGradient(
      x - obstacle.radius * 0.35,
      y - obstacle.radius * 0.4,
      2,
      x,
      y,
      obstacle.radius
    );
    gradient.addColorStop(0, "#ffd59a");
    gradient.addColorStop(0.25, "#c9824a");
    gradient.addColorStop(0.75, "#6e3d27");
    gradient.addColorStop(1, "#24140e");
    context.fillStyle = gradient;
    context.shadowColor = "rgb(0 0 0 / 65%)";
    context.shadowBlur = 10;
    context.shadowOffsetY = 4;
    context.fill();
    context.strokeStyle = "rgb(255 225 170 / 55%)";
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  }
}

export function renderGame(context, state) {
  context.clearRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  drawTable(context);
  drawLevelGeometry(context, state);
  const cueBall = state.balls.find((ball) => ball.number === 0);
  const ballsMoving = state.balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= BALL_STOP_SPEED);
  if (cueBall && state.aim && state.shot && !ballsMoving) {
    const direction = {
      x: Math.cos(state.aim.angle),
      y: Math.sin(state.aim.angle)
    };
    drawCueStick(context, cueBall, direction, state.shot.power);
    drawAimGuide(context, state, cueBall, direction);
  }
  for (const ball of state.balls) {
    drawBall(context, ball);
  }
}
