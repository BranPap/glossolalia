// The first batch, 42 sentences picked by hand from frames. All are checked; new ones come
// from make-batch.mjs. IDs follow the order, so don't reorder.
// Usage: node scripts/scenes/make-sentences.mjs

import { build } from './grammar.mjs'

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

console.log(JSON.stringify(drafts, null, 2))
