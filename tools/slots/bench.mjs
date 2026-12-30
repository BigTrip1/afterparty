#!/usr/bin/env node
// A test plot with only the slots in it, on the real engine: http://localhost:4440. It is built from slots.js and never touches the
// real plot. The same again one port higher with the game within reach, for screenshots. node tools/slots/bench.mjs [port]
import { copyFileSync, mkdirSync, readFileSync, watch, writeFileSync } from 'node:fs'
import { createServer, request } from 'node:http'
import { fileURLToPath } from 'node:url'
import { preview } from '../../afterparty.mjs'

const root = new URL('../../', import.meta.url), here = new URL('./', import.meta.url), PORT = Number(process.argv[2]) || 4440, out = new URL(`.afterparty/slots-bench${PORT === 4440 ? '' : `-${PORT}`}/`, root)
const HOST = 'https://game.afterparty.world/'

const build = () => {
  const source = readFileSync(new URL('slots.js', here), 'utf8')
  writeFileSync(new URL('plot.js', out), `export default function (plot) {
${source}
  plot.box({ at: [0, -0.02, 0], size: [23.9, 0.04, 23.9], color: '#1c1230' })
  plot.box({ at: [-8.3, 0, -3], size: [0.2, 4, 12], color: '#7a1f4e' })
  plot.lamp({ at: [-4, 3.4, -2], color: '#ffc0dd', reach: 12, strength: 2.4 })
  plot.model('files/slots-lobby.glb')
  const makeHud = () => (plot.hud ? plot.hud({ pixels: plot.me.tall ? [720, 1280] : [1280, 720], back: null }) : null)
  const slots = makeSlots(plot, (name, at, volume) => plot.sound(name, { at, volume }))
  let hud = makeHud(), tall = plot.me.tall, since = -9
  const bind = () => hud?.opened(on => { if (on) { since = plot.time; return } slots.leave(); plot.hold(false); plot.view(null) })
  bind()
  // One machine for each stool, from the first in the row.
  Object.entries(slots.MACHINES).forEach(([id, m], i) => {
  const z = -0.4 - i * 1.45, stool = plot.box({ at: [-5.85, 0, z], size: [0.7, 1.2, 0.7], opacity: 0 })
  plot.words(m.name, { at: [-7.4, 2.5, z], turn: [0, 90, 0], size: 0.2, color: m.look.neon, glow: 2 })
  stool.use('play ' + m.name, () => {
    if (!hud) return plot.say('Reload the page to play')
    plot.place([-5.85, 0.1, z]); plot.hold(true)
    // It ends in front of them and a little above, so the way there goes over their head. One view only: a second one starts from afar again.
    plot.view({ at: [-6.05, 2.02, z], look: [-7.1, 1.16, z], fov: 50, lock: true })
    slots.sit(id, [-7.1, 1.2, z])
    plot.after(0.85, () => hud.open())
  }, { reach: 1.3 })
  })
  plot.input(e => { if (e.hud && plot.time - since > 0.4) slots.press(e) })
  plot.every(0.5, () => { if (hud && !hud.on && plot.me.tall !== tall) { tall = plot.me.tall; hud = makeHud(); bind() } })
  plot.frame(() => { if (hud?.on && hud.ctx) { slots.draw(hud.ctx, hud.width, hud.height); hud.show() } })
}
`)
  writeFileSync(new URL('plot.json', out), JSON.stringify({ name: 'Slots bench', about: 'Test only.', draws: JSON.parse(readFileSync(new URL('draws.json', here), 'utf8')) }, null, 2))
  for (const f of ['slots-a.webp', 'slots-b.webp']) copyFileSync(new URL(`art/${f}`, here), new URL(`files/${f}`, out))
  copyFileSync(new URL('files/slots-lobby.glb', root), new URL('files/slots-lobby.glb', out))
}

mkdirSync(new URL('files/', out), { recursive: true })
build()
if (process.argv.includes('build')) process.exit(0)
let due = null
watch(fileURLToPath(here), { recursive: true }, (_, f) => { if (/slots\.js|draws\.json|\.webp$/.test(f ?? '')) { clearTimeout(due); due = setTimeout(() => { try { build(); console.log('built again') } catch (e) { console.log(e.message) } }, 150) } })
await preview({ dir: fileURLToPath(out), host: HOST, port: PORT })
createServer((q, r) => {
  if (q.url === '/rig-kit.js') { r.writeHead(200, { 'content-type': 'text/javascript', 'cache-control': 'no-store' }); r.end(readFileSync(new URL('.afterparty/rig-kit.js', root), 'utf8') + readFileSync(new URL('.afterparty/slots-kit.js', root), 'utf8')); return }
  const up = request({ host: '127.0.0.1', port: PORT, path: q.url, method: q.method, headers: { ...q.headers, host: `localhost:${PORT}`, 'accept-encoding': 'identity' } }, a => {
    if (!/assets\/preview-.*\.js/.test(q.url)) { r.writeHead(a.statusCode, a.headers); a.pipe(r); return }
    const parts = []; a.on('data', d => parts.push(d)); a.on('end', () => {
      const h = { ...a.headers }; delete h['content-length']; delete h['transfer-encoding']; h['cache-control'] = 'no-store'
      r.writeHead(a.statusCode, h); r.end(Buffer.concat(parts).toString().replace('e.goal=', 'window.__g=e;e.goal=').replace('views:()=>[', 'views:()=>window.__views||['))
    })
  })
  up.on('error', () => { try { r.writeHead(502).end() } catch {} })
  q.pipe(up)
}).listen(PORT + 1, '127.0.0.1', () => console.log(`screenshots on http://localhost:${PORT + 1}`))
