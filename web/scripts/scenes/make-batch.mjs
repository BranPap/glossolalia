// Drafts a varied batch of sentences for a speaker to check, from the frame
//   agent (colour) + verb + object (colour) + place
// where the object can be another agent ("escucha a la ballena") or a place ("visita el museo").
// Nothing a batch holds reaches the game until approve.mjs brings it in.
//
// Usage: node scripts/scenes/make-batch.mjs <batch number> <size> <first id> ["<pack>"]
// With a pack, every sentence has one of its agents, doing something or having it done to them, and a
// third use only words that the intro has taught by the time the pack can be bought. For Basics
// itself, that third is what the first expedition is made from.
// Writes batches/batch-<number>.json, and a .csv of it for the checking sheet to stdout.

import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { build, colours, nouns } from './grammar.mjs'
import { verbsFor, world, wrongEnglishFor } from './wrong-answers.mjs'

const here = import.meta.dirname
const [number, size, firstId] = process.argv.slice(2, 5).map(Number)
const pack = process.argv[5]
if (!number || !size || !firstId) throw new Error('Give a batch number, a size and a first id')
const file = `${here}/batches/batch-${number}.json`
if (existsSync(file)) throw new Error(`${file} exists. A batch is never remade: its ids are on a sheet.`)

const { agentsByPack, things, places, paints } = world
if (pack && !agentsByPack[pack]) throw new Error(`No pack called ${pack}`)
const agents = pack ? agentsByPack[pack] : Object.values(agentsByPack).flat()
/** The words the intro teaches. */
const read = (path) => JSON.parse(readFileSync(`${here}/../../${path}`, 'utf8'))
const lexicon = read('content/scene_words.es.json')
const introWords = read('content/pack_basics.json').words.slice(0, 10).map(({ id }) => id)
const isIntroWord = (word) => introWords.includes(lexicon[word].wordId)

const none = undefined
/** Everyone has Basics, so its sentences stay clear of the creatures in other packs. */
const everyone =
  pack === 'Basics' ? agentsByPack.Basics : Object.values(agentsByPack).flat()
/** Who can meet whom. With another pack, one of the two is always an old friend from elsewhere. */
const pairs = everyone.flatMap((agent) =>
  everyone
    .filter((heard) =>
      pack && pack !== 'Basics' ? agents.includes(agent) !== agents.includes(heard) : agent !== heard,
    )
    .flatMap((heard) => verbsFor(heard).map((verb) => [agent, verb, heard])),
)
const actions = [
  ...agents.flatMap((agent) =>
    [...things, ...places].flatMap((thing) => verbsFor(thing).map((verb) => [agent, verb, thing])),
  ),
  ...pairs,
]
const paint = [none, ...paints]
const everything = []
for (const [agent, verb, thing] of actions)
  for (const agentColour of paint)
    for (const thingColour of paint)
      for (const place of [none, ...places]) {
        // The same colour twice would leave nothing to tell apart.
        if (agentColour && agentColour === thingColour) continue
        // Nobody visits the moon in the museum.
        if (place && places.includes(thing)) continue
        everything.push({ agent, agentColour, verb, thing, thingColour, place })
      }

// How often each choice should come up. Half the sentences or more leave a colour out, so
// players without the Colors pack have plenty too.
const share = {
  agent: () => 1 / agents.length,
  agentColour: (colour) => (colour ? 0.09 : 0.55),
  // Tocar and escuchar have earlier batches, so adorar and visitar come up more.
  action: (action) =>
    ({
      'adorar thing': 0.17,
      'adorar someone': 0.09,
      'adorar place': 0.07,
      'visitar place': 0.17,
      'visitar someone': 0.13,
      'tocar thing': 0.19,
      'escuchar thing': 0.11,
      'escuchar someone': 0.07,
    })[action],
  thing: () => 1 / (things.length + places.length),
  friend: () => 1 / everyone.length,
  role: () => 1 / 2,
  thingColour: (colour) => (colour ? 0.08 : 0.6),
  place: (place) => (place ? 0.14 : 0.44),
}
const features = (s) => {
  const isPair = everyone.includes(s.thing)
  const isHeard = isPair && !agents.includes(s.agent)
  return {
    agent: isHeard ? s.thing : s.agent,
    agentColour: s.agentColour,
    action: `${s.verb} ${isPair ? 'someone' : places.includes(s.thing) ? 'place' : 'thing'}`,
    ...(!isPair && { thing: s.thing }),
    thingColour: s.thingColour,
    place: s.place,
    ...(isPair && { friend: isHeard ? s.agent : s.thing, role: isHeard }),
  }
}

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

const usedEarly = {}
const usedLater = {}
/** Whether it's within reach right after the intro, with only a later pack's agent new. */
const isEarly = (s) =>
  Object.values(s).every((word) => !word || (pack !== 'Basics' && pack && agents.includes(word)) || isIntroWord(word))
const early = everything.filter(isEarly)
const packsOf = ({ agent, thing }) =>
  Object.keys(agentsByPack).filter(
    (name) => name === 'Basics' || agentsByPack[name].some((id) => id === agent || id === thing),
  )

const batch = []
while (batch.length < size) {
  // Of some random sentences, take the one whose parts have come up least so far.
  const isEarlyPart = pack && batch.length < size / 3
  const pool = isEarlyPart ? early : everything
  // Each part is balanced by itself, or the second would shun every word of the first.
  const used = isEarlyPart ? usedEarly : usedLater
  let best
  for (let i = 0; i < 300; i++) {
    const spec = pool[Math.floor(random() * pool.length)]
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
    wrongEnglish: wrongEnglishFor(picture, random, everyone),
    words,
    picture,
    packs: packsOf(best.spec),
    isEarly: isEarly(best.spec),
  })
}
batch.sort((a, b) => b.isEarly - a.isEarly || a.id.localeCompare(b.id))
batch.forEach((draft, i) => (draft.id = `es-${firstId + i}`))

writeFileSync(file, `${JSON.stringify(batch, null, 2)}\n`)
const whenEarly = pack === 'Basics' ? 'First expedition' : 'Right after the intro'
const cell = (text) => `"${text.replaceAll('"', '""')}"`
const rows = batch.map(({ id, sentence, english, wrongEnglish, isEarly }) =>
  [id, sentence, '', '', english, wrongEnglish.join('\n'), isEarly ? whenEarly : 'Later'].map(cell).join(','),
)
const header = ['ID', 'Spanish', 'Verdict', 'Your version', 'English', 'Wrong answers', 'Can come up']
console.log([header.map(cell).join(','), ...rows].join('\n'))
console.error(`${batch.length} of ${everything.length} possible sentences, over ${Object.keys(nouns).length} nouns and ${Object.keys(colours).length} colours`)
