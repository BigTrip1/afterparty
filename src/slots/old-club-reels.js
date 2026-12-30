    {
      const live = slot.i
      const spinT = t - slot.from
      slotTiles.forEach((col, k) => {
        const extra = k === 2 && slot.hold ? slotHoldT() : 0
        const stopAt = slotSpinT() + slotStepT() * k + extra
        const spinning = live >= 0 && spinT >= 0 && spinT < stopAt
        const tease = slot.hold && k === 2 && spinning && spinT > slotSpinT() + slotStepT()
        if (tease && !slot.tease) {
          slot.tease = true
          sound('reel', [-1.4, LEVEL.club + 1.2, -11], 0.55)
        }
        if (live >= 0 && !slot.stopped[k] && spinT >= stopAt) {
          slot.stopped[k] = true
          sound('reel-stop', [-1.4, LEVEL.club + 1.2, -11], 0.45)
        }
        let center = slot.idx[k], f = 0
        if (spinning) {
          const t0 = slotSpinT() + slotStepT()
          const u = tease ? t0 * 18 + (spinT - t0) * 7 + k * 2.4 : spinT * (slotUi.turbo ? 28 : 18) + k * 2.4
          center = ((Math.floor(u) % 5) + 5) % 5
          f = u - Math.floor(u)
        }
        col.forEach((tile, si) => {
          let d = ((si - center) % 5 + 5) % 5
          if (d > 2) d -= 5
          const y = SLOT_Y - (d + f) * SLOT_SLIDE
          const vis = Math.abs(y - SLOT_Y) < SLOT_SLIDE * 1.55
          tile.set({
            at: spot([slotReelX(k), vis ? y : -20, SLOT_Z]),
            fit: SLOT_FIT,
            glow: tease ? 4.2 + 2 * Math.sin(spinT * 22) : spinning ? 2.8 : (d === 0 ? 2.4 : 1.6),
            visible: vis,
          })
        })
      })
      if (live >= 0 && !slot.told && spinT >= slotWait(slot.hold)) landSlot()
    }
