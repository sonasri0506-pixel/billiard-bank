# Billiards Bank

A starter project for the Billiards Bank website, with a modular canvas engine
with mouse aiming, adjustable-power shots, and fixed-step ball physics. Full
8-ball match rules are not implemented.

## Project structure

```text
.
├── assets/
│   ├── icons/
│   └── images/
├── css/
│   └── styles.css
├── js/
│   ├── modules/
│   │   ├── game-constants.js
│   │   ├── game-controls.js
│   │   ├── game-engine.js
│   │   ├── game-renderer.js
│   │   ├── game-state.js
│   │   └── game-update.js
│   └── main.js
├── index.html
└── README.md
```

## Run locally

Serve the project directory with a static HTTP server and open its URL in a
browser. The JavaScript entry point uses native ES modules and imports modules
from `js/modules/`, which require an HTTP origin in browsers that restrict
modules loaded from local files.

## Current status

The canvas engine initializes and renders the opening rack with fixed-step
updates, rolling friction, swept cushion reflections, momentum-based ball
collisions, mouse aiming with bank-shot guides, adjustable-power shots, and
bank-shot scoring. The cue ball scores 10 points once per shot when it contacts
an object ball after hitting a cushion. Balls entering pockets are removed;
the HUD tracks remaining object balls, and a pocketed cue ball respots after
the table settles.

Level 1, “Practice Room,” is implemented with three sequential, beginner-friendly
bank-shot challenges: top rail to Ball 1, right rail to Ball 2, and bottom rail
to Ball 3. The cue ball starts at (300, 300), and the three target balls start
at (500, 150), (800, 300), and (600, 450). The level has zero hazards. The HUD
shows the level environment and current challenge objective, and a dismissible
aiming tutorial explains pointer aiming, power adjustment, and shooting. Full
8-ball match rules and later levels are not implemented yet.
