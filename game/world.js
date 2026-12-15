export const floorY = 247
// Platforms [left, top, width], ladders [center, top, bottom], patrols [left, right, floor, speed].
export const decks = [
  {
    platforms: [
      [62, 176, 142],
      [252, 151, 154],
      [177, 84, 219],
    ],
    ladders: [
      [103, 176, floorY],
      [367, 84, 151],
    ],
    patrols: [
      [160, 384, floorY, 27],
      [261, 338, 151, 20],
    ],
    key: [200, 84],
    exit: [443, floorY],
  },
  {
    platforms: [
      [16, 93, 119],
      [185, 105, 127],
      [341, 187, 115],
      [102, 183, 173],
      [369, 84, 111],
    ],
    ladders: [
      [406, 187, floorY],
      [222, 105, 183],
    ],
    patrols: [
      [124, 296, floorY, 36],
      [136, 193, 183, 24],
      [249, 295, 105, 19],
    ],
    key: [47, 93],
    exit: [436, 84],
  },
  {
    platforms: [
      [13, 81, 90],
      [29, 165, 113],
      [199, 192, 103],
      [354, 158, 113],
      [266, 87, 140],
      [149, 110, 66],
    ],
    ladders: [
      [77, 165, floorY],
      [379, 87, 158],
    ],
    patrols: [
      [212, 283, 192, 26],
      [279, 353, 87, 30],
      [139, 394, floorY, 46],
      [412, 453, 158, 20],
    ],
    key: [49, 81],
    exit: [442, floorY],
  },
]
export const stepTime = 1 / 120
const clamp = (v, l, h) => Math.max(l, Math.min(v, h))
const approach = (a, b, s) => a + clamp(b - a, -s, s)
export class World {
  constructor(sound = () => {}) {
    this.sound = sound
    this.life = 3
    this.rounds = 6
    this.stock = 3
    this.state = 'playing'
    this.enter(0)
  }
  enter(index) {
    this.index = index
    this.deck = decks[index]
    this.surfaces = [...this.deck.platforms, [0, floorY, 480]]
    this.player = {
      x: 34,
      y: floorY,
      vx: 0,
      vy: 0,
      face: 1,
      ground: true,
      grace: 0.1,
      buffer: 0,
      ladder: null,
      hurt: 0,
      walk: 0,
    }
    this.aliens = this.deck.patrols.map(([min, max, y, speed], i) => ({
      x: (min + max) / 2,
      min,
      max,
      y,
      vx: speed * (i % 2 ? 1 : -1),
    }))
    this.shots = []
    this.bombs = []
    this.dust = []
    this.hasKey = false
    this.time = this.open = this.shake = 0
  }
  burst(x, y, color, n = 8) {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2,
        v = 20 + Math.random() * 65
      this.dust.push({
        x,
        y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 24,
        t: 0.2 + Math.random() * 0.32,
        color,
      })
    }
  }
  move(keys, pressed, dt) {
    const p = this.player
    const dx = Number(keys.has('right')) - Number(keys.has('left'))
    const dy = Number(keys.has('down')) - Number(keys.has('up'))
    p.hurt = Math.max(0, p.hurt - dt)
    p.buffer = pressed.has('jump') ? 0.12 : p.buffer - dt
    p.grace = p.ground ? 0.09 : p.grace - dt
    if (dx) p.face = dx
    if (!p.ladder && dy && p.hurt < 1.12 && p.vy >= 0) {
      p.ladder = this.deck.ladders.find(
        ([x, t, b]) => Math.abs(p.x - x) < 12 && p.y >= t && p.y <= b && (dy < 0 ? p.y > t : p.y < b),
      )
    }
    if (p.buffer > 0 && (p.ladder || p.grace > 0)) {
      p.buffer = p.grace = 0
      p.ladder = null
      p.ground = false
      p.vy = -242
      this.sound('jump')
      this.burst(p.x, p.y - 2, '#83deff', 4)
    }
    if (p.ladder && dx && !dy) p.ladder = null
    if (p.ladder) {
      const [x, t, b] = p.ladder
      p.x = x
      p.vy = p.vx = 0
      p.ground = false
      p.y = clamp(p.y + dy * 78 * dt, t, b)
      p.walk += Math.abs(dy) * dt * 10
      if (p.y === b || p.y === t) {
        p.ground = true
        p.ladder = null
      }
    } else {
      p.vx = approach(p.vx, dx * 119, dt * (p.ground ? 1420 : 910))
      p.x = clamp(p.x + dt * p.vx, 10, 470)
      p.vy = Math.min(325, p.vy + dt * 535)
      const before = p.y
      p.y += p.vy * dt
      p.ground = false
      for (const [x, y, w] of this.surfaces) {
        if (p.x >= x - 4 && p.x <= x + w + 4 && before <= y && p.y >= y && p.vy >= 0) {
          p.y = y
          p.ground = true
          p.vy = 0
        }
      }
      if (p.ground) p.walk += Math.abs(p.vx) * dt * 0.12
    }
    if (pressed.has('fire')) {
      if (this.rounds) {
        this.rounds--
        this.shots.push({ x: p.x + 9 * p.face, y: p.y - 12, vx: p.face * 350 })
        this.sound('shoot')
      } else this.sound('empty')
    }
    if (pressed.has('bomb')) {
      if (this.stock) {
        this.stock--
        this.bombs.push({ x: p.x, y: p.y, vy: 0, t: 1.35 })
        this.sound('arm')
      } else this.sound('empty')
    }
  }
  combat(dt) {
    const p = this.player
    for (const a of this.aliens) {
      a.x += a.vx * dt
      if (a.x <= a.min || a.x >= a.max) {
        a.vx = -a.vx
        a.x = clamp(a.x, a.min, a.max)
      }
    }
    this.shots = this.shots.filter((s) => {
      s.x += s.vx * dt
      const hit = this.aliens.find(
        (a) => !a.dead && Math.abs(s.x - a.x) < 11 && Math.abs(s.y - a.y + 10) < 11,
      )
      if (hit) {
        hit.dead = true
        return false
      }
      return s.x > 0 && s.x < 480
    })
    for (const b of this.bombs) {
      b.t -= dt
      b.vy += 535 * dt
      const old = b.y
      b.y += b.vy * dt
      for (const [x, y, w] of this.surfaces) {
        if (b.x >= x - 3 && b.x <= x + w + 3 && old <= y && b.y >= y) {
          b.y = y
          b.vy = 0
        }
      }
      if (b.t <= 0 && b.t > -dt) {
        this.shake = 0.18
        this.burst(b.x, b.y - 5, '#ffb32b', 38)
        this.sound('blast')
        for (const a of this.aliens) if (Math.hypot(a.x - b.x, a.y - b.y) < 83) a.dead = true
      }
    }
    this.bombs = this.bombs.filter((b) => b.t > -0.27)
    this.aliens = this.aliens.filter((a) => {
      if (!a.dead) return true
      this.burst(a.x, a.y - 10, '#bfff28', 18)
      this.sound('pop')
      return false
    })
    for (const a of this.aliens) {
      if (!p.hurt && Math.abs(a.x - p.x) < 16 && p.y > a.y - 18 && p.y - 25 < a.y) {
        this.life--
        this.sound('hurt')
        this.shake = 0.16
        p.hurt = 1.35
        p.vx = p.x < a.x ? -176 : 176
        p.vy = -120
        p.ground = false
        p.ladder = null
        if (!this.life) this.state = 'lost'
      }
    }
  }
  step(keys, pressed, dt = stepTime) {
    if (this.state !== 'playing') return
    this.time += dt
    this.shake = Math.max(0, this.shake - dt)
    this.move(keys, pressed, dt)
    this.combat(dt)
    this.dust = this.dust.filter((d) => {
      d.x += d.vx * dt
      d.y += d.vy * dt
      d.vy += 170 * dt
      d.t -= dt
      return d.t > 0
    })
    if (this.state === 'lost') return
    const p = this.player,
      [kx, ky] = this.deck.key,
      [ex, ey] = this.deck.exit
    if (!this.hasKey && Math.abs(p.x - kx) < 17 && Math.abs(p.y - ky + 4) < 21) {
      this.hasKey = true
      this.burst(kx, ky - 16, '#ffde43', 20)
      this.sound('key')
    }
    if (this.hasKey) this.open = Math.min(1, this.open + dt * 2)
    if (this.open === 1 && Math.abs(p.x - ex) < 13 && Math.abs(p.y - ey) < 6 && p.ground) {
      if (this.index === decks.length - 1) {
        this.state = 'won'
        this.sound('win')
      } else {
        this.enter(this.index + 1)
        this.sound('door')
      }
    }
  }
}
