#!/usr/bin/env node
// Four show cars from one open model: "Car Concept" by Eric Chadwick, Darmstadt Graphics Group, CC BY 4.0 (from a CC0 model by Unity Fan).
// Changed: logos, plate and interior left out, far fewer triangles, new paint, straight front wheels on tyres of our own, and splitters, wings,
// stripes and proportions of our own. Also makes stage.glb: the light on the ground under the four cars and round their bays.
// node tools/import/cars.mjs   (npm ci in this folder first)
import { readFileSync, writeFileSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptSimplifier as S } from 'meshoptimizer'
import sharp from 'sharp'
import { Mesh, rgb, norm } from '../lib/mesh.mjs'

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
// One rim, thinned hard, used four times: the source has its front wheels turned to the side, which left their arches open to the street.
const HUB = { x: 0.985, y: 0.384, rear: -1.314, front: 1.486, r: 0.384 }
const rimL = pick(/^WheelRearLRim/), RIM = [
  { what: 'rimDark', ...lighter(rimL.filter(p => p.mat === 'Rim1'), 270, 0.06, 0.15) },
  { what: 'rim', ...lighter(rimL.filter(p => p.mat === 'Rim2'), 120, 0.06, 0.15) },
  { what: 'disc', ...lighter(pick(/^WheelRearLBrakeDisc/), 50, 0.08) },
]
/** A tyre turned like a pot: [how far out from the middle of the wheel, how far from the axle], smooth and round. The side nobody sees is left out. */
function tyre(seg = 24) {
  const ring = [[-0.13, 0.374], [-0.1, HUB.r], [0.1, HUB.r], [0.132, 0.366], [0.14, 0.335], [0.132, 0.296]], P = [], N = [], I = [], row = seg + 1
  const slope = ring.map((p, i) => { const a = ring[Math.max(0, i - 1)], b = ring[Math.min(ring.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d); return [-d[1] / l, d[0] / l] })
  ring.forEach(([x, r], j) => { for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; P.push(HUB.x + x, HUB.y + Math.cos(a) * r, HUB.rear + Math.sin(a) * r); N.push(slope[j][0], slope[j][1] * Math.cos(a), slope[j][1] * Math.sin(a)) } })
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < seg; i++) { const a = j * row + i, b = a + 1, c = a + row + 1, d = a + row; I.push(a, b, c, a, c, d) }
  return { what: 'tyre', P, N, I }
}
/** The inside of a wheel arch: a dark half-round behind the wheel, open to the outside. */
function arch(seg = 14) {
  const P = [], N = [], I = [], R = 0.45, x0 = 0.64, x1 = 1.085, at = i => { const a = (-14 + 208 * i / seg) * Math.PI / 180; return [Math.min(0.8, HUB.y + Math.sin(a) * R), HUB.rear + Math.cos(a) * R] }
  for (let i = 0; i <= seg; i++) { const [y, z] = at(i); for (const x of [x0, x1]) { P.push(x, y, z); N.push(0, (HUB.y - y) / R, (HUB.rear - z) / R) } }
  for (let i = 0; i < seg; i++) I.push(i * 2, i * 2 + 2, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 1)
  const first = P.length / 3
  for (let i = 0; i <= seg; i++) { const [y, z] = at(i); P.push(x0, y, z); N.push(1, 0, 0) }
  for (let i = 1; i < seg; i++) I.push(first, first + i + 1, first + i)
  return { what: 'arch', P, N, I }
}
/** The same part at another wheel: moved to the front, or seen in a mirror for the other side. */
const placed = (p, front, right) => {
  const P = [...p.P], N = [...p.N], I = [...p.I]
  for (let i = 0; i < P.length; i += 3) { if (front) P[i + 2] += HUB.front - HUB.rear; if (right) { P[i] *= -1; N[i] *= -1 } }
  if (right) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]
  return { what: p.what, P, N, I }
}
const WHEELS = [false, true].flatMap(front => [false, true].flatMap(right => [tyre(), arch(), ...RIM].map(p => placed(p, front, right))))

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
/** The highest place of the bodywork over a point, for what is laid on top of it. */
function over(x, z) {
  let best = null
  for (const b of shell) for (let i = 0; i < b.I.length; i += 3) {
    const [p, q, r] = [0, 1, 2].map(k => { const at = b.I[i + k] * 3; return [b.P[at], b.P[at + 2], b.P[at + 1]] }), d = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1])
    if (Math.abs(d) < 1e-9) continue
    const u = ((q[1] - r[1]) * (x - r[0]) + (r[0] - q[0]) * (z - r[1])) / d, v = ((r[1] - p[1]) * (x - r[0]) + (p[0] - r[0]) * (z - r[1])) / d, w = 1 - u - v
    if (u < -0.001 || v < -0.001 || w < -0.001) continue
    const y = u * p[2] + v * q[2] + w * r[2]
    if (best === null || y > best) best = y
  }
  return best
}
/** A band of paint along the car, from z0 to z1, following the hood or the tail. */
function band(x0, x1, z0, z1, steps = 14, out = 0.013) {
  const P = [], N = [], I = []
  for (let i = 0; i <= steps; i++) {
    const z = z0 + (z1 - z0) * i / steps, ys = [x0, x1].map(x => over(x, z) ?? over(x, z - 0.03) ?? over(x, z + 0.03)), n = norm([0, 1, 0.25 * Math.sign(z)])
    if (ys.some(y => y === null)) continue
    ;[x0, x1].forEach((x, k) => { P.push(x, ys[k] + out, z); N.push(...n) })
  }
  for (let i = 0; i + 3 < P.length / 3; i += 2) I.push(...(z1 > z0 ? [i, i + 2, i + 3, i, i + 3, i + 1] : [i, i + 3, i + 2, i, i + 1, i + 3]))
  return { P, N, I }
}
/** Where a line from the side first meets the car, in the full model. */
const flank = parts.filter(p => p.mat !== 'Mechanical' && !/^Wheel|^Tyre|Mirror|Handle/.test(p.name))
function beside(y, z) {
  let best = null
  for (const p of flank) for (let i = 0; i < p.idx.length; i += 3) {
    const [a, b, c] = [p.idx[i] * 3, p.idx[i + 1] * 3, p.idx[i + 2] * 3], q = p.pos
    if (Math.min(q[a + 2], q[b + 2], q[c + 2]) > z || Math.max(q[a + 2], q[b + 2], q[c + 2]) < z) continue
    const d = (q[b + 1] - q[c + 1]) * (q[a + 2] - q[c + 2]) + (q[c + 2] - q[b + 2]) * (q[a + 1] - q[c + 1])
    if (Math.abs(d) < 1e-12) continue
    const u = ((q[b + 1] - q[c + 1]) * (z - q[c + 2]) + (q[c + 2] - q[b + 2]) * (y - q[c + 1])) / d, v = ((q[c + 1] - q[a + 1]) * (z - q[c + 2]) + (q[a + 2] - q[c + 2]) * (y - q[c + 1])) / d, w = 1 - u - v
    if (u < 0 || v < 0 || w < 0) continue
    const x = u * q[a] + v * q[b] + w * q[c]
    if (x > 0 && (best === null || x > best)) best = x
  }
  return best
}
/** A dark strip just inside the skin along a gap between two panels, so that nobody sees through the car there. */
function behindGap(z, y0, y1, right, rows = 9) {
  const P = [], N = [], I = [], s = right ? -1 : 1
  for (let j = 0; j <= rows; j++) {
    const y = y0 + (y1 - y0) * j / rows
    for (const dz of [-0.07, 0.07]) { const x = Math.min(beside(y, z - 0.045) ?? 9, beside(y, z + 0.045) ?? 9, beside(y, z + dz) ?? 9); if (x === 9) throw new Error(`no side at ${y}, ${z}`); P.push(s * (x - 0.022), y, z + dz); N.push(s, 0.1, 0) }
  }
  for (let j = 0; j < rows; j++) { const a = j * 2, q = [a, a + 2, a + 3, a, a + 3, a + 1]; I.push(...(right ? [q[0], q[2], q[1], q[3], q[5], q[4]] : q)) }
  return { P, N, I }
}
const GAPS = [false, true].flatMap(r => [behindGap(-0.68, 0.17, 0.93, r), behindGap(0.985, 0.17, 0.86, r), behindGap(-0.49, 0.93, 1.09, r, 4)])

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
  paint: { rough: 0.16, metal: 0.05 }, // very metallic paint looks black in the game, and so does any paint at night: each car's own glows a little (LOOKS)
  panel: { rough: 0.34, metal: 0.05 }, // the black panels: never in one part with the paint
  trim: { rough: 0.45, metal: 0.1 },
  glass: { rough: 0.05, metal: 0.4 },
  alloy: { rough: 0.25, metal: 0.45 },
  stripe: { rough: 0.3 },
  head: { glow: '#e8f4ff', strength: 3.2 }, tail: { glow: '#ff1a22', strength: 3 },
}
const LOOKS = {
  // Track car: acid green with a black band over the hood, black wheels with a green star, a tall wing and a splitter.
  'car-volt': { paint: '#54f000', self: ['#2f9a00', 0.2], second: '#0c0d10', roof: '#0c0d10', rim: '#b4ff2a', rimDark: '#15171a', light: '#6dff1a', size: [0.94, 0.99, 1], wing: 'tall', splitter: true, bands: [[-0.2, 0.2, '#0a0b0d']] },
  // Grand tourer: liquid silver, long and clean, bright wheels, ice-white light.
  'car-silver': { paint: '#dde5ee', self: ['#9fb0c2', 0.3], metal: 0.35, second: '#30353d', roof: '#15171b', rim: '#ffffff', rimDark: '#c3cad3', light: '#bfe4ff', size: [0.94, 1.02, 1.03], wing: '', bands: [] },
  // The classic: candy red, black roof, gold wheels and two thin gold lines, a small lip on the tail.
  'car-crimson': { paint: '#dc0016', self: ['#a00010', 0.22], second: '#0d0c0e', roof: '#0d0c0e', rim: '#ffc94a', rimDark: '#a87a22', light: '#ff0418', size: [0.94, 1, 1], wing: 'lip', bands: [[-0.17, -0.12, '#ffc94a'], [0.12, 0.17, '#ffc94a']] },
  // Hypercar: electric blue with two white bands, white wheels, a low wing.
  'car-azure': { paint: '#0752f5', self: ['#0036c8', 0.28], second: '#0a0f1f', roof: '#0a0f1f', rim: '#ffffff', rimDark: '#d5dce6', light: '#0c5cff', size: [0.94, 0.98, 1.02], wing: 'low', splitter: true, bands: [[-0.3, -0.1, '#f4f8ff'], [0.1, 0.3, '#f4f8ff']] },
}
const SCALE = 0.95

/** The part of the car, of this material, that still has room for a triangle. */
function room(m, mat) {
  for (let k = 0; ; k++) {
    const name = k ? `${mat}~${k}` : mat
    m.materials[name] ??= m.materials[mat]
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
  const paint = { ...MATS.paint, metal: L.metal ?? MATS.paint.metal, color: '#ffffff', glow: L.self[0], strength: L.self[1] }, mats = { ...MATS, paint, edge: { glow: L.light, strength: 1.8 } }
  for (const k of ['paint', 'trim', 'alloy']) mats[`${k}+`] = mats[k] // wings, splitters and pipes
  const m = new Mesh(mats)
  m.copyright = 'Car Concept by Eric Chadwick, Darmstadt Graphics Group GmbH, 2024, CC BY 4.0. Changed: logos and interior left out, simplified, repainted, wheels straightened, tyres, wings, splitters and stripes added.'
  const sz = L.size, K = SCALE, dark = '#0b0b0e'
  for (const b of body) {
    if (b.what === 'paint') put(m, 'paint', b, L.paint, sz)
    else if (b.what === 'second' || b.what === 'roof') put(m, 'panel', b, L[b.what], sz)
    else if (b.what === 'black') put(m, 'trim', b, dark, sz)
    else if (b.what === 'glass') put(m, 'glass', b, '#0d1218', sz, 1)
    else if (b.what === 'head') put(m, 'head', b, '#ffffff', sz)
    else put(m, 'tail', b, '#ffffff', sz)
  }
  for (const w of WHEELS) put(m, w.what.startsWith('rim') ? 'alloy' : 'trim', w, w.what === 'tyre' ? '#121214' : w.what === 'arch' ? '#050506' : w.what === 'disc' ? '#6d7278' : L[w.what], [sz[0], 1, sz[2]], w.what.startsWith('rim') ? 1.25 : 1)
  for (const g of GAPS) put(m, 'trim', g, '#040405', sz)
  for (const [x0, x1, col] of L.bands) { put(m, 'stripe', band(x0, x1, 1.72, 2.36), col, sz, 1.4); if (L.wing !== 'tall') put(m, 'stripe', band(x0, x1, -1.68, -1.9, 4), col, sz, 1.4) }
  for (const [mat, col, p] of PATCHES) put(m, mat, p, col, sz, 1.3)
  for (const x of [-0.2, 0.2]) {
    const z = (meets(x, 0.32, -1) ?? -1.9) * sz[2] * K
    m.cyl('alloy+', [x * sz[0] * K, 0.31 * sz[1] * K, z - 0.05], 0.055, 0.1, '#b9bec4', { seg: 10, axis: 'z', caps: 'none' })
    m.cyl('trim+', [x * sz[0] * K, 0.31 * sz[1] * K, z - 0.03], 0.05, 0.02, '#050506', { seg: 10, axis: 'z' })
  }
  const Y = v => v * sz[1] * K, Z = v => v * sz[2] * K, X = v => v * sz[0] * K
  // A line of light in the car's own colour along each sill.
  for (const s of [-1, 1]) m.box('edge', [Math.min(s * X(1.085), s * X(1.118)), 0.145, Z(-0.7)], [Math.max(s * X(1.085), s * X(1.118)), 0.168, Z(0.95)], '#ffffff')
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

// ---- The light on the ground: a soft pool of each car's colour under it, and a line of light round its bay. One small picture for all of it.
const BAYS = [['car-volt', -7.45], ['car-silver', -4.45], ['car-crimson', 4.32], ['car-azure', 6.76]], CELL = 64
{
  const d = Buffer.alloc(CELL * 4 * CELL * 4), WIDE = 3.2, LONG = 5.8
  BAYS.forEach(([name], b) => {
    const c = [1, 3, 5].map(i => parseInt(LOOKS[name].light.slice(i, i + 2), 16))
    for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
      const px = Math.abs((x + 0.5) / CELL - 0.5) * WIDE, pz = Math.abs((y + 0.5) / CELL - 0.5) * LONG, off = Math.hypot(Math.max(0, px - 0.86), Math.max(0, pz - 2.0)), a = Math.max(0, 1 - off / 0.72) ** 1.7
      const at = (y * CELL * 4 + b * CELL + x) * 4
      d[at] = c[0]; d[at + 1] = c[1]; d[at + 2] = c[2]; d[at + 3] = Math.round(255 * a * 0.62)
    }
  })
  const tex = await sharp(d, { raw: { width: CELL * 4, height: CELL, channels: 4 } }).png().toBuffer()
  const m = new Mesh({ under: { tex: 'light', color: '#000000', glow: '#ffffff', emissiveTex: true, strength: 1, alpha: 1, rough: 1 }, line: { tex: 'light', color: '#000000', glow: '#ffffff', emissiveTex: true, strength: 1.7, rough: 1 } })
  BAYS.forEach(([, x], b) => {
    const u0 = (b + 0.02) / 4, u1 = (b + 0.98) / 4, w = WIDE / 2, l = LONG / 2, y = 0.05, mid = [(b + 0.5) / 4, 0.5]
    m.face('under', [[x - w, y, l], [x + w, y, l], [x + w, y, -l], [x - w, y, -l]], '#ffffff', { uvs: [[u0, 1], [u1, 1], [u1, 0], [u0, 0]] })
    const strip = (x0, z0, x1, z1) => m.face('line', [[x0, 0.064, z1], [x1, 0.064, z1], [x1, 0.064, z0], [x0, 0.064, z0]], '#ffffff', { uvs: [mid, mid, mid, mid] })
    // Down both sides, and a corner at each end.
    for (const s of [-1, 1]) { const e = x + s * 1.15; strip(e - 0.025, -2.5, e + 0.025, 2.55); for (const z of [-2.5, 2.5]) strip(Math.min(e, e - s * 0.45), z - 0.025, Math.max(e, e - s * 0.45), z + 0.05) }
  })
  const glb = m.glb('stage', { light: { png: tex } })
  writeFileSync(here(`../../${process.argv[2] ?? 'files'}/stage.glb`), glb)
  console.log('stage', m.triangles, 'triangles', Math.round(glb.length / 1024), 'KB')
}
