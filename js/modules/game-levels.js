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
      objective: "Bank off the top rail, then hit Ball 1."
    }),
    Object.freeze({
      targetBallNumber: 2,
      title: "Right-rail return",
      objective: "Bank off the right rail, then hit Ball 2."
    }),
    Object.freeze({
      targetBallNumber: 3,
      title: "Bottom-rail finish",
      objective: "Bank off the bottom rail, then hit Ball 3."
    })
  ])
});
