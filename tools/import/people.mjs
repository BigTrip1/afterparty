#!/usr/bin/env node
// The guests and the staff, from the game's own copies of Microsoft Rocketbox people (MIT, see source/LICENSE.txt).
// Dressed for a night out, lighter, only the moves they need, and each drawn in one go. node tools/import/people.mjs [folder]
import { readFileSync, writeFileSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, prune, weld, simplifyPrimitive, resample, meshopt, dequantize } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
const here = p => new URL(p, import.meta.url), out = process.argv[2] ?? 'files'

// ---- Clothes. A rule looks at one point of the picture (hue 0-360, sat and light 0-1, and where: x across, y down) and gives cloth, or nothing.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
/** Cloth of a colour: folds keep their light and dark. mid: how light the old cloth is on average. sequins: glitter. flat: how much of an old pattern to lose. */
const cloth = (col, mid, { sequins = 0, flat = 0, deep = 0.75 } = {}) => ({ col: hex(col), mid, sequins, flat, deep })
const skin = (h, s, v) => h > 6 && h < 40 && s > 0.2 && s < 0.68 && v > 0.55
const side = x => x < 0.32 || x > 0.68
const IVORY = cloth('#efe4cd', 0.075), GOLD = cloth('#d9a030', 0.72, { sequins: 0.75 }), EMERALD = cloth('#0c8a58', 0.27, { sequins: 0.8 }), CRIMSON = cloth('#a80f28', 0.33)
const WEAR = {
  tux: (h, s, v, x, y) => (s > 0.5 && v > 0.25 && h < 20 ? cloth('#0b0b0e', 0.5) : v < 0.35 && !(side(x) && y < 0.42) && !(y > 0.7 && x > 0.18 && x < 0.82 && (x < 0.33 || x > 0.67)) ? IVORY : null),
  velvet: (h, s, v, x, y) => (skin(h, s, v) || (s > 0.45 && v > 0.2) ? null : side(x) && y < 0.42 ? cloth('#0c0d14', 0.12) : v > 0.1 && y < 0.8 ? cloth('#1d2a63', 0.33, { deep: 0.9 }) : null),
  waiter: (h, s, v, x, y) => (skin(h, s, v) && y > 0.78 ? null : side(x) && y < 0.42 ? cloth('#101014', 0.38) : side(x) && y < 0.86 && s < 0.3 ? cloth('#f1eee6', 0.45, { flat: 0.2 }) : !side(x) && y < 0.96 && s < 0.35 ? cloth('#15151b', 0.4, { flat: 0.85 }) : null),
  gold: (h, s, v, x, y) => (skin(h, s, v) ? null : !side(x) && y < 0.86 ? GOLD : side(x) && y > 0.5 && y < 0.7 ? cloth('#121216', 0.5) : null),
  emerald: (h, s, v, x, y) => (skin(h, s, v) ? null : side(x) && y > 0.55 ? cloth('#101014', 0.38) : !side(x) && y < 0.86 && s < 0.35 ? EMERALD : null),
  rose: (h, s, v) => (h > 260 && h < 330 && s > 0.3 ? cloth('#d3145f', 0.42, { deep: 0.9 }) : null),
  teal: (h, s, v, x, y) => (y < 0.27 && (x < 0.25 || x > 0.75) ? null : side(x) && y > 0.55 ? cloth('#ece6d8', 0.42) : y < 0.8 && s > 0.1 && (h < 30 || h > 330) && v > 0.35 && !(Math.abs(x - 0.5) < 0.05 && y > 0.36 && y < 0.5) ? cloth('#0d8f95', 0.82, { deep: 1 }) : null),
  crimson: (h, s, v, x, y) => (skin(h, s, v) || (s < 0.12 && v > 0.45) || (side(x) && y > 0.55) || y < 0.27 && side(x) ? null : v > 0.12 ? CRIMSON : null),
  champagne: (h, s, v, x, y) => (h > 195 && h < 260 && s > 0.15 && v > 0.15 ? cloth('#d8bd84', 0.42) : null),
}
const hsv = (r, g, b) => {
  const v = Math.max(r, g, b), d = v - Math.min(r, g, b)
  const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, v ? d / v : 0, v]
}
async function dress(bytes, wear) {
  const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), rule = WEAR[wear]
  if (rule) for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 4, [r, g, b] = [0, 1, 2].map(k => data[i + k] / 255)
    if (r + g + b < 0.03) continue
    const [h, s, v] = hsv(r, g, b), c = rule(h, s, v, x / info.width, y / info.height)
    if (!c) continue
    const fold = Math.min(1.7, (v / c.mid) ** c.deep), n = ((Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1 + 1) % 1
    const k = (fold * (1 - c.flat) + c.flat) * (1 - c.sequins * 0.5 + c.sequins * (n > 0.86 ? 1.7 : n * 0.8))
    for (let q = 0; q < 3; q++) data[i + q] = Math.max(0, Math.min(255, Math.round(255 * (c.col[q] * k + (c.sequins && n > 0.95 ? 0.25 : 0)))))
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
}

// ---- The cast: [file, who, clothes, moves, share of the body and of the head to keep]
const CAST = [
  ['guard', 'business-male-01', '', ['Idle'], 0.24, 0.3],
  ['boss', 'male-adult-03', 'velvet', ['Idle'], 0.3, 0.36],
  ['host', 'female-adult-09', 'crimson', ['Idle', 'Wave'], 0.3, 0.36],
  ['npc-mix', 'male-adult-13', 'waiter', ['Idle'], 0.3, 0.36],
  ['npc-club-a', 'female-party-01', 'gold', ['Dance'], 0.32, 0.34],
  ['npc-club-b', 'female-adult-13', 'emerald', ['Dance'], 0.3, 0.34],
  ['npc-bar-a', 'female-adult-03', 'rose', ['Sit'], 0.3, 0.34],
  ['npc-bar-b', 'female-adult-05', 'teal', ['Sit'], 0.3, 0.34],
  ['npc-walk-a', 'female-adult-15', 'champagne', ['Walk'], 0.3, 0.34],
  ['npc-walk-b', 'business-male-01', 'tux', ['Walk'], 0.28, 0.34],
]
/** Where each picture goes on the one sheet, 768 x 512: the body whole, the head and the hair at a quarter of the size. */
const SLOT = { body: [0, 0, 512, 512], head: [512, 0, 256, 256], opacity: [512, 256, 256, 256] }
for (const [file, who, wear, moves, keepBody, keepHead] of CAST) {
  const doc = await io.readBinary(new Uint8Array(readFileSync(here(`./source/${who}.glb`)))), root = doc.getRoot()
  for (const a of root.listAnimations()) {
    if (!moves.includes(a.getName())) { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); continue }
    // Fingers hold still, and nothing grows: that is most of the file.
    for (const c of a.listChannels()) {
      const node = c.getTargetNode(), path = c.getTargetPath()
      if (path === 'scale' || /Finger|Toe|Jaw|Eye|Lip|Brow|Tongue|Cheek|Lid/i.test(node?.getName() ?? '')) {
        if (path === 'rotation' && node) node.setRotation(c.getSampler().getOutput().getElement(0, []))
        c.dispose()
      }
    }
  }
  await doc.transform(dequantize(), weld(), resample({ tolerance: 0.0008 }))
  const prims = root.listMeshes().flatMap(m => m.listPrimitives().map(p => ({ m, p, kind: /head/i.test(p.getMaterial().getName()) ? 'head' : /opacity/i.test(p.getMaterial().getName()) ? 'opacity' : 'body' })))
  const layers = []
  for (const { p, kind } of prims) {
    const img = p.getMaterial().getBaseColorTexture().getImage(), [x, y, w, h] = SLOT[kind]
    const pic = kind === 'body' ? await dress(Buffer.from(img), wear) : sharp(Buffer.from(img)).ensureAlpha()
    let buf = await (await sharp(await pic.png().toBuffer()).resize(w, h, { fit: 'fill' })).png().toBuffer()
    if (kind !== 'opacity') buf = await sharp(await sharp(buf).removeAlpha().png().toBuffer()).ensureAlpha(1).png().toBuffer()
    layers.push({ input: buf, left: x, top: y })
    simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: kind === 'body' ? keepBody : kind === 'head' ? keepHead : 0.42, error: kind === 'opacity' ? 0.03 : 0.012, lockBorder: false })
    const uv = p.getAttribute('TEXCOORD_0').clone(), el = []
    for (let i = 0; i < uv.getCount(); i++) { uv.getElement(i, el); uv.setElement(i, [(x + 0.5 + (el[0] - Math.floor(Math.min(0.9999, el[0]))) * (w - 1)) / 768, (y + 0.5 + (el[1] - Math.floor(Math.min(0.9999, el[1]))) * (h - 1)) / 512]) }
    p.setAttribute('TEXCOORD_0', uv)
  }
  const sheet = await sharp({ create: { width: 768, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } } }).composite(layers.map(l => ({ ...l, blend: 'over' }))).raw().toBuffer({ resolveWithObject: true })
  // Hair is cut out by its alpha: put the real alpha of the hair back, since laying it on black made it solid.
  const hair = layers.find(l => l.left === 512 && l.top === 256)
  if (hair) { const a = await sharp(hair.input).raw().toBuffer(); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const f = (y * 256 + x) * 4, t = ((y + 256) * 768 + x + 512) * 4; for (let k = 0; k < 4; k++) sheet.data[t + k] = a[f + k] } }
  const tex = doc.createTexture('all').setMimeType('image/webp').setImage(new Uint8Array(await sharp(sheet.data, { raw: { width: 768, height: 512, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toBuffer()))
  const mat = doc.createMaterial('person').setBaseColorTexture(tex).setMetallicFactor(0).setRoughnessFactor(0.72)
  if (hair) mat.setAlphaMode('MASK').setAlphaCutoff(0.45).setDoubleSided(true)
  // One part out of the three.
  const names = ['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'], all = Object.fromEntries(names.map(n => [n, []])), idx = []
  let base = 0
  const nodes = root.listNodes().filter(n => n.getMesh()), skins = new Set(nodes.map(n => n.getSkin()))
  if (skins.size > 1) { const [a, ...rest] = [...skins].map(s => s.listJoints().map(j => j.getName()).join()); if (rest.some(r => r !== a)) throw new Error(`${who}: its parts hang on different bones`) }
  for (const { p } of prims) {
    const used = new Map(), I = p.getIndices().getArray(), get = names.map(n => p.getAttribute(n)), e = []
    for (const i of I) { if (!used.has(i)) { used.set(i, base + used.size); get.forEach((g, k) => { g.getElement(i, e); all[names[k]].push(...e.slice(0, g.getElementSize())) }) } idx.push(used.get(i)) }
    base += used.size
  }
  const buffer = root.listBuffers()[0], one = doc.createPrimitive().setMaterial(mat).setIndices(doc.createAccessor().setType('SCALAR').setArray(Uint16Array.from(idx)).setBuffer(buffer))
  for (const n of names) one.setAttribute(n, doc.createAccessor().setType({ POSITION: 'VEC3', NORMAL: 'VEC3', TEXCOORD_0: 'VEC2', JOINTS_0: 'VEC4', WEIGHTS_0: 'VEC4' }[n]).setArray(n === 'JOINTS_0' ? Uint16Array.from(all[n]) : Float32Array.from(all[n])).setBuffer(buffer))
  nodes[0].setMesh(doc.createMesh('person').addPrimitive(one))
  for (const n of nodes.slice(1)) n.dispose()
  for (const { m } of prims) m.dispose()
  root.getAsset().copyright = 'Microsoft Rocketbox, (c) 2020 Microsoft, MIT licence. Clothes recoloured and simplified.'
  await doc.transform(prune({ keepLeaves: true }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'high' }))
  const glb = await io.writeBinary(doc)
  writeFileSync(here(`../../${out}/${file}.glb`), glb)
  console.log(file.padEnd(11), who.padEnd(17), (wear || 'as he is').padEnd(10), idx.length / 3, 'triangles', Math.round(glb.length / 1024), 'KB', root.listAnimations().map(a => a.getName()).join())
}
