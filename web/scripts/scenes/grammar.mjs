// Spanish frames, and the English that goes with them. Backend only: nothing here runs in the game.
// Another language needs its own copy of this file.

const agents = {
  hombre: ['m', 'man'],
  mujer: ['f', 'woman'],
  persona: ['f', 'person'],
  sirena: ['f', 'mermaid'],
  perro: ['m', 'dog'],
  gato: ['m', 'cat'],
  pájaro: ['m', 'bird'],
  rana: ['f', 'frog'],
  araña: ['f', 'spider'],
  oveja: ['f', 'sheep'],
  nutria: ['f', 'otter'],
  fénix: ['m', 'phoenix'],
  zombi: ['m', 'zombie'],
  momia: ['f', 'mummy'],
  dragón: ['m', 'dragon'],
  canguro: ['m', 'kangaroo'],
  conejo: ['m', 'rabbit'],
  cangrejo: ['m', 'crab'],
  ballena: ['f', 'whale'],
  pulpo: ['m', 'octopus'],
  león: ['m', 'lion'],
  serpiente: ['f', 'snake'],
  murciélago: ['m', 'bat'],
  hormiga: ['f', 'ant'],
  unicornio: ['m', 'unicorn'],
  robot: ['m', 'robot'],
}
const props = {
  piano: ['m', 'piano'],
  música: ['f', 'music'],
  canción: ['f', 'song'],
  ritmo: ['m', 'rhythm'],
  pelota: ['f', 'ball'],
  mochila: ['f', 'backpack'],
  camisa: ['f', 'shirt'],
  vestido: ['m', 'dress'],
  pantalones: ['mp', 'pants'],
  libro: ['m', 'book'],
  guitarra: ['f', 'guitar'],
}
const places = {
  río: ['m', 'river', 'in'],
  cueva: ['f', 'cave', 'in'],
  granja: ['f', 'farm', 'on'],
  luna: ['f', 'moon', 'on'],
  bosque: ['m', 'forest', 'in'],
  playa: ['f', 'beach', 'on'],
  museo: ['m', 'museum', 'in'],
  teatro: ['m', 'theater', 'in'],
  zoológico: ['m', 'zoo', 'at'],
}
export const nouns = { ...agents, ...props, ...places }

export const colours = {
  rojo: 'red',
  azul: 'blue',
  verde: 'green',
  negro: 'black',
  blanco: 'white',
  amarillo: 'yellow',
  rosa: 'pink',
  naranja: 'orange',
  gris: 'gray',
}
export const verbs = {
  escuchar: ['escucha', 'escuchan', 'listens to', 'listen to'],
  nadar: ['nada', 'nadan', 'swims', 'swim'],
  tocar: ['toca', 'tocan', 'plays', 'play'],
  leer: ['lee', 'leen', 'reads', 'read'],
  llevar: ['lleva', 'llevan', 'wears', 'wear'],
  adorar: ['adora', 'adoran', 'adores', 'adore'],
  visitar: ['visita', 'visitan', 'visits', 'visit'],
}
const people = ['hombre', 'mujer', 'persona']
const articles = { m: 'el', f: 'la', mp: 'los' }
const indefinite = { m: 'un', f: 'una', mp: 'unos' }

function agree(colour, gender) {
  if (colour.endsWith('o')) return colour.slice(0, -1) + { m: 'o', f: 'a', mp: 'os' }[gender]
  if (gender !== 'mp') return colour
  return colour + (/[aeiou]$/.test(colour) ? 's' : 'es')
}

// A phrase is written "noun" or "noun colour".
function phrase(text, { some = false } = {}) {
  const [noun, colour] = text.split(' ')
  if (!nouns[noun]) throw new Error(`Unknown noun: ${noun}`)
  if (colour && !colours[colour]) throw new Error(`Unknown colour: ${colour}`)
  // "El hombre negro", "la persona amarilla" and so on read as race, not paint.
  if (colour && people.includes(noun)) throw new Error(`No colours on people: ${text}`)
  const [gender, english] = nouns[noun]
  const article = (some ? indefinite : articles)[gender]
  const englishArticle = some ? (gender === 'mp' ? '' : 'a') : 'the'
  return {
    es: [article, noun, colour && agree(colour, gender)].filter(Boolean).join(' '),
    en: [englishArticle, colour && colours[colour], english].filter(Boolean).join(' '),
    words: { [noun]: noun, ...(colour && { [agree(colour, gender)]: colour }) },
    part: { id: noun, ...(colour && { colour }) },
  }
}

const withA = (es) => (es.startsWith('el ') ? `al ${es.slice(3)}` : `a ${es}`)
const sentence = (parts) => {
  const text = parts.filter(Boolean).join(' ')
  return `${text[0].toUpperCase()}${text.slice(1)}.`
}

export function build(spec) {
  const who = [spec.who].flat().map((text) => phrase(text))
  const plural = who.length > 1
  const [one, many, englishOne, englishMany] = verbs[spec.verb]
  const what = spec.what && phrase(spec.what, { some: spec.some })
  const isSomeone = what && agents[spec.what.split(' ')[0]]
  const beside = spec.with && phrase(spec.with)
  const where = spec.where && phrase(spec.where)
  const englishVerb = spec.en ?? (plural ? englishMany : englishOne)
  return {
    sentence: sentence([
      who.map((w) => w.es).join(' y '),
      plural ? many : one,
      what && (isSomeone ? withA(what.es) : what.es),
      beside && `con ${beside.es}`,
      where && `en ${where.es}`,
    ]),
    english: sentence([
      who.map((w) => w.en).join(' and '),
      englishVerb,
      what?.en,
      beside && `with ${beside.en}`,
      where && `${places[spec.where.split(' ')[0]][2]} ${where.en}`,
    ]),
    words: Object.assign(
      {},
      ...who.map((w) => w.words),
      { [plural ? many : one]: spec.verb },
      ...[what, beside, where].map((p) => p?.words),
    ),
    picture: {
      who: who.map((w) => w.part),
      verb: spec.verb,
      ...(what && { what: what.part }),
      ...(beside && { with: beside.part }),
      ...(where && { where: where.part }),
    },
    feel: spec.feel,
    note: spec.note ?? '',
  }
}
