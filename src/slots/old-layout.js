  const slotLay = (W, H) => {
    const tall = H > W, pad = Math.max(12, Math.min(W, H) * 0.02)
    const btnH = Math.max(42, H * 0.06)
    const turboH = Math.max(34, H * 0.048)
    const signH = tall ? H * 0.13 : H * 0.22
    const payW = tall ? 0 : Math.min(W * 0.3, 360)
    const leftW = W - pad * 2 - (payW ? payW + pad : 0)
    const leftX = pad
    const spinW = Math.min(leftW * 0.62, 320), turboW = Math.min(leftW * 0.34, 170)
    const btnY = H - pad - btnH - 10 - turboH
    const screenH = Math.max(32, H * 0.05)
    const reelY = pad + signH + 10
    const payH = tall ? Math.min(H * 0.2, 210) : btnY - pad - 8
    const reelH = (tall ? btnY - payH - screenH : btnY - screenH) - reelY - 18
    const reelGap = 8
    const reelW = (leftW - 20 - reelGap * 2) / 3
    return {
      pad, W, H, tall, signH,
      sign: { x: leftX, y: pad, w: leftW, h: signH },
      reels: [0, 1, 2].map(k => ({ x: leftX + 10 + k * (reelW + reelGap), y: reelY, w: reelW, h: reelH })),
      screen: { x: leftX + 10, y: reelY + reelH + 8, w: leftW - 20, h: screenH },
      pay: { x: tall ? pad : leftX + leftW + pad, y: tall ? btnY - payH - 8 : pad, w: tall ? W - pad * 2 : payW, h: tall ? payH : payH },
      spin: { x: leftX + (leftW - spinW) / 2, y: btnY, w: spinW, h: btnH },
      turbo: { x: leftX + (leftW - turboW) / 2, y: btnY + btnH + 8, w: turboW, h: turboH },
    }
  }
