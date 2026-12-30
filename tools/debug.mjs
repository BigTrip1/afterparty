// Puts a readout of where the player stands into src/core/every-frame.js, and so into plot.js, for testing in the preview, or takes it out: node tools/debug.mjs on | off
// It must never be pushed: every line it adds ends in the word DEBUG as a comment, and "off" removes them all.
import { readFileSync, writeFileSync } from 'node:fs'
import { build, partWith } from './build-plot.mjs'
const mark = '  const ballBeat = beat(15), guardBeat = beat(30)\n', file = partWith(mark)
let code = readFileSync(file, 'utf8').split('\n').filter(l => !l.includes('// DEBUG')).join('\n')
if (process.argv[2] === 'on') {
  if (!code.includes(mark)) throw new Error('the mark is gone from src/')
  code = code.replace(mark, () => mark + `  let debugN = 0 // DEBUG
  each(0.3, () => { const p = here(); plot.say('@ ' + (p ? p.map(v => v.toFixed(2)).join(' ') : 'null') + ' #' + debugN++ + ' t' + plot.time.toFixed(1), 1) }) // DEBUG
`)
}
writeFileSync(file, code)
build()
console.log(process.argv[2] === 'on' ? 'readout on' : 'readout off')
