export const LEVEL_ONE = Object.freeze({
  id: 1,
  title: "Practice Room",
  roomName: "The Break Room",
  hazardCount: 0,
  cueBall: Object.freeze({ x: 300, y: 300 }),
  targets: Object.freeze([
    Object.freeze({ number: 1, x: 500, y: 150 }),
    Object.freeze({ number: 2, x: 800, y: 300 }),
    Object.freeze({ number: 3, x: 600, y: 450 })
  ]),
  challenges: Object.freeze([
    Object.freeze({
      targetBallNumber: 1,
      title: "Top-rail warm-up",
      objective: "Bank off the top rail, then hit Ball 1.",
      requiredRail: "top"
    }),
    Object.freeze({
      targetBallNumber: 2,
      title: "Right-rail return",
      objective: "Bank off the right rail, then hit Ball 2.",
      requiredRail: "right"
    }),
    Object.freeze({
      targetBallNumber: 3,
      title: "Bottom-rail finish",
      objective: "Bank off the bottom rail, then hit Ball 3.",
      requiredRail: "bottom"
    })
  ])
});

export const LEVEL_TWO = Object.freeze({
  id: 2,
  title: "Crosswind Gallery",
  roomName: "The Gallery",
  hazardCount: 3,
  cueBall: Object.freeze({ x: 220, y: 300 }),
  targets: Object.freeze([
    Object.freeze({ number: 4, x: 520, y: 170 }),
    Object.freeze({ number: 5, x: 900, y: 300 }),
    Object.freeze({ number: 6, x: 680, y: 470 })
  ]),
  challenges: Object.freeze([
    Object.freeze({
      targetBallNumber: 4,
      title: "Split the gallery",
      objective: "Bank off the left rail, then hit Ball 4.",
      requiredRail: "left"
    }),
    Object.freeze({
      targetBallNumber: 5,
      title: "Crosswind finish",
      objective: "Bank off the top rail, then hit Ball 5.",
      requiredRail: "top"
    }),
    Object.freeze({
      targetBallNumber: 6,
      title: "Low-rail escape",
      objective: "Bank off the bottom rail, then hit Ball 6.",
      requiredRail: "bottom"
    })
  ]),
  barriers: Object.freeze([
    Object.freeze({ x: 430, y: 250, width: 160, height: 24 }),
    Object.freeze({ x: 760, y: 326, width: 24, height: 120 })
  ]),
  obstacles: Object.freeze([
    Object.freeze({ x: 690, y: 230, radius: 27, axis: "y", distance: 70, speed: 54, phase: 0 }),
    Object.freeze({ x: 860, y: 180, radius: 24, axis: "x", distance: 65, speed: 72, phase: 1.2 }),
    Object.freeze({ x: 520, y: 390, radius: 25, axis: "y", distance: 55, speed: 62, phase: 2.4 })
  ])
});
