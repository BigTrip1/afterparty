// What the people of people.mjs wear and carry besides their own clothes: gowns, dark glasses and a plain rifle of our own.
// All of it is made in the pose of the skin (arms out, y from -1 at the soles to 1 at the crown, facing +z) and tied to their bones.
import { add, sub, mul, dot, cross, len, norm } from '../lib/mesh.mjs'

const mix = (a, b, t) => a + (b - a) * t, clamp = v => Math.max(0, Math.min(1, v)), smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t) }

// ---- Turns, as [x, y, z, w]
const qmul = ([ax, ay, az, aw], [bx, by, bz, bw]) => [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz]
const qinv = ([x, y, z, w]) => [-x, -y, -z, w]
const qrot = (q, v) => { const u = [q[0], q[1], q[2]], t = mul(cross(u, v), 2); return add(add(v, mul(t, q[3])), cross(u, t)) }
const about = (axis, a) => { const n = norm(axis), s = Math.sin(a / 2); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(a / 2)] }
/** The shortest turn that brings one direction to another. */
const between = (a, b) => { const x = norm(a), y = norm(b), c = cross(x, y), w = 1 + dot(x, y); if (w < 1e-6) return about(Math.abs(x[0]) < 0.9 ? cross(x, [1, 0, 0]) : cross(x, [0, 1, 0]), Math.PI); const l = Math.hypot(...c, w); return [c[0] / l, c[1] / l, c[2] / l, w / l] }
/** The turn that brings one pair of directions to another: the first exactly, the second as near as it can. */
const pair = (a, b, A, B) => { const q = between(a, A), b2 = qrot(q, b), n = norm(A), flat = v => norm(sub(v, mul(n, dot(v, n)))), p = flat(b2), r = flat(B); return qmul(about(n, Math.atan2(dot(cross(p, r), n), dot(p, r))), q) }

/** Where a bone is in the pose of the skin. */
export function bindAt(k, i) {
  const m = k.binds.getElement(i, []), a = [[m[0], m[4], m[8]], [m[1], m[5], m[9]], [m[2], m[6], m[10]]], t = [m[12], m[13], m[14]]
  const s2 = dot(a[0], a[0]) // turned and sized alike each way, so its inverse is its transpose over the square of the size
  return [0, 1, 2].map(c => -(a[0][c] * t[0] + a[1][c] * t[1] + a[2][c] * t[2]) / s2)
}
/** One point of what is worn. w: [[bone, share], ...], up to four. */
function point(k, pos, nor, uv, w) {
  const n = norm(nor), sum = w.reduce((s, [, v]) => s + v, 0), four = [0, 1, 2, 3].map(i => w[i] ?? [0, 0])
  k.all.POSITION.push(...pos); k.all.NORMAL.push(...n); k.all.TEXCOORD_0.push(...uv)
  k.all.JOINTS_0.push(...four.map(([j]) => j)); k.all.WEIGHTS_0.push(...four.map(([, v]) => v / sum))
  return k.all.POSITION.length / 3 - 1
}

/** A skirt from the waist to `hem`, over what is worn below: the legs it hides are taken out. flare: half its width at the hem. */
export function gown(k, { hem, flare }) {
  const P = k.all.POSITION, W = k.all.WEIGHTS_0, JO = k.all.JOINTS_0
  const J = Object.fromEntries(['Pelvis', 'Spine', 'L Thigh', 'R Thigh', 'L Calf', 'R Calf'].map(n => [n, k.J(n)])), hip = bindAt(k, J['L Thigh'])[1], knee = bindAt(k, J['L Calf'])[1]
  const legs = new Set(['L Thigh', 'R Thigh', 'L Calf', 'R Calf', 'Pelvis', 'Spine'].map(n => J[n]))
  const body = [] // the points of the trunk and the legs, to lay the cloth round
  for (let i = 0; i < P.length / 3; i++) { let best = 0; for (let q = 1; q < 4; q++) if (W[i * 4 + q] > W[i * 4 + best]) best = q; if (legs.has(JO[i * 4 + best])) body.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]) }
  const waist = hip + 0.17, SEG = 18, down = [0, 0.09, 0.19, 0.33, 0.5, 0.75, 1], fold = v => 1 - Math.abs(1 - v % 2), rings = []
  const rim = y => { const near = body.filter(p => Math.abs(p[1] - y) < 0.045), z = near.map(p => p[2]); return { x: Math.max(...near.map(p => Math.abs(p[0]))), z0: Math.min(...z), z1: Math.max(...z) } }
  const seat = rim(hip - 0.06)
  for (const d of down) {
    const y = mix(waist, hem, d), r = rim(Math.max(y, hip - 0.06)), t = clamp((hip - 0.06 - y) / (hip - 0.06 - hem))
    // Close at the waist and the hips, then falling out to the hem; never inside the legs.
    const low = y < hip - 0.06 ? rim(y) : r, x = Math.max(mix(Math.min(r.x, seat.x) + 0.02, flare, t ** 1.25), low.x + 0.018), front = Math.max(mix(r.z1 + 0.02, seat.z1 + (flare - seat.x) * 0.75, t ** 1.2), low.z1 + 0.014), back = Math.min(mix(r.z0 - 0.02, seat.z0 - (flare - seat.x) * 0.9, t ** 1.2), low.z0 - 0.014)
    rings.push({ y, x, front, back, d })
  }
  const first = []
  rings.forEach(({ y, x, front, back, d }, r) => {
    const row = []
    for (let i = 0; i <= SEG; i++) {
      const a = i / SEG * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), wave = 1 + 0.045 * clamp((d - 0.3) * 1.6) * Math.cos(a * 6)
      const mid = (front + back) / 2, half = (front - back) / 2, pos = [c * x * wave, y, mid + s * half * wave]
      const up = r ? (rings[r].x - rings[r - 1].x) / Math.max(0.01, rings[r - 1].y - y) : 0
      // The hips carry the top; below them each side goes with its own leg, and the middle with both; below the knee the shins join in.
      const free = smooth((hip + 0.02 - y) / (hip + 0.02 - knee)), left = smooth(0.5 + pos[0] / 0.26), shin = smooth((knee + 0.1 - y) / 0.3) * 0.9
      const w = [['L Thigh', free * left * (1 - shin)], ['R Thigh', free * (1 - left) * (1 - shin)], ['L Calf', free * left * shin], ['R Calf', free * (1 - left) * shin], ['Pelvis', (1 - free) * (y > hip ? 0.6 : 1)], ['Spine', y > hip ? (1 - free) * 0.4 : 0]]
      row.push(point(k, pos, [c / x, up * 2.2, s / half], k.at(fold(i / SEG * 3), fold(d * 2)), w.sort((p, q) => q[1] - p[1]).slice(0, 4).map(([n, v]) => [J[n], v])))
    }
    first.push(row)
  })
  // The legs under it are not seen: only the feet, and what shows below a short one, are kept.
  const keep = []
  for (let t = 0; t < k.idx.length; t += 3) {
    const tri = [k.idx[t], k.idx[t + 1], k.idx[t + 2]]
    if (!tri.every(i => P[i * 3 + 1] < hip + 0.12 && P[i * 3 + 1] > hem + 0.1 && Math.abs(P[i * 3]) < 0.4)) keep.push(...tri)
  }
  k.idx.length = 0
  for (const i of keep) k.idx.push(i)
  for (let r = 0; r + 1 < first.length; r++) for (let i = 0; i < SEG; i++) { const [a, b, c, d] = [first[r][i], first[r][i + 1], first[r + 1][i + 1], first[r + 1][i]]; k.idx.push(a, b, c, a, c, d) }
}

/** A box, seen from outside, from one corner to the other, moved by `to` and carried by one bone. */
function box(k, a, b, gear, bone, to = p => p, turn = v => v) {
  const X = [a[0], b[0]], Y = [a[1], b[1]], Z = [a[2], b[2]], uv = k.at(0, 0, gear)
  for (const [n, q] of [[[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]], [[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]]]) {
    const i = q.map(([x, y, z]) => point(k, to([X[x], Y[y], Z[z]]), turn(n), uv, [[bone, 1]]))
    k.idx.push(i[0], i[1], i[2], i[0], i[2], i[3])
  }
}
function tube(k, z0, z1, r, y, gear, bone, to, turn, seg = 8) {
  const uv = k.at(0, 0, gear), ring = z => Array.from({ length: seg }, (_, i) => { const a = i / seg * Math.PI * 2, n = [Math.cos(a), Math.sin(a), 0]; return point(k, to([n[0] * r, y + n[1] * r, z]), turn(n), uv, [[bone, 1]]) })
  const a = ring(z0), b = ring(z1), end = Array.from({ length: seg }, (_, i) => { const q = i / seg * Math.PI * 2; return point(k, to([Math.cos(q) * r, y + Math.sin(q) * r, z1]), turn([0, 0, 1]), uv, [[bone, 1]]) })
  for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; k.idx.push(a[i], a[j], b[j], a[i], b[j], b[i]) }
  for (let i = 1; i + 1 < seg; i++) k.idx.push(end[0], end[i], end[i + 1])
}

/** Dark glasses: two lenses, a bridge and two arms, set by the eyes. */
export function shades(k) {
  const head = k.J('Head'), L = bindAt(k, k.J('LEye')), y = L[1], z = Math.max(...Array.from({ length: k.all.POSITION.length / 3 }, (_, i) => [0, 1, 2].map(q => k.all.POSITION[i * 3 + q])).filter(p => Math.abs(p[1] - y) < 0.012 && Math.abs(Math.abs(p[0]) - Math.abs(L[0])) < 0.012).map(p => p[2])) + 0.006
  for (const s of [-1, 1]) {
    const x = s * Math.abs(L[0])
    box(k, [x - 0.03, y - 0.018, z], [x + 0.03, y + 0.014, z + 0.007], 2, head)
    box(k, [Math.min(s * 0.063, s * 0.088), y + 0.002, z - 0.115], [Math.max(s * 0.063, s * 0.088), y + 0.012, z + 0.004], 0, head, p => [s * mix(0.082, 0.064, clamp((p[2] - z + 0.115) / 0.12)) + (p[0] - s * 0.075) * 0.25, p[1], p[2]])
  }
  box(k, [-0.012, y + 0.004, z], [0.012, y + 0.011, z + 0.006], 0, head)
}

/** Puts the bones where a move has them at its start: how the person stands before the plot plays anything. */
export function restIn(root, move) {
  const a = root.listAnimations().find(a => a.getName() === move)
  for (const c of a.listChannels()) {
    const n = c.getTargetNode(), v = c.getSampler().getOutput().getElement(0, []), p = c.getTargetPath()
    if (p === 'rotation') { const l = Math.hypot(...v); n.setRotation(v.map(q => q / l)) } else if (p === 'translation') n.setTranslation(v)
  }
}

// The rifle in its own terms: the hand's grip at 0, the barrel along +z, y up. Plain boxes and tubes, after no real make.
const GUN = { stock: -0.27, muzzle: 0.5, hold: 0.235 }
function gunParts(k, bone, to, turn) {
  const b = (x, y0, z0, y1, z1, g) => box(k, [-x, y0, z0], [x, y1, z1], g, bone, to, turn)
  b(0.02, 0.025, -0.09, 0.085, 0.17, 0) // the body
  b(0.024, 0.02, 0.17, 0.075, 0.33, 1) // where the left hand holds it
  b(0.011, 0.045, -0.2, 0.07, -0.09, 1); b(0.018, -0.03, GUN.stock, 0.08, -0.2, 0) // the stock
  b(0.015, -0.075, -0.025, 0.025, 0.02, 1) // the grip
  b(0.014, -0.115, 0.065, 0.025, 0.115, 0) // the magazine
  b(0.009, 0.085, -0.06, 0.1, 0.1, 1); b(0.014, 0.1, -0.02, 0.128, 0.05, 0) // the rail and a low sight
  b(0.005, 0.07, 0.36, 0.1, 0.372, 0)
  tube(k, 0.33, 0.44, 0.0095, 0.05, 1, bone, to, turn); tube(k, 0.44, GUN.muzzle, 0.016, 0.05, 0, bone, to, turn)
}

/** Has him hold the rifle before his chest with both hands, the barrel ahead and a little down. Gives the place of the muzzle, in metres. */
export function holdRifle(root, k, { grip = [-0.1, 1.17, 0.235], aim = [0.1, -0.2, 0.97] } = {}) {
  const N = n => k.joints[k.J(n)], pos = n => N(n).getWorldTranslation(), turnOf = n => N(n).getWorldRotation()
  const setTurn = (n, q) => { const p = N(n).getParentNode().getWorldRotation(), v = qmul(qinv(p), q), l = Math.hypot(...v); N(n).setRotation(v.map(x => x / l)) }
  // The upper body goes as one, so the hands never slide off: the arms and the neck keep still, the rest of him breathes.
  const still = new Set(['Neck', ...['L', 'R'].flatMap(s => ['Clavicle', 'UpperArm', 'Forearm', 'Hand'].map(b => `${s} ${b}`))].map(n => N(n)))
  for (const a of root.listAnimations()) for (const c of a.listChannels()) if (still.has(c.getTargetNode())) c.dispose()
  const z = norm(aim), x = norm(cross([0, 1, 0], z)), y = cross(z, x), out = ([a, b, c]) => add(add(mul(x, a), mul(y, b)), mul(z, c)), place = p => add(grip, out(p))
  for (const s of ['R', 'L']) {
    const right = s === 'R', side = right ? -1 : 1
    // The hand's own directions: along the fingers, and across the palm from the little finger to the first.
    const hand = pos(`${s} Hand`), along = norm(sub(pos(`${s} Finger2`), hand)), over = norm(sub(pos(`${s} Finger1`), pos(`${s} Finger4`))), h0 = turnOf(`${s} Hand`)
    // Right: round the grip from the outside, first finger up by the trigger. Left: under the front, first finger ahead, palm up.
    const wantAlong = norm(right ? out([0.3, -0.12, 0.9]) : out([-0.72, 0.42, 0.5])), wantOver = right ? out([0, 0.95, 0.3]) : out([0.35, -0.1, 0.9])
    const palm = right ? place([-0.028, -0.02, -0.005]) : place([0.02, 0.004, GUN.hold]), wrist = sub(palm, mul(wantAlong, 0.075))
    setTurn(`${s} Clavicle`, qmul(about([0, 1, 0], right ? 0.05 : -0.26), turnOf(`${s} Clavicle`)))
    const A = pos(`${s} UpperArm`), l1 = len(sub(pos(`${s} Forearm`), A)), l2 = len(sub(pos(`${s} Hand`), pos(`${s} Forearm`))), to = sub(wrist, A), d = Math.min(len(to), (l1 + l2) * 0.995), n = norm(to)
    if (len(to) > l1 + l2) console.log(`  ${s} hand is ${(len(to) - l1 - l2).toFixed(3)} m short of the rifle`)
    const down = [side * 0.55, -1, -0.35], pole = norm(sub(down, mul(n, dot(down, n)))), c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), elbow = add(A, add(mul(n, l1 * c), mul(pole, l1 * Math.sqrt(Math.max(0, 1 - c * c)))))
    setTurn(`${s} UpperArm`, qmul(between(sub(pos(`${s} Forearm`), A), sub(elbow, A)), turnOf(`${s} UpperArm`)))
    const E = pos(`${s} Forearm`)
    setTurn(`${s} Forearm`, qmul(between(sub(pos(`${s} Hand`), E), sub(wrist, E)), turnOf(`${s} Forearm`)))
    // The wrist does not twist by itself: the forearm takes half of the turn.
    const want = qmul(pair(along, over, wantAlong, wantOver), h0), ax = norm(sub(wrist, E)), rest = qmul(want, qinv(turnOf(`${s} Hand`)))
    let twist = 2 * Math.atan2(dot([rest[0], rest[1], rest[2]], ax), rest[3]); twist = Math.atan2(Math.sin(twist), Math.cos(twist))
    setTurn(`${s} Forearm`, qmul(about(ax, twist * 0.55), turnOf(`${s} Forearm`)))
    setTurn(`${s} Hand`, want)
    // Fingers closed round what they hold.
    const curl = norm(cross(wantAlong, cross(wantOver, wantAlong))), way = right ? -1 : 1
    for (const f of [1, 2, 3, 4]) ['', '1', '2'].forEach((j, i) => { const b = `${s} Finger${f}${j}`; setTurn(b, qmul(about(curl, way * (right && f === 1 ? [0.35, 0.5, 0.3] : [0.75, 0.95, 0.6])[i]), turnOf(b))) })
  }
  // The rifle itself, tied to the chest: put where it belongs in the room, then taken back into the pose of the skin.
  const chest = k.J('Spine2'), q = N('Spine2').getWorldRotation(), at = N('Spine2').getWorldTranslation(), size = N('Spine2').getWorldScale()[0], bind = k.binds.getElement(chest, [])
  const s2 = bind[0] ** 2 + bind[4] ** 2 + bind[8] ** 2, back = v => [0, 1, 2].map(c => (bind[c * 4] * v[0] + bind[c * 4 + 1] * v[1] + bind[c * 4 + 2] * v[2]) / s2), t = [bind[12], bind[13], bind[14]]
  const local = p => mul(qrot(qinv(q), sub(p, at)), 1 / size)
  gunParts(k, chest, p => back(sub(local(place(p)), t)), v => norm(back(qrot(qinv(q), out(v)))))
  return place([0, 0.05, GUN.muzzle])
}
