// Drafts scene sentences from frames, for a person to check. Never runs in the game:
// only sentences a speaker has approved may ship.
// Each draft has the words and picture the game needs, so an approved one only lacks its
// wrong translations. Usage: node scripts/scenes/make-sentences.mjs > drafts.json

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
}
const places = {
  río: ['m', 'river', 'in'],
  cueva: ['f', 'cave', 'in'],
  granja: ['f', 'farm', 'on'],
  luna: ['f', 'moon', 'on'],
  bosque: ['m', 'forest', 'in'],
}
const nouns = { ...agents, ...props, ...places }

const colours = {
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
const verbs = {
  escuchar: ['escucha', 'escuchan', 'listens to', 'listen to'],
  nadar: ['nada', 'nadan', 'swims', 'swim'],
  tocar: ['toca', 'tocan', 'plays', 'play'],
  leer: ['lee', 'leen', 'reads', 'read'],
  llevar: ['lleva', 'llevan', 'wears', 'wear'],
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

function build(spec) {
  const who = [spec.who].flat().map((text) => phrase(text))
  const plural = who.length > 1
  const [one, many, englishOne, englishMany] = verbs[spec.verb]
  const what = spec.what && phrase(spec.what, { some: spec.some })
  const hears = what && agents[spec.what.split(' ')[0]]
  const beside = spec.with && phrase(spec.with)
  const where = spec.where && phrase(spec.where)
  const englishVerb = spec.en ?? (plural ? englishMany : englishOne)
  return {
    sentence: sentence([
      who.map((w) => w.es).join(' y '),
      plural ? many : one,
      what && (hears ? withA(what.es) : what.es),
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

const n = 'Normal'
const f = 'Funky'
const specs = [
  { who: 'mujer', verb: 'tocar', what: 'piano gris', feel: n, note: 'Yours' },
  { who: 'mujer', verb: 'tocar', what: 'piano azul', feel: n, note: 'Yours' },
  { who: 'araña', verb: 'escuchar', what: 'música', where: 'luna', feel: f, note: 'Yours' },
  { who: 'araña', verb: 'escuchar', what: 'música', where: 'luna rosa', feel: f, note: 'Yours' },
  { who: ['sirena amarillo', 'perro rojo'], verb: 'nadar', where: 'río verde', feel: f, note: 'Yours' },

  { who: 'perro', verb: 'nadar', where: 'río', feel: n },
  { who: 'rana verde', verb: 'nadar', where: 'río azul', feel: n },
  { who: 'sirena', verb: 'nadar', where: 'cueva', feel: n },
  { who: 'mujer', verb: 'leer', what: 'libro', where: 'bosque', feel: n },
  { who: 'persona', verb: 'leer', what: 'libro rojo', feel: n },
  { who: 'hombre', verb: 'escuchar', what: 'canción', feel: n },
  { who: 'hombre', verb: 'escuchar', what: 'pájaro amarillo', where: 'bosque', feel: n, note: 'Uses "al" (a + el)' },
  { who: ['mujer', 'hombre'], verb: 'escuchar', what: 'música', where: 'granja', feel: n },
  { who: 'persona', verb: 'tocar', what: 'canción', where: 'granja', feel: n },
  { who: 'gato', verb: 'tocar', what: 'pelota rojo', en: 'touches', feel: n, note: 'Here "toca" means touches, not plays' },
  { who: 'perro', verb: 'llevar', what: 'pelota naranja', en: 'carries', feel: n, note: 'Here "lleva" means carries, not wears' },
  { who: 'persona', verb: 'llevar', what: 'mochila verde', en: 'carries', where: 'bosque', feel: n },
  { who: 'hombre', verb: 'llevar', what: 'camisa blanco', feel: n },
  { who: 'mujer', verb: 'llevar', what: 'vestido negro', feel: n },
  { who: 'hombre', verb: 'llevar', what: 'pantalones gris', feel: n },

  { who: 'oveja negro', verb: 'tocar', what: 'piano', where: 'luna', feel: f, note: 'Also the "black sheep" idiom' },
  { who: 'pájaro rosa', verb: 'tocar', what: 'piano blanco', feel: f },
  { who: 'sirena', verb: 'escuchar', what: 'ritmo', where: 'bosque azul', feel: f, note: 'Bran changed "toca" to "escucha"' },
  { who: ['perro', 'rana'], verb: 'escuchar', what: 'ritmo', where: 'cueva', feel: f, note: 'Bran changed "tocan" to "escuchan"' },
  { who: 'gato gris', verb: 'leer', what: 'libro', where: 'cueva', feel: f },
  { who: 'sirena', verb: 'leer', what: 'libro azul', where: 'luna', feel: f },
  { who: 'oveja', verb: 'leer', what: 'libro verde', where: 'granja rojo', feel: f },
  { who: 'araña negro', verb: 'leer', what: 'libro amarillo', where: 'bosque', feel: f },
  { who: 'persona', verb: 'nadar', where: 'luna blanco', feel: f },
  { who: ['gato', 'oveja'], verb: 'nadar', where: 'río rosa', feel: f },
  { who: 'oveja naranja', verb: 'nadar', with: 'araña', where: 'río negro', feel: f, note: 'Adds "con"' },
  { who: 'perro verde', verb: 'escuchar', what: 'araña', where: 'cueva', feel: f, note: 'Personal "a" with an animal' },
  { who: 'oveja blanco', verb: 'escuchar', what: 'sirena', where: 'granja', feel: f, note: 'Personal "a"' },
  { who: ['rana', 'pájaro'], verb: 'escuchar', what: 'música', where: 'luna gris', feel: f },
  { who: 'sirena', verb: 'escuchar', what: 'música azul', feel: f, note: 'A coloured sound, drawn as blue notes' },
  { who: 'rana', verb: 'llevar', what: 'pantalones amarillo', feel: f },
  { who: 'gato naranja', verb: 'llevar', what: 'pantalones rosa', feel: f, note: '"Rosas" or invariable "rosa"?' },
  { who: 'araña', verb: 'llevar', what: 'mochila rosa', en: 'carries', where: 'cueva negro', feel: f },
  { who: 'araña rojo', verb: 'llevar', what: 'camisa amarillo', where: 'granja', feel: f },
  { who: 'pájaro', verb: 'llevar', what: 'vestido rojo', where: 'luna', feel: f },
  { who: 'perro', verb: 'llevar', what: 'camisa azul', some: true, feel: f, note: 'Tries "una" instead of "la"' },
  { who: 'rana', verb: 'llevar', what: 'pantalones verde', some: true, feel: f, note: 'Tries "unos" instead of "los"' },
]

const drafts = specs.map((spec, i) => ({ id: `es-${String(i + 1).padStart(3, '0')}`, ...build(spec) }))
if (new Set(drafts.map((d) => d.sentence)).size !== drafts.length) throw new Error('Two drafts are the same')
const used = new Set(drafts.flatMap((d) => Object.values(d.words)))
for (const word of [...Object.keys(nouns), ...Object.keys(colours), ...Object.keys(verbs)])
  if (!used.has(word)) throw new Error(`Never used: ${word}`)

console.log(JSON.stringify(drafts, null, 2))
