# Glossolalia web app

The React version of Glossolalia, published at [glossolalia.app/play/](https://glossolalia.app/play/).
The jsPsych exercises at the repo root are separate and keep their own addresses.

## Working on it

You need Node 22.12 or newer. From this folder:

| Command | What it does |
| --- | --- |
| `npm install` | Installs everything, once |
| `npm run dev` | Runs the app locally and reloads as you edit |
| `npm test` | Runs the fast tests |
| `npm run build:site` | Builds the whole site, exercises included, into `_site/` at the repo root |
| `npm run test:site` | Opens that built site in a browser and checks it. Run `npx playwright install chromium` once first |

## Where things go

- `content/`: text the player sees, and later the word packs, as JSON
- `art/`: drawings, as SVG components
- `screens/`: what the player sees
- `tests/`: fast tests, with the browser tests in `tests/site/`

Game rules will go in `engine/` and must not import from `screens/`, so they can be
tested without a browser. Saved progress will go in `save/`.

## Publishing

Merging to `main` publishes the site through `.github/workflows/site.yml`. Every tracked
file outside `web/` is copied as is, and this app is added under `/play/`. Nothing is
published if a test fails.
