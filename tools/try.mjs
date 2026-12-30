#!/usr/bin/env node
// An agent's own test copy of the whole plot, on its own port. The real plot.js is not touched: node tools/try.mjs mason | chip | ace
//   --check   only makes the copy and runs the kit's check on it, without a preview
// Run it again after a change in src/, files/ or plot.json. A preview that is already open reloads by itself.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createConnection } from 'node:net'
import { fileURLToPath } from 'node:url'
import { preview } from '../afterparty.mjs'
import { join } from './build-plot.mjs'

const PORTS = { ace: 4470, mason: 4450, chip: 4460 }, HOST = 'https://game.afterparty.world/'
const who = process.argv[2], port = PORTS[who]
if (!port) { console.error(`usage: node tools/try.mjs ${Object.keys(PORTS).join(' | ')} [--check]`); process.exit(1) }
const root = new URL('../', import.meta.url), out = new URL(`.afterparty/try/${who}/`, root)

mkdirSync(new URL('files/', out), { recursive: true })
const names = readdirSync(new URL('files/', root), { recursive: true }).map(f => f.replaceAll('\\', '/'))
for (const old of readdirSync(new URL('files/', out), { recursive: true })) if (!names.includes(old.replaceAll('\\', '/'))) rmSync(new URL(`files/${old.replaceAll('\\', '/')}`, out), { recursive: true, force: true })
for (const f of names) {
  const from = new URL(`files/${f}`, root), to = new URL(`files/${f}`, out)
  if (statSync(from).isDirectory()) { mkdirSync(to, { recursive: true }); continue }
  copyFileSync(from, to)
}
for (const f of ['afterparty.mjs', 'package.json', 'plot.json']) copyFileSync(new URL(f, root), new URL(f, out))
const code = join()
writeFileSync(new URL('plot.js', out), code)
console.log(`${who}: ${code.length.toLocaleString('en')} of 200,000 characters`)

if (process.argv.includes('--check')) {
  try { execFileSync(process.execPath, ['afterparty.mjs', 'check'], { cwd: fileURLToPath(out), stdio: 'inherit' }) } catch { process.exit(1) }
  process.exit(0)
}
const open = await new Promise(done => { const s = createConnection({ port, host: '127.0.0.1' }, () => { s.destroy(); done(true) }); s.on('error', () => done(false)) })
if (open) { console.log(`the preview on http://localhost:${port} has the new version`); process.exit(0) }
await preview({ dir: fileURLToPath(out), host: HOST, port })
