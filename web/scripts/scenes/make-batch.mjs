// Drafts a varied batch of sentences for a speaker to check, from the frame
//   agent (colour) + verb + object (colour) + place
// Nothing a batch holds reaches the game until approve.mjs brings it in.
//
// Usage: node scripts/scenes/make-batch.mjs <batch number> <size> <first id>
// Writes batches/batch-<number>.json, and a .csv of it for the checking sheet to stdout.

import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build, colours, nouns } from './grammar.mjs'
import { wrongEnglishFor } from './wrong-answers.mjs'

const here = import.meta.dirname
const [number, size, firstId] = process.argv.slice(2).map(Number)
if (!number || !size || !firstId) throw new Error('Give a batch number, a size and a first id')
const file = `${here}/batches/batch-${number}.json`
if (existsSync(file)) throw new Error(`${file} exists. A batch is never remade: its ids are on a sheet.`)

/** The world so far, by pack. Add words here, and to grammar.mjs, as packs grow. */
export const world = {
  Animals: ['rana', 'perro', 'gato', 'oveja', 'nutria'],
  'Mythical creatures': ['sirena', 'fénix', 'zombi', 'momia', 'dragón'],
  Colors: ['rojo', 'azul', 'gris', 'verde', 'amarillo'],
  Places: ['río', 'bosque', 'luna', 'granja', 'playa'],
}
/** What each verb takes. "Tocar el ritmo" isn't natural, says Bran. */
const objects = { escuchar: ['música', 'ritmo', 'piano'], tocar: ['piano'] }

const none = undefined
const paint = [none, ...world.Colors]
const everything = []
for (const agent of [...world.Animals, ...world['Mythical creatures']])
  for (const agentColour of paint)
    for (const [verb, things] of Object.entries(objects))
      for (const thing of things)
        for (const thingColour of paint)
          for (const place of [none, ...world.Places]) {
            // The same colour twice would leave nothing to tell apart.
            if (agentColour && agentColour === thingColour) continue
            everything.push({ agent, agentColour, verb, thing, thingColour, place })
          }

// How often each choice should come up. Half the sentences or more leave a colour out, so
// players without the Colors pack have plenty too.
const share = {
  agent: () => 1 / 10,
  agentColour: (colour) => (colour ? 0.09 : 0.55),
  action: (action) => (action === 'tocar piano' ? 0.4 : 0.2),
  thingColour: (colour) => (colour ? 0.08 : 0.6),
  place: (place) => (place ? 0.17 : 0.15),
}
const features = (s) => ({
  agent: s.agent,
  agentColour: s.agentColour,
  action: `${s.verb} ${s.thing}`,
  thingColour: s.thingColour,
  place: s.place,
})

let state = number
/** Repeatable, so a batch can be explained later (mulberry32). */
function random() {
  state = (state + 0x6d2b79f5) >>> 0
  let t = state
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const earlier = [
  ...JSON.parse(execFileSync('node', [`${here}/make-sentences.mjs`], { encoding: 'utf8' })),
  ...readdirSync(`${here}/batches`)
    .filter((name) => name.endsWith('.json'))
    .flatMap((name) => JSON.parse(readFileSync(`${here}/batches/${name}`, 'utf8'))),
]
const taken = new Set(earlier.map(({ sentence }) => sentence))

const used = {}
const packsOf = (s) => {
  const packs = Object.keys(world).filter((pack) =>
    [s.agent, s.agentColour, s.thingColour, s.place].some((word) => world[pack].includes(word)),
  )
  return ['Music', ...packs]
}

const batch = []
while (batch.length < size) {
  // Of some random sentences, take the one whose parts have come up least so far.
  let best
  for (let i = 0; i < 300; i++) {
    const spec = everything[Math.floor(random() * everything.length)]
    const parts = Object.entries(features(spec))
    const score = parts.reduce(
      (sum, [kind, part]) => sum + (used[`${kind} ${part}`] ?? 0) / share[kind](part),
      0,
    )
    if (!best || score < best.score) best = { spec, score, parts }
  }
  const { agent, agentColour, verb, thing, thingColour, place } = best.spec
  const draft = build({
    who: [agent, agentColour].filter(Boolean).join(' '),
    verb,
    what: [thing, thingColour].filter(Boolean).join(' '),
    where: place,
  })
  for (const [kind, part] of best.parts) used[`${kind} ${part}`] = (used[`${kind} ${part}`] ?? 0) + 1
  if (taken.has(draft.sentence)) continue
  taken.add(draft.sentence)
  const { sentence, english, words, picture } = draft
  const id = `es-${firstId + batch.length}`
  batch.push({
    id,
    sentence,
    english,
    wrongEnglish: wrongEnglishFor(picture, random),
    words,
    picture,
    packs: packsOf(best.spec),
  })
}
batch.sort((a, b) => a.packs.length - b.packs.length || a.id.localeCompare(b.id))
batch.forEach((draft, i) => (draft.id = `es-${firstId + i}`))

writeFileSync(file, `${JSON.stringify(batch, null, 2)}\n`)
const cell = (text) => `"${text.replaceAll('"', '""')}"`
const rows = batch.map(({ id, sentence, english, wrongEnglish, packs }) =>
  [id, sentence, '', '', english, wrongEnglish.join('\n'), packs.join(', ')].map(cell).join(','),
)
const header = ['ID', 'Spanish', 'Verdict', 'Your version', 'English', 'Wrong answers', 'Packs']
console.log([header.map(cell).join(','), ...rows].join('\n'))
console.error(`${batch.length} of ${everything.length} possible sentences, over ${Object.keys(nouns).length} nouns and ${Object.keys(colours).length} colours`)
