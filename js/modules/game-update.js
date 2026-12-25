import {
  BALL_FRICTION,
  BALL_RADIUS,
  BALL_RESTITUTION,
  BALL_STOP_SPEED,
  BANK_SHOT_POINTS,
  COLLISION_CORRECTION,
  COLLISION_SLOP,
  MAX_SHOT_SPEED,
  MIN_SHOT_SPEED,
  POCKET_CAPTURE_MARGIN,
  POCKETS,
  RAIL_RESTITUTION,
  RAIL_TANGENTIAL_RETENTION
} from "./game-constants.js";
import { createCueBall } from "./game-state.js";

function getMovingObstacles(state) {
  if (!state.level.obstacles) {
    return [];
  }
  return state.level.obstacles.map((obstacle) => {
    const offset = Math.sin(state.elapsedSeconds * obstacle.speed / 40 + obstacle.phase)
      * obstacle.distance;
    return {
      ...obstacle,
      x: obstacle.x + (obstacle.axis === "x" ? offset : 0),
      y: obstacle.y + (obstacle.axis === "y" ? offset : 0)
    };
  });
}

function constrainBallFromObstacles(ball, state) {
  for (const barrier of state.level.barriers || []) {
    const nearestX = Math.max(barrier.x, Math.min(ball.x, barrier.x + barrier.width));
    const nearestY = Math.max(barrier.y, Math.min(ball.y, barrier.y + barrier.height));
    const dx = ball.x - nearestX;
    const dy = ball.y - nearestY;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared >= (ball.radius + 2) * (ball.radius + 2)) {
      continue;
    }
    if (distanceSquared === 0) {
      ball.x = ball.x < barrier.x + barrier.width / 2
        ? barrier.x - ball.radius
        : barrier.x + barrier.width + ball.radius;
      ball.vx = -ball.vx * RAIL_RESTITUTION;
    } else {
      const distance = Math.sqrt(distanceSquared);
      const nx = dx / distance;
      const ny = dy / distance;
      const overlap = ball.radius + 2 - distance;
      ball.x += nx * overlap;
      ball.y += ny * overlap;
      const normalVelocity = ball.vx * nx + ball.vy * ny;
      if (normalVelocity < 0) {
        ball.vx -= (1 + RAIL_RESTITUTION) * normalVelocity * nx;
        ball.vy -= (1 + RAIL_RESTITUTION) * normalVelocity * ny;
      }
    }
  }

  for (const obstacle of getMovingObstacles(state)) {
    const dx = ball.x - obstacle.x;
    const dy = ball.y - obstacle.y;
    const distance = Math.hypot(dx, dy);
    const minimumDistance = ball.radius + obstacle.radius;
    if (distance >= minimumDistance) {
      continue;
    }
    const nx = distance === 0 ? 1 : dx / distance;
    const ny = distance === 0 ? 0 : dy / distance;
    const overlap = minimumDistance - distance;
    ball.x += nx * overlap;
    ball.y += ny * overlap;
    const normalVelocity = ball.vx * nx + ball.vy * ny;
    if (normalVelocity < 0) {
      ball.vx -= (1 + RAIL_RESTITUTION) * normalVelocity * nx;
      ball.vy -= (1 + RAIL_RESTITUTION) * normalVelocity * ny;
    }
  }
}

function applyRollingFriction(ball, deltaSeconds) {
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed <= Math.max(BALL_FRICTION * deltaSeconds, BALL_STOP_SPEED)) {
    ball.vx = 0;
    ball.vy = 0;
    return;
  }

  const reducedSpeed = speed - BALL_FRICTION * deltaSeconds;
  const speedScale = reducedSpeed / speed;
  ball.vx *= speedScale;
  ball.vy *= speedScale;
}

function reflectFromVerticalCushion(ball) {
  ball.vx = -ball.vx * RAIL_RESTITUTION;
  ball.vy *= RAIL_TANGENTIAL_RETENTION;
}

function reflectFromHorizontalCushion(ball) {
  ball.vy = -ball.vy * RAIL_RESTITUTION;
  ball.vx *= RAIL_TANGENTIAL_RETENTION;
}

function constrainToCushions(ball, bounds) {
  if (ball.x < bounds.left) {
    ball.x = bounds.left;
    if (ball.vx < 0) {
      reflectFromVerticalCushion(ball);
    }
  } else if (ball.x > bounds.right) {
    ball.x = bounds.right;
    if (ball.vx > 0) {
      reflectFromVerticalCushion(ball);
    }
  }

  if (ball.y < bounds.top) {
    ball.y = bounds.top;
    if (ball.vy < 0) {
      reflectFromHorizontalCushion(ball);
    }
  } else if (ball.y > bounds.bottom) {
    ball.y = bounds.bottom;
    if (ball.vy > 0) {
      reflectFromHorizontalCushion(ball);
    }
  }
}

function timeToCushion(position, velocity, minimum, maximum) {
  if (velocity > 0) {
    return (maximum - position) / velocity;
  }
  if (velocity < 0) {
    return (minimum - position) / velocity;
  }
  return Infinity;
}

function timeToPocket(ball, pocket) {
  const offsetX = ball.x - pocket.x;
  const offsetY = ball.y - pocket.y;
  const captureRadius = pocket.radius + ball.radius + POCKET_CAPTURE_MARGIN;
  const distanceSquared = offsetX * offsetX + offsetY * offsetY;
  if (distanceSquared <= captureRadius * captureRadius) {
    return 0;
  }

  const speedSquared = ball.vx * ball.vx + ball.vy * ball.vy;
  const projection = offsetX * ball.vx + offsetY * ball.vy;
  if (speedSquared === 0 || projection >= 0) {
    return Infinity;
  }

  const discriminant = projection * projection
    - speedSquared * (distanceSquared - captureRadius * captureRadius);
  if (discriminant < 0) {
    return Infinity;
  }
  return (-projection - Math.sqrt(discriminant)) / speedSquared;
}

function findPocketImpact(ball) {
  let nearestPocket = null;
  let nearestTime = Infinity;
  for (const pocket of POCKETS) {
    const pocketTime = timeToPocket(ball, pocket);
    if (pocketTime < nearestTime) {
      nearestPocket = pocket;
      nearestTime = pocketTime;
    }
  }
  return { pocket: nearestPocket, time: nearestTime };
}

function moveBetweenCushions(ball, bounds, deltaSeconds, onCushionContact, onPocketed) {
  constrainToCushions(ball, bounds);
  let remainingSeconds = deltaSeconds;

  while (remainingSeconds > 0) {
    const timeToX = timeToCushion(ball.x, ball.vx, bounds.left, bounds.right);
    const timeToY = timeToCushion(ball.y, ball.vy, bounds.top, bounds.bottom);
    const cushionTime = Math.min(timeToX, timeToY);
    const pocketImpact = findPocketImpact(ball);
    const impactTime = Math.min(cushionTime, pocketImpact.time);

    if (!Number.isFinite(impactTime) || impactTime > remainingSeconds) {
      ball.x += ball.vx * remainingSeconds;
      ball.y += ball.vy * remainingSeconds;
      return;
    }

    ball.x += ball.vx * impactTime;
    ball.y += ball.vy * impactTime;
    remainingSeconds = Math.max(0, remainingSeconds - impactTime);

    if (pocketImpact.time <= cushionTime + 1e-10) {
      onPocketed(ball);
      return;
    }

    const hitVerticalCushion = timeToX <= impactTime + 1e-10;
    const hitHorizontalCushion = timeToY <= impactTime + 1e-10;
    if (hitVerticalCushion) {
      ball.x = ball.vx > 0 ? bounds.right : bounds.left;
      const rail = ball.vx > 0 ? "right" : "left";
      reflectFromVerticalCushion(ball);
      onCushionContact(ball, rail);
    }
    if (hitHorizontalCushion) {
      ball.y = ball.vy > 0 ? bounds.bottom : bounds.top;
      const rail = ball.vy > 0 ? "bottom" : "top";
      reflectFromHorizontalCushion(ball);
      onCushionContact(ball, rail);
    }

    if (impactTime === 0 && !hitVerticalCushion && !hitHorizontalCushion) {
      return;
    }
  }
}

function updateBallMotion(ball, bounds, deltaSeconds, onCushionContact, onPocketed) {
  applyRollingFriction(ball, deltaSeconds);
  moveBetweenCushions(ball, bounds, deltaSeconds, onCushionContact, onPocketed);
}

function resolveBallCollisions(balls, bounds, onBallCollision) {
  for (let pass = 0; pass < 2; pass += 1) {
    for (let firstIndex = 0; firstIndex < balls.length; firstIndex += 1) {
      const first = balls[firstIndex];
      for (let secondIndex = firstIndex + 1; secondIndex < balls.length; secondIndex += 1) {
        const second = balls[secondIndex];
        const dx = second.x - first.x;
        const dy = second.y - first.y;
        const minimumDistance = first.radius + second.radius;
        const distanceSquared = dx * dx + dy * dy;

        if (distanceSquared >= minimumDistance * minimumDistance) {
          continue;
        }

        const distance = Math.sqrt(distanceSquared);
        const normalX = distance === 0 ? 1 : dx / distance;
        const normalY = distance === 0 ? 0 : dy / distance;
        const inverseMassFirst = 1 / first.mass;
        const inverseMassSecond = 1 / second.mass;
        const inverseMassSum = inverseMassFirst + inverseMassSecond;
        const overlap = minimumDistance - distance;
        const correction = Math.max(overlap - COLLISION_SLOP, 0)
          * COLLISION_CORRECTION / inverseMassSum;
        first.x -= normalX * correction * inverseMassFirst;
        first.y -= normalY * correction * inverseMassFirst;
        second.x += normalX * correction * inverseMassSecond;
        second.y += normalY * correction * inverseMassSecond;

        const relativeVelocityX = second.vx - first.vx;
        const relativeVelocityY = second.vy - first.vy;
        const velocityAlongNormal = relativeVelocityX * normalX + relativeVelocityY * normalY;
        if (velocityAlongNormal >= 0) {
          continue;
        }

        onBallCollision(first, second);
        const impulse = -(1 + BALL_RESTITUTION) * velocityAlongNormal / inverseMassSum;
        first.vx -= impulse * normalX * inverseMassFirst;
        first.vy -= impulse * normalY * inverseMassFirst;
        second.vx += impulse * normalX * inverseMassSecond;
        second.vy += impulse * normalY * inverseMassSecond;
      }
    }
    for (const ball of balls) {
      constrainToCushions(ball, bounds);
    }
  }
}

function registerTargetContact(state, first, second) {
  const cueBall = first.number === 0 ? first : second.number === 0 ? second : null;
  if (!cueBall || !state.shot.active) {
    return;
  }

  const targetBall = cueBall === first ? second : first;
  if (state.shot.targetBallNumber === null) {
    state.shot.targetBallNumber = targetBall.number;
  }
  const challenge = state.level.challenges[state.completedChallenges];
  if (!state.shot.cushionRails.includes(challenge?.requiredRail) || state.shot.successful
    || !challenge || targetBall.number !== challenge.targetBallNumber) {
    return;
  }

  state.shot.successful = true;
  state.shot.scoredTargetBallNumber = targetBall.number;
  state.shot.result = "banked";
  state.score.player += BANK_SHOT_POINTS;
  state.completedChallenges += 1;
  if (state.completedChallenges === state.level.challenges.length) {
    state.status = "win";
    state.shot.result = "level-complete";
  }
}

function finishShotIfStopped(state) {
  if (!state.shot.active
    || state.balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= BALL_STOP_SPEED)) {
    return;
  }

  for (const ball of state.balls) {
    ball.vx = 0;
    ball.vy = 0;
  }
  state.shot.active = false;
  if (!state.shot.successful) {
    state.shot.result = state.shot.targetBallNumber === null ? "no-target" : "no-bank";
  }
}

function findCueRespawnPosition(state, cueBall) {
  const spacing = BALL_RADIUS * 2 + 2;
  const maxRing = Math.ceil(Math.max(
    state.bounds.right - state.bounds.left,
    state.bounds.bottom - state.bounds.top
  ) / spacing);

  for (let ring = 0; ring <= maxRing; ring += 1) {
    for (let offsetY = -ring; offsetY <= ring; offsetY += 1) {
      for (let offsetX = -ring; offsetX <= ring; offsetX += 1) {
        if (Math.max(Math.abs(offsetX), Math.abs(offsetY)) !== ring) {
          continue;
        }
        const candidate = {
          x: state.level.cueBall.x + offsetX * spacing,
          y: state.level.cueBall.y + offsetY * spacing
        };
        if (candidate.x < state.bounds.left || candidate.x > state.bounds.right
          || candidate.y < state.bounds.top || candidate.y > state.bounds.bottom) {
          continue;
        }
        const hasClearance = state.balls.every((ball) => (
          Math.hypot(candidate.x - ball.x, candidate.y - ball.y)
          >= cueBall.radius + ball.radius + COLLISION_SLOP
        ));
        if (hasClearance) {
          return candidate;
        }
      }
    }
  }

  throw new Error("No clear position is available to respot the cue ball");
}

function respotCueBallIfReady(state) {
  if (!state.cueBallRespawnPending || state.shot.active
    || state.balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= BALL_STOP_SPEED)) {
    return;
  }

  const cueBall = createCueBall();
  const position = findCueRespawnPosition(state, cueBall);
  cueBall.x = position.x;
  cueBall.y = position.y;
  state.balls.push(cueBall);
  state.cueBallRespawnPending = false;
  state.shot.result = "cue-respotted";
}

export function updateGameState(state, deltaSeconds) {
  if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
    throw new RangeError("deltaSeconds must be a finite, non-negative number");
  }
  if (deltaSeconds === 0) {
    return;
  }

  state.elapsedSeconds += deltaSeconds;
  if (state.status === "playing") {
    state.timeRemainingSeconds = Math.max(0, state.timeRemainingSeconds - deltaSeconds);
    if (state.timeRemainingSeconds <= 0) {
      state.timeRemainingSeconds = 0;
      state.status = "lose";
      state.shot.result = "time-up";
      for (const ball of state.balls) {
        ball.vx = 0;
        ball.vy = 0;
      }
    }
  }
  if (state.status !== "playing") {
    return;
  }
  const onCushionContact = (ball, rail) => {
    if (ball.number === 0 && state.shot.active) {
      state.shot.cushionContacts += 1;
      if (!state.shot.cushionRails.includes(rail)) {
        state.shot.cushionRails.push(rail);
      }
    }
  };
  const pocketedBalls = new Set();
  const onPocketed = (ball) => {
    pocketedBalls.add(ball);
    if (ball.number === 0) {
      state.cueBallRespawnPending = true;
      state.shot.result = "cue-pocketed";
    }
  };
  for (const ball of state.balls) {
    updateBallMotion(ball, state.bounds, deltaSeconds, onCushionContact, onPocketed);
    constrainBallFromObstacles(ball, state);
  }
  if (pocketedBalls.size > 0) {
    state.balls = state.balls.filter((ball) => !pocketedBalls.has(ball));
    state.remainingObjectBalls = state.balls
      .filter((ball) => ball.number !== 0)
      .length;
  }
  resolveBallCollisions(state.balls, state.bounds, (first, second) => {
    registerTargetContact(state, first, second);
  });
  finishShotIfStopped(state);
  respotCueBallIfReady(state);
}

export function shootCueBall(state) {
  if (state.status !== "playing"
    || state.completedChallenges >= state.level.challenges.length) {
    return false;
  }
  const cueBall = state.balls.find((ball) => ball.number === 0);
  if (!cueBall) {
    throw new Error("Cannot shoot without a cue ball");
  }
  if (!Number.isFinite(state.shot.power) || state.shot.power < 0 || state.shot.power > 1) {
    throw new RangeError("Shot power must be between 0 and 1");
  }
  if (!Number.isFinite(state.aim.angle)) {
    throw new RangeError("Aim angle must be finite");
  }
  if (state.balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= BALL_STOP_SPEED)) {
    return false;
  }
  if (state.shot.power === 0) {
    return false;
  }

  const speed = MIN_SHOT_SPEED
    + (MAX_SHOT_SPEED - MIN_SHOT_SPEED) * Math.pow(state.shot.power, 1.35);
  cueBall.vx = Math.cos(state.aim.angle) * speed;
  cueBall.vy = Math.sin(state.aim.angle) * speed;
  state.shot.lastPower = state.shot.power;
  state.shot.active = true;
  state.shot.cushionContacts = 0;
  state.shot.cushionRails = [];
  state.shot.targetBallNumber = null;
  state.shot.scoredTargetBallNumber = null;
  state.shot.successful = false;
  state.shot.result = "in-progress";
  return true;
}
