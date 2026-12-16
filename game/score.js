// An eight-bar score. The suit's upgrades bring in additional voices.
export class Score {
  next = 0
  beat = 0
  sector = -1
  update(audio, deck) {
    const sector = Math.floor(deck / 3)
    const boss = deck === 11
    if (this.sector !== sector || this.next < audio.currentTime) {
      this.sector = sector
      this.beat = 0
      this.next = audio.currentTime + 0.02
    }
    const eighth = 30 / (boss ? 148 : 106 + sector * 8)
    while (this.next < audio.currentTime + 0.12) {
      const beat = this.beat % 8
      const bar = Math.floor(this.beat / 8) % 8
      const root = (boss ? [33, 33, 29, 28, 33, 36, 34, 28] : [33, 29, 36, 31, 33, 29, 38, 28])[bar]
      const third = [33, 38].includes(root) ? 3 : 4
      const note = (pitch, length, volume, wave) => {
        const osc = audio.createOscillator()
        const gain = audio.createGain()
        const end = this.next + eighth * length
        osc.frequency.value = 440 * 2 ** ((pitch - 69) / 12)
        osc.type = wave
        gain.gain.setValueAtTime(0.0001, this.next)
        gain.gain.linearRampToValueAtTime(volume, this.next + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, end)
        osc.connect(gain).connect(audio.destination)
        osc.start(this.next)
        osc.stop(end)
      }
      if ([0, 3, 4, 6].includes(beat)) note(root + (beat === 3 ? 12 : 0), 1.8, 0.042, 'triangle')
      const arpeggio = [0, 7, 12, 7, third, 7, 12 + third, 7]
      if (beat % 2 || sector > 0) note(root + 24 + arpeggio[beat], 1.4, 0.008, 'square')
      if (sector >= 2 && beat % 4 === 2) note(root + 19, 3, 0.022, 'sine')
      if (sector === 3 && beat % 2 === 0) note(root + 12, 0.6, 0.012, 'sawtooth')
      this.next += eighth
      this.beat++
    }
  }
}
