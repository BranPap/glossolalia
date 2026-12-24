// Three wrong translations for a sentence: the English of other sentences from the same frame,
// each one change away. So the grammar decides, and every option is good English.

import { build } from './grammar.mjs'

const others = (words, not) => words.filter((word) => word !== not)

/** The world so far. Add words here, and to grammar.mjs, as packs grow. */
export const world = {
  agentsByPack: {
    Basics: ['rana', 'perro', 'gato', 'oveja', 'nutria', 'sirena', 'fénix', 'zombi', 'momia', 'dragón'],
    'Terran Creatures 1': ['araña', 'canguro', 'conejo', 'cangrejo', 'ballena', 'pulpo', 'león', 'serpiente', 'murciélago', 'hormiga'],
  },
  places: ['río', 'bosque', 'luna', 'granja', 'playa'],
  paints: ['rojo', 'azul', 'gris', 'verde', 'amarillo'],
}
const { agentsByPack, places, paints: colours } = world
const agents = Object.values(agentsByPack).flat()
const things = ['música', 'ritmo', 'piano']

export function wrongEnglishFor(picture, random) {
  const pick = (words) => words[Math.floor(random() * words.length)]
  const { who: [agent], verb, what, where } = picture

  const someoneElse = agents.filter((id) => id !== agent.id && id !== what.id)
  // Best first: these can only be told apart by reading the grammar, not just the nouns.
  const changes = []
  if (agent.colour || what.colour)
    changes.push({ who: [{ ...agent, colour: what.colour }], what: { ...what, colour: agent.colour } })
  const isHeard = agents.includes(what.id)
  if (isHeard) changes.unshift({ who: [what], what: agent })
  if (what.id === 'piano') changes.push({ verb: verb === 'tocar' ? 'escuchar' : 'tocar' })
  const rest = [
    { who: [{ ...agent, id: pick(someoneElse) }] },
    ...(verb === 'escuchar' ? [{ what: { ...what, id: pick(isHeard ? someoneElse : others(things, what.id)) } }] : []),
    ...(where ? [{ where: { ...where, id: pick(others(places, where.id)) } }] : []),
    ...(agent.colour ? [{ who: [{ ...agent, colour: pick(others(colours, agent.colour)) }] }] : []),
    ...(what.colour ? [{ what: { ...what, colour: pick(others(colours, what.colour)) } }] : []),
    { who: [{ ...agent, id: pick(someoneElse) }] },
    { who: [{ ...agent, id: pick(someoneElse) }] },
    { who: [{ ...agent, id: pick(someoneElse) }] },
  ]
  // A little shuffling, so the wrong answers don't follow a pattern. The spares stay last.
  const spares = rest.splice(-3)
  rest.sort(() => random() - 0.5)

  const right = englishOf(picture)
  const wrong = new Set()
  for (const change of [...changes, ...rest, ...spares]) {
    const english = englishOf({ ...picture, ...change })
    if (english !== right) wrong.add(english)
    if (wrong.size === 3) return [...wrong]
  }
  throw new Error(`Not enough wrong answers for "${right}"`)
}

const phrase = (part) => part && [part.id, part.colour].filter(Boolean).join(' ')
const englishOf = ({ who, verb, what, where }) =>
  build({ who: who.map(phrase), verb, what: phrase(what), where: phrase(where) }).english
