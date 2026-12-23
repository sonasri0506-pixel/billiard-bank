import {
  BALL_COLORS,
  BALL_MASS,
  BALL_RADIUS,
  TABLE_CUSHION_EDGE
} from "./game-constants.js";
import { LEVEL_ONE } from "./game-levels.js";

export function createCueBall() {
  return {
    id: "cue",
    number: 0,
    x: LEVEL_ONE.cueBall.x,
    y: LEVEL_ONE.cueBall.y,
    vx: 0,
    vy: 0,
    mass: BALL_MASS,
    radius: BALL_RADIUS,
    color: "#f1eee3",
    striped: false
  };
}

export function createInitialGameState() {
  const balls = [createCueBall()];

  LEVEL_ONE.targets.forEach(({ number, x, y }) => {
    balls.push({
      id: `ball-${number}`,
      number,
      x,
      y,
      vx: 0,
      vy: 0,
      mass: BALL_MASS,
      radius: BALL_RADIUS,
      color: BALL_COLORS[number],
      striped: number > 8
    });
  });

  return {
    balls,
    level: LEVEL_ONE,
    completedChallenges: 0,
    aim: { angle: 0 },
    shot: {
      power: 0.55,
      lastPower: 0,
      active: false,
      cushionContacts: 0,
      targetBallNumber: null,
      scoredTargetBallNumber: null,
      successful: false,
      result: "ready"
    },
    score: { player: 0, opponent: 0 },
    remainingObjectBalls: balls.filter((ball) => ball.number !== 0).length,
    cueBallRespawnPending: false,
    elapsedSeconds: 0,
    bounds: {
      left: TABLE_CUSHION_EDGE.left + BALL_RADIUS,
      right: TABLE_CUSHION_EDGE.right - BALL_RADIUS,
      top: TABLE_CUSHION_EDGE.top + BALL_RADIUS,
      bottom: TABLE_CUSHION_EDGE.bottom - BALL_RADIUS
    }
  };
}
