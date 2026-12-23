// Three wrong translations for a sentence: the English of other sentences from the same frame,
// each one change away. So the grammar decides, and every option is good English.

import { build } from './grammar.mjs'

const others = (words, not) => words.filter((word) => word !== not)

/** The world so far. Add words here, and to grammar.mjs, as packs grow. */
export const world = {
  agentsByPack: {
    Basics: ['gato', 'fénix', 'zombi', 'momia', 'dragón', 'león', 'unicornio', 'robot'],
    'Animals 1': ['araña', 'canguro', 'conejo', 'cangrejo', 'ballena', 'pulpo', 'serpiente', 'murciélago', 'hormiga'],
  },
  things: ['música', 'ritmo', 'piano', 'guitarra'],
  places: ['museo', 'teatro', 'zoológico', 'luna'],
  paints: ['rojo', 'azul', 'gris', 'verde', 'amarillo'],
}
const { agentsByPack, things, places, paints: colours } = world
const everyone = Object.values(agentsByPack).flat()
const instruments = ['piano', 'guitarra']

/** The verbs that can take this as their object. "Tocar el ritmo" isn't natural, says Bran. */
export function verbsFor(id) {
  if (places.includes(id)) return ['adorar', 'visitar']
  if (everyone.includes(id)) return ['adorar', 'visitar', 'escuchar']
  return ['adorar', 'escuchar', ...(instruments.includes(id) ? ['tocar'] : [])]
}

/** `agents` are the creatures a wrong answer can name: those of packs the player surely has. */
export function wrongEnglishFor(picture, random, agents) {
  const pick = (words) => words[Math.floor(random() * words.length)]
  const { who: [agent], verb, what, where } = picture

  const someoneElse = agents.filter((id) => id !== agent.id && id !== what.id)
  // Best first: these can only be told apart by reading the grammar, not just the nouns.
  const changes = []
  if (agent.colour || what.colour)
    changes.push({ who: [{ ...agent, colour: what.colour }], what: { ...what, colour: agent.colour } })
  const isSomeone = everyone.includes(what.id)
  if (isSomeone) changes.unshift({ who: [what], what: agent })
  changes.push({ verb: pick(others(verbsFor(what.id), verb)) })
  const like = (isSomeone ? someoneElse : others(places.includes(what.id) ? places : things, what.id)).filter(
    (id) => verbsFor(id).includes(verb),
  )
  const rest = [
    { who: [{ ...agent, id: pick(someoneElse) }] },
    { what: { ...what, id: pick(like) } },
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
