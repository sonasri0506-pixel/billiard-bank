import {
  BALL_COLORS,
  BALL_MASS,
  BALL_RADIUS,
  TABLE_CUSHION_EDGE
} from "./game-constants.js";
import { LEVEL_ONE, LEVEL_TWO } from "./game-levels.js";

export function createCueBall(level = LEVEL_ONE) {
  return {
    id: "cue",
    number: 0,
    x: level.cueBall.x,
    y: level.cueBall.y,
    vx: 0,
    vy: 0,
    mass: BALL_MASS,
    radius: BALL_RADIUS,
    color: "#f1eee3",
    striped: false
  };
}

export const DIFFICULTIES = Object.freeze({
  easy: Object.freeze({ label: "Easy", timeSeconds: 90 }),
  normal: Object.freeze({ label: "Normal", timeSeconds: 60 }),
  hard: Object.freeze({ label: "Hard", timeSeconds: 45 })
});

export function createInitialGameState(levelId = 1, difficultyId = "normal") {
  const level = levelId === 2 ? LEVEL_TWO : LEVEL_ONE;
  const difficulty = DIFFICULTIES[difficultyId] || DIFFICULTIES.normal;
  const balls = [createCueBall(level)];

  level.targets.forEach(({ number, x, y }) => {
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
    level,
    difficultyId,
    difficulty,
    status: "playing",
    completedChallenges: 0,
    aim: { angle: 0 },
    shot: {
      power: 0.55,
      lastPower: 0,
      active: false,
      cushionContacts: 0,
      cushionRails: [],
      targetBallNumber: null,
      scoredTargetBallNumber: null,
      successful: false,
      result: "ready"
    },
    score: { player: 0, opponent: 0 },
    remainingObjectBalls: balls.filter((ball) => ball.number !== 0).length,
    cueBallRespawnPending: false,
    elapsedSeconds: 0,
    timeRemainingSeconds: difficulty.timeSeconds,
    bounds: {
      left: TABLE_CUSHION_EDGE.left + BALL_RADIUS,
      right: TABLE_CUSHION_EDGE.right - BALL_RADIUS,
      top: TABLE_CUSHION_EDGE.top + BALL_RADIUS,
      bottom: TABLE_CUSHION_EDGE.bottom - BALL_RADIUS
    }
  };
}
