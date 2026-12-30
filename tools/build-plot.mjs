#!/usr/bin/env node
// Joins the parts in src/ into plot.js, in the order of src/order.json: node tools/build-plot.mjs
//   --check   only says whether plot.js is what src/ makes
//   --force   writes even when plot.js was changed by hand since the last build (what was there is kept in .afterparty/)
// The game takes one file, so plot.js is built and never edited: edit the part in src/.
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = new URL('../', import.meta.url), at = p => new URL(p, root)
const LIMIT = 200_000, stamp = at('.afterparty/built.json')
const hash = s => createHash('sha256').update(s).digest('hex')

export const parts = () => JSON.parse(readFileSync(at('src/order.json'), 'utf8'))
/** The one part of src/ that holds this text, for the tools that write into the plot. */
export function partWith(text) {
  const found = parts().filter(p => readFileSync(at(`src/${p}`), 'utf8').includes(text))
  if (found.length !== 1) throw new Error(`${found.length} parts of src/ hold ${JSON.stringify(text)}, not 1`)
  return at(`src/${found[0]}`)
}
export function join() {
  const list = parts(), twice = list.filter((p, i) => list.indexOf(p) !== i)
  if (twice.length) throw new Error(`twice in src/order.json: ${twice.join(', ')}`)
  const there = readdirSync(at('src/'), { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => f.endsWith('.js'))
  const left = there.filter(f => !list.includes(f))
  if (left.length) throw new Error(`in src/ but not in src/order.json: ${left.join(', ')}`)
  return list.map(p => {
    const code = readFileSync(at(`src/${p}`), 'utf8')
    if (!code.endsWith('\n')) throw new Error(`src/${p} must end with a new line`)
    return code
  }).join('')
}
export function build({ force = false } = {}) {
  const code = join(), file = at('plot.js'), now = existsSync(file) ? readFileSync(file, 'utf8') : ''
  const last = existsSync(stamp) ? JSON.parse(readFileSync(stamp, 'utf8')).hash : null
  // Somebody wrote in plot.js itself: building over it would throw their work away.
  if (now && now !== code && hash(now) !== last) {
    if (!force) throw new Error('plot.js was changed by hand since the last build. Move that change into src/ first, or use --force.')
    copyFileSync(file, at(`.afterparty/plot-by-hand-${Date.now()}.js`))
  }
  if (now !== code) writeFileSync(file, code)
  writeFileSync(stamp, JSON.stringify({ hash: hash(code), at: new Date().toISOString() }, null, 2))
  return code
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.includes('--check')) {
      const same = join() === readFileSync(at('plot.js'), 'utf8')
      console.log(same ? 'plot.js is what src/ makes' : 'plot.js is NOT what src/ makes')
      process.exit(same ? 0 : 1)
    }
    const code = build({ force: process.argv.includes('--force') })
    console.log(`${fileURLToPath(at('plot.js'))}: ${code.length.toLocaleString('en')} of ${LIMIT.toLocaleString('en')} characters, ${(LIMIT - code.length).toLocaleString('en')} left`)
    if (code.length > LIMIT) { console.error('Too long: the game refuses it.'); process.exit(1) }
  } catch (e) { console.error(e.message); process.exit(1) }
}
