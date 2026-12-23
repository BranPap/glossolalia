// Brings a checked batch into the game. Only rows marked Approve go in.
//
// Usage: node scripts/scenes/approve.mjs scripts/scenes/batches/batch-2.json verdicts.json
// verdicts.json holds the checking sheet's verdicts by id: { "es-101": "Approve", … }.
// For a row marked Fix, correct it in the batch file first, then mark it Approve.

import { readFileSync, writeFileSync } from 'node:fs'

const [batchFile, verdictFile] = process.argv.slice(2)
const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const contentFile = `${import.meta.dirname}/../../content/sentences.es.json`

const verdicts = read(verdictFile)
const batch = read(batchFile)
const approved = batch
  .filter(({ id }) => verdicts[id] === 'Approve')
  .map(({ packs: _, isEarly: __, ...sentence }) => sentence)
const approvedIds = new Set(batch.map(({ id }) => id))
// Rows from this batch are replaced as a whole, so a verdict that was taken back takes effect.
const others = read(contentFile).filter(({ id }) => !approvedIds.has(id))
writeFileSync(contentFile, `${JSON.stringify([...others, ...approved], null, 2)}\n`)

const waiting = batch.filter(({ id }) => verdicts[id] !== 'Approve')
console.log(`${approved.length} approved. Left out: ${waiting.length}`)
for (const { id, sentence } of waiting) console.log(`  ${id} ${verdicts[id] ?? 'no verdict'}: ${sentence}`)
