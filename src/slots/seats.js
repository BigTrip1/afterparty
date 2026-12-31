  // ---------------------------------------------------------------- Where the slot machines stand
  const slots = makeSlots(plot, sound)
  /** The view goes over the shoulder to the glass, and then the machine fills the screen. */
  const sitSlot = (id, bet, [x, y, z], [gx, gy, gz], fov = 50) => {
    if (!hud) return plot.say('Reload the page to play.', 4)
    if (GAME) return
    GAME = 'slots'
    plot.place(spot([x, y + 0.1, z]))
    holdMe(true)
    setView({ at: spot([x + (x - gx) * 0.16, y + 2.02, z + (z - gz) * 0.16]), look: spot([gx, gy, gz]), fov, lock: true })
    slots.sit(id, [gx, gy, gz], bet)
    plot.after(0.85, () => openScreen('slots'))
  }
  /** A stool at a cabinet, side -1 on the left and 1 on the right, and the name over it. */
  const stool = (id, side, y, z, bet) => {
    const { name, look } = slots.MACHINES[id], at = [5.85 * side, y, z], glass = [7.1 * side, y + 1.16, z]
    pad(...at, 0.7, 1.2, 0.7).use(`play ${name}`, () => sitSlot(id, bet, at, glass), { reach: 1.3 })
    words(name, [7.1 * side, y + 2.24, z], { size: 0.17, color: look.neon, glow: 2.4, turn: -90 * side, font: look.sign })
  }
  // The ten cabinets of the lobby are one model, with an unseen block behind each row.
  model('files/slots-lobby.glb')
  for (const s of [-1, 1]) box(s < 0 ? -7.5 : 6.75, 0, -6.65, s < 0 ? -6.75 : 7.5, 1.4, 0.05, { solid: true, opacity: 0 })
  ;['flamingo', 'vault', 'desert', 'citrus', 'bandit', 'citrus', 'bandit', 'flamingo', 'vault', 'desert'].forEach((id, i) => stool(id, i < 5 ? -1 : 1, 0, -0.4 - i % 5 * 1.45))
  // The high limit room: the same machines, from 20 coins.
  model('files/slots-vip.glb', [0, LEVEL.vip, 0])
  box(-7.5, LEVEL.vip, -8.85, -6.75, LEVEL.vip + 1.4, 1.9, { solid: true, opacity: 0 })
  box(-9.1, LEVEL.vip, -8.85, -6.75, LEVEL.vip + 1.4, -8.55, { solid: true, opacity: 0 })
  box(-9.1, LEVEL.vip, 1.6, -6.75, LEVEL.vip + 1.4, 1.9, { solid: true, opacity: 0 })
  ;['desert', 'vault', 'bandit', 'flamingo'].forEach((id, i) => stool(id, -1, LEVEL.vip, -1.2 - i * 1.7, 20))
  // The big screen in the club, from the sofa.
  words('WET BANDIT', [-1.4, LEVEL.club + 1.95, -11.25], { size: 0.46, color: '#ff2a3c', glow: 3 })
  pad(-1.4, LEVEL.club, -6.6, 3.8, 1.6, 2.6).use('play Wet Bandit', () => sitSlot('bandit', 5, [-1.4, LEVEL.club, -5.9], [-1.4, LEVEL.club + 1.9, -11.05], 40), { reach: 2.1 })
