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
- `gems.css`: every color, by gem. `theme.css` says what each does in the interface
- `sound/`: the chimes
- `screens/`: what the player sees
- `tests/`: fast tests, with the browser tests in `tests/site/`

Prices are in `engine/constants.ts`, the shop's rules in `engine/shop.ts` and the tutorial's steps in
`engine/tutorial.ts`. Hats and auras are drawn in `art/DressUp.tsx`. Words that packs only borrow, such as the
mini-packs', are in `content/borrowed_words.json`. Settings has dev tools for
everyone: MOTHERLODE adds 500 coins.

The shop sells the packs listed in `shopPackIds` in `engine/constants.ts`. The Wizard of
Oz, Greetings and the creatures' starter packs are left out of the alpha, and Instruments of Chaos 1 is
until it has sentences: add its id there to sell it again.

Everyone's first purchase is one of three mini-packs (`miniPackIds`). The two they don't choose merge
into Rejected Vocab, which `content/index.ts` puts together and `packsInShop` offers. Other packs, such as
Terran Creatures 1, are in the shop once that choice is made. A test says if a sold pack's word has no sentence it can come up in. After the pack comes the G cap, then the Parchment.

Before it's bought, a pack in the shop says how many new sentences it adds to the ones the player's packs
can already make. `newSentenceCount` in `screens/expeditions.ts` counts them from `sentences.es.json`.

The Parchment of Polyglossia (`screens/Parchment.tsx`) lists every word the player has. A word turned
off there stays out of feeding, expeditions and every wrong answer, and keeps its level. The rules are
in `engine/parchment.ts` and `screens/vocabulary.ts`. Anything new that shows words should check `isOn`.

From the Parchment, players can scry the sentences (`screens/Scry.tsx`): a list of every sentence in the
game, whatever words they have, with a spoiler warning the first time. Its search, in `engine/scry.ts`, finds a word in any form.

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
speaker wrote each of them. `engine/expedition.ts` picks five the player is ready for: at most
one word is new, and it's from a pack they own. Until there are five, they can't set out.

Once a player has met every word of 50 sentences, expeditions have regions of seven stops. After each
region they choose to take the bag of coins home or go on; the third strike of the whole expedition
loses the bag. Region 1 puts in 5 coins, region 2 adds 10, region 3 adds 15, and so on, and expeditions
pay at most 50 a day. Between regions they can forage once: a statue takes 10 to 40% of the bag for a clue to which thing on a bush
is ambrosia in disguise, and finding it wins back a strike (`engine/forage.ts`). Every prompt is in
`content/forage.es.json`, with the verb they all open with in one place at the top. Those numbers are under "Expeditions" in `engine/constants.ts`. The run itself isn't
saved, so closing the page loses the bag too.

New players start with two packs: Cognates of Creation, the 20 words of `content/pack_basics.json` (Basics
in the code), and Colors of Creation, the five of `content/pack_colors.json`. The intro teaches the first
five cognates and the five colors, and the first expedition uses only those, so keep enough
sentences made from them when changing the words. A test checks this. `pack_starter.json` is Greetings;
its id is still `starter` because progress and the iOS app use it.

Wrong translations aren't written: they're the translations of other sentences in the same frame that
the player could meet, and one or two share the subject. So a frame needs at least four sentences, and
until it has them its sentences only ask about a word.

Bran writes the sentences in a sheet with one tab per frame. To add them, from this folder:

1. Copy the rows into a file by frame, as `scripts/scenes/add-sentences.mjs` shows.
2. `node scripts/scenes/add-sentences.mjs sentences.json` adds them word for word. It works out each
   one's dictionary words and picture, and stops at any it can't read. A sentence that's already in the
   game keeps its id and takes the new translation.
3. `npm test` says if a translation leaves a word out or something has no drawing.

A new word needs a pack that teaches it, a line in `content/scene_words.es.json` with that word's
`wordId`, and a drawing. If a noun looks like another word, its key keeps its article: `la naranja` is the
fruit, `naranja` the color. A new verb or frame also needs a line in the script.

Scenes are templates, not single drawings. Each verb has one in `art/scenes/templates.tsx`, which
places any character from `Cast.tsx`, any thing the verb can act on from `Sound.tsx` and any backdrop from
`Backdrops.tsx`, each painted with the sentence's colour words from `paint.ts`. So a new drawing
works in every sentence with that word, and a new verb needs one template, or a mark in `Marks.tsx`.

A sentence that names no place is set on a stage, or in a plain street if its verb is `observar` or `ver`.
What's listed in `sky` in `templates.tsx`, such as the moon, is up in the sky, over the street if no place
is named. Only `visitar` goes there.

Players meet the creatures as Tutor Daemons, "Daemon" for short; the code calls them creatures. They speak
the welcome page and the `tutorial` and `shopGuide` lines themselves, so those say "I".

For now every creature eats ambrosia. Each one's own food is still in `content/snacks.json` and drawn in
`art/Snack.tsx`: to bring them back, change `snack` in `content/creatures.json` to `moonleaf`, `starPearl` or
`bismuthBark`. Text that names the food uses `{food}`, so it follows along. The browser tests name ambrosia.

Players pick each creature's pronouns, so text about a creature goes through `fillFor` in
`content/index.ts`. Write it as for "they", with both verb forms where they differ:
`{They} {is|are} asleep, with {their} tail tucked in.` The words are in `content/pronouns.json`.

A word in `content/tips.en.json` has a Linguist's Tip, which pops up when the player first meets it.
`*Asterisks*` make words italic.

Emoji are shown as bundled [Noto Emoji](https://github.com/googlefonts/noto-emoji) pictures, so
they look the same everywhere. A word with a new emoji needs its SVG in `content/emoji/`, named by
its code point.

## Password screen

While the game is being built, the site asks for a password each time it's opened or reloaded. It isn't
security: the password is in `screens/PasswordGate.tsx` for anyone to read. That file says how to
remove the screen.

## Visitor counts

[GoatCounter](https://www.goatcounter.com) counts visits to `/play/`, through the script at the end of
`index.html`. The counts are at drbran.goatcounter.com. It counts each time the page is opened, not what
players do in the game, and it skips local copies. To leave your own visits out, open
`https://glossolalia.app/play/#toggle-goatcounter` once in each browser you use.

## Publishing

Merging to `main` publishes the site through `.github/workflows/site.yml`. Every tracked
file outside `web/` is copied as is, and this app is added under `/play/`. Nothing is
published if a test fails.
