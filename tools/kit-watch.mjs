#!/usr/bin/env node
// Looks once for a newer Afterparty kit and for news about our plot. Says nothing when nothing changed: node tools/kit-watch.mjs
// --show prints a line even when all is the same. It only looks: it never installs, pushes or commits, and never runs the kit it downloads.
// What was already told is kept in .afterparty/kit-watch.json, so each piece of news comes once.
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const KIT = 'https://game.afterparty.world/build/afterparty.mjs'
const root = new URL('../', import.meta.url), at = p => new URL(p, root), show = process.argv.includes('--show')
const memoryFile = at('.afterparty/kit-watch.json')
const memory = existsSync(memoryFile) ? JSON.parse(readFileSync(memoryFile, 'utf8')) : { told: '', status: [], failed: 0 }
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 16)
const clean = s => s.replaceAll('\r\n', '\n')

/** The dates, limits and lists of a kit, read as text: { LIMITS: "{ hud: 1920, ... }" }. */
const constants = code => Object.fromEntries([...code.matchAll(/^(?:export )?const ([A-Z_]+) = (.+)$/gm)].map(m => [m[1], m[2]]))
/** What plot.js is given: every line of the types the kit writes to plot.d.ts. */
const types = code => {
  const from = code.indexOf('const TYPES = `'), to = code.indexOf('\n`', from)
  return from < 0 || to < 0 ? [] : code.slice(from, to).split('\n').map(l => l.trim()).filter(Boolean)
}
/** `a: 1, b: 2` as pairs, for saying which limit moved. */
const pairs = text => Object.fromEntries([...(text ?? '').matchAll(/(\w+): ([\d_.]+)/g)].map(m => [m[1], m[2]]))

function compare(ours, theirs) {
  const a = constants(ours), b = constants(theirs), said = []
  for (const name of ['LIMITS', 'AIMS', 'DRAWS', 'SHOP', 'EMOTE']) {
    const was = pairs(a[name]), is = pairs(b[name])
    for (const k of new Set([...Object.keys(was), ...Object.keys(is)])) if (was[k] !== is[k]) said.push(`${name}.${k}: ${was[k] ?? 'new'} -> ${is[k] ?? 'gone'}`)
  }
  for (const name of ['KINDS', 'EFFECTS', 'SHAPES', 'SOUNDS', 'FONTS', 'PROPS', 'PAD_KEYS']) if (a[name] !== b[name]) said.push(`${name} changed`)
  const was = new Set(types(ours)), is = new Set(types(theirs))
  for (const l of is) if (!was.has(l)) said.push(`plot.d.ts + ${l.slice(0, 220)}`)
  for (const l of was) if (!is.has(l)) said.push(`plot.d.ts - ${l.slice(0, 220)}`)
  return { from: a.GUIDE_DATE, to: b.GUIDE_DATE, news: b.NEWS?.slice(0, 1500), said }
}

const news = []
try {
  const r = await fetch(KIT, { cache: 'no-store', signal: AbortSignal.timeout(30_000) })
  if (!r.ok) throw new Error(`the kit answered ${r.status}`)
  const theirs = clean(await r.text()), ours = clean(readFileSync(at('afterparty.mjs'), 'utf8'))
  if (!theirs.includes('GUIDE_DATE')) throw new Error('what came back is not a kit')
  writeFileSync(at('.afterparty/kit-latest.mjs'), theirs)
  if (theirs !== ours && memory.told !== hash(theirs)) news.push({ kind: 'kit', ...compare(ours, theirs) })
  memory.told = theirs === ours ? '' : hash(theirs)

  // A takedown, a version changed by the team, or anything status says that is not the list of versions.
  const { stdout } = await promisify(execFile)(process.execPath, [fileURLToPath(at('afterparty.mjs')), 'status'], { cwd: fileURLToPath(root), timeout: 30_000 })
  const lines = stdout.split('\n').map(l => l.trim()).filter(Boolean)
  const matter = lines.filter(l => (/^v\d+ /.test(l) ? /^v\d+ (taken down|\w+, by the team)/.test(l) : !/^Plot \d+, .* is live\.$/.test(l)))
  // The same version may go from "live, by the team" to "old, by the team": that is not news.
  const key = l => (/^v\d+/.test(l) ? `${l.match(/^v\d+/)[0]} ${/taken down/.test(l) ? 'taken down' : 'by the team'}` : hash(l))
  const fresh = matter.filter(l => !memory.status.includes(key(l)))
  if (fresh.length) news.push({ kind: 'status', lines: fresh })
  memory.status = matter.map(key)
  memory.failed = 0
  if (show) console.log(`kit ${constants(ours).GUIDE_DATE}${theirs === ours ? ', the same as on the game' : ', the game has another one'}. ${lines[0] ?? ''}`)
} catch (e) {
  // One miss is the network. Three in a row is worth a word, once.
  memory.failed++
  if (memory.failed === 3) news.push({ kind: 'watch', lines: [`Three looks in a row failed: ${e.message}`] })
  if (show) console.log(`could not look: ${e.message}`)
}
writeFileSync(memoryFile, JSON.stringify(memory, null, 2))
for (const n of news) console.log(`KIT_WATCH_NEWS ${JSON.stringify(n)}`)
