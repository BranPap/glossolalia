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

The shop sells the packs listed in `shopPackIds` in `engine/constants.ts`. The Wizard of
Oz, Greetings and the creatures' starter packs are left out of the alpha: add their ids there to sell
them again. With no pack to sell, the tutorial ends at the G cap.

The Parchment of Polyglossia (`screens/Parchment.tsx`) lists every word the player has. A word turned
off there stays out of feeding, expeditions and every wrong answer, and keeps its level. The rules are
in `engine/parchment.ts` and `screens/vocabulary.ts`. Anything new that shows words should check `isOn`.

Word, pack and creature ids match the iOS app, because progress is stored under them. If the
shape of a save changes, raise `saveVersion` in `save/file.ts` and upgrade older saves there.

## Learning history

Every answer in a feeding round or an expedition is kept for good, for showing players how they've
done over the years and for analysis. It stays in the player's browser and goes in the copies they
save; nothing is sent anywhere. `engine/history.ts` lists what's recorded. A new kind of exercise
should pass an entry to `onChange` with each answer, as `RoundScreen.tsx` does.

In a copy, `history.answers` is a table with one list per column. `history.words` and
`history.sentences` say what the ids in it mean. In R, with the `jsonlite` package:

```r
history <- jsonlite::fromJSON("glossolalia-2027-02-01.json")$history
answers <- history$answers
answers$time <- as.POSIXct(answers$time / 1000)
answers <- as.data.frame(answers[c("time", "exercise", "word", "level", "correct", "ms")])
aggregate(correct ~ word, answers, mean) # the share of right answers for each word
```

A sentence id has a mark after it (`es-002.1x9f3k`) that changes with the sentence's text, and the text is
kept with the history. So sentences can be rewritten or removed without spoiling older answers.

## Expedition sentences

The game never makes up a sentence. Every one it can use is in `content/sentences.es.json`, and a
speaker approved each of them first. `engine/expedition.ts` picks five the player is ready for: at most
one word is new, and it's from a pack they own. Until there are five, they can't set out.

New players start with Cognates of Creation, the 25 words of `content/pack_basics.json` (Basics in the code). The intro teaches the first ten, and
the first expedition uses only those, so keep enough sentences made from them when changing the order.
A test checks this. `pack_starter.json` is Greetings; its id is still `starter` because progress and
the iOS app use it.

To add more, from this folder:

1. `node scripts/scenes/make-batch.mjs 4 100 301 "Terran Creatures 1" > batch-4.csv` drafts 100 sentences from
   es-301 on, about that pack's creatures (or everyone's, if you leave the pack out), with wrong answers and pictures. It saves them in `scripts/scenes/batches/` and
   prints a sheet to check. The frame is agent (colour) + verb + object (colour) + place, and the
   words and grammar are in `scripts/scenes/grammar.mjs`.
2. A speaker marks each row Approve, Fix or Reject. Correct the Fix rows in the batch file.
3. `node scripts/scenes/approve.mjs scripts/scenes/batches/batch-4.json verdicts.json` adds the approved
   rows to the game. `verdicts.json` lists them by id: `{ "es-301": "Approve" }`.

A new word needs a pack that teaches it, a place in `world` in `scripts/scenes/wrong-answers.mjs`, a line in `content/scene_words.es.json` with that word's
`wordId`, its grammar, and a drawing. The tests say what's missing. `make-sentences.mjs` drafted
the first batch, es-001 to es-042.

Scenes are templates, not single drawings. Each verb has one in `art/scenes/templates.tsx`, which
places any character from `Cast.tsx`, any thing the verb can act on from `Sound.tsx` and any backdrop from
`Backdrops.tsx`, each painted with the sentence's colour words from `paint.ts`. So a new drawing
works in every sentence with that word, and a new verb needs one template.

Players meet the creatures as Tutor Daemons, "Daemon" for short; the code calls them creatures. They speak
the welcome page and the `tutorial` and `shopGuide` lines themselves, so those say "I".

For now every creature eats ambrosia. Each one's own food is still in `content/snacks.json` and drawn in
`art/Snack.tsx`: to bring them back, change `snack` in `content/creatures.json` to `moonleaf`, `starPearl` or
`bismuthBark`. Text that names the food uses `{food}`, so it follows along. The browser tests name ambrosia.

Players pick each creature's pronouns, so text about a creature goes through `fillFor` in
`content/index.ts`. Write it as for "they", with both verb forms where they differ:
`{They} {is|are} asleep, with {their} tail tucked in.` The words are in `content/pronouns.json`.

Emoji are shown as bundled [Noto Emoji](https://github.com/googlefonts/noto-emoji) pictures, so
they look the same everywhere. A word with a new emoji needs its SVG in `content/emoji/`, named by
its code point.

## Publishing

Merging to `main` publishes the site through `.github/workflows/site.yml`. Every tracked
file outside `web/` is copied as is, and this app is added under `/play/`. Nothing is
published if a test fails.
