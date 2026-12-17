// Says what is open: node tools/shop.mjs drinks laps darts pool matches   (name the ones that are open; the stays and keys always are)
// It writes the "shop" of plot.json from tools/shop-draft.json, which has every item and its price, leaving out what is not open,
// and in plot.js turns thing.sells(...) into soon(...) for those, and sets the OPEN line. The game refuses a plot that sells what its shop lacks.
import { readFileSync, writeFileSync } from 'node:fs'
const root = new URL('../', import.meta.url), open = new Set(process.argv.slice(2))
const GROUPS = { drinks: ['mint-cooler', 'sunset-punch', 'neon-shot', 'bubbly', 'pool-spritz'], laps: ['supercar-lap', 'suv-lap'], darts: ['darts-game'], pool: ['pool-game'], matches: [] }
for (const name of open) if (!Object.hasOwn(GROUPS, name)) throw new Error(`no such group: ${name}`)
const draft = JSON.parse(readFileSync(new URL('tools/shop-draft.json', root), 'utf8'))
const off = new Set(Object.entries(GROUPS).filter(([name]) => !open.has(name)).flatMap(([, ids]) => ids))

const rows = Object.entries(draft.shop).filter(([id]) => !off.has(id)).map(([id, o]) => {
  const fields = Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')
  return `    ${JSON.stringify(id)}: { ${fields} }`
})
writeFileSync(new URL('plot.json', root), `{\n  "name": ${JSON.stringify(draft.name)},\n  "about": ${JSON.stringify(draft.about)},\n  "shop": {\n${rows.join(',\n')}\n  }\n}\n`)

const lines = readFileSync(new URL('plot.js', root), 'utf8').split('\n')
for (const id of Object.values(GROUPS).flat()) {
  const at = lines.findIndex(l => l.includes(`.sells('${id}', `) || (l.includes(`, '${id}', `) && /^\s*soon\(/.test(l)))
  if (at < 0) throw new Error(`plot.js has no sale of ${id}`)
  const sold = /^(\s*)(.+?)\.sells\('([a-z-]+)', (.*)$/.exec(lines[at]), later = /^(\s*)soon\((.+?), '([a-z-]+)', (.*)$/.exec(lines[at])
  if (off.has(id) && sold) lines[at] = `${sold[1]}soon(${sold[2]}, '${sold[3]}', ${sold[4]}`
  if (!off.has(id) && later) lines[at] = `${later[1]}${later[2]}.sells('${later[3]}', ${later[4]}`
}
const at = lines.findIndex(l => /^\s*const OPEN = \{/.test(l))
if (at < 0) throw new Error('plot.js has no OPEN line')
lines[at] = `  const OPEN = { ${['laps', 'darts', 'pool', 'matches'].map(k => `${k}: ${open.has(k)}`).join(', ')} }`
writeFileSync(new URL('plot.js', root), lines.join('\n'))
console.log(`open: stays, keys${[...open].map(n => ', ' + n).join('')}`)
