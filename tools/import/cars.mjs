#!/usr/bin/env node
// Four show cars from one open model: "Car Concept" by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0 (from a CC0 model by Unity Fan).
// Changed: logos, plate and interior left out, far fewer triangles, new paint, and splitters, wings and proportions of our own.
// node tools/import/cars.mjs   (npm ci in this folder first)
import { readFileSync, writeFileSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptSimplifier as S } from 'meshoptimizer'
import { Mesh, rgb, norm, sub, cross, add, mul } from '../lib/mesh.mjs'

await S.ready
const here = p => new URL(p, import.meta.url)
const doc = await new NodeIO().registerExtensions(ALL_EXTENSIONS).readBinary(new Uint8Array(readFileSync(here('./source/car-concept.glb'))))
const LEAVE = /^Interior|License|Wipers|HoodInterior02|HandleBase|^Engine|^Axles|BrakePad$/

/** Every part in the car's own metres: { name, mat, pos, nor, idx }. */
const parts = []
for (const node of doc.getRoot().listNodes()) {
  const mesh = node.getMesh()
  if (!mesh || LEAVE.test(node.getName())) continue
  const m = node.getWorldMatrix()
  for (const p of mesh.listPrimitives()) {
    const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), I = p.getIndices(), n = P.getCount(), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const a = P.getElement(i, []), b = N.getElement(i, [])
      for (let k = 0; k < 3; k++) { pos[i * 3 + k] = m[k] * a[0] + m[4 + k] * a[1] + m[8 + k] * a[2] + m[12 + k]; nor[i * 3 + k] = m[k] * b[0] + m[4 + k] * b[1] + m[8 + k] * b[2] }
      const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1
      for (let k = 0; k < 3; k++) nor[i * 3 + k] /= l
    }
    parts.push({ name: node.getName() || 'Tyre', mat: p.getMaterial()?.getName() || 'Black', pos, nor, idx: Uint32Array.from(I.getArray()) })
  }
}

/** Several parts as one, with points at the same place and with the same slope made one, then cut down to about `want` triangles. */
function lighter(list, want, off = 0.03, slope = 0.35) {
  const key = new Map(), pos = [], nor = [], idx = []
  for (const p of list) {
    const to = []
    for (let i = 0; i < p.pos.length / 3; i++) {
      const a = [0, 1, 2].map(k => p.pos[i * 3 + k]), b = [0, 1, 2].map(k => p.nor[i * 3 + k]), id = [...a.map(v => Math.round(v * 5000)), ...b.map(v => Math.round(v * 6))].join()
      let at = key.get(id)
      if (at === undefined) { at = pos.length / 3; key.set(id, at); pos.push(...a); nor.push(...b) }
      to.push(at)
    }
    for (let i = 0; i < p.idx.length; i += 3) { const [a, b, c] = [to[p.idx[i]], to[p.idx[i + 1]], to[p.idx[i + 2]]]; if (a !== b && b !== c && a !== c) idx.push(a, b, c) }
  }
  const P = Float32Array.from(pos), N = Float32Array.from(nor)
  const [out] = S.simplifyWithAttributes(Uint32Array.from(idx), P, 3, N, 3, [slope, slope, slope], null, Math.floor(want) * 3, off, ['Prune'])
  return { P, N, I: out }
}

const pick = (name, mat) => parts.filter(p => name.test(p.name) && (!mat || mat.test(p.mat)))
const PAINT = /^Paint 1/, SECOND = /^Paint 2/
/** What the car is made of: [what it is, its parts, how many triangles to keep, how far a surface may move]. */
const RECIPE = [
  ['paint', pick(/^BodyHood$/, PAINT), 620, 0.02], ['paint', pick(/^BodyRearPanels/, PAINT), 760, 0.02], ['paint', pick(/^BodyPillars/, PAINT), 420, 0.02],
  ['paint', pick(/^BodyDoor.Color1/, PAINT), 460, 0.02], ['paint', pick(/MirrorColor1/, PAINT), 90, 0.05],
  ['second', pick(/^BodyPanelsColor2/), 620, 0.02], ['second', pick(/^BodyDoor.Color2/), 150, 0.03], ['roof', pick(/^BodyRoofPanel/), 60, 0.03],
  ['black', pick(/HoodTopgrill/), 170, 0.05], ['black', pick(/MirrorColor2|Handle0/), 130, 0.08], ['black', pick(/HoodInterior01|HoodUnder/), 130, 0.08], ['black', pick(/Gasket|TaillightsPanels/), 170, 0.05],
  ['black', pick(/^BodyUnderside/), 120, 0.08],
  ['glass', pick(/^BodyWindshield$/), 110, 0.03], ['glass', pick(/^BodyRearwindow/), 90, 0.03], ['glass', pick(/^BodyDoor.Window$|RearSides/), 130, 0.03],
  ['head', pick(/Headlights/), 90, 0.05], ['tail', pick(/^BodyTaillights$/), 60, 0.05], ['amber', pick(/Turnsignals/), 24, 0.08],
]
const body = RECIPE.map(([what, list, want, off]) => { if (!list.length) throw new Error(`no parts for ${what} ${want}`); return { what, ...lighter(list, want, off) } })
// One wheel at a time: rims thinned hard, tyres kept round.
const WHEELS = ['FrontL', 'FrontR', 'RearL', 'RearR'].map((w, i) => {
  const front = w[0] === 'F', left = w.endsWith('L'), mine = p => (left ? p.pos[0] > 0 : p.pos[0] < 0) && (front ? p.pos[2] > 0 : p.pos[2] < 0)
  const tyres = parts.filter(p => /^Tire/.test(p.mat) && mine(p)), rim = pick(new RegExp(`^Wheel${w}Rim`))
  return [
    { what: 'tyre', ...lighter(tyres, 170, 0.03) },
    { what: 'rimDark', ...lighter(rim.filter(p => p.mat === 'Rim1'), 330, 0.06, 0.15) },
    { what: 'rim', ...lighter(rim.filter(p => p.mat === 'Rim2'), 150, 0.06, 0.15) },
    { what: 'disc', ...lighter(pick(new RegExp(`^Wheel${w}BrakeDisc`)), 50, 0.08) },
  ]
}).flat()

// What the bodywork looks like from straight ahead or straight behind: where a line at (x, y) first meets it.
const shell = body.filter(b => ['paint', 'second'].includes(b.what))
function meets(x, y, way) {
  let best = null
  for (const b of shell) for (let i = 0; i < b.I.length; i += 3) {
    const [p, q, r] = [0, 1, 2].map(k => { const at = b.I[i + k] * 3; return [b.P[at], b.P[at + 1], b.P[at + 2]] })
    const d = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1])
    if (Math.abs(d) < 1e-9) continue
    const u = ((q[1] - r[1]) * (x - r[0]) + (r[0] - q[0]) * (y - r[1])) / d, v = ((r[1] - p[1]) * (x - r[0]) + (p[0] - r[0]) * (y - r[1])) / d, w = 1 - u - v
    if (u < -0.001 || v < -0.001 || w < -0.001) continue
    const z = u * p[2] + v * q[2] + w * r[2]
    if (best === null || z * way > best * way) best = z
  }
  return best
}
/** A patch laid on the nose (way 1) or the tail (way -1), following its curve. corners: [x, y] low left, low right, high right, high left. */
function patch(corners, way, across, up, out = 0.008) {
  const P = [], N = [], I = [], row = across + 1
  for (let j = 0; j <= up; j++) for (let i = 0; i <= across; i++) {
    const u = i / across, v = j / up, at = k => (corners[0][k] * (1 - u) + corners[1][k] * u) * (1 - v) + (corners[3][k] * (1 - u) + corners[2][k] * u) * v
    const x = at(0), y = at(1), z = meets(x, y, way) ?? meets(x * 0.96, y, way) ?? way * 1.9
    P.push(x, y, z + way * out); N.push(0, 0.1, way)
  }
  for (let j = 0; j < up; j++) for (let i = 0; i < across; i++) {
    const a = j * row + i, q = [a, a + 1, a + row + 1, a, a + row + 1, a + row]
    I.push(...(way > 0 ? q : [q[0], q[2], q[1], q[3], q[5], q[4]]))
  }
  return { P, N, I }
}
const flip = c => [[-c[1][0], c[1][1]], [-c[0][0], c[0][1]], [-c[3][0], c[3][1]], [-c[2][0], c[2][1]]]
const INTAKE = [[0.5, 0.26], [0.86, 0.3], [0.9, 0.44], [0.58, 0.4]], FANG = [[0.9, 0.3], [0.93, 0.3], [0.96, 0.52], [0.93, 0.52]]
const PATCHES = [
  ['trim', '#050506', patch(INTAKE, 1, 6, 2)], ['trim', '#050506', patch(flip(INTAKE), 1, 6, 2)],
  ['trim', '#050506', patch([[-0.36, 0.2], [0.36, 0.2], [0.42, 0.31], [-0.42, 0.31]], 1, 8, 1)],
  ['trim', '#08080a', patch([[-0.92, 0.7], [0.92, 0.7], [0.9, 0.82], [-0.9, 0.82]], -1, 14, 2, 0.006)], // the dark band behind the lights
  ['tail', '#ffffff', patch([[-0.88, 0.755], [0.88, 0.755], [0.88, 0.785], [-0.88, 0.785]], -1, 14, 1, 0.014)],
  ['trim', '#08080a', patch([[-0.74, 0.22], [0.74, 0.22], [0.62, 0.42], [-0.62, 0.42]], -1, 10, 2)],
]

// The game draws a rough version of any part of 500 triangles or more, and that smears one colour into the next. So no part here is that big.
const FULL = 440
const MATS = {
  paint: { rough: 0.2, metal: 0.25 }, // very metallic paint looks black in the game
  panel: { rough: 0.34, metal: 0.05 }, // the black panels: never in one part with the paint
  trim: { rough: 0.45, metal: 0.1 },
  glass: { rough: 0.05, metal: 0.4 },
  alloy: { rough: 0.25, metal: 0.45 },
  head: { glow: '#e8f4ff', strength: 2.2 }, tail: { glow: '#ff1a22', strength: 2.2 },
}
for (const k of ['paint', 'trim', 'alloy']) MATS[`${k}+`] = MATS[k] // wings, splitters and pipes
const LOOKS = {
  // Track car: low, wide, a tall wing and a splitter.
  'car-volt': { paint: '#27a80f', second: '#0c0d10', roof: '#0c0d10', rim: '#c9ff3a', rimDark: '#101114', size: [0.94, 0.99, 1], wing: 'tall', splitter: true, stripe: '#0c0d10' },
  // Grand tourer: long, clean, all one silver, bright alloys.
  'car-silver': { paint: '#8b939c', second: '#2b2f35', roof: '#16181b', rim: '#f2f4f6', rimDark: '#8f959d', size: [0.94, 1.02, 1.03], wing: '' },
  // The classic: deep red, black roof, gold wheels, a small lip on the tail.
  'car-crimson': { paint: '#a80612', second: '#0d0c0e', roof: '#0d0c0e', rim: '#e8b84a', rimDark: '#6e5220', size: [0.94, 1, 1], wing: 'lip' },
  // Hypercar: electric blue with a white spine, a low wing and fins.
  'car-azure': { paint: '#0737c4', second: '#0a0f1f', roof: '#0a0f1f', rim: '#e9eef5', rimDark: '#14171d', size: [0.94, 0.98, 1.02], wing: 'low', splitter: true, stripe: '#eef3fb' },
}
const SCALE = 0.95

/** The part of the car, of this material, that still has room for a triangle. */
function room(m, mat) {
  for (let k = 0; ; k++) {
    const name = k ? `${mat}~${k}` : mat
    MATS[name] ??= MATS[mat]
    if ((m.parts.get(name)?.idx.length ?? 0) / 3 < FULL) return m.part(name)
  }
}
function put(m, mat, part, col, size, shade = 1) {
  // From one side to the other, so that what is cut apart is cut in few places.
  const across = [], X3 = t => part.P[part.I[t] * 3] + part.P[part.I[t + 1] * 3] + part.P[part.I[t + 2] * 3]
  for (let t = 0; t < part.I.length; t += 3) across.push(t)
  across.sort((a, b) => X3(a) - X3(b))
  let p = null, first = 0, used = new Map()
  for (const t of across) {
    const now = room(m, mat)
    if (now !== p) { p = now; first = p.pos.length / 3; used = new Map() }
    for (const i of [part.I[t], part.I[t + 1], part.I[t + 2]]) {
    let at = used.get(i)
    if (at === undefined) {
      at = used.size; used.set(i, at)
      const a = [0, 1, 2].map(k => part.P[i * 3 + k] * size[k] * SCALE), n = norm([0, 1, 2].map(k => part.N[i * 3 + k] / size[k]))
      // A little darker towards the ground and where it faces down: the light that would not get there.
      const c = typeof col === 'function' ? col(a, n) : rgb(col), low = Math.max(0, Math.min(1, a[1] / 0.45)), k = shade * (0.55 + 0.45 * low) * (n[1] < -0.2 ? 0.7 : 1)
      p.pos.push(...a); p.nor.push(...n); p.uv.push(0, 0); p.col.push(c[0] * k, c[1] * k, c[2] * k)
    }
    p.idx.push(first + at)
    }
  }
}
/** A thin wing-shaped blade across the car. */
function blade(m, mat, y, z, half, deep, thick, col, tilt = 0.1) {
  const ring = x => [[x, y, z + deep / 2], [x, y + thick, z + deep * 0.2], [x, y + thick + tilt * 0.6, z - deep / 2], [x, y + tilt * 0.5, z - deep / 2], [x, y - thick * 0.6, z]]
  m.loft(mat, [ring(-half), ring(-half * 0.6), ring(half * 0.6), ring(half)], col)
}
for (const [name, L] of Object.entries(LOOKS)) {
  const m = new Mesh(MATS)
  m.copyright = 'Car Concept by Eric Chadwick, Darmstadt Graphics Group GmbH, 2024, CC BY 4.0. Changed: logos and interior left out, simplified, repainted, wings and splitters added.'
  const sz = L.size, K = SCALE, dark = '#0b0b0e'
  const paint = L.stripe ? (a, n) => (Math.abs(a[0]) < 0.17 && Math.abs(a[0]) > 0.03 && n[1] > 0.25 && a[1] > 0.5 ? rgb(L.stripe) : rgb(L.paint)) : L.paint
  for (const b of body) {
    if (b.what === 'paint') put(m, 'paint', b, L.paint, sz)
    else if (b.what === 'second' || b.what === 'roof') put(m, 'panel', b, L[b.what], sz)
    else if (b.what === 'black') put(m, 'trim', b, dark, sz)
    else if (b.what === 'glass') put(m, 'glass', b, '#0d1218', sz, 1)
    else if (b.what === 'head') put(m, 'head', b, '#ffffff', sz)
    else put(m, 'tail', b, '#ffffff', sz)
  }
  for (const w of WHEELS) put(m, w.what === 'rim' || w.what === 'rimDark' ? 'alloy' : 'trim', w, w.what === 'tyre' ? '#0d0d0f' : w.what === 'disc' ? '#6d7278' : L[w.what], [sz[0], 1, sz[2]], w.what === 'tyre' ? 1.1 : 1.25)
  for (const [mat, col, p] of PATCHES) put(m, mat, p, col, sz, 1.3)
  for (const x of [-0.2, 0.2]) {
    const z = (meets(x, 0.32, -1) ?? -1.9) * sz[2] * K
    m.cyl('alloy+', [x * sz[0] * K, 0.31 * sz[1] * K, z - 0.05], 0.055, 0.1, '#b9bec4', { seg: 10, axis: 'z', caps: 'none' })
    m.cyl('trim+', [x * sz[0] * K, 0.31 * sz[1] * K, z - 0.03], 0.05, 0.02, '#050506', { seg: 10, axis: 'z' })
  }
  const Y = v => v * sz[1] * K, Z = v => v * sz[2] * K, X = v => v * sz[0] * K
  if (L.wing === 'tall') {
    blade(m, 'trim+', Y(1.27), Z(-1.72), X(0.98), 0.36, 0.03, dark, 0.09)
    blade(m, 'paint+', Y(1.38), Z(-1.86), X(0.98), 0.14, 0.018, L.paint, 0.07)
    for (const s of [-1, 1]) {
      m.box('paint+', [Math.min(s * X(0.98), s * X(1.0)), Y(1.17), Z(-2.0)], [Math.max(s * X(0.98), s * X(1.0)), Y(1.47), Z(-1.52)], L.paint)
      m.loft('trim+', [[[s * 0.5, Y(0.9), Z(-1.5)], [s * 0.53, Y(0.9), Z(-1.5)], [s * 0.53, Y(0.9), Z(-1.72)], [s * 0.5, Y(0.9), Z(-1.72)]], [[s * 0.5, Y(1.27), Z(-1.66)], [s * 0.53, Y(1.27), Z(-1.66)], [s * 0.53, Y(1.27), Z(-1.82)], [s * 0.5, Y(1.27), Z(-1.82)]]], dark, { flat: true })
    }
  }
  if (L.wing === 'low') {
    blade(m, 'paint+', Y(1.08), Z(-1.78), X(0.95), 0.34, 0.03, L.paint, 0.08)
    for (const s of [-1, 1]) m.box('trim+', [s * 0.62 - 0.015, Y(0.88), Z(-1.86)], [s * 0.62 + 0.015, Y(1.09), Z(-1.66)], dark)
  }
  if (L.wing === 'lip') blade(m, 'trim+', Y(1.0), Z(-1.7), X(0.72), 0.16, 0.02, dark, 0.07)
  if (L.splitter) {
    m.loft('trim+', [-1, -0.7, 0, 0.7, 1].map(u => { const z = Z(2.5 - 0.42 * u * u), x = u * X(1.0); return [[x, 0.075, z], [x, 0.1, z], [x, 0.1, z - 0.4], [x, 0.075, z - 0.4]] }), dark, { flat: true })
    for (const s of [-1, 1]) m.box('trim+', [s * X(1.13) - 0.03, 0.09, Z(-0.72)], [s * X(1.13) + 0.03, 0.15, Z(0.98)], dark)
  }
  for (const [k, p] of m.parts) if (p.idx.length / 3 >= 500) throw new Error(`${name}: ${k} has ${p.idx.length / 3} triangles, so the game would draw it rough`)
  const glb = m.glb(name, {}), { lo, hi } = m.bounds()
  writeFileSync(here(`../../${process.argv[2] ?? 'files'}/${name}.glb`), glb)
  console.log(name.padEnd(12), m.triangles, 'triangles', m.parts.size, 'materials', Math.round(glb.length / 1024), 'KB', lo.map(v => v.toFixed(2)).join(' '), 'to', hi.map(v => v.toFixed(2)).join(' '), [...m.parts].map(([k, p]) => `${k} ${p.idx.length / 3}`).join(', '))
}
