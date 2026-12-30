// Takes out of a room's model the triangles that nobody can see from anywhere: undersides on the floor, backs against a wall, ends inside
// other things. A triangle stays when even one of many points on it can be seen, past everything in the model that is not see-through, from one
// of the places where the game's camera can be. dropUnseen(mesh, eyes) changes the mesh and returns how many went.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** Places for the camera all over a room, and in the street before its glass front. low: how far the street is under this floor. */
export function roomEyes({ x0, x1, z0, z1 }, high, low = 0) {
  const eyes = []
  for (let x = x0 + 0.25; x < x1; x += 0.62) for (let z = z0 + 0.25; z < z1; z += 0.62) for (const y of [0.35, 0.9, 1.5, 2.1, 2.8, high - 0.25]) eyes.push([x, y, z])
  for (const x of [-30, -14, -6, 0, 6, 14, 30]) for (const z of [z1 + 1.2, z1 + 5, z1 + 14, z1 + 40]) for (const y of [1.6 - low, 1.6 - low / 2, 1.8, 8]) eyes.push([x, y, z])
  return eyes
}

function tree(tris) {
  const build = list => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
    for (const t of list) for (const p of t.p) for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k] }
    if (list.length <= 6) return { lo, hi, list }
    const d = sub(hi, lo), k = d[0] > d[1] && d[0] > d[2] ? 0 : d[1] > d[2] ? 1 : 2
    list.sort((a, b) => a.mid[k] - b.mid[k]); const h = list.length >> 1
    return { lo, hi, a: build(list.slice(0, h)), b: build(list.slice(h)) }
  }
  return build(tris)
}
/** Whether anything lies between o and o + d, or with near the nearest thing and whether its front was hit. */
function hit(root, o, d, near) {
  const inv = d.map(v => 1 / (v || 1e-12)), stack = [root]; let best = near ? { t: 1e9 } : null
  while (stack.length) {
    const n = stack.pop(); let a = 0, b = near ? best.t : 1
    for (let k = 0; k < 3; k++) { let u = (n.lo[k] - 1e-6 - o[k]) * inv[k], v = (n.hi[k] + 1e-6 - o[k]) * inv[k]; if (u > v) [u, v] = [v, u]; if (u > a) a = u; if (v < b) b = v }
    if (a > b) continue
    if (!n.list) { stack.push(n.a, n.b); continue }
    for (const t of n.list) {
      const h = cross(d, t.e2), q = dot(t.e1, h); if (Math.abs(q) < 1e-14) continue
      const s = sub(o, t.p[0]), u = dot(s, h) / q; if (u < 0 || u > 1) continue
      const r = cross(s, t.e1), v = dot(d, r) / q; if (v < 0 || u + v > 1) continue
      const w = dot(t.e2, r) / q; if (w <= 1e-5 || w >= (near ? best.t : 0.99999)) continue
      if (!near) return true
      best = { t: w, front: t.double || dot(t.n, d) < 0 }
    }
  }
  return near ? best : false
}

export function dropUnseen(m, eyes, { keep = () => false } = {}) {
  const all = []
  for (const [mat, part] of m.parts) {
    const def = m.materials[mat], P = i => part.pos.slice(i * 3, i * 3 + 3)
    for (let i = 0; i < part.idx.length; i += 3) {
      const p = [P(part.idx[i]), P(part.idx[i + 1]), P(part.idx[i + 2])], e1 = sub(p[1], p[0]), e2 = sub(p[2], p[0]), c = cross(e1, e2), l = Math.hypot(...c)
      all.push({ mat, i, p, e1, e2, n: l ? c.map(v => v / l) : [0, 1, 0], area: l / 2, double: !!def.double, clear: def.alpha !== undefined, mid: [0, 1, 2].map(k => (p[0][k] + p[1][k] + p[2][k]) / 3) })
    }
  }
  const root = tree(all.filter(t => !t.clear && t.area > 1e-9))
  // An eye inside something sees the inner sides of things: such a place does not count.
  const ways = [[1, 0.13, 0.07], [-1, 0.11, 0.05], [0.09, 0.12, 1], [0.05, 0.1, -1], [0.07, 1, 0.03], [0.05, -1, 0.09]]
  const good = eyes.filter(e => { let bad = 0; for (const w of ways) { const h = hit(root, e, w, true); if (h.t < 1e8 && !h.front) bad++ } return bad < 2 })
  const gone = new Map(); let count = 0, last = []
  for (const t of all) {
    if (keep(t) || t.area < 1e-9) { if (t.area >= 1e-9) continue } else {
      const n = Math.min(14, Math.max(4, Math.ceil(Math.sqrt(t.area * 2) / 0.12))), spots = []
      for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { const u = 0.015 + a / n * 0.955, v = 0.015 + b / n * 0.955; spots.push([0, 1, 2].map(k => t.p[0][k] + t.e1[k] * u + t.e2[k] * v)) }
      const sees = (s, side, e) => { const o = [0, 1, 2].map(k => s[k] + t.n[k] * 0.0015 * side), d = sub(e, o); return dot(d, t.n) * side > 1e-4 && !hit(root, o, d) }
      let found = false
      const look = list => { for (const e of list) for (const s of spots) if (sees(s, 1, e) || t.double && sees(s, -1, e)) { found = true; last = [e, ...last.filter(x => x !== e)].slice(0, 40); return } }
      look(last); if (!found) look(good)
      if (found) continue
    }
    if (!gone.has(t.mat)) gone.set(t.mat, new Set()); gone.get(t.mat).add(t.i); count++
  }
  for (const [mat, set] of gone) {
    const part = m.parts.get(mat), idx = []
    for (let i = 0; i < part.idx.length; i += 3) if (!set.has(i)) idx.push(part.idx[i], part.idx[i + 1], part.idx[i + 2])
    // Only the corners that are still used.
    const to = new Map(), out = { pos: [], nor: [], uv: [], col: [], idx: [] }
    for (const i of idx) { if (!to.has(i)) { to.set(i, to.size); for (const [k, n] of [['pos', 3], ['nor', 3], ['uv', 2], ['col', 3]]) out[k].push(...part[k].slice(i * n, i * n + n)) } out.idx.push(to.get(i)) }
    Object.assign(part, out)
  }
  return { count, eyes: good.length }
}
