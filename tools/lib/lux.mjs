// One painted picture that the VIP, tables and spa floors share, and a brush that builds with it. The picture is its own light: a floor needs no lamp,
// and looks the same by day, at night and on a slow phone. All of it is drawn here, after nothing that exists.


const W = 768, H = 512, SCALE = 1.1875
/** Where everything is on the picture: x, y, wide, high. */
const CELL = {
  tuft: [0, 0, 112, 208], deco: [112, 0, 112, 208], slat: [224, 0, 112, 208], teal: [336, 0, 112, 208], green: [448, 0, 112, 208],
  art: [560, 0, 208, 120], bottles: [560, 120, 208, 88],
  coffer: [0, 208, 128, 128], cards: [128, 208, 208, 128], wheel: [336, 208, 256, 128], rug: [592, 208, 128, 128], safe: [720, 208, 48, 128],
  water: [176, 336, 128, 128],
  TABLES: [304, 432, 120, 32], 'GYM + SAUNA': [424, 432, 200, 32], 'HOUSE BAR': [624, 432, 144, 32],
  'HIGH ROLLERS': [0, 464, 248, 48], CASHIER: [248, 464, 156, 48], SAUNA: [404, 464, 124, 48], 'PLUNGE POOL': [528, 464, 240, 48],
}
/** Soft light has a small picture of its own, with alpha. */
const HAZE = { spot: [0, 0, 128, 128], shaft: [128, 0, 64, 128] }, HW = 192, HH = 128
/** Plain colours: [at the top, at the foot]. A thing is lit from above, so it darkens downwards. */
const TINT = {
  black: ['#2a262c', '#08070a'], lacquer: ['#3a2f36', '#120c12'], gold: ['#ffd98a', '#7a4f16'], brass: ['#e8b65c', '#5a3a12'], oxblood: ['#a3182c', '#2e040c'], wine: ['#6d1020', '#1c0308'],
  cream: ['#ffeed2', '#8d7350'], wood: ['#8a4f2a', '#2c150a'], cedar: ['#e09a58', '#7a3f1a'], stone: ['#c9b9a2', '#4d4439'], white: ['#ffffff', '#a8a8ac'], steel: ['#d3dbe2', '#4c545c'],
  rubber: ['#34363c', '#121317'], leaf: ['#2f8a4a', '#07270f'], pot: ['#d9a24a', '#54340f'], emerald: ['#17885a', '#042a1a'], teal: ['#2fd0c4', '#06403f'], aqua: ['#8af4ec', '#149aa0'],
  red: ['#ff3448', '#8c0716'], ember: ['#ffb052', '#c8300a'], sand: ['#8d745c', '#4a3a2c'], mirror: ['#a9cfd8', '#39525c'], amber: ['#ffc46a', '#c46a1c'], night: ['#141019', '#0a070d'],
}
const TINTS = Object.keys(TINT), tintAt = name => { const i = TINTS.indexOf(name); if (i < 0) throw new Error(`no colour ${name}`); return [304 + i % 19 * 24, 336 + Math.floor(i / 19) * 32, 24, 32] }

const line = (d, w = 1.4, col = '#e9b95a', o = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${o}" stroke-linejoin="round"/>`
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`
const frame = (w, h, a = 4, b = 8) => rect(a / 2, a / 2, w - a, h - a, 'none', `stroke="url(#gild)" stroke-width="${a}"`) + rect(b, b, w - b * 2, h - b * 2, 'none', 'stroke="#b98436" stroke-width="1"')
/** The light that falls on a wall from its top edge. */
const wash = (w, h, k = 1) => rect(0, 0, w, h, 'url(#fall)', `opacity="${k}"`) + `<ellipse cx="${w / 2}" cy="0" rx="${w * 0.62}" ry="${h * 0.42}" fill="url(#lamp)"/>`
const tufted = (w, h, lit, mid, dark) => {
  let s = rect(0, 0, w, h, dark)
  const nx = 4, dx = w / nx, dy = dx * 1.05
  for (let r = -1; r * dy / 2 < h + dy; r++) for (let c = -1; c <= nx; c++) {
    const x = c * dx + (r % 2 ? dx / 2 : 0) + dx / 2, y = r * dy / 2
    s += `<path d="M${x} ${y - dy / 2} L${x + dx / 2} ${y} L${x} ${y + dy / 2} L${x - dx / 2} ${y}Z" fill="${mid}" stroke="${dark}" stroke-width="1.6"/><ellipse cx="${x - 1}" cy="${y - dy * 0.12}" rx="${dx * 0.27}" ry="${dy * 0.25}" fill="${lit}" opacity="0.5"/>`
  }
  for (let r = 0; r * dy / 2 < h; r++) for (let c = 0; c <= nx; c++) s += `<circle cx="${c * dx + (r % 2 ? dx / 2 : 0)}" cy="${r * dy / 2}" r="1.8" fill="#e9b95a"/>`
  return s
}
const fan = (x, y, r, o = 1) => [1, 0.78, 0.56, 0.34].map(k => `<path d="M${x - r * k} ${y} A${r * k} ${r * k} 0 0 1 ${x + r * k} ${y}" fill="#0b080c" stroke="#e9b95a" stroke-width="1.5" opacity="${o}"/>`).join('') + [-60, -30, 0, 30, 60].map(a => line(`M${x} ${y} L${x + Math.sin(a * Math.PI / 180) * r} ${y - Math.cos(a * Math.PI / 180) * r}`, 0.8, '#b98436', o)).join('')
const suit = { spade: 'M0 -10 C8 -2 11 2 9 6 C7 9 3 8 1.5 5 L3 11 L-3 11 L-1.5 5 C-3 8 -7 9 -9 6 C-11 2 -8 -2 0 -10Z', heart: 'M0 10 C-14 0 -10 -9 -5 -9 C-2 -9 0 -6 0 -4 C0 -6 2 -9 5 -9 C10 -9 14 0 0 10Z', diamond: 'M0 -11 L8 0 L0 11 L-8 0Z', club: 'M0 -10 A5 5 0 0 1 4 -2 A5 5 0 1 1 1.6 5 L3 11 L-3 11 L-1.6 5 A5 5 0 1 1 -4 -2 A5 5 0 0 1 0 -10Z' }
const mark = (k, x, y, s, fill) => `<path d="${suit[k]}" transform="translate(${x} ${y}) scale(${s})" fill="${fill}"/>`
const words = (t, x, y, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-weight="bold" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${t}</text>`
const sign = (t, w, h, col, glow) => rect(0, 0, w, h, '#0a070c') + rect(2, 2, w - 4, h - 4, 'none', 'stroke="url(#gild)" stroke-width="2.4"') + words(t, w / 2, h * 0.68, h * 0.52, glow, `opacity="0.55" filter="url(#soft)" textLength="${w - 28}" lengthAdjust="spacingAndGlyphs"`) + words(t, w / 2, h * 0.68, h * 0.52, col, `textLength="${w - 28}" lengthAdjust="spacingAndGlyphs"`)
const seeded = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v) }

const PAINT = {
  tuft: (w, h) => tufted(w, h, '#e2354d', '#94142a', '#2c0510') + wash(w, h) + frame(w, h),
  green: (w, h) => tufted(w, h, '#2fc98a', '#0b6a45', '#03281a') + wash(w, h) + frame(w, h),
  deco: (w, h) => { let s = rect(0, 0, w, h, '#0c090e'); for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) s += fan(c * 28 + (r % 2 ? 14 : 0), 30 + r * 27, 14); return s + wash(w, h, 0.8) + frame(w, h) },
  slat: (w, h) => { let s = rect(0, 0, w, h, '#3a1a08'); for (let i = 0; i < 16; i++) { const k = 0.82 + 0.3 * seeded(i); s += rect(0, i * 13, w, 11.4, `rgb(${Math.round(198 * k)},${Math.round(122 * k)},${Math.round(62 * k)})`); for (let j = 0; j < 3; j++) s += line(`M0 ${i * 13 + 2 + j * 3.4} q${w / 4} ${2 * seeded(i * 7 + j) - 1} ${w / 2} 0 t${w / 2} 0`, 0.5, '#6a3512', 0.5) } return s },
  teal: (w, h) => { let s = rect(0, 0, w, h, '#042f33'); for (let r = 0; r < 20; r++) for (let c = -1; c < 9; c++) { const x = c * 14 + (r % 2 ? 7 : 0) + 7, y = r * 11, k = seeded(r * 31 + c); s += `<path d="M${x - 7} ${y} A7 7 0 0 0 ${x + 7} ${y} L${x} ${y - 11}Z" fill="rgb(${10 + 24 * k},${120 + 70 * k},${128 + 60 * k})" stroke="#043c40" stroke-width="1"/>` } return s + wash(w, h, 0.8) + frame(w, h, 3, 6) },
  art: (w, h) => {
    let s = rect(0, 0, w, h, '#0b070c')
    for (let i = 0; i <= 28; i++) { const a = Math.PI * i / 28, b = Math.PI * (i + 0.5) / 28, R = 220, p = t => `${w / 2 + Math.cos(t) * R} ${h - Math.sin(t) * R}`; s += `<path d="M${w / 2} ${h} L${p(a)} L${p(b)}Z" fill="url(#${i % 2 ? 'gild' : 'blood'})" opacity="${i % 2 ? 0.85 : 1}"/>` }
    s += `<path d="M${w / 2 - 62} ${h} A62 62 0 0 1 ${w / 2 + 62} ${h}Z" fill="#0b070c" stroke="url(#gild)" stroke-width="3"/><path d="M${w / 2 - 54} ${h} A54 54 0 0 1 ${w / 2 + 54} ${h}Z" fill="none" stroke="#b98436"/>`
    s += `<path d="M-24 14 L-30 -12 L-14 0 L0 -20 L14 0 L30 -12 L24 14Z" transform="translate(${w / 2} ${h - 26})" fill="url(#gild)"/>` + [-30, 0, 30].map(x => `<circle cx="${w / 2 + x}" cy="${h - (x ? 40 : 48)}" r="3" fill="#ff4258"/>`).join('')
    ;['spade', 'heart', 'diamond', 'club'].forEach((k, i) => { s += mark(k, [22, 58, w - 58, w - 22][i], [30, 20, 20, 30][i], 1.05, i % 3 ? '#ff4258' : '#fff0cf') })
    return s + frame(w, h, 4, 8)
  },
  bottles: (w, h) => {
    let s = rect(0, 0, w, h, '#160608') + rect(0, 0, w, h, 'url(#back)')
    const cols = ['#ffb347', '#ff5a5f', '#ffe0a0', '#c93a56', '#f7c873', '#e8743a', '#8fd6c4', '#fff3d6']
    for (let r = 0; r < 3; r++) { const y = 26 + r * 28; for (let i = 0; i < 21; i++) { const x = 6 + i * 9.6, t = 13 + 7 * seeded(r * 40 + i), wide = 4.6 + 1.6 * seeded(i * 3 + r), c = cols[Math.floor(seeded(r * 17 + i * 5) * 8)]; s += rect(x, y - t, wide, t, c, 'rx="1.6" opacity="0.92"') + rect(x + wide / 2 - 0.9, y - t - 4, 1.8, 4.5, c) + rect(x + 0.7, y - t + 1.5, 1, t - 4, '#fff', 'opacity="0.6"') } s += rect(0, y, w, 2, '#ffd98a') + rect(0, y + 2, w, 2, '#5a3a12') }
    return s + frame(w, h, 3, 4)
  },
  coffer: (w, h) => rect(0, 0, w, h, '#0b080b') + rect(1.5, 1.5, w - 3, h - 3, 'none', 'stroke="url(#gild)" stroke-width="3"') + rect(12, 12, w - 24, h - 24, 'none', 'stroke="#d98f3a" stroke-width="7" opacity="0.75" filter="url(#soft)"') + rect(13, 13, w - 26, h - 26, 'none', 'stroke="#ffdf9c" stroke-width="1.6"') + rect(16, 16, w - 32, h - 32, 'url(#dome)') + rect(21, 21, w - 42, h - 42, 'none', 'stroke="#8a5f26" stroke-width="1"') + `<circle cx="${w / 2}" cy="${h / 2}" r="17" fill="url(#lamp)"/><circle cx="${w / 2}" cy="${h / 2}" r="4.5" fill="#fff0c8" stroke="#c98a30" stroke-width="1.6"/>`,
  // The felt of a card table: the dealer at the top, seven places round the curve.
  cards: (w, h) => {
    let s = rect(0, 0, w, h, '#5e0c1c') + rect(0, 0, w, h, 'url(#felt)')
    const at = (a, r) => [w / 2 + Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.16]
    for (let i = 0; i < 5; i++) { const a = Math.PI * (0.13 + i * 0.185), [x, y] = at(a, 82), t = a * 180 / Math.PI - 90; s += `<g transform="translate(${x} ${y}) rotate(${t})"><rect x="-10" y="-14" width="20" height="28" rx="2.5" fill="none" stroke="#f0c46c" stroke-width="1.5"/></g>`; const [p, q] = at(a, 58); s += `<circle cx="${p}" cy="${q}" r="7.5" fill="#3a0510" stroke="#f0c46c" stroke-width="1.5"/>` + mark(['spade', 'heart', 'club', 'diamond', 'spade'][i], p, q, 0.42, '#f0c46c') }
    s += line(`M${w / 2 - 44} 6 A46 50 0 0 0 ${w / 2 + 44} 6`, 1.4) + line(`M${w / 2 - 36} 6 A38 40 0 0 0 ${w / 2 + 36} 6`, 0.8) + `<path d="M-14 8 L-17 -7 L-8 0 L0 -11 L8 0 L17 -7 L14 8Z" transform="translate(${w / 2} 22)" fill="#f0c46c"/>`
    return s
  },
  // The felt of a roulette table: 0, three rows of twelve, the even chances under them. The wheel stands on the left.
  wheel: (w, h) => {
    let s = rect(0, 0, w, h, '#14090c') + rect(0, 0, w, h, 'url(#felt)', 'opacity="0.8"')
    const reds = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]), x0 = 92, y0 = 14, cw = 12.2, ch = 22, g = 'stroke="#f0c46c" stroke-width="1"'
    s += `<path d="M${x0} ${y0} h-8 q-8 ${ch * 1.5} 0 ${ch * 3} h8Z" fill="#0c6a44" ${g}/>` + words('0', x0 - 6, y0 + ch * 1.5 + 4, 10, '#fff')
    for (let n = 1; n <= 36; n++) { const c = Math.floor((n - 1) / 3), r = 2 - (n - 1) % 3, x = x0 + c * cw, y = y0 + r * ch; s += rect(x, y, cw, ch, reds.has(n) ? '#b3122a' : '#0c0a0e', g) + words(n, x + cw / 2, y + ch / 2 + 3, 7.6, '#fff') }
    ;['#b3122a', '#0c0a0e'].forEach((c, i) => { s += rect(x0 + cw * (2 + i * 4), y0 + ch * 3 + 4, cw * 4, 16, c, g) }); for (const i of [0, 10]) s += rect(x0 + cw * i, y0 + ch * 3 + 4, cw * 2, 16, 'none', g)
    return s + `<circle cx="42" cy="${h / 2}" r="34" fill="#0a0608" stroke="#f0c46c" stroke-width="1.5"/>`
  },
  rug: (w, h) => { let s = rect(0, 0, w, h, '#3c0711'); const f = (x, y, r) => [1, 0.72, 0.42].map((k, i) => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${['#5c0c1c', '#1a060b', '#7d1226'][i]}" stroke="#a87a34" stroke-width="1.2"/>`).join(''); for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h], [w / 2, h / 2]]) s += f(x, y, 41); for (const [x, y] of [[w / 2, 0], [w / 2, h], [0, h / 2], [w, h / 2]]) s += `<path d="M${x} ${y - 20} L${x + 20} ${y} L${x} ${y + 20} L${x - 20} ${y}Z" fill="#1a060b" stroke="#a87a34" stroke-width="1.2"/>`; return s },
  safe: (w, h) => { let s = rect(0, 0, w, h, '#120d10'); for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) s += rect(3 + c * 14.5, 3 + r * 15.5, 13, 14, 'url(#gild)', 'opacity="0.8" stroke="#3a240a"') + `<circle cx="${9.5 + c * 14.5}" cy="${10 + r * 15.5}" r="1.8" fill="#2a1806"/>`; return s + rect(0, 0, w, h, 'url(#fall)', 'opacity="0.7"') },
  spot: (w, h) => `<circle cx="${w / 2}" cy="${h / 2}" r="${w / 2 - 2}" fill="url(#pool)"/>`,
  shaft: (w, h) => rect(16, 0, w - 32, h, 'url(#beam)', 'filter="url(#side)"'),
  water: (w, h) => { let s = rect(0, 0, w, h, '#0c9aa4') + rect(0, 0, w, h, 'url(#deep)'); for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) { const x = (c + 0.3 + 0.5 * seeded(r * 9 + c)) * w / 6, y = (r + 0.3 + 0.5 * seeded(r + c * 13)) * h / 7, k = 9 + 8 * seeded(r * c + 3); s += line(`M${x - k} ${y} q${k / 2} ${-k * 0.8} ${k} 0 t${k} ${k * 0.2}`, 1.3, '#c8fff6', 0.65) } return s },
}
const COLOURS = { TABLES: ['#ffe2a0', '#ffb43c'], 'GYM + SAUNA': ['#c9fff8', '#19e6d8'], 'HOUSE BAR': ['#ffe2a0', '#ff5a3c'], 'HIGH ROLLERS': ['#ffe6ac', '#ff9a2c'], CASHIER: ['#ffe2a0', '#ffb43c'], SAUNA: ['#ffd7a0', '#ff6a1c'], 'PLUNGE POOL': ['#d6fffb', '#19e6d8'] }

const DEFS = `<defs>
    <linearGradient id="gild" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3a0"/><stop offset="0.45" stop-color="#c98a30"/><stop offset="0.6" stop-color="#ffdc90"/><stop offset="1" stop-color="#8a5a1a"/></linearGradient>
    <linearGradient id="blood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0510"/><stop offset="1" stop-color="#b5142e"/></linearGradient>
    <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.35" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0.82"/></linearGradient>
    <radialGradient id="lamp"><stop offset="0" stop-color="#ffe0a0" stop-opacity="0.75"/><stop offset="0.5" stop-color="#ffb347" stop-opacity="0.26"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <radialGradient id="dome"><stop offset="0" stop-color="#3a2230"/><stop offset="1" stop-color="#0e080c"/></radialGradient>
    <radialGradient id="felt" cy="0.35" r="0.75"><stop offset="0" stop-color="#ff6a6a" stop-opacity="0.32"/><stop offset="1" stop-color="#000" stop-opacity="0.45"/></radialGradient>
    <linearGradient id="back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a3c" stop-opacity="0.55"/><stop offset="1" stop-color="#7a1420" stop-opacity="0.5"/></linearGradient>
    <radialGradient id="pool"><stop offset="0" stop-color="#ffd9a0" stop-opacity="0.27"/><stop offset="0.5" stop-color="#ffc070" stop-opacity="0.12"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2b0" stop-opacity="0.42"/><stop offset="1" stop-color="#ffd090" stop-opacity="0"/></linearGradient>
    <radialGradient id="deep"><stop offset="0" stop-color="#9ffff2" stop-opacity="0.55"/><stop offset="1" stop-color="#04545e" stop-opacity="0.5"/></radialGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><filter id="side" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="8 0.1"/></filter></defs>`
const svg = (w, h, k, inside) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}">${DEFS}${inside}</svg>`)
/** The picture of soft light, as a png. */
export const hazePicture = sharp => sharp(svg(HW, HH, 1, Object.entries(HAZE).map(([k, [x, y, w, h]]) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${PAINT[k](w, h)}</svg>`).join(''))).ensureAlpha().png().toBuffer()
/** The picture, as a png. sharp: the package, given by whoever has it. */
export function luxPicture(sharp) {
  let s = ''
  for (const [k, [x, y, w, h]] of Object.entries(CELL)) {
    s += `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${rect(0, 0, w, h, '#000')}${PAINT[k] ? PAINT[k](w, h) : sign(k, w, h, ...COLOURS[k])}</svg>`
  }
  s += `<rect x="304" y="336" width="464" height="96" fill="#000"/>`
  for (const t of TINTS) {
    const [x, y, w, h] = tintAt(t), mixed = (c, k) => `rgb(${[1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k)).join()})`
    // The left half for what faces front and back, the right half, a little darker, for the sides: that is what gives a thing its shape.
    ;[1, 0.68].forEach((k, i) => { for (let r = 0; r < 16; r++) { const u = r / 15, a = TINT[t][0], b = TINT[t][1], c = `#${[1, 3, 5].map(q => Math.round(parseInt(a.slice(q, q + 2), 16) * (1 - u) + parseInt(b.slice(q, q + 2), 16) * u).toString(16).padStart(2, '0')).join('')}`; s += rect(x + i * w / 2, y + r * h / 16, w / 2, h / 16 + 0.5, mixed(c, k)) } })
  }
  return sharp(svg(W, H, SCALE, rect(0, 0, W, H, '#000') + s)).removeAlpha().png().toBuffer()
}

export const LUX = {
  lux: { tex: 'lux', color: '#8c8c8c', glow: '#ffffff', emissiveTex: true, strength: 0.62, rough: 0.55 },
  leafy: { tex: 'lux', color: '#8c8c8c', glow: '#ffffff', emissiveTex: true, strength: 0.62, rough: 0.55, double: true }, // for what is seen from both sides
  // Not quite 1: the game makes a hard cut-out of anything two-sided that has a picture and an opacity of 1.
  haze: { tex: 'haze', color: '#000000', glow: '#ffffff', emissiveTex: true, strength: 1, alpha: 0.98, rough: 1, double: true },
  stoneFloor: { tex: 'marbleGold', color: '#ffffff', glow: '#5a4a3c', emissiveTex: true, strength: 0.6, rough: 0.42, tile: 2.6 },
}
/** Builds with the picture. Parts stay under 500 triangles, or the game would draw them rough from further off. */
export class Brush {
  constructor(m) { this.m = m }
  mat(kind = 'lux') {
    for (let k = 0; ; k++) { const n = k ? `${kind}~${k}` : kind; this.m.materials[n] ??= this.m.materials[kind]; if ((this.m.parts.get(n)?.idx.length ?? 0) / 3 < 430) return n }
  }
  uv([x, y, w, h], u, v, wide = W, high = H) { return [(x + 0.7 + u * (w - 1.4)) / wide, (y + 0.7 + v * (h - 1.4)) / high] }
  /** A picture on four points: low left, low right, high right, high left, as whoever looks at it sees them. part: [u0, v0, u1, v1] of it. */
  quad(cell, pts, toward, part = [0, 0, 1, 1], kind = 'lux') {
    const soft = kind === 'haze', c = soft ? HAZE[cell] : CELL[cell] ?? tintAt(cell), [u0, v0, u1, v1] = part
    this.m.face(this.mat(kind), pts, '#ffffff', { normals: pts.map(() => toward), uvs: [[u0, v1], [u1, v1], [u1, v0], [u0, v0]].map(([u, v]) => (soft ? this.uv(c, u, v, HW, HH) : this.uv(c, u, v))) })
    return this
  }
  /** A picture on a wall you look at: way 'l' it hangs on the left wall and faces +x, 'r' faces -x, 'b' on the back wall facing +z, 'f' facing -z.
   *  at: where the wall is. a, b: from and to along it. */
  hang(cell, way, at, a, b, y0, y1, part, kind) {
    const lo = Math.min(a, b), hi = Math.max(a, b), P = { l: [[at, hi], [at, lo]], r: [[at, lo], [at, hi]], b: [[lo, at], [hi, at]], f: [[hi, at], [lo, at]] }[way], n = { l: [1, 0, 0], r: [-1, 0, 0], b: [0, 0, 1], f: [0, 0, -1] }[way]
    return this.quad(cell, [[P[0][0], y0, P[0][1]], [P[1][0], y0, P[1][1]], [P[1][0], y1, P[1][1]], [P[0][0], y1, P[0][1]]], n, part, kind)
  }
  /** Flat on the floor (up) or under a ceiling. */
  flat(cell, x0, z0, x1, z1, y, up = true, part, kind) {
    return this.quad(cell, up ? [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]] : [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, up ? 1 : -1, 0], part, kind)
  }
  /** A box in a plain colour, darker towards its foot. skip: faces nobody sees, of l r d u b f. */
  box(col, [x0, y0, z0], [x1, y1, z1], skip = 'd') {
    const s = [0.1, 0.04, 0.4, 0.96], d = [0.6, 0.04, 0.9, 0.96]
    if (!skip.includes('l')) this.quad(col, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], d)
    if (!skip.includes('r')) this.quad(col, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], d)
    if (!skip.includes('b')) this.quad(col, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], s)
    if (!skip.includes('f')) this.quad(col, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], s)
    if (!skip.includes('u')) this.flat(col, x0, z0, x1, z1, y1, true, [0.1, 0.02, 0.4, 0.06])
    if (!skip.includes('d')) this.flat(col, x0, z0, x1, z1, y0, false, [0.6, 0.9, 0.9, 0.96])
    return this
  }
  /** Something round, standing. r2: how wide at the top. cap: whether its top is seen. */
  drum(col, [x, y, z], r, h, { seg = 8, r2 = r, cap = true, top = col } = {}) {
    const p = (i, q, up) => { const a = (i + 0.5) / seg * Math.PI * 2; return [x + Math.cos(a) * q, y + up, z + Math.sin(a) * q] }
    for (let i = 0; i < seg; i++) {
      const a = (i + 1) / seg * Math.PI * 2, n = [Math.cos(a), 0, Math.sin(a)], u = 0.08 + 0.4 * (0.5 + 0.5 * Math.cos(a * 2 + 1)) * 2 * 0.9
      this.quad(col, [p(i + 1, r, 0), p(i, r, 0), p(i, r2, h), p(i + 1, r2, h)], n, [u, 0.04, u + 0.02, 0.96])
    }
    if (cap) { const c = CELL[top] ?? tintAt(top); this.m.face(this.mat(), Array.from({ length: seg }, (_, i) => p(i, r2, h)), '#ffffff', { normals: Array(seg).fill([0, 1, 0]), uvs: Array(seg).fill(this.uv(c, 0.25, 0.04)) }) }
    return this
  }
  /** Light on the floor. */
  pool(x, z, r, y = 0.05) { return this.flat('spot', x - r, z - r, x + r, z + r, y, true, undefined, 'haze') }
  /** Light in the air under a lamp: two sheets that cross. */
  shaft(x, z, top, y0, y1, foot) {
    this.quad('shaft', [[x - foot, y0, z], [x + foot, y0, z], [x + top, y1, z], [x - top, y1, z]], [0, 0, 1], undefined, 'haze')
    return this.quad('shaft', [[x, y0, z + foot], [x, y0, z - foot], [x, y1, z - top], [x, y1, z + top]], [1, 0, 0], undefined, 'haze')
  }
}
