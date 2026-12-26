// Brings sentences from the writing sheet into the game, word for word. It works out each one's
// dictionary words and picture from its Spanish, and stops at any it can't read.
//
// Usage: node scripts/scenes/add-sentences.mjs sentences.json
// sentences.json lists them by frame: { "thing": [["El zombi adora el piano", "The zombie…"]] }

import { readFileSync, writeFileSync } from 'node:fs'

const content = `${import.meta.dirname}/../../content`
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const lexicon = read(`${content}/scene_words.es.json`)

/**
 * Each frame's parts after the verb. "someone" follows "a": "al zombi", "a la momia". The frames
 * in `startsWithPlace` have a place before all that: "En la playa, el zombi…".
 */
const frames = {
  thing: ['thing'],
  'thing-place': ['thing', 'in'],
  someone: ['someone'],
  'someone-place': ['someone', 'in'],
  place: ['place'],
  'place-thing': ['thing'],
}
const startsWithPlace = ['place-thing']
const kinds = { who: 'character', someone: 'character', thing: 'thing', place: 'place', in: 'place' }
/** Places that can also be a thing to look at: "observa la luna". */
const placesAsThings = ['casa', 'luna', 'mar', 'playa', 'sol']
/** Nouns whose dictionary word has its article, because another word looks the same: naranja is also a colour. */
const nounIds = { naranja: 'la naranja' }
/** Verbs as they appear in a sentence. Add a line for each new verb. */
const verbForms = {
  adora: 'adorar',
  escucha: 'escuchar',
  observa: 'observar',
  toca: 'tocar',
  ve: 'ver',
  visita: 'visitar',
}
const colourForms = { roja: 'rojo', amarilla: 'amarillo', negra: 'negro', blanca: 'blanco', morada: 'morado' }

function parse(sentence, frame) {
  const forms = sentence.toLowerCase().match(/\p{L}+/gu)
  const words = {}
  const fail = (wanted) => {
    throw new Error(`“${sentence}”: expected ${wanted}, found “${forms[0] ?? 'the end'}”`)
  }
  const take = (...options) => (options.includes(forms[0]) ? forms.shift() : fail(options.join(' or ')))
  const add = (id) => {
    const form = forms.shift()
    if (words[form] && words[form] !== id) throw new Error(`“${sentence}”: “${form}” has two meanings`)
    words[form] = id
    return id
  }

  function noun(role) {
    if (role === 'in') take('en')
    if (role === 'someone' && take('al', 'a') === 'a') take('la')
    else if (role !== 'someone') take('el', 'la')
    const isThing = role === 'thing' && placesAsThings.includes(forms[0])
    const word = nounIds[forms[0]] ?? forms[0]
    if (!isThing && lexicon[word]?.kind !== kinds[role]) fail(`a ${kinds[role]}`)
    const id = add(word)
    const colour = colourForms[forms[0]] ?? forms[0]
    return lexicon[colour]?.kind === 'colour' ? { id, colour: add(colour) } : { id }
  }

  const first = startsWithPlace.includes(frame) ? noun('in') : undefined
  const who = [noun('who')]
  if (!verbForms[forms[0]]) fail('a verb')
  const verb = add(verbForms[forms[0]])
  const [what, where = first] = frames[frame].map(noun)
  if (forms.length) fail('the end')
  return { words, picture: { who, verb, what, ...(where && { where }) } }
}

const file = `${content}/sentences.es.json`
const sentences = read(file)
// Ids up to es-400 belonged to sentences that have left the game, and players' histories name them.
let last = Math.max(...sentences.map(({ id }) => Number(id.slice(3))), 400)
for (const [frame, rows] of Object.entries(read(process.argv[2]))) {
  if (!frames[frame]) throw new Error(`Unknown frame: ${frame}`)
  for (const [spanish, translation] of rows) {
    const sentence = spanish.trim()
    const english = translation.trim()
    const existing = sentences.find((each) => each.sentence === sentence)
    const id = existing?.id ?? `es-${++last}`
    const entry = { id, frame, sentence, english, ...parse(sentence, frame) }
    if (existing) sentences[sentences.indexOf(existing)] = entry
    else sentences.push(entry)
  }
}
writeFileSync(file, `${JSON.stringify(sentences, null, 2)}\n`)
console.log(`${sentences.length} sentences in the game`)
