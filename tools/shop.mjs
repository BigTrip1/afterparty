// Says what is open: node tools/shop.mjs drinks darts pool roulette   (name the ones that are open; stays, keys and keeps always are)
// Writes the shop of plot.json from tools/shop-draft.json, leaving out what is not open, and keeps the "items" and "draws" blocks.
// It stops, with nothing written, when the draft would take something out of the shop that plot.json sells now.
import { readFileSync, writeFileSync } from 'node:fs'
import { build, parts } from './build-plot.mjs'
const root = new URL('../', import.meta.url), open = new Set(process.argv.slice(2))
const GROUPS = { drinks: ['mint-cooler', 'sunset-punch', 'pool-spritz'], darts: ['darts-game'], pool: ['pool-game'], roulette: [] }
for (const name of open) if (!Object.hasOwn(GROUPS, name)) throw new Error(`no such group: ${name}`)
const draft = JSON.parse(readFileSync(new URL('tools/shop-draft.json', root), 'utf8'))
const current = JSON.parse(readFileSync(new URL('plot.json', root), 'utf8'))
const off = new Set(Object.entries(GROUPS).filter(([name]) => !open.has(name)).flatMap(([, ids]) => ids))

const shop = Object.fromEntries(Object.entries(draft.shop).filter(([id]) => !off.has(id)))
const out = {
  name: draft.name,
  about: draft.about,
  items: draft.items ?? current.items,
  shop,
  ...(current.draws && { draws: current.draws }),
}
const lost = Object.keys(current.shop ?? {}).filter(id => !Object.hasOwn(draft.shop, id))
if (lost.length) throw new Error(`tools/shop-draft.json is older than plot.json: it would take out ${lost.join(', ')}. Bring the draft up to date first. Nothing was changed.`)

// Every line of src/, and the part it came from.
const files = parts().map(p => new URL(`src/${p}`, root)), lines = [], from = []
for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) { lines.push(l); from.push(f) }
for (const id of Object.values(GROUPS).flat()) {
  const at = lines.findIndex(l => l.includes(`.sells('${id}', `) || (l.includes(`, '${id}', `) && /^\s*soon\(/.test(l)))
  if (at < 0) throw new Error(`src/ has no sale of ${id}`)
  const sold = /^(\s*)(.+?)\.sells\('([a-z-]+)', (.*)$/.exec(lines[at]), later = /^(\s*)soon\((.+?), '([a-z-]+)', (.*)$/.exec(lines[at])
  if (off.has(id) && sold) lines[at] = `${sold[1]}soon(${sold[2]}, '${sold[3]}', ${sold[4]}`
  if (!off.has(id) && later) lines[at] = `${later[1]}${later[2]}.sells('${later[3]}', ${later[4]}`
}
const at = lines.findIndex(l => /^\s*const OPEN = \{/.test(l))
if (at < 0) throw new Error('src/ has no OPEN line')
lines[at] = `  const OPEN = { ${['darts', 'pool', 'roulette'].map(k => `${k}: ${open.has(k)}`).join(', ')} }`
for (const f of files) writeFileSync(f, lines.filter((_, i) => from[i] === f).join('\n'))
writeFileSync(new URL('plot.json', root), JSON.stringify(out, null, 2) + '\n')
build()
console.log(`open: stays, keys, items${[...open].map(n => ', ' + n).join('')}`)
