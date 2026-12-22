# Billiards Bank

A starter project for the Billiards Bank website, with a modular canvas engine
foundation. Player input and match rules have not been implemented.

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

The canvas engine initializes and renders the opening rack with a fixed-step
update loop and basic ball motion/collision updates. Player input and match
rules are not implemented yet.
