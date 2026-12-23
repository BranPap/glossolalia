# Glossolalia web app

The React version of Glossolalia, published at [glossolalia.app/play/](https://glossolalia.app/play/).
The front page, `index.html` at the repo root, sends visitors here.

## Working on it

You need Node 22.12 or newer. From this folder:

| Command | What it does |
| --- | --- |
| `npm install` | Installs everything, once |
| `npm run dev` | Runs the app locally and reloads as you edit |
| `npm test` | Runs the fast tests |
| `npm run build:site` | Builds the whole site, front page included, into `_site/` at the repo root |
| `npm run test:site` | Opens that built site in a browser and checks it. Run `npx playwright install chromium` once first |

## Where things go

- `content/`: words, facts, emoji pictures and all the text the player sees. New lines still
  waiting for Bran's wording are under `placeholder` in `ui.en.json`
- `engine/`: the game rules. They never import from `screens/`, and the time and random numbers
  are passed in, so they can be tested without a browser
- `save/`: progress kept in the browser, and the copies players save and load
- `art/`: drawings, as SVG components. `art/scenes/` holds the parts that expedition scenes are
  put together from, all placeholders until the artist's
- `sound/`: the chimes
- `screens/`: what the player sees
- `tests/`: fast tests, with the browser tests in `tests/site/`

Prices are in `engine/constants.ts`, the shop's rules in `engine/shop.ts` and the tutorial's steps in
`engine/tutorial.ts`. Hats and auras are drawn in `art/DressUp.tsx`. Words that a pack borrows from
packs the web app doesn't have are in `content/borrowed_words.json`. Settings has dev tools for
everyone: MOTHERLODE adds 500 coins.

Word, pack and creature ids match the iOS app, because progress is stored under them. If the
shape of a save changes, raise `saveVersion` in `save/file.ts` and upgrade older saves there.

An expedition's stops are in `content/scenes_music.es.json`. The game never makes up a sentence: each
one there was approved by a speaker first. `node scripts/scenes/make-sentences.mjs` drafts new ones
for checking. A stop's `picture` names the parts to draw, and the script writes it along with the sentence.

Scenes are templates, not single drawings. Each verb has one in `art/scenes/templates.tsx`, which
places any character from `Cast.tsx`, any thing from `Sound.tsx` and any backdrop from
`Backdrops.tsx`, each painted with the sentence's colour words from `paint.ts`. So a new drawing
works in every sentence with that word, and a new verb needs one template.

Emoji are shown as bundled [Noto Emoji](https://github.com/googlefonts/noto-emoji) pictures, so
they look the same everywhere. A word with a new emoji needs its SVG in `content/emoji/`, named by
its code point.

## Publishing

Merging to `main` publishes the site through `.github/workflows/site.yml`. Every tracked
file outside `web/` is copied as is, and this app is added under `/play/`. Nothing is
published if a test fails.
