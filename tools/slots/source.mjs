// Where the slots are read from by verify.mjs, refusals.mjs and bench.mjs: the plot's own part, src/slots/machines.js, and the odds in
// plot.json. Until they are in the plot, tools/slots/slots.js and draws.json.
import { existsSync, readFileSync } from 'node:fs'
const at = f => new URL(f, import.meta.url), inPlot = existsSync(at('../../src/slots/machines.js'))
export const ENGINE = at(inPlot ? '../../src/slots/machines.js' : './slots.js')
export const DRAWS = at(inPlot ? '../../plot.json' : './draws.json')
export const engine = () => readFileSync(ENGINE, 'utf8')
export const draws = (file = DRAWS) => { const j = JSON.parse(readFileSync(file, 'utf8')); return j.draws ?? j }
export const makeSlots = new Function(`${engine()}\nreturn makeSlots`)()
