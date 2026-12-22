import {
  BALL_FRICTION,
  BALL_RESTITUTION,
  BALL_STOP_SPEED,
  BANK_SHOT_POINTS,
  COLLISION_CORRECTION,
  COLLISION_SLOP,
  MAX_SHOT_SPEED,
  MIN_SHOT_SPEED,
  RAIL_RESTITUTION,
  RAIL_TANGENTIAL_RETENTION
} from "./game-constants.js";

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

function moveBetweenCushions(ball, bounds, deltaSeconds, onCushionContact) {
  constrainToCushions(ball, bounds);
  let remainingSeconds = deltaSeconds;

  while (remainingSeconds > 0) {
    const timeToX = timeToCushion(ball.x, ball.vx, bounds.left, bounds.right);
    const timeToY = timeToCushion(ball.y, ball.vy, bounds.top, bounds.bottom);
    const impactTime = Math.min(timeToX, timeToY);

    if (!Number.isFinite(impactTime) || impactTime > remainingSeconds) {
      ball.x += ball.vx * remainingSeconds;
      ball.y += ball.vy * remainingSeconds;
      return;
    }

    ball.x += ball.vx * impactTime;
    ball.y += ball.vy * impactTime;
    remainingSeconds = Math.max(0, remainingSeconds - impactTime);

    const hitVerticalCushion = timeToX <= impactTime + 1e-10;
    const hitHorizontalCushion = timeToY <= impactTime + 1e-10;
    if (hitVerticalCushion) {
      ball.x = ball.vx > 0 ? bounds.right : bounds.left;
      reflectFromVerticalCushion(ball);
      onCushionContact(ball);
    }
    if (hitHorizontalCushion) {
      ball.y = ball.vy > 0 ? bounds.bottom : bounds.top;
      reflectFromHorizontalCushion(ball);
      onCushionContact(ball);
    }

    if (impactTime === 0 && !hitVerticalCushion && !hitHorizontalCushion) {
      return;
    }
  }
}

function updateBallMotion(ball, bounds, deltaSeconds, onCushionContact) {
  applyRollingFriction(ball, deltaSeconds);
  moveBetweenCushions(ball, bounds, deltaSeconds, onCushionContact);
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
  if (state.shot.cushionContacts === 0 || state.shot.successful) {
    return;
  }

  state.shot.successful = true;
  state.shot.scoredTargetBallNumber = targetBall.number;
  state.shot.result = "banked";
  state.score.player += BANK_SHOT_POINTS;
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

export function updateGameState(state, deltaSeconds) {
  if (!Number.isFinite(deltaSeconds) || deltaSeconds < 0) {
    throw new RangeError("deltaSeconds must be a finite, non-negative number");
  }
  if (deltaSeconds === 0) {
    return;
  }

  state.elapsedSeconds += deltaSeconds;
  const onCushionContact = (ball) => {
    if (ball.number === 0 && state.shot.active) {
      state.shot.cushionContacts += 1;
    }
  };
  for (const ball of state.balls) {
    updateBallMotion(ball, state.bounds, deltaSeconds, onCushionContact);
  }
  resolveBallCollisions(state.balls, state.bounds, (first, second) => {
    registerTargetContact(state, first, second);
  });
  finishShotIfStopped(state);
}

export function shootCueBall(state) {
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
  state.shot.targetBallNumber = null;
  state.shot.scoredTargetBallNumber = null;
  state.shot.successful = false;
  state.shot.result = "in-progress";
  return true;
}
