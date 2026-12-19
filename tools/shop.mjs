// Says what is open: node tools/shop.mjs drinks darts pool roulette   (name the ones that are open; stays, keys and keeps always are)
// Writes the shop of plot.json from tools/shop-draft.json, leaving out what is not open, and keeps the "items" block.
import { readFileSync, writeFileSync } from 'node:fs'
const root = new URL('../', import.meta.url), open = new Set(process.argv.slice(2))
const GROUPS = { drinks: ['mint-cooler', 'sunset-punch', 'pool-spritz'], darts: ['darts-game'], pool: ['pool-game'], roulette: ['roulette-game'] }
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
}
writeFileSync(new URL('plot.json', root), JSON.stringify(out, null, 2) + '\n')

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
lines[at] = `  const OPEN = { ${['darts', 'pool', 'roulette'].map(k => `${k}: ${open.has(k)}`).join(', ')} }`
writeFileSync(new URL('plot.js', root), lines.join('\n'))
console.log(`open: stays, keys, items${[...open].map(n => ', ' + n).join('')}`)
