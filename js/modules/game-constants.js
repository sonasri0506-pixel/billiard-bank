export const TABLE_WIDTH = 1200;
export const TABLE_HEIGHT = 600;
export const TABLE_CUSHION_EDGE = Object.freeze({
  left: 76,
  top: 76,
  right: 1124,
  bottom: 524
});
export const BALL_RADIUS = 17;
export const BALL_MASS = 0.17;
export const CUE_BALL_START = Object.freeze({ x: 300, y: TABLE_HEIGHT / 2 });
export const POCKETS = Object.freeze([
  Object.freeze({ x: 56, y: 56, radius: 31 }),
  Object.freeze({ x: 600, y: 51, radius: 26 }),
  Object.freeze({ x: 1144, y: 56, radius: 31 }),
  Object.freeze({ x: 56, y: 544, radius: 31 }),
  Object.freeze({ x: 600, y: 549, radius: 26 }),
  Object.freeze({ x: 1144, y: 544, radius: 31 })
]);
export const POCKET_CAPTURE_MARGIN = 5;
export const BALL_FRICTION = 120;
export const BALL_STOP_SPEED = 3;
export const BALL_RESTITUTION = 0.96;
export const RAIL_RESTITUTION = 0.82;
export const RAIL_TANGENTIAL_RETENTION = 0.985;
export const BANK_SHOT_POINTS = 10;
export const COLLISION_SLOP = 0.01;
export const COLLISION_CORRECTION = 0.8;
export const MIN_SHOT_SPEED = 140;
export const MAX_SHOT_SPEED = 720;
export const FIXED_TIME_STEP = 1 / 120;
export const MAX_FRAME_DELTA = 0.1;

export const BALL_COLORS = Object.freeze({
  1: "#e9bd43",
  2: "#3576c3",
  3: "#c83b3b",
  4: "#744ca1",
  5: "#e87932",
  6: "#348c55",
  7: "#8d3636",
  8: "#171918",
  9: "#e9bd43",
  10: "#3576c3",
  11: "#c83b3b",
  12: "#744ca1",
  13: "#e87932",
  14: "#348c55",
  15: "#8d3636"
});
