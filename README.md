# Billiards Bank

A starter project for the Billiards Bank website, with a modular canvas engine
with mouse aiming, adjustable-power shots, and fixed-step ball physics. Full
8-ball match rules and scoring are not implemented.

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
collisions, mouse aiming with bank-shot guides, and adjustable-power shots.
Full 8-ball rules and scoring are not implemented yet.
