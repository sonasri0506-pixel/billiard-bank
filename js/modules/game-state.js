import {
  BALL_COLORS,
  BALL_MASS,
  BALL_RADIUS,
  CUE_BALL_START,
  TABLE_CUSHION_EDGE,
  TABLE_HEIGHT
} from "./game-constants.js";

const RACK_ROWS = [
  [1],
  [9, 2],
  [3, 8, 10],
  [11, 4, 12, 5],
  [6, 13, 7, 14, 15]
];

export function createCueBall() {
  return {
    id: "cue",
    number: 0,
    x: CUE_BALL_START.x,
    y: CUE_BALL_START.y,
    vx: 0,
    vy: 0,
    mass: BALL_MASS,
    radius: BALL_RADIUS,
    color: "#f1eee3",
    striped: false
  };
}

export function createInitialGameState() {
  const spacing = BALL_RADIUS * 2;
  const rackStartX = 790;
  const centerY = TABLE_HEIGHT / 2;
  const balls = [createCueBall()];

  RACK_ROWS.forEach((row, rowIndex) => {
    row.forEach((number, positionInRow) => {
      balls.push({
        id: `ball-${number}`,
        number,
        x: rackStartX + rowIndex * spacing * Math.sqrt(3) / 2,
        y: centerY + (positionInRow - (row.length - 1) / 2) * spacing,
        vx: 0,
        vy: 0,
        mass: BALL_MASS,
        radius: BALL_RADIUS,
        color: BALL_COLORS[number],
        striped: number > 8
      });
    });
  });

  return {
    balls,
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
