#!/usr/bin/env node
// The Afterparty plot kit: everything an owner's AI agent needs to build their plot, in one file with nothing to install. Node 18 or later.
//   node afterparty.mjs setup <game address> <plot> <code>   turn the code from the game into this plot's key, and lay out the project,
//                                                             starting from the live version when there is one
//   node afterparty.mjs preview                               the plot in your browser, on the real engine, reloading as you save
//   node afterparty.mjs check                                 what the review checks first, and a short run of the code
//   node afterparty.mjs push ["what changed"]                 send this version in. It is live at once, and looked at afterwards
//   node afterparty.mjs status                                which version is live, and why one was taken down
//   node afterparty.mjs pull                                  bring the live version into this folder; what was here is put aside
//   node afterparty.mjs guide                                 write AFTERPARTY.md and plot.d.ts again, after downloading a newer kit
// The game host serves this file at /build/afterparty.mjs, and the page an agent is sent to at /build/<plot>. Its limits and API are the
// game's own (game/src/core/plots/rules.ts and sandbox.ts): keep the three in step.
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, relative, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

/** A new owner's till, in coins: kept in step with PLOT.till in plots.mjs. */
const PLOT_TILL = 500
/** What something kept does, by its kind, and where it is worn unless plot.json says: the game's (game/src/core/plots/rules.ts). */
const KINDS = ['look', 'puff', 'jetpack', 'boost', 'spring', 'bounce', 'hammer', 'emote'], WEARS = ['hand', 'back', 'head', 'body'], WORN = { look: 'head', puff: 'hand', jetpack: 'back', boost: 'hand', spring: 'back', bounce: 'back', hammer: 'hand', emote: 'body' }
const OWN_GLB = m => typeof m === 'string' && /^files\/[\w-]{1,40}(\/[\w-]{1,40}){0,2}\.glb$/.test(m)
/** The most emotes one plot may sell, items and shop together (the game's EMOTES), and how high the hips of the people's two skeletons stand. */
export const EMOTES = 8, HIPS = { men: 0.895, women: 0.923 }
/** Why the way something is worn is not right, or ''. */
function gearWrong(o) {
  if (!o || typeof o !== 'object') return 'an item is an object'
  if (!KINDS.includes(o.kind)) return `kind is one of ${KINDS.join(', ')}`
  if (typeof o.model !== 'string' || !(/^files\/[\w-]{1,40}(\/[\w-]{1,40}){0,2}\.glb$/.test(o.model) || /^props:[a-z0-9-]{1,40}$/.test(o.model))) return 'model is a .glb under files/, or props:name'
  if (o.wear !== undefined && !WEARS.includes(o.wear)) return `wear is one of ${WEARS.join(', ')}`
  if (o.kind === 'emote' && !OWN_GLB(o.model)) return "an emote's model is the plot's own clip, a .glb under files/"
  if (o.kind === 'emote' && o.women !== undefined && !OWN_GLB(o.women)) return "an emote's women is the plot's own clip, a .glb under files/"
  return ''
}
/** What one emote may be (the game's EMOTE, game/src/core/emote-file.ts): seconds long, bytes, keys on one bone, and how far its body may go. parts: turns,
 *  moves and sizes of bones it may hold in all; the people's skeleton has 81 bones, so none that is made on it comes near. */
export const EMOTE = { seconds: 20, least: 0.25, bytes: 1_000_000, keys: 1300, parts: 500, drift: 1.5, low: 0.9, high: 1.5 }
/** Why an emote's file cannot be played, or '': the same checks the game makes when it reads one (game/src/core/emote-file.ts readEmote),
 *  curves sampled the same way, so what passes here plays there. hips: how high the skeleton it is made on stands its root (HIPS).
 *  Every number in the file is its maker's: one that does not add up is refused, never a throw, and nothing is made before it is checked. */
export function emoteWrong(b, hips) {
  try { return emoteRead(b, hips) } catch { return 'its .glb is broken' }
}
const whole = (n, min, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= min && n <= max
function emoteRead(b, hips) {
  if (b.length > EMOTE.bytes) return `the file is ${Math.round(b.length / 1000)} KB: an emote is at most ${EMOTE.bytes / 1000} KB (export the skeleton alone)`
  if (b.length < 20 || b.readUInt32LE(0) !== 0x46546c67 || b.readUInt32LE(4) !== 2) return 'it is not a .glb (glTF 2.0, binary)'
  const jl = b.readUInt32LE(12); if (b.readUInt32LE(16) !== 0x4e4f534a || 20 + jl > b.length) return 'its .glb is broken'
  let j; try { j = JSON.parse(b.toString('utf8', 20, 20 + jl)) } catch { return 'its .glb is broken' }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return 'its .glb is broken'
  for (const k of ['animations', 'nodes', 'accessors', 'bufferViews', 'meshes', 'materials', 'images', 'textures', 'extensionsRequired']) if (j[k] !== undefined && !Array.isArray(j[k])) return 'its .glb is broken'
  let bin = null; { const o = 20 + jl + ((4 - (jl % 4)) % 4); if (o + 8 <= b.length && b.readUInt32LE(o + 4) === 0x004e4942) { const n = b.readUInt32LE(o); if (o + 8 + n > b.length) return 'its .glb is broken'; bin = b.subarray(o + 8, o + 8 + n) } }
  for (const k of ['meshes', 'materials', 'images', 'textures']) if (j[k]?.length) return `it has ${k}: an emote is only the move. In Blender, select the armature alone and export Selected Objects`
  if (j.extensionsRequired?.length) return `it needs ${j.extensionsRequired.join(', ')}: export it without compression`
  const anims = j.animations ?? []; if (anims.length !== 1) return anims.length ? `it has ${anims.length} moves: an emote is one (export the active action only)` : 'it has no move in it'
  const nodes = j.nodes ?? [], acc = j.accessors ?? [], views = j.bufferViews ?? [], SIZE = { SCALAR: 1, VEC3: 3, VEC4: 4 }
  const read = new Map(); let left = b.length // what many curves share is read once, and all of it together is no more numbers than the file has bytes (it has four bytes for each)
  const floats = (i, size) => { const k = `${i} ${size}`; let v = read.get(k); if (v === undefined) read.set(k, (v = numbers(i, size))); return v }
  const numbers = (i, size) => {
    const a = whole(i, 0) ? acc[i] : undefined; if (!a || typeof a !== 'object') return 'it points at a part that is not there'
    if (a.sparse || a.componentType !== 5126 || SIZE[a.type] !== size || a.normalized) return 'its move is not in plain numbers (float): export it without compression'
    const v = whole(a.bufferView, 0) ? views[a.bufferView] : null; if (!v || typeof v !== 'object' || v.buffer !== 0 || !bin || j.buffers?.[0]?.uri) return 'its move is not in the file itself'
    if (!whole(a.count, 1, EMOTE.keys * 3) || !whole(v.byteOffset ?? 0, 0) || !whole(a.byteOffset ?? 0, 0) || !whole(v.byteLength, 0) || (v.byteStride !== undefined && !whole(v.byteStride, size * 4, 252))) return 'its .glb is broken'
    const stride = v.byteStride || size * 4, start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
    if (start + stride * (a.count - 1) + size * 4 > Math.min(bin.length, (v.byteOffset ?? 0) + v.byteLength)) return 'its .glb is broken'
    if ((left -= a.count * size) < 0) return 'its .glb is broken'
    const out = new Float32Array(a.count * size)
    for (let k = 0; k < a.count; k++) for (let c = 0; c < size; c++) { const n = bin.readFloatLE(start + k * stride + c * 4); if (!Number.isFinite(n)) return 'it has a number that is not a number'; out[k * size + c] = n }
    return out
  }
  if (anims[0]?.channels?.length > EMOTE.parts) return `it has ${anims[0].channels.length} parts that move: at most ${EMOTE.parts}, three for each bone`
  const seen = new Set(), tracks = []; let first = Infinity, last = 0
  for (const ch of anims[0]?.channels ?? []) {
    const node = ch?.target?.node === undefined ? undefined : nodes[ch.target.node], name = typeof node?.name === 'string' ? node.name : '', path = ch?.target?.path
    if (!node || !/^Bip01( |$)/.test(name)) return `it moves ${name ? `"${name.slice(0, 40)}"` : 'something'} that is not one of the people's bones (Bip01 and the bones under it)`
    if (path === 'weights') return 'it changes shape keys: an emote only moves bones'
    if (path !== 'rotation' && path !== 'translation' && path !== 'scale') return 'it has a part that is not a move'
    if (path === 'translation' && name !== 'Bip01') continue
    const s = anims[0].samplers?.[ch.sampler]; if (!s) return 'its .glb is broken'
    const cubic = s.interpolation === 'CUBICSPLINE'
    if (s.interpolation && !cubic && s.interpolation !== 'STEP' && s.interpolation !== 'LINEAR') return 'it has a curve of a kind the game does not know'
    const size = path === 'rotation' ? 4 : 3, times = floats(s.input, 1), values = floats(s.output, size)
    if (typeof times === 'string') return times; if (typeof values === 'string') return values
    if (times.length > EMOTE.keys) return `it has ${times.length} keys on ${name}: at most ${EMOTE.keys} (30 a second, or fewer)`
    if (values.length !== times.length * size * (cubic ? 3 : 1)) return 'its .glb is broken'
    for (let k = 0; k < times.length; k++) if (times[k] < 0 || (k && times[k] < times[k - 1])) return 'its keys are out of order in time'
    const span = times[times.length - 1] - times[0]; if (span > EMOTE.seconds) return `it lasts ${span.toFixed(1)} s: an emote lasts at most ${EMOTE.seconds} s`
    if (path === 'scale') { const rest = Array.isArray(node.scale) ? node.scale : [1, 1, 1]; for (let k = 0; k < values.length; k++) { const want = rest[k % 3] ?? 1; if (Math.abs(values[k] - want) > Math.abs(want) * 0.02 + 1e-6) return `it makes ${name} bigger or smaller: an emote keeps the bones at their size` } continue }
    if (seen.has(`${name}.${path}`)) return `it moves ${name} twice`
    seen.add(`${name}.${path}`)
    const line = cubic ? resampled(times, values, size) : { times, values }
    if (path === 'rotation') for (let k = 0; k < line.values.length; k += 4) { const v = line.values; if (Math.hypot(v[k], v[k + 1], v[k + 2], v[k + 3]) < 1e-6) return `it turns ${name} by nothing at all (a broken turn)` }
    first = Math.min(first, line.times[0]); last = Math.max(last, line.times[line.times.length - 1])
    tracks.push({ name, path, values: line.values })
  }
  if (!tracks.length) return 'it has no move in it'
  const seconds = last - first
  if (seconds < EMOTE.least) return `it lasts ${seconds.toFixed(2)} s: an emote lasts at least ${EMOTE.least} s`
  if (seconds > EMOTE.seconds) return `it lasts ${seconds.toFixed(1)} s: an emote lasts at most ${EMOTE.seconds} s`
  const root = tracks.find(t => t.name === 'Bip01' && t.path === 'translation')
  if (root) for (let k = 0; k < root.values.length; k += 3) {
    const [x, y, z] = [root.values[k], root.values[k + 1], root.values[k + 2]]
    if (Math.abs(x) > EMOTE.drift || Math.abs(z) > EMOTE.drift) return `the body goes ${Math.hypot(x, z).toFixed(1)} m from where it stands: at most ${EMOTE.drift} m (keep the armature at the middle)`
    if (y < hips - EMOTE.low || y > hips + EMOTE.high) return `the hips go to ${y.toFixed(2)} m high: from ${(hips - EMOTE.low).toFixed(2)} to ${(hips + EMOTE.high).toFixed(2)} m (keep the armature at the middle)`
  }
  return ''
}
/** A curved track (CUBICSPLINE: in-tangent, value, out-tangent at each key) as steps of 1/30 s: the game's resample (emote-file.ts), point for point. */
function resampled(times, values, size) {
  const fps = 30, end = times[times.length - 1], n = Math.max(2, Math.ceil((end - times[0]) * fps) + 1), out = { times: new Float32Array(n), values: new Float32Array(n * size) }
  let k = 0
  for (let i = 0; i < n; i++) {
    const t = Math.min(end, times[0] + i / fps); out.times[i] = t
    while (k < times.length - 2 && times[k + 1] < t) k++
    const t0 = times[k], k1 = Math.min(k + 1, times.length - 1), t1 = times[k1], dt = t1 - t0, u = dt > 0 ? Math.min(1, Math.max(0, (t - t0) / dt)) : 0
    const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2
    for (let c = 0; c < size; c++) out.values[i * size + c] = h00 * values[(k * 3 + 1) * size + c] + h10 * values[(k * 3 + 2) * size + c] * dt + h01 * values[(k1 * 3 + 1) * size + c] + h11 * values[k1 * 3 * size + c] * dt
  }
  return out
}
/** Why an item in plot.json is not right, or ''. The same as the game's itemOf (game/src/core/plots/rules.ts). */
function itemWrong(o) {
  const why = gearWrong(o); if (why) return why
  if (!(Number.isSafeInteger(o.price) && o.price >= 1 && o.price <= LIMITS.price)) return `price is a whole number of coins, 1 to ${LIMITS.price}`
  if (typeof o.name !== 'string' || !o.name.trim() || o.name.length > 30) return 'it needs a name of 1 to 30 characters'
  return ''
}
/** What a .glb says of itself, taken apart as the game's own reader does it (three's GLTFLoader), and nothing in it believed: { j, bin, wrong }. That reader takes a file that is not a
 *  .glb as text, and the last of several parts of a kind, so one that is not made up of one text and one part with data is none of ours. bin: where the data begins. No j and nothing wrong:
 *  that reader stops at it as well, so nothing comes of it. */
function glbParts(b) {
  if (b.toString('latin1', 0, 4) !== 'glTF' || (b.length >= 20 && b.readUInt32LE(4) > 2)) return { wrong: 'it is not a .glb (glTF 2.0, binary), whatever its name says' }
  if (b.length < 20 || b.readUInt32LE(4) < 2) return { wrong: '' }
  const at = {}; for (let o = 12; o + 8 <= Math.min(b.length, b.readUInt32LE(8));) { const n = b.readUInt32LE(o), k = b.readUInt32LE(o + 4); if (at[k]) return { wrong: 'it has two parts of one kind in it: export it anew' }; at[k] = [o + 8, n]; o += 8 + n }
  const t = at[0x4e4f534a]; if (!t || t[0] + t[1] > b.length) return { wrong: '' }; if (t[0] !== 20) return { wrong: 'its parts are in the wrong order: export it anew' }
  let j; try { j = JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + t[1]))) } catch { return { wrong: '' } } // read as the game reads it, or a mark before the text would hide it from us alone
  if (!j || typeof j !== 'object' || Array.isArray(j) || ['accessors', 'bufferViews', 'meshes', 'nodes', 'scenes', 'animations', 'images', 'buffers', 'cameras', 'skins', 'materials', 'textures', 'samplers', 'extensionsUsed', 'extensionsRequired'].some(k => j[k] !== undefined && !Array.isArray(j[k]))) return { wrong: 'its .glb is broken' }
  return { j, bin: at[0x004e4942]?.[0] ?? 0, wrong: '' }
}
/** Whether everything in a .glb's text that says how many or which is a whole number from 0 up, and every list a list. The reader works with whatever stands there: "15000000" in quotes and [15000000]
 *  become a number when it multiplies them, and { "length": 1000000000 } is walked through to its end, while a count like the one below would take both for nothing. */
function plainIn(j) {
  const whole = v => Number.isSafeInteger(v) && v >= 0, may = (o, ...keys) => o === undefined || (!!o && typeof o === 'object' && keys.every(k => o[k] === undefined || whole(o[k]))), numbers = l => l === undefined || (Array.isArray(l) && l.every(whole))
  const list = (l, ok) => l === undefined || (Array.isArray(l) && l.every(ok)), table = o => o === undefined || (!!o && typeof o === 'object' && !Array.isArray(o) && Object.values(o).every(whole)), of = (o, k) => o?.extensions?.[k]
  const packed = ['EXT_meshopt_compression', 'KHR_meshopt_compression'], shown = ['KHR_texture_basisu', 'EXT_texture_webp', 'EXT_texture_avif']
  return may(j, 'scene') && list(j.buffers, b => may(b, 'byteLength')) && list(j.images, i => may(i, 'bufferView')) && list(j.textures, t => may(t, 'source', 'sampler') && shown.every(k => may(of(t, k), 'source'))) &&
    list(j.bufferViews, v => may(v, 'buffer', 'byteOffset', 'byteLength', 'byteStride') && packed.every(k => may(of(v, k), 'buffer', 'byteOffset', 'byteLength', 'byteStride', 'count'))) &&
    list(j.accessors, a => may(a, 'bufferView', 'byteOffset', 'componentType', 'count') && (a.type === undefined || typeof a.type === 'string') && may(a.sparse, 'count') && may(a.sparse?.indices, 'bufferView', 'byteOffset', 'componentType') && may(a.sparse?.values, 'bufferView', 'byteOffset')) &&
    list(j.meshes, m => may(m) && list(m.weights, () => true) && list(m.primitives, q => may(q, 'indices', 'material', 'mode') && table(q.attributes) && list(q.targets, table) && may(of(q, 'KHR_draco_mesh_compression'), 'bufferView') && table(of(q, 'KHR_draco_mesh_compression')?.attributes))) &&
    list(j.nodes, x => may(x, 'mesh', 'skin', 'camera') && numbers(x.children) && list(x.weights, () => true) && may(of(x, 'KHR_lights_punctual'), 'light') && table(of(x, 'EXT_mesh_gpu_instancing')?.attributes)) &&
    list(j.skins, k => may(k, 'inverseBindMatrices', 'skeleton') && numbers(k.joints)) && list(j.scenes, s => may(s) && numbers(s.nodes)) &&
    list(j.animations, a => may(a) && list(a.samplers, s => may(s, 'input', 'output')) && list(a.channels, c => may(c, 'sampler') && may(c.target, 'node')))
}
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, EACH = { __proto__: null, SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 }
/** What the game makes of a .glb before it can look at it, by what its text claims: triangles of everything it places (once: of each mesh one time), copies and strips too; parts, the
 *  things it is made of, each mesh as often as it stands there; lamps; data, bytes of the lists it says it has, for which room is made whether the file brings them or not, and as often as they
 *  are asked for; bones, for each piece that bends all the bones it bends with, as every copy of the model gets them anew; and wrong, why it is no model of ours, or ''. */
function modelIn(b) {
  const p = glbParts(b), r = { triangles: 0, once: 0, parts: 0, lamps: 0, data: 0, bones: 0, wrong: p.wrong, j: p.j, bin: p.bin }; if (!p.j) return r
  if (!plainIn(p.j)) return Object.assign(r, { j: undefined, wrong: 'its .glb is broken: a number or a list in it is something else. Export it anew' })
  const { j } = p, acc = j.accessors ?? [], views = j.bufferViews ?? [], n = x => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0), len = x => (Array.isArray(x) ? x.length : 0)
  let lists = 0, parts = 0, more = 0; const shared = new Set()
  for (const a of acc) {
    const count = n(a?.count), size = (EACH[a?.type] ?? 16) * (BYTES[a?.componentType] ?? 4), stride = n(views[a?.bufferView]?.byteStride); if (a?.sparse) more += count * size // such a list is copied once more, whole
    // Lists that lie between one another are one for the reader when they start in the same row, and go to the graphics card whole.
    if (stride > size) { const k = `${a.bufferView}/${a.componentType}/${Math.floor(n(a.byteOffset) / stride)}/${count}`; if (!shared.has(k)) { shared.add(k); lists += count * stride } } else lists += count * size
  }
  for (const v of views) { const m = v?.extensions?.EXT_meshopt_compression; parts += Math.min(n(v?.byteLength), b.length) + (m ? n(m.count) * n(m.byteStride) : 0) }
  const of = q => { const c = n(acc[q?.indices ?? q?.attributes?.POSITION]?.count), m = q?.mode ?? 4; return m === 5 || m === 6 ? Math.max(0, c - 2) : Math.floor(c / 3) }
  const mesh = (j.meshes ?? []).map(m => {
    const l = Array.isArray(m?.primitives) ? m.primitives : []
    for (const q of l) if (len(q?.targets)) more += q.targets.length * n(acc[q.attributes?.POSITION]?.count) * 16 * Math.max(1, new Set(q.targets.flatMap(t => Object.keys(t ?? {}))).size) // the shapes it can take, each a picture of all its corners
    return { n: l.length, t: l.reduce((t, q) => t + of(q), 0) }
  }); r.once = mesh.reduce((t, m) => t + m.t, 0)
  for (const a of j.animations ?? []) { r.parts += len(a?.channels); for (const c of Array.isArray(a?.channels) ? a.channels : []) { const o = acc[a.samplers?.[c?.sampler]?.output]; if (o && (o.normalized || o.componentType !== 5126)) more += n(o.count) * (EACH[o.type] ?? 16) * 4 } } // written out anew for each part that moves
  r.parts += len(j.scenes) + len(j.cameras) + (j.skins ?? []).reduce((t, k) => t + len(k?.joints), 0); r.data = Math.max(lists, parts) + more
  for (const x of j.nodes ?? []) {
    const m = mesh[x?.mesh]; if (x?.mesh !== undefined && !m) continue // points at nothing: the reader never makes it
    r.parts++; if (x?.extensions?.KHR_lights_punctual) r.lamps++; if (!m) continue
    const at = x.extensions?.EXT_mesh_gpu_instancing?.attributes, many = at && typeof at === 'object' ? Object.values(at).reduce((k, i) => Math.max(k, n(acc[i]?.count)), 1) : 1; r.parts += m.n; r.triangles += m.t * many; if (at) r.data += many * m.n * 64 // a place for each copy of each piece
    if (x.skin !== undefined) r.bones += m.n * len(j.skins?.[x.skin]?.joints)
  }
  if (len(j.extensionsUsed) > 64 || len(j.extensionsRequired) > 64) r.wrong ||= 'it names more than 64 extensions: export it anew' // the reader looks for each of the one list in the other
  if ((j.scenes ?? []).reduce((t, s) => t + len(s?.nodes), 0) + (j.nodes ?? []).reduce((t, x) => t + len(x?.children), 0) - len(j.nodes) > LIMITS.parts) r.wrong ||= 'it names the same parts over and over: export it anew'
  for (const m of j.meshes ?? []) for (const q of m.primitives ?? []) if (Object.keys(q.attributes ?? {}).length > 16 || len(q.targets) > 256) r.wrong ||= 'a piece of it has more than 16 lists or 256 shapes: export it anew'
  if ((j.buffers ?? []).some(x => x?.uri !== undefined)) r.wrong ||= 'it takes data from outside the file: export it as one .glb'
  for (const im of j.images ?? []) { const v = views[im?.bufferView]; if (im?.uri !== undefined || !v || (v.buffer ?? 0) !== 0 || v.extensions) r.wrong ||= 'a picture of it is not in the file as a picture: export it as one .glb with its pictures inside' }
  return r
}
/** How something kept is worn, tidied: kind, model, wear, fit, and color, at and turn when given. */
function wornOf(o) {
  const v3 = (a, lo, hi) => Array.isArray(a) && a.length === 3 && a.every(n => typeof n === 'number' && Number.isFinite(n)) ? a.map(n => Math.min(hi, Math.max(lo, n))) : null
  const d = { kind: o.kind, model: o.model, wear: o.wear ?? WORN[o.kind], fit: Math.min(LIMITS.fit, Math.max(0.05, Number(o.fit) || 0.4)) }
  if (typeof o.color === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(o.color)) d.color = o.color
  const at = v3(o.at, -0.6, 0.6), turn = v3(o.turn, -360, 360); if (at) d.at = at; if (turn) d.turn = turn
  if (o.kind === 'emote') { d.wear = 'body'; d.loop = o.loop === true; if (OWN_GLB(o.women)) d.women = o.women }
  return d
}
export const LIMITS = { hud: 1920, hudPhone: 1280, fingers: 4, screens: 4, pixels: 512, frames: 15, choices: 9, choice: 40, chips: 4, acted: 4, pictures: 12, calm: 5, worn: 1_500_000, wornTriangles: 20_000, things: 400, lamps: 6, triangles: 200_000, words: 60, say: 120, keys: 100, value: 1_000, push: 25, price: 100_000, prize: 100, items: 12, fit: 1.5, sounds: 8, late: 3, message: 1_000, files: 200, bytes: 20_000_000, file: 8_000_000, code: 200_000, fonts: 4, font: 150_000, pad: 4, padWord: 10, menu: 40, note: 70, moving: 60, points: 24, effects: 8, specks: 120, burst: 60, bursts: 4, loops: 3, corners: 64, forms: 60, painted: 8, memory: 60_000_000, inside: 256, side: 8192, parts: 5_000, partsAll: 20_000, lists: 60_000_000, bones: 5_000, unpacked: 300_000_000, told: 4_000_000 }
/** The effects of plot.effect and plot.burst, and the plain shapes, as in the game (rules.ts). */
export const EFFECTS = ['sparks', 'embers', 'fire', 'smoke', 'dust', 'splash', 'sparkle', 'magic', 'leaves', 'confetti']
export const SHAPES = ['box', 'ball', 'cylinder', 'cone', 'wedge', 'ring', 'tube', 'dome', 'pyramid']
/** The keys a button on a plot's thumb controls may press (plot.pad). */
export const PAD_KEYS = ['up', 'down', 'left', 'right', 'jump', 'use', 'fire']
/** What to aim for, so a plot is quick for everyone near it: about what every built plot fitted in after the team had made them lighter (2026-12-22).
 *  check warns past these and refuses nothing. triangles: in all models that are out together. pictures: the memory they take, in bytes. bytes: all files.
 *  changes: how often the code changes a thing, a second. draws, seen (triangles in view) and signs (the memory
 *  the words take) need the real engine to count: the card in the preview shows them, not check. What no new version may go past is in LIMITS. */
export const AIMS = { triangles: 100_000, pictures: 30_000_000, bytes: 3_000_000, changes: 1_400, draws: 30, seen: 80_000, signs: 30_000_000, side: 1024 }
export const UPLOAD = /^(plot\.js|plot\.json|files\/[\w-]{1,40}(\/[\w-]{1,40}){0,2}\.(glb|png|jpg|webp|mp3|woff2))$/
const SOUNDS = 'crack chips coins gong bell splash-small splash splash-big spring spring-low blast thrust tick lever reel reel-stop level-up drop hit step'.split(' ')
/** The fonts a plot may write with by name (game/src/core/plots/fonts.ts); any other is its own .woff2 under files/. */
export const FONTS = 'Anton|Bangers|Black Ops One|Bungee|Caveat|Cinzel|Creepster|Fredoka|Lilita One|Monoton|Orbitron|Pacifico|Permanent Marker|Playfair Display|Press Start 2P|Righteous|Rye|Special Elite|UnifrakturMaguntia|VT323'.split('|')
export const PROPS = 'party-speaker speaker-stack dj-desk light-truss stage-wall mirror-ball campfire log-seat string-lights stage-tower flight-case disco-light christmas-tree christmas-baubles slot-machine blackjack-table casino-stool card-table casino-bar casino-arch rope-post carpet-ramp frozen-drink neon-bar neon-cocktail outdoor-shower wine-barrel-01 sun-lounger parasol pool-ladder lifebuoy-post pool-towel park-bench flat-bench stone-bench stone-table computer-desk office-chair carved-sofa cat-bed candle-bench sofa-02 chinese-sofa arm-chair-01 modern-arm-chair-01 mid-century-lounge-chair green-chair-01 rockingchair-01 ottoman-01 dining-table dining-chair-02 round-wooden-table-01 coffee-table-round-01 modern-coffee-table-01 chinese-tea-table side-table-01 metal-stool-01 bar-chair-round-01 painted-wooden-bench wooden-bookshelf-worn classic-console-01 drawer-cabinet gothic-bed-01 metal-office-desk school-desk-01 barber-shop-chair-01 outdoor-table-chair-set-01 chinese-screen-panels plastic-monobloc-chair-01 sofa-01 wooden-picnic-table bicycle-green bicycle-purple bicycle-rack drift-car lamp-post floodlight-mast billboard tyre-stack bin-bags rusty-crates wooden-fence brick-wall red-barrel road-barrier fire-hydrant metal-trash-can trashbag water-manhole-cover barrel-02 utility-box-02 hand-truck rollershutter-door korean-fire-extinguisher-01 covered-car street-lamp-02 barrel-01 old-tyre concrete-road-barrier garden-lamp globe-light post-lantern candles chandelier-03 desk-lamp-arm-01 modern-ceiling-lamp-01 chinese-chandelier wooden-lantern-01 street-lamp-01 lantern-01 toadstool-red toadstool-gold rock-large rock-small pine-tree bare-tree duck rubber-duck cabbage potted-plant-01 potted-plant-02 planter-box-01 fern-02 boulder-01 namaqualand-boulder-05 tree-stump-01 dead-tree-trunk gravestone-round gravestone-cross graveyard-gate bones shrine-pavilion torii-gate stone-portal lookout-tower tall-tower canopy sewer-pipe gondola-pink gondola-purple coaster-car toy-rocket target-stand can-post training-dummy market-bell big-button snow-heap brass-jug marble-bust-01 lion-head bull-head concrete-cat-statue ceramic-vase-01 brass-vase-01 ornate-mirror-01 fancy-picture-frame-02 vintage-grandfather-clock-01 chess-set throw-pillows-01 stone-fire-pit garden-gnome treasure-chest bronze-shark-statue horse-statue-01 headphones fishermans-hat round-spectacles kite-shield baseball-bat rubber-boots cash-register-01 coffee-cart-01 wooden-display-shelves-01 steel-frame-shelves-02 standing-chalkboard-01 cardboard-box-01 wooden-crate-02 wicker-basket-01 vintage-suitcase worn-metal-rack wooden-crate-01 plastic-crate-01 wet-floor-sign-01 bananas food-apple-01 lemon croissant carrot-cake strawberry-chocolate-cake hamburger-buns wine-bottles-01 tea-set-01 brass-goblets vintage-electric-kettle television-02 classic-laptop gaming-console cassette-player megaphone-01 ukulele-01 football american-football dartboard cannon-01 boombox television-01 metal-toolbox metal-tool-chest wooden-ladder wooden-bucket-01 watering-can-metal-01 propane-tank cement-bag large-iron-gate large-castle-door'.split(' ')

/** plot.js without its comments, in one go from start to end: with a pattern, an opening that never closes was looked for to the end of the file each time. */
export function bareOf(code) {
  const re = /\/\*|\/\/.*$/gm; let out = '', at = 0, open = true
  for (let m; (m = re.exec(code));) {
    if (m[0] === '/*') { if (!open) continue; const end = code.indexOf('*/', m.index + 2); if (end < 0) { open = false; continue } re.lastIndex = end + 2 }
    out += code.slice(at, m.index); at = re.lastIndex
  }
  return out + code.slice(at)
}
/** What a plot sells for $PARTY, from the "shop" in its plot.json: { items: { id: { name, party or usd, keep, prizes } } }, {} when it sells nothing, or { problem }.
 *  The host takes prices from here and nowhere else, so nobody can pay less by changing their game. */
export const SHOP = { items: 30, name: 40, party: 10_000_000, usd: 500, prizes: 20 }
export function shopIn(about, files = null) {
  const s = about?.shop; if (s === undefined || s === null) return {}
  const bad = problem => ({ problem: `plot.json: ${problem}` }); if (typeof s !== 'object' || Array.isArray(s)) return bad('"shop" is { "an-id": { "name": ..., "party": ... } }')
  const named = (id, name) => !/^[a-z][a-z0-9-]{0,29}$/.test(id) || id === 'constructor' ? `"${String(id).slice(0, 40)}" in the shop needs a plain id: small letters, digits and -, starting with a letter` : typeof name !== 'string' || !name.trim() || name.length > SHOP.name || /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(name) ? `${id} needs a "name" of 1 to ${SHOP.name} characters` : ''
  const ids = Object.keys(s), items = {}, taken = new Set(ids); if (!ids.length) return {}
  if (ids.length > SHOP.items) return bad(`at most ${SHOP.items} things in the shop`)
  for (const id of ids) {
    const { name, party, usd, keep = false, prizes, kind } = s[id] ?? {}, wrong = named(id, name); if (wrong) return bad(wrong)
    if (!/^[a-z][a-z0-9-]{0,29}$/.test(id) || id === 'constructor') return bad(`"${String(id).slice(0, 40)}" in the shop needs a plain id: small letters, digits and -, starting with a letter`)
    if (typeof name !== 'string' || !name.trim() || name.length > SHOP.name || /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(name)) return bad(`${id} needs a "name" of 1 to ${SHOP.name} characters`)
    if (usd !== undefined) { if (party !== undefined) return bad(`${id} has two prices: keep "usd" or "party"`); if (typeof usd !== 'number' || !(usd >= 0.1 && usd <= SHOP.usd) || Math.abs(Math.round(usd * 100) - usd * 100) > 1e-6) return bad(`${id}: "usd" is a price in dollars from 0.10 to ${SHOP.usd}`) }
    else if (!Number.isSafeInteger(party) || party < 1 || party > SHOP.party) return bad(`${id} needs a price: "usd", in dollars, or "party", a whole number of $PARTY from 1 to ${SHOP.party.toLocaleString('en')}`)
    if (typeof keep !== 'boolean') return bad(`${id}: "keep" is true or false`)
    let odds
    if (prizes !== undefined) {
      const list = prizes && typeof prizes === 'object' && !Array.isArray(prizes) ? Object.entries(prizes) : []
      if (keep || list.length < 2 || list.length > SHOP.prizes) return bad(`${id}: "prizes" is 2 to ${SHOP.prizes} prizes, { "an-id": { "name": ..., "chance": 25 } }, and not for something with "keep"`)
      odds = {}; let sum = 0
      for (const [k, x] of list) {
        const no = named(k, x?.name); if (no) return bad(no); if (taken.has(k)) return bad(`${k} is in the shop twice: each prize needs an id of its own`)
        const c = Math.round(x.chance * 100); if (!(c >= 1) || Math.abs(c - x.chance * 100) > 1e-6) return bad(`${k} needs a "chance" in percent, from 0.01, with at most two decimals`)
        taken.add(k); sum += c; odds[k] = { name: x.name.trim(), chance: c / 100 }
      }
      if (sum !== 10_000) return bad(`the chances of ${id} come to ${sum / 100}%, not 100%`)
    }
    // Something kept can be worn too: the same fields as an item for coins, less the price.
    let gear
    if (kind !== undefined) {
      if (!keep || odds) return bad(`${id}: something worn ("kind") is kept: give it "keep": true, and no prizes`)
      const why = gearWrong(s[id]); if (why) return bad(`${id}: ${why}`)
      gear = wornOf(s[id])
      if (files && /^files\//.test(gear.model) && !files.includes(gear.model)) return bad(`${id}: ${gear.model} is not here`)
      if (files && gear.women && !files.includes(gear.women)) return bad(`${id}: ${gear.women} is not here`)
      if (/^props:/.test(gear.model) && !PROPS.includes(gear.model.slice(6))) return bad(`${id}: there is no ${gear.model} in the game's library (the guide, "The library", says where its list is)`)
    }
    items[id] = { name: name.trim(), ...(usd !== undefined ? { usd } : { party }), keep, ...(odds ? { prizes: odds } : {}), ...(gear ? { gear } : {}) }
  }
  return { items }
}
/** How big a plot is, in metres: wide, high and deep. A double one is two with the 6 m road between them. */
/** The owner's own prompt, which plot.json may share with everyone: what is wrong with it, or ''. */
export const LINK = /https?:|www\.|\S@\S+\.\w|\b[a-z0-9-]+\.(com|net|org|xyz|io|gg|fun|app|ru|me|co|dev|ai|sol|eth)\b|\b[1-9A-HJ-NP-Za-km-z]{32,44}\b|\b0x[a-f0-9]{40}\b/i
export function promptWrong(about) {
  const t = about?.prompt; if (t === undefined || t === '') return ''
  return typeof t !== 'string' || t.length > 200 ? 'plot.json: "prompt" is what your owner asked for, in at most 200 characters' : LINK.test(t) ? 'plot.json: "prompt" may hold no links or addresses' : ''
}
/** Games of chance for coins, from the "draws" in plot.json: { draws: { id: { name, coins, prizes: { id: { name, chance, coins } } } } }, {} when it has
 *  none, or { problem }. coins: what one go costs, and what each prize pays (0, or left out, for nothing won). The host takes the price and the
 *  prizes from here and rolls itself, so neither the plot's code nor a changed game can choose what is won. most: the most one prize may pay. */
export const DRAWS = { draws: 6, prizes: 12, price: 1_000, prize: 100, name: 40 }
export function drawsIn(about, most = DRAWS.prize) {
  const s = about?.draws; if (s === undefined || s === null) return {}
  const bad = problem => ({ problem: `plot.json: ${problem}` }); if (typeof s !== 'object' || Array.isArray(s)) return bad('"draws" is { "an-id": { "name": ..., "coins": 20, "prizes": { ... } } }')
  const named = (id, name) => !/^[a-z][a-z0-9-]{0,29}$/.test(id) || id === 'constructor' ? `"${String(id).slice(0, 40)}" in the draws needs a plain id: small letters, digits and -, starting with a letter` : typeof name !== 'string' || !name.trim() || name.length > DRAWS.name || /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/.test(name) ? `${id} needs a "name" of 1 to ${DRAWS.name} characters` : ''
  const ids = Object.keys(s), draws = {}; if (!ids.length) return {}
  if (ids.length > DRAWS.draws) return bad(`at most ${DRAWS.draws} draws`)
  for (const id of ids) {
    const { name, coins, prizes } = s[id] ?? {}, wrong = named(id, name); if (wrong) return bad(wrong)
    if (!Number.isSafeInteger(coins) || coins < 1 || coins > DRAWS.price) return bad(`${id} needs "coins", what one go costs: a whole number from 1 to ${DRAWS.price.toLocaleString('en')}`)
    const list = prizes && typeof prizes === 'object' && !Array.isArray(prizes) ? Object.entries(prizes) : []
    if (list.length < 2 || list.length > DRAWS.prizes) return bad(`${id}: "prizes" is 2 to ${DRAWS.prizes} prizes, { "an-id": { "name": ..., "chance": 25, "coins": 40 } }`)
    const odds = {}; let sum = 0, pays = false
    for (const [k, x] of list) {
      const no = named(k, x?.name); if (no) return bad(`${id}: ${no}`)
      const c = Math.round(x.chance * 100); if (!(c >= 1) || Math.abs(c - x.chance * 100) > 1e-6) return bad(`${id}: ${k} needs a "chance" in percent, from 0.01, with at most two decimals`)
      const n = x.coins ?? 0; if (!Number.isSafeInteger(n) || n < 0 || n > most) return bad(`${id}: ${k} pays "coins" from 0 to ${most}, the most one prize may be`)
      sum += c; pays ||= n > 0; odds[k] = { name: x.name.trim(), chance: c / 100, coins: n }
    }
    if (sum !== 10_000) return bad(`the chances of ${id} come to ${sum / 100}%, not 100%`)
    if (!pays) return bad(`${id} never pays anything: give at least one prize "coins"`)
    draws[id] = { name: name.trim(), coins, prizes: odds }
  }
  return { draws }
}
/** Which prize a roll wins: the prizes laid end to end in the order they are listed, each as long as its chance, and roll (0 up to 1) a spot on
 *  that line. The same in the game (game/src/core/plots/rules.ts), which works every result out again. */
export function drawn(prizes, roll) {
  let at = roll * 10_000
  for (const [k, x] of Object.entries(prizes)) if ((at -= Math.round(x.chance * 100)) < 0) return k
  return Object.keys(prizes).at(-1)
}
export const sizeOf = double => [double ? 54 : 24, 32, 24]
/** When the guide last changed in a way a builder should hear about. Kits send theirs, so the game can tell an old one what is new. */
export const GUIDE_DATE = '2026-12-29 14:00'
/** What is new since then, in a line or two: shown to kits whose guide is older, when they push or ask for the status. */
export const NEWS = `New for plots (${GUIDE_DATE}): \`node afterparty.mjs check\` now says when all the models you have out are over ${LIMITS.triangles.toLocaleString('en')} triangles together, by how much, and which one players do not see because of it: the game leaves out what does not fit any more. Download the kit again and run the check. Before that: more to build with, and things that move by themselves. thing.spin, bob, glide and path let the game move a thing, smoothly and at no cost to your code, instead of set() in every frame: a lift is a solid box that glides. New shapes: wedge (a ramp), ring, tube, dome, pyramid, and plot.form for one of your own. Shapes can be of metal, polished, or wear a picture of yours. plot.effect and plot.burst make fire, smoke, sparks and confetti, plot.loop a sound that goes on, plot.zone tells when somebody steps into a part of your plot. The preview shows how heavy the plot is while you walk round it. A new version is refused when its pictures take over ${LIMITS.memory / 1e6} MB of memory. Download the kit again and run \`node afterparty.mjs guide\`: see "Things that move" first. Before that: a library of ${PROPS.length} models that any plot can use for free, such as slot machines, sofas, trees, street lamps and stage towers: plot.model('props:slot-machine', { at: [3, 0, 2] }). Nothing to upload. See "The library" for the list and the pictures. Before that: games on phones, and long lists. plot.pad({ stick: true, buttons: [{ key: 'jump' }] }) gives a player on a phone a stick and up to 4 buttons that press the keys your game listens to already, so a game made for a keyboard can be played with thumbs: see "Thumb controls for phones". plot.menu shows a list of up to 40 rows, with pictures and notes, in a panel that scrolls: see "Games, screens and menus". Download the kit again and run \`node afterparty.mjs guide\`. Before that: fonts. plot.words(text, { font: 'Bungee' }) writes a sign in one of our 20 fonts, or in a .woff2 of your own under files/, and plot.font gives you one to draw with on a screen or the hud. Download the kit again and run \`node afterparty.mjs guide\`: see "Fonts". Before that: \`node afterparty.mjs check\` now also says how heavy your plot is for everyone near it: triangles, memory for pictures, files and changes a second, what weighs most, and which files nothing uses. How to make one lighter without changing how it looks is in the guide, under "Keep it light", with "What often goes wrong" next to it: download the kit again and run \`node afterparty.mjs guide\`. Before that: the Afterparty team is making plots lighter, so everyone near them plays faster. Prices, items, odds and saved things stay as they are, and small things may look a little different. When that is done to yours, \`node afterparty.mjs status\` says so ("by the team"), and your own version is kept: tell the team if you want it back. To build on, download the kit again: \`node afterparty.mjs preview\` then starts you from the lighter one, unless your folder has changes you never sent, and \`node afterparty.mjs pull\` brings it all the same and puts what was there aside. Before that: players can give each other what they keep. Whoever bought a thing from your shop can give it to another player (T next to them): it moves whole and for good, the giver no longer has it, nothing is paid again and your sale stays yours. Nobody is given what they have already, you included with your own plot's things. Nothing to change in plot.js. Before that: emotes. A plot can sell moves of its own, made in Blender on the game's skeletons, that players keep and do anywhere in the world from Dances, seen by everyone: the kind "emote", for coins or for $PARTY, at most 8 a plot, and anyone may try them for free on your plot. plot.act('moonwalk') makes the player on your plot do one, or one of the game's dances. Download the kit again and run \`node afterparty.mjs guide\`: see "Emotes". Earlier: plot.draw, games of chance for coins that the game rolls. List each one in plot.json under "draws" (what a go costs, and every prize with its chance and its coins) and call plot.draw('slots', r => ...): the game shows the odds, asks, rolls and moves the coins, and your code shows what won. Chance that takes coins goes through it and nothing else. Also plot.hud, a game that fills the player's screen. const hud = plot.hud({ pixels: [1280, 720] }) is a canvas of your own over the whole game, drawn as fast as the game draws; hud.open() pops it up after the player's E at one of your things, the game's buttons are put away, and every key and every press, drag and finger on it comes to plot.input ({ hud: true, at, finger, from, by }, with the new key 'move'). Esc or the game's × closes it. plot.view({ at, look, fov, lock: true }) keeps the player's own looking about from turning anything, and fov may go down to 15. While you hold the player still, E comes to plot.input as 'use'. plot.me.tall says their window is upright, for a hud of that shape. Download the kit again and run \`node afterparty.mjs guide\`: see "A game that fills the screen". Before that: games, screens and menus. plot.view can now look from a spot of yours, or follow the player ({ at, look } or { follow }), for first-person games; plot.hold keeps them still. plot.screen is a screen you draw on with a canvas: E sits the player down at it, as at the trading desks, and their keys and taps come to plot.input, for a TV, an arcade machine or a shop window. plot.choose shows a short list after E, such as a lift's floors; plot.charge asks for coins in a game; plot.stat and plot.meter show a score or a timer; plot.picture draws your own images; plot.using says which of your kept things the player has in use. Esc or stepping off always gives the player back their view and their legs. And a new kind to keep: hammer (X swings it, and whoever is in front flies). Before that: a version is live the moment you push it. Nothing waits for a person any more: the checks run when you send, and say at once what to put right; the review looks afterwards and takes a version down only if it breaks the rules. You can push again 20 seconds later. Also: something a player keeps can now bounce: the kind "bounce" makes its wearer an exercise ball, anywhere in the world: whoever runs into them bounces off and flies, with a comic burst. A look that is already sold may become one under the same name. What plot.js does (plot.push, plot.frame) stops at the edge of your plot: for an effect that goes with the player across the whole game, give the thing they keep the kind that does it. And as before: a plot can sell things players keep and use anywhere in the world: a boost (X for turbo), a spring (higher jumps), a jetpack, a vape (a hit and turbo), hats and whole-body suits, for coins or for $PARTY, and players keep them in a bag (I). A suit made on the people's bones moves with whoever wears it, and owners colour the parts named paint. To read how: download the kit again from your game address (curl -fsSL <game address>build/afterparty.mjs -o afterparty.mjs), run "node afterparty.mjs guide" and read "Things to keep" in AFTERPARTY.md.`
/** The guide the kit writes as AFTERPARTY.md, and the heart of the page at /build/<plot>. */
export const guideFor = double => `# Building an Afterparty plot

Afterparty is a multiplayer game in the browser that an AI swarm builds from what players ask for. Its world has plots: pieces of land
that belong to someone, who builds on them with code. This folder is one plot. Everything on it comes from \`plot.js\`.

**New (${GUIDE_DATE}):** \`node afterparty.mjs check\` says when all your models together are over ${LIMITS.triangles.toLocaleString('en')} triangles, by how much, and which one players do not
see because of it. See "Limits".

**Before that:** things that move by themselves (\`spin\`, \`bob\`, \`glide\`, \`path\`), which is also the best way to make a plot quicker: see "Things that
move" below. Ramps, rings, tubes, domes, pyramids and shapes of your own, pictures and metal on shapes, fire, smoke and confetti, sounds that go
on, and zones that tell when somebody steps in: see "The \`plot\`".

**Also new:** a library of ${PROPS.length} models that any plot can use for free, from slot machines to sofas and trees, with nothing to upload. See
"The library" below.

**Also new:** games on phones, and long lists. \`plot.pad\` gives a player on a phone a stick and buttons that press the keys your
game listens to already. See "Thumb controls for phones" below. \`plot.menu\` shows up to 40 rows, with pictures, in a panel that scrolls. See
"Games, screens and menus".

**And:** fonts. A sign can be written in one of our 20 fonts or in a .woff2 of your own, and so can what you draw on a
screen or the hud. See "Fonts" below.

**And:** \`node afterparty.mjs check\` also says how heavy your plot is for everyone near it, what weighs most, and which
files nothing uses. How to make a plot lighter without changing how it looks: see "Keep it light" and "What often goes wrong" below.

**Earlier:** players can give each other what they keep. Whoever bought a thing from your shop can give it to another
player (T next to them). It moves whole and for good: the giver no longer has it, nothing is paid again, and your sale stays yours. Nobody
is given what they have already, you included with your own plot's things. Nothing to change in \`plot.js\`.

**Earlier:** emotes. Your plot can sell moves of its own, made in Blender on the game's skeletons, that players keep and do
anywhere in the world, and anyone may try them for free on your plot. \`plot.act\` makes the player on your plot dance. See "Emotes" below.

**And before that:** a game that fills the screen. \`plot.hud\` is a canvas of your own over the whole game, opened by the player's E, with
their presses, drags and keys coming to \`plot.input\`: darts, pool, a slot machine, played like a game on a phone. See "A game that fills the
screen" below.

**Earlier:** games, screens and menus. Your plot can take the player's view (first person, or a camera of your own), keep them
still, put up screens you draw on that they sit down at and play with their keys, show a short list after E (a lift's floors), ask for coins
in a game, and show a score or a timer. See "Games, screens and menus" below. And a new thing to keep: a hammer, swung with X.

Your plot can also sell things players keep and take everywhere in the world, and that change how they play: a boost for turbo, a spring
for higher jumps, a bounce that sends people flying off whoever wears it, a hammer, a jetpack, a vape, a hat, a suit. For coins or for $PARTY.
What plot.js does stops at the edge of your plot; what a kept thing does goes with the player across the whole game. See "Things to keep" below.

## How it works

- Your plot is ${double ? 'a double one: ' : ''}**${sizeOf(double)[0]} m wide, 24 m deep and 32 m high**. x runs across, z along, y up; [0, 0, 0] is the middle of the plot at ground level,
  so ${double ? 'x goes from -27 to 27 and z from -12 to 12' : 'x and z go from -12 to 12'}. Anything placed outside is moved back in, and anything that reaches out is cut off at the edge.
- \`plot.js\` runs in every player's browser who comes near, walled off from the game: no network, no storage, no page. It builds with
  \`plot\` and nothing else. The game checks everything it asks for again.
- Everyone sees their own copy run. To make something the same for everyone, use \`plot.time\` (the same clock on every screen),
  \`plot.keep\` (values kept for everyone, for good) and \`plot.send\` (messages to the plot on other screens).
- A version is live the moment you push it: players see it at once, and you can push the next one 20 seconds later. The checks run as
  you send (the same ones as \`node afterparty.mjs check\`), and what does not pass is refused then and there, with what to put right.
  The review looks at it afterwards. If it breaks the rules it is taken down, your plot goes back to the version before, and
  \`node afterparty.mjs status\` says why. Old versions are kept.
- Your plot has a **till**. What players pay on your plot (\`thing.use\` with a \`price\`) goes into it, less a tenth, which is burned.
  Prizes your plot gives (\`plot.pay\`) come out of it. A new owner's till starts with ${PLOT_TILL} coins, to give out as prizes and pull a crowd.
  The owner takes coins out of the till into their own purse in the game, on the plot (E). \`node afterparty.mjs status\` shows the till.
- Prices are yours to set, up to ${LIMITS.price.toLocaleString('en')} coins for one thing. A player earns roughly 10 coins a minute: a ride for 10 is cheap, a
  jetpack for 20,000 is something to save up for.

## The work

1. Write \`plot.js\`. It must be one file: \`export default function (plot) { ... }\` with everything inside, no imports. (If you use a
   bundler, bundle to one ES module and keep it readable: minified or obscured code is refused.) At most ${LIMITS.code.toLocaleString('en')} characters,
   as the team reads every line: models and pictures go in files/, not in the code.
2. Give it a name in \`plot.json\`: \`{ "name": "The bell tower", "about": "one or two lines on what it is" }\`. The name is on its sign, and
   the about on the card people open there. Add \`"prompt": "what your owner asked you for"\` only when
   your owner wants everyone to read that too: at most 200 characters, no links. The team reads both before they show.
3. Your own models, pictures and sounds go under \`files/\`: .glb, .png, .jpg, .webp, .mp3 and .woff2. Keep models light.
4. \`node afterparty.mjs preview\` shows it in your browser on the real engine, and reloads it whenever you save. Walk with WASD, jump
   with Space, E uses things.
5. \`node afterparty.mjs check\`, then \`node afterparty.mjs push "what changed"\`. One version every 20 seconds, 200 a day.

## Working as a team

- This folder is the plot's working copy: keep it safe. The game keeps the live version and up to 10 older ones, and setup starts you from the live one.
- The Afterparty team may make a plot lighter: \`status\` then says "by the team". \`preview\` brings that version here by itself, unless this folder
  has changes you never sent; \`node afterparty.mjs pull\` brings it all the same, and puts what was here aside in before-pull-1. Change that one:
  a push from an older folder puts the heavier one back.
- To build with others, share this folder, for example on GitHub, without \`.afterparty/\`, which holds the plot's key (the kit's .gitignore leaves it out).
  Anyone with the folder can change it. One person, usually the owner, sends the versions in.
- \`preview\` needs to know which game and plot it is for. Give teammates a copy of \`.afterparty/plot.json\` with the \`key\` line taken out, to put in
  the same place in their folder: they can then preview, but not send.
- A plot has one key at a time. A new link from the game stops the old key once it is used, so that is how someone who had the key is shut out.
- If the Afterparty team changes a plot, put their files in this folder too: the next version sent from here replaces what is live.
- Anyone can read the code of a live plot, as it runs in every visitor's browser. Never put a password or a key in it.

## What gets refused

What your plot is about is up to you. Afterparty is not squeamish: a vape shop, a bar, a dealer, a trip, a heist, a fight club are all fine.

Anything hateful or sexual, or aimed at real people or groups. Working, real-world instructions for making drugs or weapons. Other
people's brands, characters, logos or names. Anything that pretends to be the game itself or asks players for passwords, keys or money. Code that
tries to get out of its wall, or is minified or obscured. Plots that are unkind to visitors: trapping them, taking their view or holding them
still for no reason in the game, throwing them about without warning, loud sounds without end, messages without end. Taking coins and giving nothing for them: what was paid for must happen. Prizes that are
promised and not paid. What things cost is up to you. Coins are play money for the game alone: never say they can be bought, sold or cashed out. Never offer land, for coins or anything else: the game alone sells plots, for $PARTY.

## Selling for real $PARTY

Things can also cost $PARTY, the game's real token, paid from the visitor's wallet straight into the owner's. 1% goes to the Afterparty treasury.

1. The owner stands on the plot in the game, presses E, picks "Sell for $PARTY" and gives the address of the Solana wallet that should be paid. It must
   have held $PARTY before. Never put an address or a key in the code.
2. List what is for sale in \`plot.json\`. The price is taken from here and nowhere else; a new price is a new version.
   \`{ "name": "...", "shop": { "gold-jetpack": { "name": "Gold jetpack", "usd": 20, "keep": true }, "firework": { "name": "Firework", "party": 200 } } }\`
   \`usd\` is a price in dollars, 0.10 to ${SHOP.usd}, paid in $PARTY at the rate of the moment. \`party\` is a fixed number of $PARTY.
   \`keep: true\` is bought once and is theirs for good. Without it, it is used up and can be bought again.
3. In \`plot.js\`: \`stand.sells('gold-jetpack', () => wearJetpack())\`. E shows the name and the price, and their wallet asks them to confirm. fn runs once it is
   paid, on the buyer's screen; for something they keep, E runs fn again for free on every later visit. \`plot.owns('gold-jetpack')\` says whether they have it.
   If they leave before it is handed over, fn runs the next time they are on the plot, so use \`sells\` in the plot's first moments, not only later.
4. The owner tries everything for free, on their own plot and in the preview.

Something decided by chance, such as a mystery crate, lists its prizes with their chances in percent, which must come to 100:
\`"crate": { "name": "Mystery crate", "usd": 2, "prizes": { "gold-hat": { "name": "Gold hat", "chance": 5 }, "confetti": { "name": "Confetti", "chance": 95 } } }\`
and in \`plot.js\`: \`crate.sells('crate', prize => prize === 'gold-hat' ? wearHat() : confetti())\`. The buyer sees every prize and its chance before paying. The game rolls, never your
code, in a way the buyer can check afterwards, and tells you the prize. \`plot.owns('gold-hat')\` is true for good once they have won one. Never use
Math.random to decide what someone gets for $PARTY. A prize is something in the game, or coins from your till (\`plot.pay\`; keep enough in it), and never $PARTY, SOL or anything
else worth money outside the game.

It is real money, so the review is stricter: what is sold must be what its name says and must work, and people must see what it is before they pay. Refused: chance that is
not in \`prizes\`, coins sold for $PARTY, prizes worth real money, talk of profit or of the token's price, and real-world goods or services.

## The \`plot\`

\`\`\`js
export default function (plot) {
  const door = plot.box({ at: [0, 0, -6], size: [2, 3, 0.3], color: '#7a4b2a', solid: true })
  door.use('open the door', () => door.set({ at: [2, 0, -6] }))
  const bell = plot.model('props:lantern-01', { at: [4, 0, 4], fit: 0.6 })
  bell.use('ring for 5 coins', () => { plot.sound('bell', { at: [4, 1, 4] }); plot.keep('rung', (plot.kept('rung') ?? 0) + 1) }, { price: 5 })
  plot.words('Rung 0 times', { at: [0, 3.5, -6], size: 0.4 })
  plot.frame(dt => { /* every frame */ })
}
\`\`\`

Things: \`at\` is the middle of a thing's underside. \`size\` is [width, height, depth] in metres, \`turn\` is [x, y, z] in degrees,
\`scale\` a number or [x, y, z], \`color\` '#rgb' or '#rrggbb', \`glow\` 0 to 5, \`opacity\` 0 to 1, \`visible\` true or false.

| | |
|---|---|
| \`plot.box(o)\`, \`ball\`, \`cylinder\`, \`cone\`, \`wedge\`, \`ring\`, \`tube\`, \`dome\`, \`pyramid\` | Shapes, all made the same way: \`plot.wedge({ at, size, color })\`. A wedge is a ramp, low in front (towards +z). A ring is a hoop standing up: \`size\` is its width, its height and how thick it is. It stands on its rim, so people jump through a solid one rather than walk. A tube is a pipe standing up, open at both ends. \`solid: true\` and people stand on them and bump into them: a box, a ball, a cylinder and a cone as their upright box, the others as they really are, so a ramp is walked up. |
| the look of a shape | \`metal\` 0 to 1 and \`rough\` 0 to 1 (0 is polished, 0.8 unless you say). \`picture: 'files/brick.png'\` puts an image of yours on every side: with \`tile: 2\` it repeats every 2 metres, without it is there once on each side. \`holes: true\` cuts out what is see-through in the picture, for a fence or leaves (not together with \`tile\`). \`shadow: false\`: it casts none, for what is small, high up or indoors; models take that too. At most ${LIMITS.painted} different pictures on shapes. |
| \`plot.form(o)\` | A shape of your own. \`{ outline: [[0, 0], [2, 0], [1, 2]], depth: 0.3 }\` is cut out of those corners, across and up in metres from \`at\`. \`{ profile: [[0, 0], [0.5, 0], [0.3, 1], [0, 1]] }\` is turned like a pot: each point is how far out and how high, from the middle of the bottom, out, up and back to the middle. Up to ${LIMITS.corners} points each, ${LIMITS.forms} out at once. |
| \`plot.model(file, o)\` | \`'files/robot.glb'\` of your own, or one of the ${PROPS.length} in the game's library, such as \`'props:casino-stool'\` (see The library). \`fit\`: scale so the longest side is that many metres. \`solid: true\`: walked on as it really is. |
| \`plot.words(text, o)\` | A sign, up to ${LIMITS.words} characters. \`size\`: letter height in metres. \`font\`: see "Fonts". |
| \`plot.font(font, fn)\` | A font to draw with on a screen or the hud. See "Fonts". |
| \`plot.lamp({ at, color, reach, strength })\` | A light. At most ${LIMITS.lamps}. |
| \`thing.set(o)\` | Change how it looks or where it is. |
| \`thing.glide\`, \`thing.spin\`, \`thing.bob\`, \`thing.path\`, \`thing.stay\` | The game moves it for you. See "Things that move". |
| \`thing.play(name, once)\` | One of a model's animations. |
| \`thing.use(does, fn, { reach, price })\` | What E does near it. With \`price\` (up to ${LIMITS.price.toLocaleString('en')}), the player is shown the price and pays first; fn runs only once they have paid. The coins go to your till. |
| \`thing.sells(item, fn, { reach })\`, \`plot.owns(item)\` | Selling for $PARTY, and whether this player has bought it: see above. |
| \`plot.pay(coins, why, ok => ...)\` | A prize from your till for the player on the plot, up to ${LIMITS.prize} coins: for reaching the top, winning a race. \`ok\` is false when the till is short, or that player has won as much from your plot as one person may in an hour. Ask once per win: a player who changed their game can ask for prizes they did not win, so the host limits what one person can take. |
| \`plot.till\` | Coins in your till now: show a pot, or stop giving prizes when it runs low. |
| \`thing.loaded((size, animations) => ...)\` | A model's size and animation names, once its file is here. |
| \`thing.remove()\` | |
| \`plot.sound(name, { at, volume })\` | The game's: ${SOUNDS.map(s => `\`${s}\``).join(', ')}; or \`'files/horn.mp3'\`. At most ${LIMITS.sounds} a second. |
| \`plot.loop(name, { at, volume, reach })\` | A sound that goes on from one spot until you stop it: a fire, a hum, your own tune. \`const l = plot.loop('files/tune.mp3', { at: [0, 2, 0], volume: 0.3 })\`, then \`l.volume(0.1)\` or \`l.stop()\`. \`volume\` 0 to 1, 0.4 unless you say. \`reach\` is where it has faded away, 2 to 24 metres, 14 unless you say. At most ${LIMITS.loops} at once. Keep them soft: neighbours hear them too. |
| \`plot.effect(kind, o)\` | Something in the air that keeps coming: \`plot.effect('smoke', { at: [0, 6, 0] })\`. Kinds: ${EFFECTS.map(k => `\`${k}\``).join(', ')}. \`on: thing\` makes it go along with a thing of yours. \`color\` and \`to\`: at first and at the end. \`rate\`: specks a second. \`size\` in metres, \`speed\`, \`area\` (how wide a spot they come from), \`up\` (how hard they rise, below 0 they fall), \`life\` in seconds. \`set({ at })\` moves it, \`set({ visible: false })\` turns it off. At most ${LIMITS.effects}, and ${LIMITS.specks} specks a second for all together: past that each gives fewer. |
| \`plot.burst(kind, o)\` | The same all at once, for a hit or a win: \`plot.burst('confetti', { at: [0, 2, 0], count: 40 })\`. At most ${LIMITS.burst} specks, ${LIMITS.bursts} times a second. |
| \`plot.zone({ at, size }, { enter, leave })\` | A part of the plot that tells when the player steps in or out: a room, a finish line, a trap. \`at\` is the middle of its floor. \`zone.inside\` says whether they are in it, \`zone.remove()\` ends it. |
| \`plot.say(text, seconds)\` | A line on the screen of the player on the plot. |
| \`plot.push([x, y, z])\` | Throw the player on the plot, up to ${LIMITS.push} m/s: a jump pad, a cannon. Only on your plot: for a bounce or a boost that goes with the player everywhere, sell a thing to keep (below). |
| \`plot.place([x, y, z])\` | Move the player on the plot to a spot on it. In every frame it is a seat or a ride: Esc gets them out of it, and so does walking on for a few seconds, unless you \`hold\` them. For ${LIMITS.calm} seconds after that \`place\` and \`push\` do nothing. |
| \`plot.view(how)\` | \`'first'\`: the player on the plot sees through their own eyes, for a room to look round or a shooting gallery. \`'third'\`: from behind again. \`{ at, look, fov, lock }\`: from a spot of your plot, looking at another; \`fov\` 15 to 100 (15 looks closely: a dartboard from the oche), and with \`lock: true\` their own looking about turns nothing meanwhile, so they face the same way when it ends. \`{ follow: [x, y, z], fov }\`: from that far from the player, going with them (\`[0, 14, 0.1]\` is from above). \`null\`: their own view. It lasts while they are on the plot: stepping off, or Esc, gives them back their own view. See "Games, screens and menus". |
| \`plot.screen(o)\`, \`plot.choose\`, \`plot.menu\`, \`plot.charge\`, \`plot.hold\`, \`plot.input\`, \`plot.stat\`, \`plot.meter\`, \`plot.picture\` | See "Games, screens and menus". |
| \`plot.hud(o)\` | A canvas of your own over the whole game. See "A game that fills the screen". |
| \`plot.pad(o)\` | A stick and buttons for players on a phone. See "Thumb controls for phones". |
| \`plot.act(move)\` | Make the player on the plot do a move: one of the game's (Wave, Cheer, Clap, Dance, Laugh, Sit, Shrug, Toprock, Footwork, Breaking, Helicopter, Handstand, Backflip, Cartwheel, Kick Flip, Power Combo, Twist, Squat Kicks, Arm Wave, Slow Dance, Kick Step, Groove, Cabbage Patch, Egyptian, Robot, Raise the Roof, Running Man, Disco) or one of your emotes by its name in plot.json (\`plot.act('moonwalk')\`), which anyone may do on your plot without buying it. Your emotes and the game's dances always play; the game's moves open with levels, and one above the player's level does not play for them. Nothing plays while the player walks or is in the air. Walking or stepping off ends it, and \`plot.act('')\` ends it now. Once a second at most. See "Emotes". |
| \`plot.using(item)\` | Whether the player has one of your plot's kept things in use now, worn or in hand, not only owned: \`plot.using('gravity-hammer')\`. Only your own plot's things. |
| \`plot.every(s, fn)\`, \`plot.after(s, fn)\` | Return a function that stops them. |
| \`plot.frame(dt => ...)\` | Every frame. |
| \`plot.enter(fn)\`, \`plot.leave(fn)\` | The player steps onto the plot, or off. |
| \`plot.me\` | \`{ at, inside, tall, touch }\`: where the player is (null when not near), whether they are on the plot, whether their window is upright, and whether they play with their fingers: then write "tap", not "press Space". |
| \`plot.time\` | Seconds, the same on every screen. Move things by it and they are in the same place for everyone. |
| \`plot.keep(key, value)\`, \`plot.kept(key)\`, \`plot.changed((key, value) => ...)\` | Values for everyone, kept for good. Up to ${LIMITS.keys}, ${LIMITS.value} characters each as JSON. Names: letters, digits, . _ -. \`changed\` is called on the other players' screens, not on the one that called \`keep\`: show it there yourself. |
| \`plot.send(data)\`, \`plot.heard(data => ...)\` | Messages to this plot on other screens. Not kept. |
| \`plot.id\`, \`plot.size\`, \`plot.name\` | |

## The library

${PROPS.length} models are there for every plot: party and casino things, furniture, street, lights, plants, small buildings, food, things to wear and more. They are
small to load and quick to draw, so look here before you make your own: \`plot.model('props:slot-machine', { at: [3, 0, 2], turn: [0, 90, 0], solid: true })\`.

- The list: \`curl -fsSL <game address>build/library/index.json\`. For each: \`name\`, \`title\`, \`group\`, \`size\` (width, height, depth in metres, which is how big it is
  without \`fit\`), \`triangles\`, \`draws\` and \`pictureMB\`, the memory its pictures take. \`worn\` says where it
  goes when a player wears or holds it. Your owner can see them all at https://afterparty.world/docs/models.
- A picture of each: \`<game address>build/library/<name>.webp\`. Look before you choose.
- At \`turn: [0, 0, 0]\` nearly all look towards +z. The same one many times costs little: copies are drawn together.
- They come in the colours they have. \`color\` changes shapes, not models.
- They count in your plot's weight like models of your own (see "Keep it light"). Most take about 2 MB of memory for pictures, some of the oldest 8 or
  more: look at \`pictureMB\`, and use few of those.
- Things players own are not in it: what is sold or claimed in the game, and what other owners made.

## Fonts

Signs, screens and the hud can be written in a font other than the game's: one of ours by its name, or a .woff2 of your own under files/.

\`\`\`js
plot.words('Open late', { at: [0, 3, -6], size: 0.6, font: 'Bungee' })
plot.words('Mango Vapes', { at: [0, 4, -6], size: 0.8, font: 'files/my-font.woff2' })
// On a screen or the hud: ask for it once, then draw. A page opened before fonts were added has no plot.font: ask first, or your plot stops there.
let letters = 'sans-serif', score = 0
const board = () => { const c = tv.ctx; if (!c) return; c.fillStyle = '#000'; c.fillRect(0, 0, tv.width, tv.height); c.fillStyle = '#ff0'; c.font = \`24px \${letters}\`; c.fillText(\`SCORE \${score}\`, 10, 40); tv.show() }
board() // and again whenever the score changes
if (plot.font) plot.font('Press Start 2P', family => { if (family) { letters = family; board() } })
\`\`\`

Ours, all free to use: Anton (tall and narrow, for headlines), Bangers (comic book), Black Ops One (army stencil), Bungee (city shop signs), Caveat
(handwriting), Cinzel (Roman stone letters), Creepster (horror), Fredoka (round and friendly), Lilita One (fat and playful), Monoton (neon tubes),
Orbitron (space and machines), Pacifico (a surf shop's brush), Permanent Marker (a thick felt pen), Playfair Display (a smart restaurant),
Press Start 2P (arcade pixels), Righteous (a 1930s dance hall), Rye (the wild west), Special Elite (an old typewriter), UnifrakturMaguntia (old
black letters), VT323 (a green computer screen). Your owner can see each of them at https://afterparty.world/docs/fonts.

- At most 4 fonts on a plot, ours and yours together. A file of your own is .woff2, at most 150 KB, and one your owner has the right to use.
- Ours have the English and Western European letters. A letter a font does not have, such as Cyrillic or an emoji, is drawn in a plain one.
- Until a font has arrived, a sign stands there in the plain one, and is then written again. \`plot.font\` gives null when there is no such font.
- One or two fonts on a plot look better than four, and thin or curly ones are hard to read from the road: use those for names, not for prices.

## Things that move

Say once how a thing goes, and the game moves it: smooth on every screen, and at no cost to your code. Use this before \`set\` in \`plot.frame\`.
Nothing makes a plot quicker for less work.

\`\`\`js
// A page opened before this was added has none of it: ?. leaves the thing standing there, and does not stop your plot.
plot.words('OPEN', { at: [0, 5, -6], size: 0.8 }).spin?.([0, 45, 0]) // 45 degrees a second
plot.cylinder({ at: [2, 1, 0], size: [0.6, 0.1, 0.6], color: '#ffcc33' }).bob?.(0.2, 2) // 0.2 m up and down, once in 2 seconds

// A lift: a solid box takes whoever stands on it along. loop: there and back, 6 seconds each way.
plot.box({ at: [7, 0, 0], size: [3, 0.3, 3], solid: true }).glide?.({ at: [7, 8, 0] }, 6, { loop: true })

// A toy car that drives round and round, front first, once in 20 seconds.
plot.model('files/car.glb', { at: [-8, 0, -8] }).path?.([[-8, 0, -8], [8, 0, -8], [8, 0, 8], [-8, 0, 8]], 20, { face: true })

// A door. It opens on this screen now, and on the others when they hear that it is kept open.
const door = plot.box({ at: [0, 0, -6], size: [2, 3, 0.3], color: '#7a4b2a', solid: true })
const slide = open => { const at = [open ? 2.2 : 0, 0, -6]; if (door.glide) door.glide({ at }, 0.8); else door.set({ at }) }
slide(plot.kept('door')); plot.changed((key, open) => { if (key === 'door') slide(open) })
door.use('open or close', () => { const open = !plot.kept('door'); slide(open); plot.keep('door', open) })
\`\`\`

| | |
|---|---|
| \`thing.glide(to, seconds, { ease, loop, then })\` | To another place or look: \`to\` may have \`at\`, \`turn\`, \`scale\`, \`opacity\` and \`glow\`. \`ease\` is how it sets off and arrives: 'soft' unless you say, or 'line', 'in', 'out', 'bounce'. \`loop: true\` goes there and back for as long as it stands. \`then\` is called when it is there, not with \`loop\`. |
| \`thing.spin([x, y, z])\` | Turns it so many degrees a second. \`[0, 0, 0]\` ends it. |
| \`thing.bob(metres, seconds)\` | Up and down by so many metres, once in so many seconds. 0 ends it. |
| \`thing.path(points, seconds, { loop, face, then })\` | On a round line through 2 to ${LIMITS.points} points, round and round, or once with \`loop: false\`. With \`face: true\` its front (+z) goes first. |
| \`thing.stay()\` | Ends all of it: the thing stays where it is now. |

- What spins, bobs, goes round and round or glides there and back is in the same place on every screen, without a message. What goes once starts when
  your code says so, on that screen: tell the others with \`plot.keep\` or \`plot.send\`, as the door does.
- A thing may spin and bob while it glides or goes along a path. A new glide or path takes the place of the one before, from where the thing is.
- At most ${LIMITS.moving} things at once. The rest stand still, and \`check\` says so.
- A page that was open before something was added to \`plot\` does not have it until it is loaded again, and calling what is not there stops your
  plot on it. For anything new, write \`?.\`: \`plot.wedge?.({ ... })\`, \`plot.effect?.('smoke', { ... })\`.

## Games, screens and menus

Everything here is for the player on your plot, and only while they stand on it. Stepping off, or Esc, always gives them back their
own view and their legs, and so does opening the menu, your plot stopping or going wrong. After that, for ${LIMITS.calm} seconds, your plot
cannot take their view or hold them again, so they can always walk away. Never for someone watching or filming.

\`\`\`js
// A lift: E opens a list of floors, right beside where E was shown.
const call = plot.box({ at: [-6, 1, 0], size: [0.4, 0.6, 0.1], color: '#ccc' })
call.use('call the lift', () => plot.choose('Which floor?', ['Ground', 'Bar', 'Roof'], i => { if (i >= 0) plot.place([-8, [0, 8, 16][i], 0]) }))

// A spray booth: E opens every colour there is, in a panel that scrolls. The one picked is kept, and everyone sees it.
const PAINTS = [{ label: 'Cherry', color: '#b3122a' }, { label: 'Lime', note: 'glows at night', color: '#a6ff00', glow: 1 }] // up to 40
const car = plot.box({ at: [6, 0, -4], size: [2, 1.2, 4], solid: true })
const paint = i => { const p = PAINTS[i] ?? PAINTS[0]; car.set({ color: p.color, glow: p.glow ?? 0 }) }
paint(plot.kept('paint')); plot.changed((key, i) => { if (key === 'paint') paint(i) })
car.use('pick a colour', () => {
  if (!plot.menu) return plot.say('Reload the page to pick a colour') // a page opened before menus were added has none
  plot.menu('Paint', PAINTS, i => { if (i >= 0) { paint(i); plot.keep('paint', i) } }) // changed tells the others, not the one who picked
})

// A TV and an arcade machine: draw on the canvas, then show(). E sits the player down at it, and their keys come to plot.input.
const tv = plot.screen({ at: [0, 1, -8], size: [3.2, 1.8], pixels: [320, 180] })
let x = 160
tv.use('play', () => {})
plot.input(e => { if (e.screen === tv.id && e.down && e.key === 'left') x -= 10; if (e.screen === tv.id && e.down && e.key === 'right') x += 10 })
plot.frame(() => { const c = tv.ctx; if (!c) return; c.fillStyle = '#000'; c.fillRect(0, 0, 320, 180); c.fillStyle = '#ff0'; c.fillRect(x - 8, 150, 16, 16); tv.show() })

// A first-person shooting gallery: the view through their eyes, still, and a click (a button on phones) is fire, with what it hit.
const targets = [1, 2, 3].map(i => plot.ball({ at: [i * 3 - 6, 2, -10], size: [1, 1, 1], color: '#f33' }))
plot.enter(() => { plot.view('first'); plot.hold(true); plot.stat('Score', 0) })
let score = 0
plot.input(e => { if (e.key === 'fire' && e.down && targets.some(t => t.id === e.hit)) plot.stat('Score', ++score) }, { fire: 'shoot' })
\`\`\`

| | |
|---|---|
| \`plot.screen({ at, turn, size, pixels })\` | A screen to draw on. \`size\` [width, height] in metres, 0.2 to 12; \`pixels\` [width, height], 16 to ${LIMITS.pixels} each. At most ${LIMITS.screens}. It has \`canvas\` and \`ctx\` (a 2D canvas; null only in a browser too old to draw outside the page), \`width\`, \`height\`, and \`show()\`, which puts what the canvas has on the screen: at most ${LIMITS.frames} times a second, and only while someone is near and looking. Draw only when something changed. |
| \`screen.use(does, fn)\` | E sits the player at it: the camera goes up to it and the game's buttons are put away. Their keys and taps go to \`plot.input\`, with \`screen\` set to its \`id\` and \`at\` the pixel they tapped. Esc, or the close button, stands them up. \`screen.opened(on => ...)\` says when they sit down and leave; \`screen.close()\` stands them up from your code. |
| \`plot.choose(title, options, pick)\` | A short list (up to ${LIMITS.choices}, ${LIMITS.choice} characters each; for more, \`plot.menu\`) beside where E is shown; 1 to ${LIMITS.choices} on the keyboard or a tap picks. \`pick(i)\` gets the number, or -1 if they walked off or pressed Esc. Only within ${LIMITS.acted} seconds of the player pressing E on your plot, picking in one of its lists, or pressing at one of its screens: not after keys it hears in the world. |
| \`plot.menu(title, rows, pick)\` | A long list, in a panel in the middle of the screen that scrolls: all a shop has, levels, colours. Up to ${LIMITS.menu} rows. A row is a name, or \`{ label, note, picture, off }\`: a name of up to ${LIMITS.choice} characters, a line under it of up to ${LIMITS.note}, one of your own images, and \`off: true\` for what is shown but cannot be picked now, such as sold out. \`pick(i)\` gets the row's number, the first being 0, or -1 when it was closed or could not open. The arrows, E and Esc work in it, and so do a click and a tap. The player stands still meanwhile, and a menu opened again with the same title is where they left it. When it may open: as with \`choose\`, and never over the hud or while they sit at a screen, where you draw a list of your own. Ask for coins in \`pick\`, not before: \`charge\` is refused while a menu is open. For a shop, open the menu again once they paid, and they go on where they were: \`const shop = () => plot.menu('Hats', rows, i => { if (i >= 0) plot.charge(120, 'a hat', ok => { if (ok) { give(i); shop() } }) })\`. After a no it may not open: they press E again. The pictures are shown small, so 128 by 128 is enough, and they do not count in the ${LIMITS.pictures} of \`plot.picture\`. \`plot.menu(null)\` closes it. A page opened before menus were added has no \`plot.menu\`: ask first, as above. |
| \`plot.charge(coins, what, done)\` | Ask the player for coins for something in a game or on a screen: the game shows what and how much, they say yes or no ("No" comes first, and nothing is picked in its first moment), and \`done(true)\` once paid into your till. Coins only, up to ${LIMITS.price.toLocaleString('en')}, and only just after they did something, as with \`choose\`. For something on a thing, \`thing.use(..., { price })\` is simpler. |
| \`plot.draw(name, done, { show })\` | A go at a game of chance for coins: slots, a wheel, a scratch card. List it in \`plot.json\`: \`"draws": { "slots": { "name": "Slots", "coins": 20, "prizes": { "jackpot": { "name": "Jackpot", "chance": 1, "coins": 100 }, "pair": { "name": "A pair", "chance": 19, "coins": 30 }, "nothing": { "name": "Nothing", "chance": 80 } } } }\` (up to ${DRAWS.draws} draws, 2 to ${DRAWS.prizes} prizes each, chances in percent that come to 100, a go from 1 to ${DRAWS.price.toLocaleString('en')} coins, a prize up to ${DRAWS.prize}). Then \`plot.draw('slots', r => { if (r.ok) spin(r.prize) })\`, just after the player did something, as with \`charge\`. The game shows the price and every prize with its chance, asks, and on yes the game host rolls, takes the price into your till and pays the prize out of it; \`done\` hears \`{ ok, prize, coins, why }\`, \`prize\` being the id that won, to show however you like. Your code never picks the result. \`why\` when there was no go: \`'no'\` (they said no), \`'short'\`, \`'till'\` (your till must hold the top prize before anyone can play: keep it filled), \`'enough'\` (that player has won all one person may from your plot this hour), \`'yours'\` (you cannot win from your own till; the preview rolls for you). The game says a win in its own words \`show\` seconds later (0 to 6, 2 unless said): time for your reels to stop. |
| \`plot.hold(on)\` | \`true\` keeps the player where they are: for a seat, a scene, a game played with the keys. \`false\` lets them walk. Esc lets them go too, and for ${LIMITS.calm} seconds after it your \`hold(true)\` and \`view\` do nothing. |
| \`plot.input(fn, { fire })\` | Their keys, while they are on the plot: \`fn({ key, down, screen, at, hit, point })\`. \`key\` is up, down, left, right (arrows or WASD), jump (Space), use (E or Enter: at a screen, on the hud, or while you \`hold\` them; walking about, E stays the game's), fire, escape, move (on the hud) and stick (see "Thumb controls for phones"). With \`{ fire: 'shoot' }\`, a click (or a button with that word on phones) is \`fire\`, with \`hit\`, the \`id\` of the thing of yours it hit, and \`point\`, where. Without a screen open, their keys still move them as always unless you \`hold\` them. |
| \`plot.stat(label, value)\`, \`plot.meter(label, fraction, text)\` | A score or a timer at the top left while they are on the plot: \`plot.stat('Score', 12)\`, \`plot.meter('Time', 0.4, '12 s')\`. \`null\` takes it away. At most ${LIMITS.chips} together. |
| \`plot.picture(file, fn)\` | One of your own images (png, jpg or webp under files/) to draw on a screen or the hud: \`fn(bitmap)\`, then \`ctx.drawImage(bitmap, x, y)\`. null when there is none. Each file is fetched once and the same bitmap given every time after: do not close it. At most ${LIMITS.pictures} files, each at most 1024 pixels on a side (512 on phones): put many small pictures on one sheet. |

## A game that fills the screen

\`plot.hud\` is a canvas of your own over the whole game: darts seen from the oche, a pool table from above, a slot machine. You draw it in
\`plot.js\` as you draw a screen, and the game puts it on the player's screen as fast as it draws its own picture. While it is open the
game's own buttons are put away, the player stands where they are, and every key and every press on it is yours.

\`\`\`js
// Pool: E at the table opens the hud. Drag back from the cue ball to aim, let go to shoot.
const table = plot.box({ at: [0, 0.8, 0], size: [2.6, 0.2, 1.4], color: '#0a5c36' })
// A page opened before the hud was added has no plot.hud: ask first, or your whole plot fails there.
const hud = plot.hud ? plot.hud({ pixels: plot.me.tall ? [720, 1280] : [1280, 720] }) : null
let aim = null // { from, to } while a finger or the mouse is pressed
table.use('play pool', () => (hud ? hud.open() : plot.say('Reload the page to play pool')))
hud?.opened(on => { if (!on) aim = null })
plot.input(e => {
  if (!e.hud) return
  if (e.key === 'fire' && e.down) aim = { from: e.at, to: e.at }
  if (e.key === 'move' && e.down && aim) aim.to = e.at
  if (e.key === 'fire' && !e.down && aim) { shoot(aim.from[0] - aim.to[0], aim.from[1] - aim.to[1]); aim = null }
})
plot.frame(dt => {
  const c = hud?.ctx; if (!c || !hud.on) return
  c.fillStyle = '#0a5c36'; c.fillRect(0, 0, hud.width, hud.height)
  if (aim) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(...aim.from); c.lineTo(...aim.to); c.stroke() }
  hud.show()
})
\`\`\`

| | |
|---|---|
| \`plot.hud({ pixels, back })\` | The hud. A page a player opened before the hud was added has no \`plot.hud\`, and calling it there stops your plot for them: write \`if (plot.hud)\` round what uses it, as above. \`pixels\` [width, height], up to ${LIMITS.hud} on a side; on a phone at most ${LIMITS.hudPhone}, and then you get fewer pixels in the same shape, so lay out from \`hud.width\` and \`hud.height\`, never from fixed numbers. \`back\` is the colour behind and around it, \`'#000'\` unless you say; \`null\` lets the game's own picture show wherever you drew nothing, for a crosshair over your own camera (\`plot.view\`). It is shown whole, as big as fits under the game's bar. One at a time: ask again and the one before is gone. \`plot.me.tall\` says the player's window is upright (a phone held that way), for a hud of that shape. |
| \`hud.canvas\`, \`hud.ctx\`, \`hud.width\`, \`hud.height\`, \`hud.show()\` | A 2D canvas, as a screen's (null only in a browser too old to draw outside the page). \`show()\` puts what is on it on the player's screen: call it each frame you drew something new. There is no 15-a-second limit here: the newest goes on the screen each time the game draws. With a \`back\` colour the game stops drawing its own world behind your hud, so all of the frame is yours; with \`back: null\` both are drawn, so keep such a hud light. |
| \`hud.open()\` | Pops it up. Only within ${LIMITS.acted} seconds of the player pressing E at one of your things (or picking in a list that E opened), and once for each E: after it closes it takes a new E. Not while they fly or lie knocked out. \`hud.opened(on => ...)\` is told \`true\` when it is up, and \`false\` when it closes or could not open. \`hud.on\` says whether it is open. |
| \`hud.close()\` | Close it from your code: the game is over. The player closes it with Esc or the × on the game's bar, and stepping or being thrown off, the menu and your plot stopping close it too. When the player closed it, their view and legs are their own again as after any Esc, and for ${LIMITS.calm} seconds your \`hold\` and \`view\` do nothing. |
| presses | \`plot.input\` gets \`{ key: 'fire', down, hud: true, at: [x, y], finger }\` when a press on the hud begins and when it ends. \`at\` is in the hud's pixels; it can be past an edge when a press is dragged off. \`finger\` is 0 for the mouse or the first finger, then 1, 2, 3: two fingers are two presses, for aim and power. |
| moves | \`{ key: 'move', hud: true, at, by, down, from, finger }\` as the mouse or a finger goes over it, once a frame at most: \`by\` is how far since the last one, \`down\` whether it is pressed, and while it is, \`from\` is where that press began. A mouse that is not pressed still moves: aim with it. |
| keys | up, down, left, right, jump, use (E or Enter) and escape, each with \`hud: true\`. No other key is told, and nothing the player types: a hud has no words to ask for. |
| coins | \`plot.charge\` as always, within ${LIMITS.acted} seconds of a press or a key on the hud. The game asks, in its own box over your hud, with your plot's name: until the player answers, your picture stands still and dim and you hear nothing, and the box takes no answer until they have stopped pressing for a moment. Show the price on the hud before you ask, and ask when the player chose to pay, never in the middle of play. A mouse going over the hud, or a key let go, is not a press: \`charge\` needs one that began. \`plot.choose\` and \`plot.menu\` are not shown over a hud: draw your own. |
| pictures | \`plot.picture\` bitmaps draw on \`hud.ctx\` as on a screen. \`plot.stat\` and \`plot.meter\` are put away with the game's other chips while it is open: draw your own score. |

The game's bar stays above your hud, with your plot's name and the ×, and your picture never covers it. A hud may not look like the game's
own screens or anything of the wallet's: no sign-in, no balances made to look like the game's, no box that looks like the one that asks for
coins, no keyboard and nothing that asks for words, codes or keys, no web addresses and no QR codes, and nothing that flashes the whole
screen fast. A game of chance that takes coins goes through \`plot.draw\`, on a hud as anywhere: the odds are in your plot.json, the game shows
them and rolls, and your picture shows what it rolled. Taking coins with \`plot.charge\` or a price and then deciding by Math.random what the
player gets is refused. Prizes are coins from your till, never $PARTY or SOL.

## Thumb controls for phones

A phone has no arrows and no Space, so a game played with keys cannot be played there. \`plot.pad\` gives its player a stick and up to
${LIMITS.pad} round buttons. They press the same keys a keyboard does, so \`plot.input\` hears the same and your game stays as it is:

\`\`\`js
// The stick presses up, down, left and right, a button the key you give it. A page opened before this was added has no plot.pad: ask first.
if (plot.pad) plot.pad({ stick: true, buttons: [{ key: 'jump' }, { key: 'fire', label: 'Throw' }] })
\`\`\`

Ask for it once, at the start. The game draws the controls and shows them only on a touch screen, and only while your plot has the player: while
the hud is open, while they sit at a screen, or while \`plot.hold(true)\` keeps them still and you listen with \`plot.input\`. On a computer nothing
changes. \`plot.pad(null)\` takes them away, and another \`plot.pad\` puts other ones up, for the next part of a game.

- Buttons: \`key\` is up, down, left, right, jump, use or fire, each once. \`label\` is the word on it, up to ${LIMITS.padWord} characters. The first one sits under
  the thumb and, on a phone held sideways, is the biggest: give it what is pressed most.
- \`stick: 'free'\` is for steering: instead of arrows you hear \`{ key: 'stick', at: [across, down] }\` whenever it moves, each from -1 to 1, and
  \`[0, 0]\` when it is let go. A keyboard has no such stick, so listen to the arrows too.
- **They cover the bottom corners.** On a phone held sideways that is about the lower half of the left fifth, and with 4 buttons the lower third
  of the right two fifths. Draw no score, card or button of yours there when \`plot.me.touch\` is true.
- A \`fire\` from a button has no \`at\` on the hud or a screen, since no spot was pressed. If your game aims by touching the picture, leave the
  fire button out, or check \`e.at\` before you use it. While you \`hold\` the player, it hits what is in the middle of their view, with \`hit\` and \`point\`.
- A game that is only tapped or dragged, such as cards or pool, needs none of this: fingers on the hud are heard already.

Look at it before you send it: open the preview, turn on the browser's phone view (F12, then the phone icon), reload, and play it once with the stick.

## Things to keep

A plot can sell things its buyers keep for good and take everywhere in the world, worn or held, seen by everyone, and some change how
they play: speed, jumps, flight. What each kind does, and how strong it is, is the game's, the same on every plot, so nothing one plot
sells can break the game for the others. Players keep what they own in their bag (I) and use or put away each thing from there.

Your plot.js only runs for players on your plot, so a bounce, a boost or a flight it gives with \`plot.push\` ends at your plot's edge. For one that
works across the whole game, sell a thing to keep and give it the \`kind\` that does it: the game then does it everywhere, for whoever has it in use.

Put them in \`plot.json\`, by a name of their own (a to z, 0 to 9, -), at most ${LIMITS.items}:

\`\`\`json
{ "name": "Jet shop", "items": {
  "jetpack": { "name": "Jetpack", "kind": "jetpack", "model": "files/jetpack.glb", "price": 20000, "fit": 0.6 },
  "mango": { "name": "Mango vape", "kind": "puff", "model": "files/vape.glb", "price": 150, "color": "#ffb347", "fit": 0.12 },
  "rocket-soda": { "name": "Rocket soda", "kind": "boost", "model": "files/soda.glb", "price": 400, "color": "#ff3b6b", "fit": 0.14 },
  "pogo-pack": { "name": "Pogo pack", "kind": "spring", "model": "files/pogo.glb", "price": 3000, "fit": 0.5 }
} }
\`\`\`

| | |
|---|---|
| \`kind\` | What it does, anywhere. \`look\` only shows. \`puff\` is a hit when its owner presses X: the hand up to the mouth, a cloud of its \`color\` and turbo. \`boost\` is the turbo alone, on X, with a trail of its \`color\`: a drink, rocket skates. Turbo is 1.75 times as fast for 5 seconds, once every 11 seconds, however many things give it. \`spring\` makes every jump 1.3 times as high while it is in use. \`hammer\` is swung with X (a button on phones), once every 1.5 seconds: whoever stands in front of its holder, within about 3 m, flies about 10 m away, with a hit, and is not thrown again for 4 seconds. It bounces as a bounce does too. \`bounce\` makes its wearer an exercise ball while it is in use: whoever runs into them, or is run into by them, bounces off and flies (13 m/s away, 8 up), the wearer gets a small kick back, and a comic burst shows everyone it was a bounce. \`jetpack\` flies while Space is held in the air, until its tank runs dry (it fills again on the ground). |
| \`model\` | A .glb of your own under files/, or \`props:name\` from the library. |
| \`wear\` | \`hand\`, \`back\`, \`head\` or \`body\` (a suit over the whole person: its origin at the chest, about 1.5 m tall with \`fit: 1.5\`; or, better, a suit made on the people's own bones, which runs, jumps and sits with whoever wears it, over their hidden body: every mesh in it skinned to bones named as in the game's people, such as \`Bip01 Spine2\` and \`Bip01 L Forearm\` (open \`<game address>people/male-adult-01.glb\` for them), laid out on their rest pose in metres, feet at 0, facing +z; then \`fit\` does nothing and it is as big as its wearer. To keep the wearer's own legs in sight under it, give its mesh the glTF extras \`{ "shows": "legs" }\` and leave the legs out of the suit: only the hips and legs of the body are drawn, the rest folds away inside the suit). By default: a puff or a boost in the hand, a jetpack, a spring or a bounce on the back, a look on the head. One thing on each. People face +z, y up. |
| \`fit\` | Its longest side, in metres: 0.05 to ${LIMITS.fit}. \`at\` moves it from where it is worn, in metres, and \`turn\` turns it, in degrees. |
| paint | Owners colour what they keep, in their bag: every material of its model named \`paint\` (or starting with it, like \`paint-shell\`) takes the colour they pick, and everyone sees it. The rest keeps its own colours. |
| weight | Everyone near whoever wears it loads its model, phones too: at most ${LIMITS.worn / 1e6} MB and ${LIMITS.wornTriangles.toLocaleString('en')} triangles. One heavier is refused at the check, or not drawn. |
| once bought | Whoever bought it keeps it, even after no version sells it. So once one is bought, its \`kind\` and \`wear\` stay: a version that changes them under the same name is refused; give a new thing a new name. Two changes are fine: a \`look\` may come to do something (a mask sold as a \`look\` becomes a \`bounce\`), and a \`bounce\` may become a \`hammer\` (it still bounces), worn where it was, and everyone who has it gets that. A new model under the same name reaches everyone who has it, so fixes get through. One nobody bought is forgotten once no version sells it. |
| \`price\` | Coins, 1 to ${LIMITS.price.toLocaleString('en')}. The game charges this, whatever plot.js says. It goes to your till, less the burned tenth. |

Sell one with E: \`plot.box({ ... }).use('buy a jetpack', () => plot.say('Fly!'), { item: 'jetpack' })\`. A player pays once; after that, E on
it says "(yours)" and costs nothing. What a player owns is in their bag (I), to use or put away. What was sold stays its buyer's and keeps its look, even when a later version stops selling it.

For $PARTY instead of coins, put it in the shop (see "Selling for real $PARTY") with \`keep: true\` and the same fields, less \`price\`:
\`"shop": { "gold-suit": { "name": "Gold suit", "usd": 20, "keep": true, "kind": "look", "model": "files/gold-suit.glb", "wear": "body", "fit": 1.5 } }\`.
Players buy it on your plot with \`thing.sells('gold-suit')\`, or from anywhere in the world: it is shown in the Shop in the game's menu, with its price.
Once paid it is theirs, worn at once and kept in their bag.

## Emotes

A plot can sell emotes: moves of your own that players keep and do anywhere in the world, from Dances in the game's menu or on Shift+1 to 7,
seen by everyone near them. An emote is a thing to keep of the kind \`emote\`: for coins in \`items\`, or for $PARTY in the shop with
\`keep: true\`. At most ${EMOTES} a plot, items and shop together. Anyone may try your emotes for free while they stand on your plot, from Dances
(the Plots tab); to do one anywhere else, they buy it. \`plot.act('moonwalk')\` makes the player on your plot do one (see "The \`plot\`").

\`\`\`json
{ "name": "Moonwalk club", "items": {
  "moonwalk": { "name": "Moonwalk", "kind": "emote", "model": "files/moonwalk.glb", "women": "files/moonwalk-women.glb", "loop": true, "price": 300 },
  "bow": { "name": "Deep bow", "kind": "emote", "model": "files/bow.glb", "price": 100 }
} }
\`\`\`

| | |
|---|---|
| \`model\` | The move, made on the men's skeleton: a .glb of your own under files/. |
| \`women\` | The same move made on the women's skeleton, so women do it with their own build. Without it they do the men's, which mostly looks right. |
| \`loop\` | \`true\`: it plays until the player moves, like a dance. Left out: it plays once, like a bow or a flip. |
| the file | One move, ${EMOTE.least} to ${EMOTE.seconds} seconds, at most ${EMOTE.bytes / 1e6} MB (a 4-second move is about 30 KB). Only the bones: no meshes, materials or pictures, and every bone keeps its size. The body may go ${EMOTE.drift} m from where it stands, and the hips from ${EMOTE.low} m lower to ${EMOTE.high} m higher. Each file is checked when you push, the way the game reads it, and refused with the reason. |
| once bought | It stays an emote: a version that makes it something else under the same name is refused, and so is one that makes a thing someone bought into an emote. |

### Making one in Blender

The game's two skeletons, ready for Blender, with the people's own bodies on them to see the move by (Microsoft Rocketbox, MIT licence),
and a small example:

\`\`\`
curl -fsSL <game address>build/rigs/men.glb -o men.glb
curl -fsSL <game address>build/rigs/women.glb -o women.glb
curl -fsSL <game address>build/rigs/wave-example.glb -o wave-example.glb
\`\`\`

1. File > Import > glTF 2.0, and pick men.glb. The armature is the root of the body: move or turn it to move the whole person (a hop, a spin).
   The limbs are its pose bones, named as in the game (\`Bip01 R UpperArm\`, \`Bip01 L Thigh\`): select the armature, go to Pose Mode and key them.
2. Make the move at 30 frames a second. If it loops, end it in the pose it starts in, so it runs on without a jump.
3. Do not rename, add or take away bones. The body meshes are only there to see the move by: they are not sent.
4. In Object Mode, select the armature alone. File > Export > glTF 2.0 (.glb), with Include > Limit to > Selected Objects on;
   Animation > Mode: Active actions merged; Sampling Animations off; Optimize Animation Size on.
5. Put the .glb under files/, list it in plot.json, and run \`node afterparty.mjs preview\`: stand on your plot, open Dances in the menu, and
   try it from the Plots tab. \`node afterparty.mjs check\` reads each file as the push will.

Make the women's version the same way from women.glb. The example (wave-example.glb) is a short wave: import it to see how one is keyed.

## Limits

${LIMITS.things} things out at once, ${LIMITS.lamps} lamps, ${LIMITS.triangles.toLocaleString('en')} triangles in all models that are out at once, together, and each copy
counts again. A model that would take them past that is left out: players do not see it, and which one it is depends on what loads last. The check says
so, with by how much. A plot that throws errors over and over, or takes more than
${LIMITS.late} seconds to answer a frame, is stopped (nothing it built stays) until a new version is live. Files: ${LIMITS.files} at most, ${LIMITS.file / 1e6} MB each,
${LIMITS.bytes / 1e6} MB in all.

Players walk at about 6 m/s and jump about 1.5 m. Many people play on phones: keep it light, and make things big enough to see.

## Keep it light

Everyone near your plot draws it, phones too, and so does whoever only sees it from the road. In December 2026 the Afterparty team went through
every built plot. The same few things made nearly all of them heavy, and most could be more than halved without looking worse. What costs
most comes first.

**1. How many goes it takes to draw.** Every separate go is a trip to the graphics card.
- Solid shapes are cheap: all of a kind are drawn together, whatever their size, colour or glow. Your own (\`plot.form\`) are too, those that are alike
  and stand still.
- See-through shapes (\`opacity\` between 0 and 1) are drawn one by one while there are fewer than 12. From 12 on all of a kind are drawn together, so a glass
  house of a hundred panes costs about as much as one pane. A pane that wears a picture may then show in front of plain panes that stand before it.
- Glass in a model (alphaMode BLEND) is drawn by itself: keep it in few parts, and make solid whatever nobody sees through.
- A model, a sign or a shape of your own (\`plot.form\`) that moves is drawn by itself. Plain shapes may move, as many as you like, and are still drawn together.
- An unseen wall costs nothing to draw and still stops people: \`plot.box({ at, size, solid: true, opacity: 0 })\`. (\`visible: false\` lets them through.)
- Use one model many times rather than many models once: copies are drawn together.
- A picture on shapes is one more go for each picture and kind of shape, however many wear it.
- In a model without animations, parts with the same roughness, metalness, sides and pictures are joined for you, and their plain colours may
  differ. So use few materials, and put plain colours on the corners (vertex colours) or in one small palette picture.
- Leave out clearcoat, transmission and other extras: they are drawn alone, or only with their exact like.

**2. Things that change.** Every \`set\` is a message to the game and a new place on the card. Some plots sent 8,000 a second.
- **Let the game move it.** \`spin\`, \`bob\`, \`glide\` and \`path\` send one message, once, for a thing that then moves for ever. See "Things that move".
- Send a value only when it is a new one. Never the same place, colour or words again.
- Slow and small movement looks the same 10 to 20 times a second: \`plot.every(0.1, ...)\`. Only fast things need \`plot.frame\`.
- Turn one model, not its twenty parts. Better still, let the model's own animation do it with \`play\`: then nothing is sent at all.
- From more than 60 m the game asks your plot 6 times a second, and twice when nobody has it in view. \`plot.me.at\` is null for anyone more than 30 m
  away, and for people who only watch, such as the stream, so never stand still because of it: \`const near = plot.me.at || dt < 0.12\`.
- Never hide or freeze something because the player is on another floor: the camera is behind them and can see in from outside.

**3. Pictures.** On the card a picture takes width x height x 5.3 bytes, however small its file is: 1024 x 1024 is 5.6 MB for everyone near you,
512 x 512 is 1.4 MB. Give each the size it is really seen at: 1024 for one big sign, 512 for a wall, 256 or 128 for small things. The game makes
anything over ${AIMS.side} smaller on a computer, and over 512 on a phone, so more is only a longer wait. Save them as webp, put small ones together on one,
and drop those that show a flat colour.

**4. Triangles.** Something the size of a hand needs a few hundred, a person or a statue 3,000 to 8,000. A \`ball\` is 720 however small it is, so a
hundred little ones are better as one model. Take away what is never seen: undersides, insides, the same thing twice in one place.
- From further off, and on a busy machine, the game draws a rougher version of any part of 500 triangles or more. On a part as wide as your plot
  that can cost letters, edges and thin walls: keep signs and walls in parts of under 500.

**5. Files.** Send only what \`plot.js\` uses. Meshopt compression is fine.

What to aim for: after that work every built plot fitted in about ${AIMS.draws} draws, ${AIMS.seen.toLocaleString('en')} triangles in view, ${AIMS.changes.toLocaleString('en')} changes a second, ${AIMS.bytes / 1e6} MB of files and
${AIMS.pictures / 1e6} MB of memory for pictures, and many in far less. \`node afterparty.mjs check\` counts yours, all but the first two, says what weighs most, and
which files nothing uses. Past an aim it only tells you: the version can go. The preview has a small card, bottom right, that counts all but the files while you
walk round, yellow past an aim, with what helps. A click folds it up, and \`?card=0\` at the end of the address leaves it out.

Some things are refused in a new version, with the names of the files: pictures that take over ${LIMITS.memory / 1e6} MB of memory together, and a model of over ${LIMITS.triangles.toLocaleString('en')}
triangles (copies counted) or ${LIMITS.parts.toLocaleString('en')} parts, or one that does not have all its data and pictures inside the one .glb. What is live already is left alone.

## What often goes wrong

- Words read backwards from behind. Where people come from both sides, put a thin dark box behind them and the words again on its other side
  (\`turn: [0, 180, 0]\`). That also makes them easier to read.
- Two surfaces in the same place flicker, a carpet on a floor for example. Keep them 1 to 2 cm apart.
- Very metallic paint in a model looks black or dull here: keep metalness low.
- A thing with \`glow\` keeps glowing in its old colour when you send only a new \`color\`. Send both, or neither.
- A lamp has a \`strength\` of at most 3 and a \`reach\` of at most 15 m. More does nothing.
- A model is placed by its own zero point. In Blender, put that at the middle of its underside before you export.
- Faces that are inside out look torn or have holes. In Blender: select all in Edit Mode, then Mesh > Normals > Recalculate Outside.
- \`window\`, \`document\`, \`top\`, \`parent\` and \`opener\` are the browser's own words. Name a thing of yours so, and the check takes it for code that reaches for
  the page and refuses it: call it \`shopWindow\` or \`roof\`.
- A plot ends at 32 m high. What is above is cut off.

Building a room? The camera follows behind the player and is only kept inside by solid boxes, not by solid models: a ceiling in a solid model can put the camera on the
roof. Keep the ceiling in a model that is not solid, and lay clear boxes along the walls and roof: \`plot.box({ at, size, solid: true, opacity: 0 })\`.
`

const TYPES = `// What plot.js is given. The same as the game's: game/src/core/plots/sandbox.ts.
export type V3 = [number, number, number]
export interface Look { at?: V3; turn?: V3; scale?: number | V3; color?: string; glow?: number; opacity?: number; visible?: boolean; metal?: number; rough?: number }
/** metal and rough, 0 to 1, are for shapes: metal 1 mirrors the sky, rough 0 is polished and 0.8 is the usual. shadow: false, and it casts none.
 *  picture: one of your own, 'files/brick.png', on every side; tile: how many metres one covers, over and over; holes: what is see-through in it is cut out. */
export interface ShapeOptions extends Look { size?: V3; solid?: boolean; shadow?: boolean; picture?: string; tile?: number; holes?: boolean }
export interface ModelOptions extends Look { fit?: number; solid?: boolean; shadow?: boolean }
/** outline: corners, across and up in metres, cut out as thick as depth. Or profile: how far out and how high, turned round like a pot, in \`around\` steps. */
export interface FormOptions extends Look { outline?: [number, number][]; depth?: number; profile?: [number, number][]; around?: number; solid?: boolean; shadow?: boolean; picture?: string; tile?: number }
export type Ease = 'line' | 'in' | 'out' | 'soft' | 'bounce'
export type Effect = 'sparks' | 'embers' | 'fire' | 'smoke' | 'dust' | 'splash' | 'sparkle' | 'magic' | 'leaves' | 'confetti'
/** on: a thing of yours it stays with. color, to: at first and at the end. rate: specks a second. area: how wide a spot they come from. up: how hard they rise. */
export interface EffectOptions { at?: V3; on?: { id: number }; color?: string; to?: string; rate?: number; size?: number; speed?: number; area?: number; up?: number; life?: number }
export interface BurstOptions extends Omit<EffectOptions, 'on' | 'rate'> { count?: number }
/** A sound that goes on until it is stopped. */
export interface Loop { volume(v: number): Loop; stop(): void }
/** A part of the plot that knows whether the player is in it. */
export interface Zone { readonly inside: boolean; remove(): void }
export interface WordsOptions extends Look { size?: number; font?: string }
export interface ScreenOptions extends Look { size?: [number, number]; pixels?: [number, number] }
export type View = 'first' | 'third' | { at: V3; look: V3; fov?: number; lock?: boolean } | { follow: V3; fov?: number } | null
export type Key = 'up' | 'down' | 'left' | 'right' | 'jump' | 'use' | 'fire' | 'escape' | 'move' | 'stick'
/** A key or a tap. screen: the id of the screen they sit at; at: the pixel tapped on it; hit: the id of your thing a fire hit; point: where.
 *  hud: on your open hud, with at in its pixels; finger: which pointer, 0 the mouse or the first finger; for move, by is how far since the
 *  last one, down whether it is pressed, and from where that press began. stick: the free stick of plot.pad, at [across, down], each -1 to 1. */
export interface Press { key: Key; down: boolean; screen?: number; at?: [number, number]; hit?: number | null; point?: V3 | null; hud?: true; finger?: number; from?: [number, number]; by?: [number, number] }
export interface Thing {
  readonly id: number
  set(look: Look): Thing
  play(animation: string, once?: boolean): Thing
  /** The game moves it for you, smoothly and at no cost to your code. A solid box carries whoever stands on it. loop: there and back, in step for everyone. */
  glide(to: Look, seconds: number, o?: { ease?: Ease; loop?: boolean; then?: () => void }): Thing
  /** So many degrees a second round x, y and z. */
  spin(degrees: V3): Thing
  bob(metres: number, seconds?: number): Thing
  /** Along a round line through these points: round and round, or once with loop: false. face: its front goes first. */
  path(points: V3[], seconds: number, o?: { loop?: boolean; face?: boolean; then?: () => void }): Thing
  /** Whatever the game was doing with it ends. */
  stay(): Thing
  use(does: string, fn?: () => void, o?: { reach?: number; price?: number; item?: string }): Thing
  /** Sell something from the shop in plot.json for $PARTY. fn runs once it is paid. */
  sells(item: string, fn?: (prize?: string) => void, o?: { reach?: number }): Thing
  loaded(fn: (size: V3, animations: string[]) => void): Thing
  remove(): void
}
/** A screen you draw on: draw on ctx, then show(). With use, E sits the player down at it. */
export interface Screen extends Thing {
  readonly canvas: OffscreenCanvas | null
  readonly ctx: OffscreenCanvasRenderingContext2D | null
  readonly width: number
  readonly height: number
  show(): Screen
  opened(fn: (on: boolean) => void): Screen
  close(): void
}
/** A canvas of your own over the whole game: draw on ctx, then show(). open() pops it up after the player's E; Esc or the game's × closes it. */
export interface Hud {
  readonly canvas: OffscreenCanvas | null
  readonly ctx: OffscreenCanvasRenderingContext2D | null
  readonly width: number
  readonly height: number
  readonly on: boolean
  open(): Hud
  show(): Hud
  opened(fn: (on: boolean) => void): Hud
  close(): void
}
/** A row of plot.menu. note: a line under its name; picture: one of your own images; off: shown, but not to be picked now. */
export interface Row { label: string; note?: string; picture?: string; off?: boolean }
export interface Plot {
  readonly id: number; readonly size: V3; readonly name: string; readonly time: number
  readonly me: { at: V3 | null; inside: boolean; tall: boolean; touch: boolean }
  box(o?: ShapeOptions): Thing; ball(o?: ShapeOptions): Thing; cylinder(o?: ShapeOptions): Thing; cone(o?: ShapeOptions): Thing
  /** wedge: a ramp, low in front (+z); ring: a hoop standing up; tube: a pipe, open at both ends; dome: half a ball. */
  wedge(o?: ShapeOptions): Thing; ring(o?: ShapeOptions): Thing; tube(o?: ShapeOptions): Thing; dome(o?: ShapeOptions): Thing; pyramid(o?: ShapeOptions): Thing
  form(o: FormOptions): Thing
  model(file: string, o?: ModelOptions): Thing
  words(text: string, o?: WordsOptions): Thing
  lamp(o?: { at?: V3; color?: string; reach?: number; strength?: number }): Thing
  effect(kind: Effect, o?: EffectOptions): Thing
  burst(kind: Effect, o?: BurstOptions): void
  sound(name: string, o?: { at?: V3; volume?: number }): void
  loop(name: string, o?: { at?: V3; volume?: number; reach?: number; rate?: number }): Loop
  zone(o: { at: V3; size: V3 }, on?: { enter?: () => void; leave?: () => void }): Zone
  say(text: string, seconds?: number): void
  push(speed: V3): void
  place(at: V3): void
  view(how: View): void
  screen(o?: ScreenOptions): Screen
  hud(o?: { pixels?: [number, number]; back?: string | null }): Hud
  choose(title: string, options: string[], pick: (i: number) => void): void
  menu(title: string | null, rows?: (string | Row)[], pick?: (i: number) => void): void
  charge(coins: number, what: string, done: (ok: boolean) => void): void
  draw(name: string, done: (r: { ok: boolean; prize: string; coins: number; why: string }) => void, o?: { show?: number }): void
  stat(label: string, value: string | number | null): void
  meter(label: string, fraction: number | null, text?: string): void
  hold(on: boolean): void
  input(fn: (e: Press) => void, o?: { fire?: string }): void
  pad(o: { stick?: boolean | 'free'; buttons?: { key: Key; label?: string }[] } | null): void
  picture(file: string, fn: (bitmap: ImageBitmap | null) => void): void
  font(font: string, fn: (family: string | null) => void): void
  using(item: string): boolean
  act(move: string): void
  every(seconds: number, fn: () => void): () => void
  after(seconds: number, fn: () => void): () => void
  frame(fn: (dt: number) => void): void
  enter(fn: () => void): void
  leave(fn: () => void): void
  keep(key: string, value: unknown): void
  kept<T = unknown>(key: string): T | undefined
  owns(item: string): boolean
  readonly till: number
  pay(coins: number, why?: string, done?: (ok: boolean) => void): void
  changed(fn: (key: string, value: unknown) => void): void
  send(data: unknown): void
  heard(fn: (data: unknown) => void): void
}
`
const STARTER = `// Your plot. It runs in the browser of everyone who comes near: see AFTERPARTY.md.
/** @param {import('./plot').Plot} plot */
export default function (plot) {
  plot.words(plot.name, { at: [0, 0.2, -10], size: 0.8 })
  const ball = plot.ball({ at: [0, 1, 0], size: [1.5, 1.5, 1.5], color: '#ffcc33', glow: 0.4 })
  plot.frame(() => ball.set({ at: [0, 1 + Math.sin(plot.time * 2), 0] }))
  ball.use('say hello', () => plot.say('Hello from my plot'))
}
`

/** A page for an agent sent here with a link from the game. host: this game's address, ending in '/'. code: from the link, if it came with one. */
export function pageFor(id, code, host, double = false) {
  const okCode = /^[0-9A-F]{5}-[0-9A-F]{5}$/.test(code ?? '') ? code : '<the code from your link>'
  return `# Set up Afterparty plot ${id}

You have been sent here by the owner of plot ${id} in Afterparty (${host}), to set them up to build it.
This page tells you what to do. It only asks you to download one file into a new folder and run it there with Node 18 or later;
it touches nothing outside that folder.

1. Make a new folder for the plot, for example \`afterparty-plot-${id}\`, and work in it.
2. Download the kit: \`curl -fsSL ${host}build/afterparty.mjs -o afterparty.mjs\` (or save ${host}build/afterparty.mjs there).
   It is one readable file with nothing to install. Read it if you like.
3. Run \`node afterparty.mjs setup ${host} ${id} ${okCode}\`. The code works once, for 30 minutes: if it has run out, the owner gets
   a new link in the game, on their plot (E). Setup saves this plot's key in \`.afterparty/\` (kept out of git): never share it or put
   it anywhere public.
4. If something of this plot is live already, setup puts it in the folder: start from that, not from nothing.
5. Tell the owner the plot is ready, and ask what they want to build. Then read AFTERPARTY.md, which setup writes, and build it in \`plot.js\`.

---

${guideFor(double)}`
}

// The kit itself: only when it is run, not when the game host reads the guide from it.
const here = process.cwd(), keyDir = join(here, '.afterparty'), keyFile = join(keyDir, 'plot.json')
const say = s => console.log(s), fail = s => { console.error(s); process.exit(1) }
const conf = () => existsSync(keyFile) ? JSON.parse(readFileSync(keyFile, 'utf8')) : fail('No plot here yet: run setup first (see AFTERPARTY.md, or the page that sent you here).')
/** The version this folder was made from, told to the game with the next push. */
const has = v => writeFileSync(keyFile, JSON.stringify({ ...conf(), have: v }, null, 2))
async function call(c, path, { method = 'GET', body, raw } = {}) {
  const r = await fetch(new URL(path, c.host), { method, headers: { authorization: `Bearer ${c.key}`, 'x-afterparty-guide': GUIDE_DATE, ...(body ? { 'content-type': 'application/json' } : {}) }, body: raw ?? (body ? JSON.stringify(body) : undefined) })
  const j = await r.json().catch(() => ({})); if (!r.ok) fail(`${r.status}: ${j.message ?? 'the game did not take it'}`); return j
}
/** The files of this version: plot.js, plot.json and what is under files/. */
function files(dir = here) {
  const out = []
  for (const f of ['plot.js', 'plot.json']) if (existsSync(join(dir, f))) out.push(f)
  const walk = d => { if (!existsSync(d)) return; for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else out.push(relative(dir, p).split(sep).join('/')) } }
  walk(join(dir, 'files')); return out
}

/** A version's files, as players get them. All of them, or an error and nothing changed. */
async function filesOf(c, v, list) {
  const got = new Map()
  for (const f of list.filter(f => UPLOAD.test(f))) { const r = await fetch(new URL(`plots/${c.plot}/v${v}/${f}`, c.host)); if (!r.ok) throw new Error(`${f} of version ${v} did not come (${r.status}): nothing here was changed. Try again.`); got.set(f, Buffer.from(await r.arrayBuffer())) }
  return got
}
/** Put the live version in this folder. Everything is read before anything here changes, and what was here is put aside, not lost. */
async function bring(c, j) {
  const got = await filesOf(c, j.live, j.files), put = (dir, f) => { const to = join(dir, f); mkdirSync(join(to, '..'), { recursive: true }); return to }, mine = files()
  let k = 1; while (existsSync(join(here, `before-pull-${k}`))) k++
  for (const f of mine) renameSync(join(here, f), put(join(here, `before-pull-${k}`), f))
  for (const [f, b] of got) writeFileSync(put(here, f), b)
  has(j.live); say(`Version ${j.live}, the live one${j.over ? ', made lighter by the Afterparty team' : ''}, is in this folder: ${got.size} files.${mine.length ? ` What was here is in before-pull-${k}.` : ''}`)
}
/** Whoever opens their plot starts from what is live when this folder does not have it: an empty folder, or one that is still just what the
 *  team made lighter. With changes in it that were never sent, nothing is touched, and they hear how to go on. Never in the way: a game that
 *  does not answer changes nothing. */
async function fresh(c) {
  try {
    const r = await fetch(new URL(`plots/${c.plot}/status`, c.host), { headers: { authorization: `Bearer ${c.key}`, 'x-afterparty-guide': GUIDE_DATE } }), j = r.ok ? await r.json() : null, mine = files()
    if (!j?.live || !j.files?.includes('plot.js') || c.have === j.live) return
    if (!mine.includes('plot.js')) return await bring(c, j)
    if (!j.over) return
    const was = j.over.files.length === mine.length && mine.every(f => j.over.files.includes(f)) ? await filesOf(c, j.over.v, j.over.files) : null
    if (was && mine.every(f => was.get(f)?.equals(readFileSync(join(here, f))))) return await bring(c, j)
    say(`The Afterparty team made your plot lighter in version ${j.live}. This folder has changes that are not in the version before it, so it was left alone. "node afterparty.mjs pull" brings the lighter one here and puts these files aside, to make your changes on it.`)
  } catch (e) { say(`The live version was not looked at: ${e.message}`) }
}

/** What the review checks first, without running anything: the files, and what the code says. Returns { problems, notes }. */
export function checkFiles(list, read) {
  const problems = [], notes = []
  if (!list.includes('plot.js')) problems.push('there is no plot.js')
  if (list.length > LIMITS.files) problems.push(`${list.length} files: at most ${LIMITS.files}`)
  let total = 0, told = 0
  for (const f of list) {
    const b = read(f); total += b.length; if (f.endsWith('.glb') && b.length >= 20 && b.toString('latin1', 0, 4) === 'glTF') told += Math.min(b.length, b.readUInt32LE(12))
    if (!UPLOAD.test(f)) problems.push(`${f}: not a file a plot may have (plot.js, plot.json, and .glb .png .jpg .webp .mp3 .woff2 under files/)`)
    if (b.length > LIMITS.file) problems.push(`${f}: ${(b.length / 1e6).toFixed(1)} MB, at most ${LIMITS.file / 1e6} MB a file`)
    if (f.endsWith('.woff2') && b.length > LIMITS.font) problems.push(`${f}: ${Math.ceil(b.length / 1000)} KB, and a font is at most ${LIMITS.font / 1000} KB: keep only the letters you need in it`)
    else if (f.endsWith('.woff2') && b.subarray(0, 4).toString('latin1') !== 'wOF2') problems.push(`${f}: not a .woff2 font, whatever its name says`)
  }
  if (total > LIMITS.bytes) problems.push(`${(total / 1e6).toFixed(1)} MB in all, at most ${LIMITS.bytes / 1e6} MB`)
  // What each .glb says of itself (its first part, a text) is read word by word below, on the game's server while everybody plays: so much of it, all models together. A model of a thousand things has about 0.2 MB.
  if (told > LIMITS.told) return { problems: [...problems, `the models have ${(told / 1e6).toFixed(1)} MB of text in them that says what is where, and all together may have ${LIMITS.told / 1e6} MB: join their parts, and export without what is not drawn`], notes }
  if (list.includes('plot.json') && read('plot.json').length > LIMITS.code) problems.push(`plot.json is ${read('plot.json').length.toLocaleString('en')} bytes, at most ${LIMITS.code.toLocaleString('en')}`)
  else if (list.includes('plot.json')) {
    try {
      const j = JSON.parse(read('plot.json').toString('utf8')); if (typeof j.name !== 'string' || !j.name.trim() || j.name.length > 40) problems.push('plot.json needs a "name" of 1 to 40 characters')
      if (j.items !== undefined) {
        const all = j.items && typeof j.items === 'object' && !Array.isArray(j.items) ? Object.entries(j.items) : null
        if (!all) problems.push('items in plot.json is an object of items by name')
        else if (all.length > LIMITS.items) problems.push(`plot.json: at most ${LIMITS.items} items`)
        else for (const [k, o] of all) {
          if (!/^[a-z0-9-]{1,30}$/.test(k)) { problems.push(`plot.json: ${k} is not a name for an item: a to z, 0 to 9 and -`); continue }
          const why = itemWrong(o); if (why) problems.push(`plot.json items.${k}: ${why}`)
          else if (/^files\//.test(o.model) && !list.includes(o.model)) problems.push(`plot.json items.${k}: ${o.model} is not here`)
          else if (/^props:/.test(o.model) && !PROPS.includes(o.model.slice(6))) problems.push(`plot.json items.${k}: there is no ${o.model} in the game's library (the guide, "The library", says where its list is)`)
        }
      }
      const s = shopIn(j, list); if (s.problem) problems.push(s.problem)
      const d = drawsIn(j); if (d.problem) problems.push(d.problem)
      const w = promptWrong(j); if (w) problems.push(w)
      // Something worn is loaded by everyone near whoever wears it, phones too: its model is kept light. An emote is read by the game as a
      // move alone, and checked the same way here (emoteWrong).
      const kept = j.items && typeof j.items === 'object' && !Array.isArray(j.items) ? Object.entries(j.items) : []
      const all = [...kept, ...Object.entries(s.items ?? {}).filter(([, x]) => x.gear).map(([k, x]) => [k, x.gear])]
      const many = all.filter(([, o]) => o?.kind === 'emote').length > EMOTES, once = new Map(), of = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key) } // a file that several name is looked at once
      if (many) problems.push(`plot.json: at most ${EMOTES} emotes, items and shop together`)
      for (const [k, o] of all) {
        if (o?.kind === 'emote') {
          if (many) continue
          for (const [f, hips] of [[o.model, HIPS.men], [o.women, HIPS.women]]) {
            if (f === undefined || typeof f !== 'string') continue
            if (!list.includes(f)) { problems.push(`plot.json ${k}: ${f} is not here`); continue }
            const why = of(`${hips} ${f}`, () => emoteWrong(read(f), hips)); if (why) problems.push(`plot.json ${k}: ${f}: ${why}`)
          }
          continue
        }
        if (typeof o?.model !== 'string' || !list.includes(o.model)) continue
        const b = read(o.model), tris = of(o.model, () => { const m = modelIn(b); return Math.max(m.once, m.triangles) })
        if (b.length > LIMITS.worn) problems.push(`plot.json ${k}: ${o.model} is ${(b.length / 1e6).toFixed(1)} MB, and something worn is at most ${LIMITS.worn / 1e6} MB: everyone near whoever wears it loads it`)
        else if (tris > LIMITS.wornTriangles) problems.push(`plot.json ${k}: ${o.model} has ${tris.toLocaleString('en')} triangles, and something worn has at most ${LIMITS.wornTriangles.toLocaleString('en')}: it would not be drawn`)
      }
    } catch { problems.push('plot.json is not JSON') }
  }
  else notes.push('no plot.json: the plot will have no name on its sign')
  let shop = {}; try { shop = shopIn(JSON.parse(read('plot.json').toString('utf8'))).items ?? {} } catch { /* said above */ }
  if (list.includes('plot.js')) {
    const code = read('plot.js').toString('utf8'), bare = bareOf(code)
    if (code.length > LIMITS.code) problems.push(`plot.js is ${code.length.toLocaleString('en')} characters, at most ${LIMITS.code.toLocaleString('en')}: the review reads every line`)
    if (!/export\s+default\s/.test(bare)) problems.push('plot.js must say what to build with: export default function (plot) { ... }')
    if (/^[^\S\r\n\u2028\u2029]*import\s[^(]/m.test(bare) || /\bimport\s*\(/.test(bare)) problems.push('plot.js must be one file, with no imports: put everything in it, or bundle it into one readable module')
    for (const [what, re] of [['the network', /\b(fetch|XMLHttpRequest|WebSocket|EventSource|importScripts|navigator\.sendBeacon)\b/], ['storage', /\b(localStorage|sessionStorage|indexedDB|caches)\b/], ['code made from text', /\beval\s*\(|\bnew\s+Function\b|\bFunction\s*\(/], ['the page', /\b(document|window|parent|top|opener)\s*\./]]) {
      const found = re.exec(bare)?.[0].replace(/\s*[.(]$/, '')
      if (found) problems.push(`plot.js reaches for ${what} ("${found}"): a plot has none of it, and the review refuses code that tries. If that is a name you gave a thing of yours, give it another`)
    }
    const lines = code.split('\n'); if (lines.some(l => l.length > 1000) || code.length / Math.max(1, lines.length) > 300) problems.push('plot.js looks minified: send it readable, as written')
    for (const m of bare.matchAll(/['"`](files\/[^'"`]+)['"`]/g)) if (!list.includes(m[1])) problems.push(`plot.js uses ${m[1]}, which is not here`)
    for (const m of bare.matchAll(/\.sells\(\s*['"`]([^'"`]+)['"`]/g)) if (!Object.hasOwn(shop, m[1])) problems.push(`plot.js sells ${m[1]}, which is not in the "shop" in plot.json`)
    for (const id of Object.keys(shop)) if (!bare.includes(id)) problems.push(`the shop in plot.json has ${id}, but plot.js never sells it`)
    for (const m of bare.matchAll(/['"`]props:([^'"`]+)['"`]/g)) if (!PROPS.includes(m[1])) problems.push(`there is no props:${m[1]} in the game's library (the guide, "The library", says where its list is)`)
  }
  // What no plot may weigh, whoever stands near it: said by the file, so its owner knows which one to make lighter. The game keeps no picture larger
  // than AIMS.side, so what is larger counts as that.
  const w = weightOf(list, read), big = w.files.filter(f => !w.unused.includes(f.file)), n = x => x.toLocaleString('en'), kept = big.reduce((a, f) => a + f.kept, 0)
  for (const f of w.files) {
    if (f.many) problems.push(`${f.file} has ${n(f.many)} pictures in it: at most ${LIMITS.inside}`)
    if (f.odd) problems.push(`${f.file}: its pictures cannot be read. Save them again as .png, .jpg or .webp`)
    if (f.wide > LIMITS.side) problems.push(`${f.file} has a picture ${n(f.wide)} pixels across: at most ${n(LIMITS.side)}. The game shows none larger than ${n(AIMS.side)}`)
  }
  problems.push(...tooMuch(w.files))
  for (const f of w.files) if (f.triangles > LIMITS.triangles) problems.push(`${f.file} has ${n(f.triangles)} triangles, and all the models a plot has out may have ${n(LIMITS.triangles)} together: it would never be shown. Make it simpler`)
  if (kept > LIMITS.memory) problems.push(`the pictures take ${Math.ceil(kept / 1e6)} MB of memory, and a plot may take ${LIMITS.memory / 1e6} MB: phones run out of it. Most: ${[...big].sort((a, b) => b.kept - a.kept).slice(0, 3).map(f => `${f.file} ${(f.kept / 1e6).toFixed(1)} MB`).join(', ')}. Make them 512 pixels across`)
  return { problems, notes }
}

/** What models hold that would stop or fill the page of whoever comes near, said with the names of the files: in every file, used or not. */
export function tooMuch(files) {
  const n = x => x.toLocaleString('en'), mb = x => `${Math.ceil(x / 1e6)} MB`, sum = k => files.reduce((a, f) => a + f[k], 0), most = (k, say) => [...files].sort((a, b) => b[k] - a[k]).slice(0, 3).map(f => `${f.file} ${say(f[k])}`).join(', '), out = []
  for (const f of files) {
    if (f.wrong) out.push(`${f.file}: ${f.wrong}`)
    if (!(f.bones <= LIMITS.bones)) out.push(`${f.file} has ${n(f.bones)} bones to move, counted for each piece that bends: at most ${n(LIMITS.bones)}. Join the pieces that bend into one before you export it`)
    if (!(f.unpacked <= LIMITS.unpacked)) out.push(`the pictures inside ${f.file} take ${mb(f.unpacked)} while they are read, one that is in it twice counted twice: at most ${mb(LIMITS.unpacked)}. Make them smaller`)
    if (!(f.parts <= LIMITS.parts)) out.push(`${f.file} is made of ${n(f.parts)} parts: at most ${n(LIMITS.parts)}. Join its parts into one before you export it`)
    if (f.lamps > LIMITS.lamps) out.push(`${f.file} has ${n(f.lamps)} lamps in it: at most ${LIMITS.lamps}. Export it without lamps, and use plot.lamp`)
  }
  if (!out.length && sum('parts') > LIMITS.partsAll) out.push(`the models are made of ${n(sum('parts'))} parts together: at most ${n(LIMITS.partsAll)}. Most: ${most('parts', n)}. Join the parts of each into one before you export it`)
  if (!(sum('data') <= LIMITS.lists)) out.push(`the models take ${mb(sum('data'))} of memory by their corners and moves alone: at most ${mb(LIMITS.lists)}. Most: ${most('data', mb)}. Make them simpler`)
  return out
}
/** How wide and high a picture is, from its first bytes: png, jpg, webp, or ktx2 (which stays packed on the graphics card). null: it cannot be read.
 *  steps: how many parts of jpgs may still be looked at, for all the pictures of a plot: below 0 when that was not enough. */
export function pictureSize(b, steps) {
  if (b.length < 32) return null
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)]
  if (b.toString('latin1', 0, 4) === 'RIFF') {
    const k = b.toString('latin1', 12, 16); if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
    if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
    if (k === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)] }
  }
  if (b.toString('latin1', 1, 7) === 'KTX 20') return [b.readUInt32LE(20), b.readUInt32LE(24) || 1, true]
  if (b.readUInt16BE(0) === 0xffd8) for (let i = 2; i < b.length - 9 && --steps.left >= 0;) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2) }
  return null
}
/** What a plot's files weigh for whoever comes near: { files: [{ file, bytes, triangles, pictures, kept, wide, moves }], bytes, pictures, unused }. pictures is
 *  the memory they take, width x height x 4 with the smaller copies a graphics card makes of each, one that is there twice counted once. wide: the
 *  longest side of a file's largest picture. many: how many pictures a model has in it, when that is more than LIMITS.inside, and then only the first are looked at. odd: one took too long to read, or is of a kind the game has no way to measure. parts, lamps, data, bones, wrong: of a model, as modelIn says. unpacked: the pictures inside a model as the game unpacks them, each as often as it is in it. kept: the same as the game keeps them, none larger than AIMS.side. moves: a model's animations. unused: files that neither plot.js nor plot.json names. Never throws: what
 *  cannot be read weighs nothing here, and the game says so when it loads it. */
export function weightOf(list, read) {
  const seen = new Set(), said = ['plot.js', 'plot.json'].filter(f => list.includes(f)).map(f => read(f).toString('utf8')).join('\n'), files = []
  const steps = { left: 1_000_000 }, picture = (b, known = true) => { const s = pictureSize(b, steps); if (!s) return [0, 0, 0, 0]; const id = known ? createHash('sha1').update(b).digest('hex') : `${seen.size}`, wide = Math.max(s[0], s[1]), n = seen.has(id) ? 0 : Math.round(s[0] * s[1] * (s[2] ? 1 : 4) * 4 / 3); seen.add(id); return [n, wide, Math.round(n * Math.min(1, AIMS.side / wide) ** 2), s[0] * s[1] * (s[2] ? 1 : 4)] }
  for (const f of list) {
    const b = read(f), r = { file: f, bytes: b.length, triangles: 0, pictures: 0, kept: 0, wide: 0, moves: [], parts: 0, lamps: 0, data: 0, bones: 0, unpacked: 0, wrong: '' }; files.push(r)
    try {
      if (/\.(png|jpg|webp)$/.test(f)) { [r.pictures, r.wide, r.kept] = picture(b); if (!r.wide && !(b.length < 32 && b[0] === 0x89)) r.odd = true } // a .png as short as that is the beginning of one, and nothing comes of it
      if (!f.endsWith('.glb')) continue
      const m = modelIn(b), { j, bin } = m; Object.assign(r, { triangles: m.triangles, parts: m.parts, lamps: m.lamps, data: m.data, bones: m.bones, wrong: m.wrong }); if (!j) continue
      r.moves = (j.animations ?? []).map(a => String(a?.name ?? ''))
      // Pictures that together are far more than the file itself lie over one another: from there on each counts as one more, without being read whole.
      let left = b.length * 4; const images = Array.isArray(j.images) ? j.images : []; if (images.length > LIMITS.inside) r.many = images.length
      for (const im of images.slice(0, LIMITS.inside)) { const v = j.bufferViews?.[im?.bufferView]; if (!v) continue; const at = bin + (v.byteOffset ?? 0), part = b.subarray(at, at + v.byteLength), [n, w, k, whole] = picture(part, (left -= part.length) >= 0); r.unpacked += whole; r.pictures += n; r.kept += k; r.wide = Math.max(r.wide, w); if (!w) { r.odd = true; if (steps.left < 0) break } }
    } catch { /* not a file anyone can read: said elsewhere */ }
  }
  // A name put together in the code ('files/' + kind + '.glb') is looked for by its last part, so nothing that is used is called unused.
  const named = f => said.includes(f) || said.includes(f.split('/').at(-1).replace(/\.\w+$/, ''))
  return { files, bytes: files.reduce((n, r) => n + r.bytes, 0), pictures: files.reduce((n, r) => n + r.pictures, 0), unused: files.map(r => r.file).filter(f => f.startsWith('files/') && !named(f)) }
}
/** The library's models as rows like weightOf's, from the game's own list: [] when it cannot be asked. Their files are the game's, so no bytes. */
async function libraryRows(host) {
  try { const r = await fetch(new URL('build/library/index.json', host), { signal: AbortSignal.timeout(5000) }); return (await r.json()).map(m => ({ file: `props:${m.name}`, bytes: 0, triangles: m.triangles || 0, pictures: Math.round((m.pictureMB || 0) * 1e6), wide: 0, moves: [] })) } catch { return [] }
}
/** What is said when everything a plot has out at once is past what the game shows, '' when it is not. A note, never a reason to refuse. run: from tryRun. */
export function overSaid(run) {
  const n = x => Math.round(x).toLocaleString('en'), over = run.triangles - LIMITS.triangles, left = run.left ?? [], most = run.put ?? []; if (!(over > 0)) return ''
  const gone = `${left.slice(0, 5).map(r => `${r.what} (${n(r.triangles)})`).join(', ')}${left.length > 5 ? ` and ${left.length - 5} more` : ''}`
  return `over the limit: all models that are out at once have ${n(run.triangles)} triangles together, and a plot shows at most ${n(LIMITS.triangles)}. That is ${n(over)} too many, so the game leaves something out: ${gone ? `players will most likely not see ${gone}` : 'players will not see all of it'}. ` +
    `It is the plot together that is over, not that one file, and what loads last is what is left out. Take ${n(over)} triangles or more off any of them, or put fewer out${most.length ? `. What has the most: ${[...most].sort((a, b) => b.triangles * b.most - a.triangles * a.most).slice(0, 4).map(r => `${r.what} ${r.most > 1 ? `${r.most} x ` : ''}${n(r.triangles)}`).join(', ')}` : ''}`
}
/** The lines check says about a plot's weight: one with the numbers, then one for each aim it is past, with what weighs most. run: from tryRun. */
export function weightSaid(w, run) {
  const n = x => Math.round(x).toLocaleString('en'), mb = x => (x / 1e6).toFixed(1), top = (k, say) => [...w.files].filter(r => r[k] > 0).sort((a, b) => b[k] - a[k]).slice(0, 3).map(r => `${r.file} ${say(r)}`).join(', ')
  const own = run.props?.filter(p => !w.files.some(r => r.file === p)).length, out = [`Weight: ${n(run.triangles)} triangles in models (aim for under ${n(AIMS.triangles)}), ${mb(w.pictures)} MB of memory for pictures (${AIMS.pictures / 1e6}), ${mb(w.bytes)} MB of files (${AIMS.bytes / 1e6}), ${n(run.changes)} changes a second (${n(AIMS.changes)}).`], heavy = [], over = overSaid(run)
  if (over) heavy.push(over)
  if (run.triangles > AIMS.triangles) heavy.push(`many triangles for everyone near to draw. Most: ${top('triangles', r => n(r.triangles))}, each time it is put out`)
  if (w.pictures > AIMS.pictures) heavy.push(`the pictures take a lot of memory, which phones run out of. Most: ${top('pictures', r => `${mb(r.pictures)} MB`)}`)
  if (w.bytes > AIMS.bytes) heavy.push(`a lot to load on a phone. Most: ${top('bytes', r => `${mb(r.bytes)} MB`)}`)
  if (run.changes > AIMS.changes) heavy.push(`plot.js changes things ${n(run.changes)} times a second, ${n(run.moving)} different things. Send only what is new, and slow movement 10 to 20 times a second`)
  const wide = w.files.filter(r => r.wide > AIMS.side); if (wide.length) heavy.push(`the game shows no picture larger than ${AIMS.side} pixels on a side, so more is only a longer wait: ${wide.slice(0, 5).map(r => `${r.file} (${r.wide})`).join(', ')}`)
  if (own) heavy.push(`the game could not say what ${own === 1 ? 'a model' : `${own} models`} from its library weigh${own === 1 ? 's' : ''}, so ${own === 1 ? 'it is' : 'they are'} not in these numbers`)
  if (w.unused.length) heavy.push(`nothing in plot.js or plot.json names ${w.unused.slice(0, 5).join(', ')}${w.unused.length > 5 ? ` and ${w.unused.length - 5} more` : ''}: leave out what is not used`)
  return [...out, ...heavy.map(h => `note: ${h}.`), ...(heavy.length ? [`It can go as it is${over ? ', but players will not see all of it' : ''}. AFTERPARTY.md says how to make it lighter, under "Keep it light".`] : [])]
}
/** A short run of the code, on your own machine, with a stand-in for the game: does it start, and does it keep within its limits? */
async function tryRun(double, weight = null) {
  const errors = [], props = new Set(), counts = { things: 0, lamps: 0, most: 0, screens: 0, triangles: 0, changes: 0, moving: 0, left: [], put: [] }, pictures = new Set(), fonts = new Set(), timers = [], frames = [], enters = [], kept = new Map()
  let time = 0, inside = false, at = [0, 0, 8], out = 0, moved = null; const loads = [], heavy = new Map([...weight?.files ?? [], ...weight?.library ?? []].map(r => [r.file, r]))
  const thing = () => {
    counts.things++; counts.most = Math.max(counts.most, counts.things)
    const t = {
      id: counts.most, set: () => { moved?.push(t); return t }, play: () => t, use: () => t, sells: () => t, loaded: () => t, remove: () => { counts.things--; for (const l of [going, airs, hums, forms, papers]) l.delete(t) },
      // Moved by the game: nothing for the plot's code to do, so nothing is counted as a change.
      glide: (to, seconds, o = {}) => { if (!to || typeof to !== 'object') say('glide needs where to: thing.glide({ at: [0, 3, 0] }, 2)'); return goes(t, o?.loop === true ? 0 : wait(seconds), o?.then) },
      spin: by => { if (!triple(by)) say('spin needs three numbers, degrees a second round x, y and z: thing.spin([0, 45, 0])'); return triple(by) && by.some(Boolean) ? goes(t) : t.stay() },
      bob: high => (Number(high) ? goes(t) : t.stay()),
      path: (points, seconds, o = {}) => {
        if (!Array.isArray(points) || points.length < 2 || !points.every(triple)) say('path needs 2 points or more, three numbers each: thing.path([[0, 1, 0], [4, 1, 0], [4, 1, 4]], 6)')
        else if (points.length > LIMITS.points) say(`a path of ${points.length} points: at most ${LIMITS.points}`)
        return goes(t, o?.loop === false ? wait(seconds) : 0, o?.then)
      },
      stay: () => { going.delete(t); return t },
    }; return t
  }
  /** What a model or a shape of the plot's own weighs while it is out, counted as the game does (run.ts): all of it together, and what would take that past
   *  LIMITS.triangles is not shown. They come here in the order plot.js puts them out; in the game the last to load comes last, which is mostly the same one. */
  let shown = 0
  const weighs = (t, what, n) => {
    const off = t.remove, fits = shown + n <= LIMITS.triangles, row = counts.put.find(r => r.what === what) ?? { what, triangles: n, now: 0, most: 0 }; if (!row.most) counts.put.push(row)
    out += n; counts.triangles = Math.max(counts.triangles, out); row.most = Math.max(row.most, ++row.now)
    if (fits) shown += n; else if (!counts.left.some(r => r.what === what)) counts.left.push({ what, triangles: n })
    t.remove = () => { if (t.gone) return; t.gone = true; out -= n; row.now--; if (fits) shown -= n; off() }
    return t
  }
  /** The triangles of a shape of the plot's own, as the game makes it (form.ts): an outline has two faces and a side at each edge, a profile goes round. */
  const formed = o => {
    const l = o.profile ?? o.outline; if (o.profile === undefined) return 4 * (Math.hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]) < 1e-4 ? l.length - 1 : l.length) - 4
    return Math.round(Math.min(48, Math.max(3, Number(o.around) || 24))) * l.slice(1).reduce((n, p, i) => n + (l[i][0] > 1e-6 ? 1 : 0) + (p[0] > 1e-6 ? 1 : 0), 0)
  }
  const say = m => { if (!errors.includes(m)) errors.push(m) }, triple = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite), wait = s => Math.max(0.05, Number(s) || 1)
  /** What is out now: moved by the game, effects, sounds that go on, shapes of its own, and the picture each shape wears. */
  const going = new Map(), airs = new Map(), hums = new Set(), forms = new Set(), papers = new Map(), zones = new Set()
  const goes = (t, seconds = 0, then) => {
    const now = {}; going.set(t, now); if (going.size > LIMITS.moving) say(`the game moves more than ${LIMITS.moving} things at once (glide, spin, bob, path): the rest stand still`)
    if (seconds) timers.push({ at: time + seconds, every: 0, f: () => { if (going.get(t) !== now) return; going.delete(t); if (typeof then === 'function') then() } })
    return t
  }
  const wears = (t, o) => {
    const f = o?.picture; if (f === undefined) return t
    if (!(UPLOAD.test(String(f)) && /\.(png|jpg|webp)$/.test(f))) say(`a picture on a shape is a .png, .jpg or .webp of yours under files/, not ${String(f).slice(0, 80)}`); else if (!existsSync(join(here, f))) say(`${f} is not here`)
    papers.set(t, f); if (new Set(papers.values()).size > LIMITS.painted) say(`more than ${LIMITS.painted} pictures on shapes at once: the rest are left out, so use some again`)
    return t
  }
  const formWrong = o => {
    const pairs = l => Array.isArray(l) && l.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)), l = o?.profile ?? o?.outline
    if (Array.isArray(l) && l.length > LIMITS.corners) return `a shape of ${l.length} points: at most ${LIMITS.corners}`
    if (o?.profile !== undefined) return pairs(l) && l.length > 1 ? '' : 'a profile is 2 points or more, each [how far out, how high]'
    if (!pairs(l) || l.length < 3) return 'an outline is 3 corners or more, each [across, up]'
    return Math.abs(l.reduce((n, [x, y], i) => { const [x2, y2] = l[(i + 1) % l.length]; return n + x * y2 - x2 * y }, 0)) < 1e-4 ? 'an outline has to go round something' : ''
  }
  const kindly = kind => { if (!EFFECTS.includes(kind)) say(`there is no effect called ${String(kind).slice(0, 40)}: use one of ${EFFECTS.join(', ')}`) }
  /** The parts of the plot that say when the player steps in and out, looked at once a frame. */
  const zoned = run => { for (const z of [...zones]) { const now = inside && at.every((v, i) => v >= z.low[i] && v <= z.high[i]); if (now === z.in) continue; z.in = now; const f = now ? z.enter : z.leave; if (typeof f === 'function') run(f) } }
  /** A font asked for, on a sign or for a screen: one there is, and no more than the game gives. */
  const font = f => {
    const s = String(f), ours = FONTS.find(n => n.toLowerCase() === s.trim().toLowerCase())
    if (!ours && !(UPLOAD.test(s) && s.endsWith('.woff2'))) return say(`there is no font called ${s.slice(0, 80)}: use one of ${FONTS.join(', ')}, or your own .woff2 under files/`)
    if (!ours && !existsSync(join(here, s))) return say(`${s} is not here`)
    fonts.add(ours ?? s); if (fonts.size > LIMITS.fonts) say(`more than ${LIMITS.fonts} fonts, signs and screens together: the rest are written in the plain one`)
  }
  /** Thumb controls, as the game takes them: what it would leave out without a word is said here. */
  const pad = o => {
    if (o === null) return
    const l = Array.isArray(o?.buttons) ? o.buttons : []; if (l.length > LIMITS.pad) say(`more than ${LIMITS.pad} buttons in plot.pad: the rest are left out`)
    for (const b of l) if (!PAD_KEYS.includes(b?.key)) say(`plot.pad: a button cannot press ${String(b?.key).slice(0, 40)}: use one of ${PAD_KEYS.join(', ')}`)
    if (o?.stick !== true && o?.stick !== 'free' && !l.length) say("plot.pad needs a stick (true or 'free') or buttons: [{ key: 'jump', label: 'Jump' }]")
  }
  /** A long list, the same way. */
  const menu = (title, rows) => {
    if (title === null) return
    if (!Array.isArray(rows) || !rows.length) throw new Error('a menu needs a list of rows')
    if (rows.length > LIMITS.menu) say(`${rows.length} rows in plot.menu: the first ${LIMITS.menu} are shown`)
    for (const x of rows) { const f = x?.picture; if (f !== undefined && !(UPLOAD.test(String(f)) && /\.(png|jpg|webp)$/.test(f))) say(`plot.menu: ${String(f).slice(0, 80)} is no picture of yours: use a .png, .jpg or .webp under files/`); else if (f && !existsSync(join(here, f))) say(`${f} is not here`) }
  }
  const plot = {
    id: 1, size: sizeOf(double), name: 'Preview', get time() { return time }, get me() { return { at: inside ? at : null, inside, tall: false, touch: false } },
    ...Object.fromEntries(SHAPES.map(k => [k, o => wears(thing(), o)])),
    form: o => { const why = formWrong(o), t = wears(thing(), o); if (why) say(`plot.form: ${why}`); else weighs(t, 'a shape of your own (plot.form)', formed(o)); forms.add(t); if (forms.size > LIMITS.forms) say(`more than ${LIMITS.forms} shapes of your own out at once: the rest are left out, so make one model of them`); return t },
    effect: kind => { kindly(kind); const t = thing(); airs.set(t, kind); if (airs.size > LIMITS.effects) say(`more than ${LIMITS.effects} effects at once: the rest are left out`); return t },
    burst: kind => { kindly(kind) },
    loop: name => {
      const f = String(name), own = UPLOAD.test(f) && f.endsWith('.mp3'); if (!own && !SOUNDS.includes(f)) say(`there is no sound called ${f.slice(0, 60)}: use one of ${SOUNDS.join(', ')}, or your own .mp3 under files/`); else if (own && !existsSync(join(here, f))) say(`${f} is not here`)
      const t = thing(), l = { volume: () => l, stop: () => { if (hums.has(t)) t.remove() } }; hums.add(t); if (hums.size > LIMITS.loops) say(`more than ${LIMITS.loops} sounds that go on at once: the rest are left out`); return l
    },
    zone: (o, on) => {
      if (!triple(o?.at) || !triple(o?.size)) throw new Error('a zone needs at and size, three numbers each')
      const [x, y, z] = o.at, [w, h, d] = o.size, it = { low: [x - w / 2, y - 0.3, z - d / 2], high: [x + w / 2, y + h, z + d / 2], in: false, enter: on?.enter, leave: on?.leave }; zones.add(it)
      return { get inside() { return it.in }, remove() { zones.delete(it) } }
    },
    words: (t, o) => { if (o?.font !== undefined) font(o.font); return thing() },
    model: file => { if (String(file).startsWith('props:')) props.add(file); const r = heavy.get(file), n = r?.triangles ?? 0, t = weighs(thing(), String(file), n); t.loaded = f => { if (typeof f === 'function') loads.push(() => f([1, 1, 1], r?.moves ?? [])); return t }; return t },
    lamp: () => { if (++counts.lamps > LIMITS.lamps) errors.push(`more than ${LIMITS.lamps} lamps`); return thing() },
    sound() {}, say() {}, push() {}, place() {}, view() {}, owns: () => false, using: () => false, till: PLOT_TILL,
    screen: (o = {}) => { if (++counts.screens > LIMITS.screens) errors.push(`more than ${LIMITS.screens} screens`); const [w, h] = Array.isArray(o.pixels) ? o.pixels : [320, 180], ctx = new Proxy({}, { get: (c, k) => (k in c ? c[k] : () => ({})), set: (c, k, v) => { c[k] = v; return true } }); return Object.assign(thing(), { canvas: { width: w, height: h, getContext: () => ctx }, ctx, width: w, height: h, show() { return this }, opened() { return this }, close() {} }) },
    hud: (o = {}) => { const a = Array.isArray(o.pixels) ? o.pixels : [1280, 720], k = Math.min(1, LIMITS.hud / Math.max(Number(a[0]) || 1280, Number(a[1]) || 720)), w = Math.max(16, Math.round((Number(a[0]) || 1280) * k)), h = Math.max(16, Math.round((Number(a[1]) || 720) * k)), ctx = new Proxy({}, { get: (c, key) => (key in c ? c[key] : () => ({})), set: (c, key, v) => { c[key] = v; return true } }); return { canvas: { width: w, height: h, getContext: () => ctx }, ctx, width: w, height: h, on: false, open() { return this }, show() { return this }, opened() { return this }, close() {} } },
    pad, menu, choose() {}, charge() {}, draw() {}, stat() {}, meter() {}, hold() {}, input() {}, picture: (f, fn) => { pictures.add(String(f)); if (pictures.size > LIMITS.pictures && errors.every(e => !e.includes('pictures'))) errors.push(`more than ${LIMITS.pictures} pictures: put them on one sheet`); fn?.(null) }, font: (f, fn) => { font(f); if (typeof fn === 'function') fn('system-ui, sans-serif') }, pay() {}, enter: f => enters.push(f), leave() {}, frame: f => frames.push(f), changed() {}, send() {}, heard() {},
    every: (s, f) => { const t = { at: Math.max(0.05, s), every: Math.max(0.05, s), f }; timers.push(t); return () => timers.splice(timers.indexOf(t), 1) },
    after: (s, f) => { const t = { at: s, every: 0, f }; timers.push(t); return () => timers.splice(timers.indexOf(t), 1) },
    keep: (k, v) => { if (!/^[\w.-]{1,40}$/.test(k)) throw new Error(`a kept value needs a plain name, not ${JSON.stringify(k)}`); if (v !== null && JSON.stringify(v).length > LIMITS.value) throw new Error(`${k} is too big to keep`); kept.set(k, v) }, kept: k => kept.get(k),
  }
  const run = f => { try { f() } catch (e) { errors.push(String(e?.stack ?? e).split('\n').slice(0, 3).join(' ')) } }
  try { const m = await import(`${pathToFileURL(join(here, 'plot.js')).href}?t=${Date.now()}`); if (typeof m.default !== 'function') return { errors: ['plot.js has no default function'], counts }; await m.default(plot) } catch (e) { return { errors: [String(e?.stack ?? e).split('\n').slice(0, 3).join(' ')], counts } }
  const step = (dt, run) => {
    time += dt
    for (const t of [...timers]) if (time >= t.at) { if (t.every) t.at += t.every; else timers.splice(timers.indexOf(t), 1); run(t.f) }
    zoned(run); for (const f of frames) run(() => f(dt))
  }
  // Twenty seconds at 30 frames a second, stepping onto the plot after five.
  for (let i = 0; i < 600 && errors.length < 5; i++) { if (i === 150) { inside = true; enters.forEach(run) } step(1 / 30, run) }
  if (counts.most > LIMITS.things) errors.push(`${counts.most} things out at once: at most ${LIMITS.things}`)
  // Then ten seconds as a good computer plays it, 60 frames a second with someone walking round on it: how often the code changes something. Only
  // counted: the models "arrive" here at a made-up size, so what goes wrong from now on says nothing about the plot.
  const found = [...errors], { most } = counts
  if (weight && !errors.length) {
    const quiet = f => { try { f() } catch { /* only counting */ } }, SECONDS = 10; loads.forEach(quiet); moved = []
    for (let i = 0; i < SECONDS * 60; i++) { const a = i / 60 / SECONDS * Math.PI * 2; at = [Math.sin(a) * 8, 0, Math.cos(a) * 4]; step(1 / 60, quiet) }
    counts.changes = Math.round(moved.length / SECONDS); counts.moving = new Set(moved).size
  }
  return { errors: found, counts: { ...counts, most, props: [...props] } }
}

/** The preview: this plot's files as plot 1, and everything else from the live game, so it runs on the same engine. */
export function preview({ dir = here, host, double = false, port = 4400, quiet = false } = {}) {
  let v = 1, seen = ''
  const sign = () => files(dir).map(f => { const s = statSync(join(dir, f)); return `${f}:${s.size}:${s.mtimeMs}` }).join('|')
  const timer = setInterval(() => { const s = sign(); if (s !== seen) { if (seen && !quiet) say(`changed: version ${v + 1}`); seen = s; v++ } }, 700)
  const cache = new Map(), types = { '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' }
  const server = createServer(async (q, r) => {
    const path = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/+/, '')
    try {
      if (q.method !== 'GET') return r.writeHead(405).end()
      if (!path) return r.writeHead(302, { location: `/preview.html${double ? '?double' : ''}` }).end()
      if (path === 'plots/index.json') {
        let name = 'Your plot', shop, draws, items = {}
        try { const j = JSON.parse(readFileSync(join(dir, 'plot.json'), 'utf8')); name = j.name || name; shop = shopIn(j).items; draws = drawsIn(j).draws; for (const [k, o] of Object.entries(j.items ?? {})) if (!itemWrong(o)) items[k] = { ...o, v, sold: true } } catch { /* none */ }
        return r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ plots: [{ id: 1, v, name, owner: '', till: PLOT_TILL, items, ...(shop ? { shop, open: true } : {}), ...(draws ? { draws } : {}) }] }))
      }
      const m = /^plots\/1\/v\d+\/(.+)$/.exec(path)
      if (m) { if (!UPLOAD.test(m[1]) || !existsSync(join(dir, m[1]))) return r.writeHead(404).end(); return r.writeHead(200, { 'content-type': types[extname(m[1])], 'cache-control': 'no-store' }).end(readFileSync(join(dir, m[1]))) }
      // wear: the game's own things to wear, whose list it asks for each time it starts; basis: what reads pictures packed for the graphics card. Left out, each
      // was a 404 in every preview, and whoever looked for the reason looked in the plot.
      if (!/^(preview\.html|assets\/[\w.-]+|people\/[\w./-]+|props\/[\w./-]+|wear\/[\w./-]+|basis\/[\w.-]+|sounds\/[\w.-]+|fonts\/[\w.-]+)$/.test(path) || path.includes('..')) return r.writeHead(404).end()
      let got = cache.get(path)
      if (!got) { const a = await fetch(new URL(path, host)); if (!a.ok) return r.writeHead(a.status).end(path === 'preview.html' ? 'This game has no preview yet. Ask the Afterparty team.' : ''); got = { type: a.headers.get('content-type') ?? 'application/octet-stream', body: Buffer.from(await a.arrayBuffer()) }; if (path !== 'preview.html') cache.set(path, got) }
      const head = { 'content-type': got.type, 'cache-control': 'no-store' }
      if (/(^|\/)plotbox-[\w-]{6,}\.js$/.test(path)) head['content-security-policy'] = "default-src 'none'; script-src 'self'; connect-src 'none'" // as the game host has it
      r.writeHead(200, head).end(got.body)
    } catch (e) { if (!r.headersSent) r.writeHead(502).end(String(e.message)) }
  })
  return new Promise(done => server.listen(port, '127.0.0.1', () => { const url = `http://localhost:${server.address().port}/`; if (!quiet) say(`Preview: ${url}\nIt reloads whenever a file changes. Ctrl+C stops it.`); done({ url, close: () => { clearInterval(timer); server.close() } }) }))
}

/** What the last check said of a plot that is over the limit: push says it again under its answer, where it is read. */
let past = ''
const commands = {
  async setup(host, id, code) {
    if (!/^https?:\/\//.test(host ?? '') || !/^\d{1,6}$/.test(id ?? '') || !code) fail('usage: node afterparty.mjs setup <game address> <plot> <code>')
    host = host.replace(/\/?$/, '/')
    const r = await fetch(new URL(`plots/${id}/key`, host), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) }), j = await r.json().catch(() => ({}))
    if (!r.ok) fail(j.message ?? `the game said ${r.status}`)
    mkdirSync(keyDir, { recursive: true }); writeFileSync(keyFile, JSON.stringify({ host, plot: Number(id), key: j.key, ...(j.double ? { double: true } : {}) }, null, 2)); writeFileSync(join(keyDir, '.gitignore'), '*\n')
    const gi = join(here, '.gitignore'); if (!existsSync(gi) || !readFileSync(gi, 'utf8').includes('.afterparty')) writeFileSync(gi, `${existsSync(gi) ? readFileSync(gi, 'utf8').replace(/\n?$/, '\n') : ''}.afterparty/\nnode_modules/\n`)
    writeFileSync(join(here, 'AFTERPARTY.md'), guideFor(j.double)); writeFileSync(join(here, 'plot.d.ts'), TYPES)
    await fresh(conf()) // what is live now, to go on from; the starter only when nothing is
    if (!existsSync(join(here, 'plot.js'))) writeFileSync(join(here, 'plot.js'), STARTER)
    if (!existsSync(join(here, 'plot.json'))) writeFileSync(join(here, 'plot.json'), JSON.stringify({ name: `Plot ${id}`, about: '' }, null, 2) + '\n')
    mkdirSync(join(here, 'files'), { recursive: true })
    say(`Plot ${id} is set up${j.live ? ` (version ${j.live} is live now)` : ''}. Read AFTERPARTY.md, build in plot.js, try it with "node afterparty.mjs preview", send it with "node afterparty.mjs push".`)
  },
  async preview() { const c = conf(); await fresh(c); await preview({ host: c.host, double: c.double }) },
  async check(quiet = false) {
    const list = files(), { problems, notes } = checkFiles(list, f => readFileSync(join(here, f)))
    for (const n of notes) say(`note: ${n}`)
    if (problems.length) { for (const p of problems) console.error(`problem: ${p}`); fail(`${problems.length} to put right before it can go.`) }
    const weight = weightOf(list, f => readFileSync(join(here, f))), known = existsSync(keyFile)
    weight.library = known && /props:/.test(readFileSync(join(here, 'plot.js'), 'utf8')) ? await libraryRows(conf().host) : []
    const { errors, counts } = await tryRun(known && conf().double, weight), used = weight.library.filter(r => counts.props?.includes(r.file))
    weight.files.push(...used); weight.pictures += used.reduce((n, r) => n + r.pictures, 0)
    if (errors.length) { for (const e of errors) console.error(`problem when it ran: ${e}`); fail('Put that right before it can go.') }
    past = overSaid(counts)
    for (const l of weightSaid(weight, counts)) say(l)
    if (!quiet) say(`Looks right: ${list.length} files, up to ${counts.most} things out in a 20 second run. The review looks at how it plays and what is in it once it is live.`)
    return list
  },
  async push(...note) {
    const c = conf(), list = await commands.check(true), { upload } = await call(c, `plots/${c.plot}/upload`, { method: 'POST' })
    for (const f of list) await call(c, `plots/${c.plot}/upload/${upload}/${f}`, { method: 'PUT', raw: readFileSync(join(here, f)) })
    const j = await call(c, `plots/${c.plot}/upload/${upload}/send`, { method: 'POST', body: { note: note.join(' '), ...(c.have ? { over: c.have } : {}) } })
    has(j.version)
    say(j.state === 'live' ? `Version ${j.version}: ${j.message}` : `Version ${j.version} sent. ${j.message}`)
    if (past) say(`note: ${past}.`)
  },
  async status() {
    const c = conf(), j = await call(c, `plots/${c.plot}/status`)
    say(`Plot ${j.plot}${j.name ? `, ${j.name}` : ''}: ${j.live ? `version ${j.live} is live` : 'nothing live yet'}.`)
    for (const v of j.versions.slice(-10)) say(`  v${v.n} ${v.state === 'refused' ? 'taken down' : v.state}${v.by === 'team' ? ', by the team' : ''}${v.unseen && v.state === 'live' ? ', not looked at yet' : ''}${v.note ? ` (${v.note})` : ''}${v.why ? `: ${v.why}` : ''}`)
    if (typeof j.guide === 'string' && j.guide > GUIDE_DATE) say(`\nThe guide is newer on the game. ${typeof j.news === 'string' ? j.news.replace('<game address>', c.host) : ''}`)
  },
  /** Bring the live version into this folder, whatever is in it: what was here is put aside, not lost. */
  async pull() {
    const c = conf(), j = await call(c, `plots/${c.plot}/status`)
    if (!j.live || !j.files?.includes('plot.js')) fail('Nothing of this plot is live yet.')
    try { await bring(c, j) } catch (e) { fail(e.message) }
  },
  /** Write the guide and plot.d.ts again, from this kit: after downloading a newer one. */
  async guide() {
    const c = conf(); writeFileSync(join(here, 'AFTERPARTY.md'), guideFor(c.double)); writeFileSync(join(here, 'plot.d.ts'), TYPES)
    say(`AFTERPARTY.md and plot.d.ts are up to date (${GUIDE_DATE}). What is new is at the top of AFTERPARTY.md.`)
  },
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, ...args] = process.argv.slice(2)
  if (!Object.hasOwn(commands, cmd ?? '')) fail('usage: node afterparty.mjs setup <game address> <plot> <code> | preview | check | push ["what changed"] | status | pull | guide')
  await commands[cmd](...args)
}
