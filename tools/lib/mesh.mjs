// Geometry builder and GLB writer for the plot's models. No dependencies.
// Y is up, metres, right-handed, as glTF wants it.
import { deflateSync } from 'node:zlib'

const srgb = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const colours = new Map()
/** '#rgb' or '#rrggbb' as linear [r, g, b], which is what vertex colours are. */
export function rgb(hex) {
  if (Array.isArray(hex)) return hex
  let c = colours.get(hex)
  if (!c) {
    let h = hex.slice(1)
    if (h.length === 3) h = [...h].map(x => x + x).join('')
    const n = parseInt(h, 16)
    c = [srgb(((n >> 16) & 255) / 255), srgb(((n >> 8) & 255) / 255), srgb((n & 255) / 255)]
    colours.set(hex, c)
  }
  return c
}

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len = a => Math.hypot(a[0], a[1], a[2])
export const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const RAD = Math.PI / 180

// 3x3 matrices, row-major.
const mmul = (a, b) => {
  const o = new Array(9)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]
  return o
}
const mvec = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]
const det = m => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6])
/** The matrix that carries normals: the cofactors, with the sign of the determinant taken out. */
const normalMatrix = m => {
  const s = det(m) < 0 ? -1 : 1
  return [
    m[4] * m[8] - m[5] * m[7], m[5] * m[6] - m[3] * m[8], m[3] * m[7] - m[4] * m[6],
    m[2] * m[7] - m[1] * m[8], m[0] * m[8] - m[2] * m[6], m[1] * m[6] - m[0] * m[7],
    m[1] * m[5] - m[2] * m[4], m[2] * m[3] - m[0] * m[5], m[0] * m[4] - m[1] * m[3],
  ].map(v => v * s)
}
const IDENTITY = { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0], n: [1, 0, 0, 0, 1, 0, 0, 0, 1], flip: false }

/** Move, turn (degrees: ry first about y, then rx, then rz) and scale, as a matrix and an offset. */
function placing({ at = [0, 0, 0], ry = 0, rx = 0, rz = 0, s = 1 }) {
  const [cy, sy, cx, sx, cz, sz] = [Math.cos(ry * RAD), Math.sin(ry * RAD), Math.cos(rx * RAD), Math.sin(rx * RAD), Math.cos(rz * RAD), Math.sin(rz * RAD)]
  const Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx], Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1]
  const S = typeof s === 'number' ? [s, s, s] : s
  return { m: mmul(mmul(mmul(Ry, Rx), Rz), [S[0], 0, 0, 0, S[1], 0, 0, 0, S[2]]), t: at }
}

export class Mesh {
  /** materials: the table of every material a model may use (see materials.mjs). */
  constructor(materials) {
    this.materials = materials
    this.parts = new Map()
    this.stack = [IDENTITY]
  }

  get now() { return this.stack[this.stack.length - 1] }

  /** Everything drawn inside fn is moved, turned and scaled by o: { at, ry, rx, rz, s }. */
  group(o, fn) {
    const p = this.now, c = placing(o), m = mmul(p.m, c.m)
    this.stack.push({ m, t: add(mvec(p.m, c.t), p.t), n: normalMatrix(m), flip: det(m) < 0 })
    try { fn() } finally { this.stack.pop() }
    return this
  }

  part(mat) {
    if (!this.materials[mat]) throw new Error(`no material called ${mat}`)
    let p = this.parts.get(mat)
    if (!p) this.parts.set(mat, (p = { pos: [], nor: [], uv: [], col: [], idx: [] }))
    return p
  }

  /** One flat or smooth polygon. pts go round it; normals (one each) make it smooth, and settle which way it faces. */
  face(mat, pts, col, { normals, uvs, tile } = {}) {
    const p = this.part(mat), x = this.now, c = rgb(col)
    let flat = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])))
    if (!len(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))) && pts.length > 3) flat = norm(cross(sub(pts[2], pts[0]), sub(pts[3], pts[0])))
    let order = pts.map((_, i) => i)
    if (normals && dot(flat, normals.reduce(add)) < 0) { order.reverse(); flat = mul(flat, -1) }
    const size = tile ?? this.materials[mat].tile ?? 1
    const [ax, ay, az] = flat.map(Math.abs)
    const planar = q => (ay >= ax && ay >= az ? [q[0] / size, q[2] / size] : ax >= az ? [q[2] / size, -q[1] / size] : [q[0] / size, -q[1] / size])
    const first = p.pos.length / 3
    for (const i of order) {
      const q = add(mvec(x.m, pts[i]), x.t), n = norm(mvec(x.n, normals ? normals[i] : flat)), uv = uvs ? uvs[i] : planar(pts[i])
      p.pos.push(q[0], q[1], q[2]); p.nor.push(n[0], n[1], n[2]); p.uv.push(uv[0], uv[1]); p.col.push(c[0], c[1], c[2])
    }
    for (let i = 1; i + 1 < order.length; i++) x.flip ? p.idx.push(first, first + i + 1, first + i) : p.idx.push(first, first + i, first + i + 1)
    return this
  }

  /** A box from its lowest corner a to its highest b. o.skip: faces to leave out, of l r d u b f (x-, x+, y-, y+, z-, z+).
   *  o.face: { u: '#fff' } colours for single faces. o.mats: { u: 'marble' } materials for single faces. */
  box(mat, a, b, col, o = {}) {
    const [x0, y0, z0] = a, [x1, y1, z1] = b
    const faces = {
      l: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]],
      r: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]],
      d: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
      u: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]],
      b: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]],
      f: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
    }
    for (const k of Object.keys(faces)) {
      if (o.skip?.includes(k)) continue
      this.face(o.mats?.[k] ?? mat, faces[k], o.face?.[k] ?? col, { tile: o.tile })
    }
    return this
  }

  /** A box by the middle of its underside and its size [wide, high, deep], like plot.box. o.ry turns it about y. */
  block(mat, at, size, col, o = {}) {
    const [w, h, d] = size
    if (o.ry || o.rx || o.rz) return this.group({ at, ry: o.ry, rx: o.rx, rz: o.rz }, () => this.box(mat, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], col, o))
    return this.box(mat, [at[0] - w / 2, at[1], at[2] - d / 2], [at[0] + w / 2, at[1] + h, at[2] + d / 2], col, o)
  }

  /** A cylinder or cone standing on base, r wide at the bottom and o.r2 at the top. o.axis 'x' or 'z' lays it along that axis from base.
   *  o.caps: 'both', 'top', 'bottom' or 'none'. o.arc: [from, to] in degrees, for part of one. */
  cyl(mat, base, r, h, col, o = {}) {
    if (o.axis === 'x') return this.group({ at: base, rz: -90 }, () => this.cyl(mat, [0, 0, 0], r, h, col, { ...o, axis: undefined }))
    if (o.axis === 'z') return this.group({ at: base, rx: 90 }, () => this.cyl(mat, [0, 0, 0], r, h, col, { ...o, axis: undefined }))
    const seg = o.seg ?? 12, r2 = o.r2 ?? r, caps = o.caps ?? 'both', [a0, a1] = o.arc ?? [0, 360]
    const [bx, by, bz] = base, slope = (r - r2) / h, ring = []
    for (let i = 0; i <= seg; i++) {
      const a = (a0 + (a1 - a0) * i / seg) * RAD
      ring.push([Math.cos(a), Math.sin(a)])
    }
    for (let i = 0; i < seg; i++) {
      const [c0, s0] = ring[i], [c1, s1] = ring[i + 1]
      const pts = [[bx + c0 * r, by, bz + s0 * r], [bx + c1 * r, by, bz + s1 * r], [bx + c1 * r2, by + h, bz + s1 * r2], [bx + c0 * r2, by + h, bz + s0 * r2]]
      const n0 = [c0, slope, s0], n1 = [c1, slope, s1]
      if (r2 === 0) this.face(mat, pts.slice(0, 3), col, { normals: o.flat ? undefined : [n0, n1, norm(add(n0, n1))], tile: o.tile })
      else if (r === 0) this.face(mat, [pts[0], pts[2], pts[3]], col, { normals: o.flat ? undefined : [norm(add(n0, n1)), n1, n0], tile: o.tile })
      else this.face(mat, pts, col, { normals: o.flat ? pts.map(() => norm(add(n0, n1))) : [n0, n1, n1, n0], tile: o.tile })
    }
    const cap = (y, rad, up) => {
      if (!rad) return
      const pts = ring.slice(0, seg + (o.arc ? 1 : 0)).map(([c, s]) => [bx + c * rad, y, bz + s * rad])
      if (o.arc) pts.unshift([bx, y, bz])
      this.face(o.capMat ?? mat, pts, o.capCol ?? col, { normals: pts.map(() => [0, up, 0]), tile: o.tile })
    }
    if (caps === 'both' || caps === 'bottom') cap(by, r, -1)
    if (caps === 'both' || caps === 'top') cap(by + h, r2, 1)
    return this
  }

  /** A ball about c. r: a number, or [rx, ry, rz] for a squashed one. o.from, o.to: latitudes in degrees (-90 bottom, 90 top). */
  ball(mat, c, r, col, o = {}) {
    const R = typeof r === 'number' ? [r, r, r] : r, seg = o.seg ?? 12, rings = o.rings ?? 8, lo = (o.from ?? -90) * RAD, hi = (o.to ?? 90) * RAD
    const at = (i, j) => {
      const lat = lo + (hi - lo) * j / rings, lon = 2 * Math.PI * i / seg
      const d = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]
      return { p: [c[0] + d[0] * R[0], c[1] + d[1] * R[1], c[2] + d[2] * R[2]], n: norm([d[0] / R[0], d[1] / R[1], d[2] / R[2]]) }
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      const keep = q.filter((v, k) => q.findIndex(w => len(sub(w.p, v.p)) < 1e-9) === k)
      if (keep.length >= 3) this.face(mat, keep.map(v => v.p), col, { normals: keep.map(v => v.n), tile: o.tile })
    }
    return this
  }

  /** A skin over rings of points (each ring the same length, going round), smooth unless o.flat. Ends are closed unless o.caps is false. */
  loft(mat, rings, col, o = {}) {
    const R = rings.length, N = rings[0].length
    const mid = rings.map(ring => mul(ring.reduce(add), 1 / N))
    const normals = rings.map(ring => ring.map(() => [0, 0, 0]))
    const quads = []
    for (let r = 0; r + 1 < R; r++) for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, pts = [rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]]
      let n = cross(sub(pts[2], pts[0]), sub(pts[3], pts[1]))
      const out = sub(mul(add(add(pts[0], pts[1]), add(pts[2], pts[3])), 0.25), mul(add(mid[r], mid[r + 1]), 0.5))
      if (dot(n, out) < 0) n = mul(n, -1)
      n = norm(n)
      quads.push({ pts, n, at: [[r, i], [r, j], [r + 1, j], [r + 1, i]] })
      for (const [a, b] of [[r, i], [r, j], [r + 1, j], [r + 1, i]]) normals[a][b] = add(normals[a][b], n)
    }
    for (const q of quads) {
      const ns = o.flat ? q.pts.map(() => q.n) : q.at.map(([a, b]) => norm(normals[a][b]))
      const keep = q.pts.map((p, k) => k).filter(k => q.pts.findIndex(w => len(sub(w, q.pts[k])) < 1e-9) === k)
      if (keep.length >= 3) this.face(mat, keep.map(k => q.pts[k]), o.colours ? o.colours(q.at[0][0], q.at[0][1]) ?? col : col, { normals: keep.map(k => ns[k]), tile: o.tile })
    }
    if (o.caps !== false) for (const [r, other] of [[0, 1], [R - 1, R - 2]]) {
      const n = norm(sub(mid[r], mid[other]))
      this.face(o.capMat ?? mat, rings[r], o.capCol ?? col, { normals: rings[r].map(() => n), tile: o.tile })
    }
    return this
  }

  get triangles() { let n = 0; for (const p of this.parts.values()) n += p.idx.length / 3; return n }

  bounds() {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
    for (const p of this.parts.values()) for (let i = 0; i < p.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], p.pos[i]); hi[i % 3] = Math.max(hi[i % 3], p.pos[i]) }
    return { lo, hi }
  }

  /** The model as a .glb. textures: { name: { png } } for the materials that have one. */
  glb(name, textures) {
    const chunks = [], views = [], accessors = [], images = [], gltfTextures = [], materials = [], primitives = []
    let offset = 0
    const view = (bytes, target) => {
      const pad = (4 - (bytes.length % 4)) % 4, b = pad ? Buffer.concat([bytes, Buffer.alloc(pad)]) : bytes
      views.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, ...(target ? { target } : {}) })
      chunks.push(b); offset += b.length
      return views.length - 1
    }
    const floats = (list, type, withBounds) => {
      const n = { SCALAR: 1, VEC2: 2, VEC3: 3 }[type], a = new Float32Array(list)
      const acc = { bufferView: view(Buffer.from(a.buffer), 34962), componentType: 5126, count: list.length / n, type }
      if (withBounds) {
        acc.min = Array(n).fill(Infinity); acc.max = Array(n).fill(-Infinity)
        for (let i = 0; i < a.length; i++) { acc.min[i % n] = Math.min(acc.min[i % n], a[i]); acc.max[i % n] = Math.max(acc.max[i % n], a[i]) }
      }
      accessors.push(acc)
      return accessors.length - 1
    }
    const textureOf = new Map()
    const used = new Set()
    for (const [mat, p] of this.parts) {
      if (!p.idx.length) continue
      const def = this.materials[mat], glow = def.glow ? rgb(def.glow) : null, base = def.color ? rgb(def.color) : glow ? glow.map(v => v * 0.6) : [1, 1, 1]
      const m = { name: mat, pbrMetallicRoughness: { baseColorFactor: [...base, def.alpha ?? 1], metallicFactor: def.metal ?? 0, roughnessFactor: def.rough ?? 0.8 } }
      if (def.tex) {
        if (!textureOf.has(def.tex)) {
          if (!textures[def.tex]) throw new Error(`no texture called ${def.tex}`)
          images.push({ bufferView: view(textures[def.tex].png), mimeType: textures[def.tex].mime ?? 'image/png', name: def.tex })
          gltfTextures.push({ sampler: 0, source: images.length - 1 })
          textureOf.set(def.tex, gltfTextures.length - 1)
        }
        m.pbrMetallicRoughness.baseColorTexture = { index: textureOf.get(def.tex) }
      }
      if (glow) {
        m.emissiveFactor = glow
        const emTex = def.emissiveTex === true ? def.tex : def.emissiveTex
        if (emTex && textureOf.has(emTex)) m.emissiveTexture = { index: textureOf.get(emTex) }
        if ((def.strength ?? 1) !== 1) { m.extensions = { KHR_materials_emissive_strength: { emissiveStrength: def.strength } }; used.add('KHR_materials_emissive_strength') }
      }
      if (def.alpha !== undefined) m.alphaMode = 'BLEND'
      if (def.double) m.doubleSided = true
      materials.push(m)
      const idx = new Uint32Array(p.idx)
      accessors.push({ bufferView: view(Buffer.from(idx.buffer), 34963), componentType: 5125, count: idx.length, type: 'SCALAR' })
      const indices = accessors.length - 1
      primitives.push({
        attributes: { POSITION: floats(p.pos, 'VEC3', true), NORMAL: floats(p.nor, 'VEC3'), TEXCOORD_0: floats(p.uv, 'VEC2'), COLOR_0: floats(p.col, 'VEC3') },
        indices, material: materials.length - 1,
      })
    }
    const json = {
      asset: { version: '2.0', generator: 'afterparty plot 13 model script', ...(this.copyright ? { copyright: this.copyright } : {}) },
      scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name }], meshes: [{ name, primitives }],
      materials, accessors, bufferViews: views, buffers: [{ byteLength: offset }],
      ...(images.length ? { images, textures: gltfTextures, samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }] } : {}),
      ...(used.size ? { extensionsUsed: [...used] } : {}),
    }
    let text = Buffer.from(JSON.stringify(json), 'utf8')
    if (text.length % 4) text = Buffer.concat([text, Buffer.alloc(4 - (text.length % 4), 0x20)])
    const bin = Buffer.concat(chunks), head = Buffer.alloc(12), jsonHead = Buffer.alloc(8), binHead = Buffer.alloc(8)
    head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + text.length + 8 + bin.length, 8)
    jsonHead.writeUInt32LE(text.length, 0); jsonHead.writeUInt32LE(0x4e4f534a, 4)
    binHead.writeUInt32LE(bin.length, 0); binHead.writeUInt32LE(0x004e4942, 4)
    return Buffer.concat([head, jsonHead, text, binHead, bin])
  }
}

// PNG, for the textures packed inside the models.
const CRC = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0 }
  return t
})()
const crc32 = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => {
  const out = Buffer.alloc(12 + data.length)
  out.writeUInt32BE(data.length, 0); out.write(type, 4, 'latin1'); data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length)
  return out
}
/** A picture w by h from pixel(u, v) -> [r, g, b] in 0..1 (sRGB), u and v going 0..1 across and down. */
export function png(w, h, pixel) {
  const raw = Buffer.alloc((w * 3 + 1) * h)
  for (let y = 0; y < h; y++) {
    const row = y * (w * 3 + 1)
    for (let x = 0; x < w; x++) {
      const c = pixel((x + 0.5) / w, (y + 0.5) / h, x, y)
      for (let k = 0; k < 3; k++) raw[row + 1 + x * 3 + k] = Math.max(0, Math.min(255, Math.round(c[k] * 255)))
    }
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}
