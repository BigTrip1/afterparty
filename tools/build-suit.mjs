#!/usr/bin/env node
// White suit skinned to the game people's Bip01 bones. Does not rewrite SOLIDS.
// node tools/build-suit.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const kat = parseGlb(readFileSync(join(root, 'files', 'kat.glb')))

function parseGlb(buf) {
  const jsonLen = buf.readUInt32LE(12)
  return JSON.parse(buf.toString('utf8', 20, 20 + jsonLen).replace(/\0+$/, ''))
}

const mul4 = (a, b) => {
  const o = new Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
  }
  return o
}
const ident = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
const compose = (t = [0, 0, 0], r = [0, 0, 0, 1], s = [1, 1, 1]) => {
  const [x, y, z, w] = r, xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, wx = w * x, wy = w * y, wz = w * z
  const rm = [
    1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy), 0,
    2 * (xy - wz), 1 - 2 * (xx + zz), 2 * (yz + wx), 0,
    2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (xx + yy), 0,
    0, 0, 0, 1,
  ]
  const sm = [s[0], 0, 0, 0, 0, s[1], 0, 0, 0, 0, s[2], 0, 0, 0, 0, 1]
  const tm = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, t[0], t[1], t[2], 1]
  return mul4(tm, mul4(rm, sm))
}
const invert = m => {
  const a = [
    [m[0], m[4], m[8], m[12]],
    [m[1], m[5], m[9], m[13]],
    [m[2], m[6], m[10], m[14]],
    [m[3], m[7], m[11], m[15]],
  ]
  const n = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
  for (let i = 0; i < 4; i++) {
    let p = i
    for (let j = i + 1; j < 4; j++) if (Math.abs(a[j][i]) > Math.abs(a[p][i])) p = j
    ;[a[i], a[p]] = [a[p], a[i]]; [n[i], n[p]] = [n[p], n[i]]
    const d = a[i][i] || 1e-12
    for (let k = 0; k < 4; k++) { a[i][k] /= d; n[i][k] /= d }
    for (let j = 0; j < 4; j++) if (j !== i) {
      const f = a[j][i]
      for (let k = 0; k < 4; k++) { a[j][k] -= f * a[i][k]; n[j][k] -= f * n[i][k] }
    }
  }
  const o = ident()
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = n[r][c]
  return o
}
const xform = (m, p) => [
  m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
  m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
  m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
]

const nodes = kat.nodes.map(n => ({ ...n }))
const parentOf = new Array(nodes.length).fill(-1)
nodes.forEach((n, i) => (n.children || []).forEach(c => { parentOf[c] = i }))
const world = nodes.map(() => ident())
const order = []
const walk = i => { order.push(i); (nodes[i].children || []).forEach(walk) }
walk(kat.scenes[0].nodes[0])
for (const i of order) {
  const n = nodes[i]
  const local = n.matrix || compose(n.translation, n.rotation, n.scale)
  world[i] = parentOf[i] < 0 ? local : mul4(world[parentOf[i]], local)
}
const joints = kat.skins[0].joints.slice()
const jointName = i => nodes[i].name
const named = Object.fromEntries(joints.map((j, i) => [jointName(j), i]))
const at = name => xform(world[joints[named[name]]], [0, 0, 0])
const ibm = joints.map(j => invert(world[j]))

const CLOTH = [0.96, 0.94, 0.90]
const TRIM = [0.08, 0.08, 0.09]
const parts = {
  paint: { pos: [], nor: [], uv: [], col: [], joints: [], weights: [], idx: [] },
  'paint-trim': { pos: [], nor: [], uv: [], col: [], joints: [], weights: [], idx: [] },
}

const addVert = (p, mat, point, normal, js, ws) => {
  p.pos.push(...point)
  p.nor.push(...normal)
  p.uv.push(point[0] * 2 + 0.5, point[1] * 0.6)
  p.col.push(...mat)
  const four = [0, 0, 0, 0], w = [0, 0, 0, 0]
  let sum = 0
  js.forEach((j, i) => { four[i] = j; w[i] = ws[i]; sum += ws[i] })
  if (!sum) { four[0] = named['Bip01 Spine2']; w[0] = 1; sum = 1 }
  p.joints.push(...four)
  p.weights.push(...w.map(v => v / sum))
}

const pushTri = (p, a, b, c) => p.idx.push(a, b, c)

const blendNear = (point, names) => {
  const d = names.map(n => {
    const q = at(n)
    const dist = Math.hypot(point[0] - q[0], point[1] - q[1], point[2] - q[2]) || 0.001
    return { j: named[n], w: 1 / (dist * dist) }
  }).sort((a, b) => b.w - a.w).slice(0, 4)
  return { js: d.map(x => x.j), ws: d.map(x => x.w) }
}

const loft = (matRgb, rings, names) => {
  const p = matRgb === TRIM ? parts['paint-trim'] : parts.paint
  const base = p.pos.length / 3
  const n = rings[0].length
  rings.forEach(ring => {
    ring.forEach((pt, i) => {
      const prev = ring[(i + n - 1) % n], next = ring[(i + 1) % n]
      const nx = next[0] - prev[0], nz = next[2] - prev[2]
      const nor = [nz, 0.15, -nx]
      const L = Math.hypot(nor[0], nor[1], nor[2]) || 1
      const { js, ws } = blendNear(pt, names)
      addVert(p, matRgb, pt, [nor[0] / L, nor[1] / L, nor[2] / L], js, ws)
    })
  })
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < n; i++) {
      const a = base + r * n + i, b = base + r * n + (i + 1) % n
      const c = base + (r + 1) * n + i, d = base + (r + 1) * n + (i + 1) % n
      pushTri(p, a, b, d); pushTri(p, a, d, c)
    }
  }
}

const oval = (y, rx, rz, cx = 0, cz = 0, n = 10) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2
  return [cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz]
})

const spine = at('Bip01 Spine'), spine1 = at('Bip01 Spine1'), spine2 = at('Bip01 Spine2')
const neck = at('Bip01 Neck')
const lArm = at('Bip01 L UpperArm'), rArm = at('Bip01 R UpperArm')
const lFore = at('Bip01 L Forearm'), rFore = at('Bip01 R Forearm')
const lHand = at('Bip01 L Hand'), rHand = at('Bip01 R Hand')
const pelvis = at('Bip01 Pelvis')

const TORSO = ['Bip01 Pelvis', 'Bip01 Spine', 'Bip01 Spine1', 'Bip01 Spine2', 'Bip01 Neck']
const LEFT = ['Bip01 Spine2', 'Bip01 L Clavicle', 'Bip01 L UpperArm', 'Bip01 L Forearm', 'Bip01 L Hand']
const RIGHT = ['Bip01 Spine2', 'Bip01 R Clavicle', 'Bip01 R UpperArm', 'Bip01 R Forearm', 'Bip01 R Hand']

const hipY = pelvis[1] + 0.04
const chestY = spine2[1]
const collarY = neck[1] - 0.02
loft(CLOTH, [
  oval(hipY, 0.16, 0.11, 0, 0.01),
  oval(spine[1], 0.18, 0.12, 0, 0.02),
  oval(spine1[1], 0.2, 0.13, 0, 0.03),
  oval(chestY, 0.21, 0.14, 0, 0.02),
  oval(collarY, 0.12, 0.1, 0, 0.01, 10),
], TORSO)
loft(TRIM, [
  oval(chestY - 0.02, 0.09, 0.145, 0, 0.04, 8),
  oval(collarY + 0.02, 0.07, 0.11, 0, 0.05, 8),
], ['Bip01 Spine2', 'Bip01 Neck'])

const sleeve = (shoulder, elbow, wrist, names) => {
  const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  loft(CLOTH, [
    oval(shoulder[1], 0.075, 0.07, shoulder[0], shoulder[2], 8),
    oval(elbow[1], 0.055, 0.052, elbow[0] * 0.92, elbow[2], 8),
    oval(wrist[1] + 0.02, 0.042, 0.04, wrist[0] * 0.85, wrist[2], 8),
  ], names)
  void along
}
sleeve(lArm, lFore, lHand, LEFT)
sleeve(rArm, rFore, rHand, RIGHT)

const pTrim = parts['paint-trim']
const shirt = (x0, x1, y0, y1, z) => {
  const base = pTrim.pos.length / 3
  const pts = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]
  pts.forEach(pt => addVert(pTrim, TRIM, pt, [0, 0, 1], [named['Bip01 Spine2'], named['Bip01 Spine1']], [0.7, 0.3]))
  pushTri(pTrim, base, base + 1, base + 2); pushTri(pTrim, base, base + 2, base + 3)
}
shirt(-0.018, 0.018, hipY + 0.12, collarY - 0.04, 0.145)

const view = (bytes, stride) => {
  const pad = (4 - (bytes.length % 4)) % 4
  const buf = pad ? Buffer.concat([bytes, Buffer.alloc(pad)]) : bytes
  return buf
}

const chunks = []
let offset = 0
const pushBuf = bytes => {
  const buf = view(bytes)
  const i = chunks.length
  chunks.push({ byteOffset: offset, byteLength: bytes.length, data: buf })
  offset += buf.length
  return i
}

const accessors = []
const bufferViews = []
const addF32 = (list, type, n, withMin) => {
  const a = Float32Array.from(list)
  const bv = pushBuf(Buffer.from(a.buffer))
  bufferViews.push({ buffer: 0, byteOffset: chunks[bv].byteOffset, byteLength: a.byteLength })
  const acc = { bufferView: bufferViews.length - 1, componentType: 5126, count: list.length / n, type }
  if (withMin) {
    acc.min = Array(n).fill(Infinity); acc.max = Array(n).fill(-Infinity)
    for (let i = 0; i < a.length; i++) { acc.min[i % n] = Math.min(acc.min[i % n], a[i]); acc.max[i % n] = Math.max(acc.max[i % n], a[i]) }
  }
  accessors.push(acc)
  return accessors.length - 1
}
const addU16 = (list, type, n) => {
  const a = Uint16Array.from(list)
  const bv = pushBuf(Buffer.from(a.buffer))
  bufferViews.push({ buffer: 0, byteOffset: chunks[bv].byteOffset, byteLength: a.byteLength })
  accessors.push({ bufferView: bufferViews.length - 1, componentType: 5123, count: list.length / n, type })
  return accessors.length - 1
}
const addU32 = list => {
  const a = Uint32Array.from(list)
  const bv = pushBuf(Buffer.from(a.buffer))
  bufferViews.push({ buffer: 0, byteOffset: chunks[bv].byteOffset, byteLength: a.byteLength })
  accessors.push({ bufferView: bufferViews.length - 1, componentType: 5125, count: list.length, type: 'SCALAR' })
  return accessors.length - 1
}

const ibmFlat = ibm.flat()
const ibmAcc = addF32(ibmFlat, 'MAT4', 16, false)
const primitives = []
const materials = [
  { name: 'paint', pbrMetallicRoughness: { baseColorFactor: [...CLOTH, 1], metallicFactor: 0, roughnessFactor: 0.45 } },
  { name: 'paint-trim', pbrMetallicRoughness: { baseColorFactor: [...TRIM, 1], metallicFactor: 0.1, roughnessFactor: 0.35 } },
]
for (const [name, p] of Object.entries(parts)) {
  if (!p.idx.length) continue
  primitives.push({
    attributes: {
      POSITION: addF32(p.pos, 'VEC3', 3, true),
      NORMAL: addF32(p.nor, 'VEC3', 3, false),
      TEXCOORD_0: addF32(p.uv, 'VEC2', 2, false),
      COLOR_0: addF32(p.col, 'VEC3', 3, false),
      JOINTS_0: addU16(p.joints, 'VEC4', 4),
      WEIGHTS_0: addF32(p.weights, 'VEC4', 4, false),
    },
    indices: addU32(p.idx),
    material: name === 'paint' ? 0 : 1,
  })
}

nodes[81] = { name: 'suit', mesh: 0, skin: 0 }
const json = {
  asset: { version: '2.0', generator: 'afterparty plot 13 skinned suit' },
  scene: 0,
  scenes: [{ nodes: [82] }],
  nodes,
  meshes: [{ name: 'suit', extras: { shows: 'legs' }, primitives }],
  skins: [{ name: 'Bip01', joints, inverseBindMatrices: ibmAcc }],
  materials,
  accessors,
  bufferViews,
  buffers: [{ byteLength: offset }],
}
let text = Buffer.from(JSON.stringify(json), 'utf8')
if (text.length % 4) text = Buffer.concat([text, Buffer.alloc(4 - (text.length % 4), 0x20)])
const bin = Buffer.concat(chunks.map(c => c.data))
const head = Buffer.alloc(12), jsonHead = Buffer.alloc(8), binHead = Buffer.alloc(8)
head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + text.length + 8 + bin.length, 8)
jsonHead.writeUInt32LE(text.length, 0); jsonHead.writeUInt32LE(0x4e4f534a, 4)
binHead.writeUInt32LE(bin.length, 0); binHead.writeUInt32LE(0x004e4942, 4)
const glb = Buffer.concat([head, jsonHead, text, binHead, bin])
writeFileSync(join(root, 'files', 'suit.glb'), glb)
const tris = primitives.reduce((s, p) => s + accessors[p.indices].count / 3, 0)
const lo = accessors[primitives[0].attributes.POSITION].min, hi = accessors[primitives[0].attributes.POSITION].max
console.log(`suit ${tris} triangles  ${(glb.length / 1024).toFixed(0)} KB  y ${lo[1].toFixed(2)}..${hi[1].toFixed(2)}  bones ${joints.length}`)
console.log('pelvis', pelvis.map(n => n.toFixed(3)).join(', '), 'spine2', spine2.map(n => n.toFixed(3)).join(', '), 'neck', neck.map(n => n.toFixed(3)).join(', '))
console.log('L arm', lArm.map(n => n.toFixed(3)).join(', '), 'L hand', lHand.map(n => n.toFixed(3)).join(', '))
