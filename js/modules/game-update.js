import {
  BALL_FRICTION,
  BALL_RESTITUTION,
  MAX_SHOT_SPEED,
  MIN_SHOT_SPEED
} from "./game-constants.js";

function updateBallMotion(ball, bounds, deltaSeconds) {
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 0) {
    const reducedSpeed = Math.max(0, speed - BALL_FRICTION * deltaSeconds);
    const speedScale = reducedSpeed / speed;
    ball.vx *= speedScale;
    ball.vy *= speedScale;
  }

  if (Math.hypot(ball.vx, ball.vy) < 1) {
    ball.vx = 0;
    ball.vy = 0;
  }

  ball.x += ball.vx * deltaSeconds;
  ball.y += ball.vy * deltaSeconds;

  if (ball.x < bounds.left) {
    ball.x = bounds.left;
    ball.vx = Math.abs(ball.vx) * BALL_RESTITUTION;
  } else if (ball.x > bounds.right) {
    ball.x = bounds.right;
    ball.vx = -Math.abs(ball.vx) * BALL_RESTITUTION;
  }

  if (ball.y < bounds.top) {
    ball.y = bounds.top;
    ball.vy = Math.abs(ball.vy) * BALL_RESTITUTION;
  } else if (ball.y > bounds.bottom) {
    ball.y = bounds.bottom;
    ball.vy = -Math.abs(ball.vy) * BALL_RESTITUTION;
  }
}

function resolveBallCollisions(balls) {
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
      const overlap = minimumDistance - distance;
      first.x -= normalX * overlap / 2;
      first.y -= normalY * overlap / 2;
      second.x += normalX * overlap / 2;
      second.y += normalY * overlap / 2;

      const relativeVelocityX = second.vx - first.vx;
      const relativeVelocityY = second.vy - first.vy;
      const velocityAlongNormal = relativeVelocityX * normalX + relativeVelocityY * normalY;

      if (velocityAlongNormal >= 0) {
        continue;
      }

      const impulse = -(1 + BALL_RESTITUTION) * velocityAlongNormal / 2;
      first.vx -= impulse * normalX;
      first.vy -= impulse * normalY;
      second.vx += impulse * normalX;
      second.vy += impulse * normalY;
    }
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
  for (const ball of state.balls) {
    updateBallMotion(ball, state.bounds, deltaSeconds);
  }
  resolveBallCollisions(state.balls);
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
  if (state.balls.some((ball) => Math.hypot(ball.vx, ball.vy) >= 1)) {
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
  return true;
}
