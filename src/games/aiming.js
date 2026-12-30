  const dartMap = (W, H) => {
    const cx = W * 0.5, cy = H * 0.5, sc = Math.min(W, H) * 0.38 / 600
    return { cx, cy, sc, toPx: (x, y) => [cx + x * sc, cy - y * sc], toBoard: (px, py) => [(px - cx) / sc, (cy - py) / sc] }
  }
  const poolMap = (W, H) => {
    const top = Math.max(64, H * 0.12), bot = Math.max(36, H * 0.08), side = Math.max(88, W * 0.08)
    const boxW = W - side * 2, boxH = H - top - bot
    const feltW = T.hl * 2, feltH = T.hw * 2
    const scale = Math.min(boxW / feltW, boxH / feltH)
    const cx = W / 2, cy = top + boxH / 2
    return {
      scale, cx, cy, fw: feltW * scale, fh: feltH * scale,
      rail: Math.max(18, scale * 0.12), br: T.r * scale, top, W, H,
      toPx: (x, z) => [cx + z * scale, cy - x * scale],
      toXZ: (px, py) => [(cy - py) / scale, (px - cx) / scale],
    }
  }
  const aimHit = ang => {
    const c = pg.balls[0], dx = Math.sin(ang), dz = Math.cos(ang)
    let reach = T.hl * 2.4, aimI = 0
    pg.balls.forEach((b, i) => {
      if (!i || b.in) return
      const ox = b.x - c.x, oz = b.z - c.z, proj = ox * dx + oz * dz
      if (proj < 0.08) return
      const perp = Math.hypot(ox - dx * proj, oz - dz * proj)
      if (perp < T.r * 2 && proj < reach) { reach = Math.max(0.16, proj - T.r * 2); aimI = i }
    })
    return { dx, dz, reach, aimI, gx: c.x + dx * (reach + T.r), gz: c.z + dz * (reach + T.r) }
  }
  const poolCueAim = (px, py) => {
    if (!hud) return null
    const cue = pg.balls[0]
    if (!cue || cue.in) return null
    const p = poolMap(hud.width, hud.height).toXZ(px, py)
    const dx = cue.x - p[0], dz = cue.z - p[1], len = Math.hypot(dx, dz)
    if (len < 0.001) return { angle: pg.angle, power: 0, len: 0 }
    return { angle: Math.atan2(dx, dz), power: Math.min(1, len / 0.62), len }
  }
