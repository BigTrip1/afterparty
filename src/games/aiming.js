  // ---------------------------------------------------------------- Where things are on the screen: drawing and pressing both go by these
  const dartMap = (W, H) => {
    const cx = W / 2, cy = H / 2, s = Math.min(W, H) * 0.47 / 225.5
    return { s, toPx: (x, y) => [cx + x * s, cy - y * s], toBoard: ([px, py]) => [(px - cx) / s, (cy - py) / s] }
  }
  /** The pool table lies along a wide screen and stands up on a tall one, the cue ball at the thumb's end. hx, hy: half the cloth in pixels. */
  const poolMap = (W, H) => {
    const tall = H > W, edge = 0.12, top = H * (tall ? 0.085 : 0.1), low = H * (tall ? 0.05 : 0.065), long = (T.hl + edge) * 2, wide = (T.hw + edge) * 2
    const s = Math.min((W - (tall ? 90 : 120)) / (tall ? wide : long), (H - top - low) / (tall ? long : wide))
    const cx = W / 2 - (tall ? 22 : 0), cy = top + (H - top - low) / 2
    return {
      s, tall, cx, cy, top, low, rail: edge * s, hx: (tall ? T.hw : T.hl) * s, hy: (tall ? T.hl : T.hw) * s,
      toPx: (x, z) => (tall ? [cx - x * s, cy - z * s] : [cx + z * s, cy - x * s]),
      toXZ: ([px, py]) => (tall ? [(cx - px) / s, (cy - py) / s] : [(cy - py) / s, (px - cx) / s]),
    }
  }
  /** What the cue ball meets on its way: the spot it is at then (gx, gz), and which ball that is, 0 for the cushion. */
  const aimHit = angle => {
    const c = pg.balls[0], dx = Math.sin(angle), dz = Math.cos(angle), wall = (at, way, half) => (way ? (Math.sign(way) * (half - T.r) - at) / way : 9)
    let far = Math.min(wall(c.x, dx, T.hw), wall(c.z, dz, T.hl)), ball = 0
    pg.balls.forEach((b, i) => {
      if (!i || b.in) return
      const ox = b.x - c.x, oz = b.z - c.z, along = ox * dx + oz * dz, off = ox * dz - oz * dx
      if (along <= 0 || Math.abs(off) >= T.r * 2) return
      const near = along - Math.sqrt(T.r * T.r * 4 - off * off)
      if (near < far) { far = near; ball = i }
    })
    return { dx, dz, ball, gx: c.x + dx * far, gz: c.z + dz * far }
  }
