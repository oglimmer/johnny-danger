import { decks, floorY, perks } from './decks.js'
export { decks, floorY } from './decks.js'

export const stepTime = 1 / 120
const clamp = (v, l, h) => Math.max(l, Math.min(v, h))
const approach = (a, b, s) => a + clamp(b - a, -s, s)
const near = (p, x, y, r = 16) => Math.abs(p.x - x) < r && Math.abs(p.y - y) < 20
export const crewCount = (records) => records.filter((r) => r?.crew).length
export const radiusFor = (crew) => (crew >= 8 ? 113 : 83)

export class World {
  constructor(sound = () => {}, index = 0, records = [], onClear = () => {}) {
    this.sound = sound
    this.records = records
    this.onClear = onClear
    this.enter(index)
  }
  enter(index) {
    this.index = index
    const d = (this.deck = decks[index])
    this.life = 3
    this.rounds = 6
    this.stock = 3
    this.state = 'playing'
    this.crew = crewCount(this.records)
    this.rescued = !!this.records[index]?.crew
    this.shield = this.crew >= 2
    this.jets = index >= 3
    this.phase = index >= 6
    this.pierce = index >= 9
    this.hits = 0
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
      jet: this.jets,
      charge: this.phase,
      dash: 0,
      boost: 0,
      ride: null,
      phaseDelay: 0,
    }
    this.aliens =
      d.patrols?.map(([min, max, y, speed, shell], i) => ({
        x: (min + max) / 2,
        min,
        max,
        y,
        shell,
        vx: speed * (i % 2 ? 1 : -1),
      })) || []
    this.nodes = d.nodes?.map(([x, y, type]) => ({ x, y, type, on: false })) || []
    this.lifts = d.lifts?.map(([x, y, w]) => [x, y, w]) || []
    this.surfaces = [...d.platforms, ...this.lifts, [0, floorY, 480]]
    this.sparks = d.sparks?.map(([x, y]) => ({ x, y, cool: 0 })) || []
    this.vents = d.vents?.map(([x, y, offset]) => ({ x, y, offset, off: false, age: offset })) || []
    this.boss = d.boss ? { x: 240, y: 222, hp: 6, cool: 2, flash: 0, transition: 0 } : null
    this.flood = 275
    this.shots = []
    this.bombs = []
    this.orbs = []
    this.dust = []
    this.hasKey = false
    this.time = this.open = this.shake = this.syncTime = this.reload = this.refill = 0
    this.message = ''
    this.notice = 0
    this.banner = index && this.lastClear ? this.lastClear : ''
    this.lastClear = ''
  }
  get powered() {
    return this.nodes.every((n) => n.on)
  }
  get objective() {
    if (this.hasKey) return 'EXIT OPEN'
    if (this.boss) return this.boss.transition ? 'CLIMB UP' : 'HIT EYE'
    const target = this.nodes.find((n) => !n.on)
    if (this.deck.sync && target) return 'TWIN SHOT'
    if (target) return target.type === 'bomb' ? 'BOMB NODE' : 'SHOOT NODE'
    return 'FIND CARD'
  }
  say(text, seconds = 1.6) {
    this.message = text
    this.notice = seconds
  }
  clear() {
    const prev = this.records[this.index]
    const unlock = perks.find(([n]) => this.crew === n && this.rescued && !prev?.crew)
    this.records[this.index] = {
      time: Math.min(prev?.time ?? Infinity, this.time),
      clean: !!prev?.clean || this.hits === 0,
      crew: this.rescued,
    }
    this.lastClear = unlock
      ? unlock[1] + ' online'
      : 'Deck ' +
        (this.index + 1) +
        ' clear / ' +
        this.time.toFixed(1) +
        's' +
        (!this.hits ? ' / No damage' : '') +
        (this.time <= this.deck.par ? ' / Speed' : '')
    this.onClear(this.index, this.records)
    if (
      this.index === decks.length - 1 ||
      (unlock?.[0] === decks.length && this.records.length === decks.length)
    ) {
      this.state = 'won'
      this.sound('win')
    } else {
      this.enter(this.index + 1)
      this.sound('door')
    }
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
  hurt(x) {
    const p = this.player
    if (p.hurt > 0 || p.dash > 0) return
    if (this.shield) {
      this.shield = false
      this.say('Shield absorbed the hit')
    } else {
      this.life--
      this.hits++
    }
    this.sound('hurt')
    this.shake = 0.16
    p.hurt = 1.35
    p.vx = p.x < x ? -150 : 150
    p.vy = -120
    p.ground = false
    p.ride = p.ladder = null
    if (!this.life) this.state = 'lost'
  }
  charge(p) {
    p.jet = this.jets
    if (!p.phaseDelay) p.charge = this.phase
  }
  // Update the platform first so a standing player inherits its displacement.
  liftsStep(dt) {
    const p = this.player
    this.lifts.forEach((s, i) => {
      const [x, y, , dx, dy, period] = this.deck.lifts[i]
      const f = (1 - Math.cos((this.time * 2 * Math.PI) / period)) / 2
      const nx = x + dx * f,
        ny = y + dy * f
      if (p.ride === s) {
        p.x += nx - s[0]
        p.y = ny
        p.carry = clamp((nx - s[0]) / dt, -55, 55)
      }
      for (const b of this.bombs)
        if (b.ride === s) {
          b.x += nx - s[0]
          b.y = ny
        }
      s[0] = nx
      s[1] = ny
    })
  }
  land(body, dt) {
    const old = body.y
    body.y += body.vy * dt
    body.ride = null
    for (const surface of this.surfaces) {
      const [x, y, w] = surface
      if (body.x >= x - 4 && body.x <= x + w + 4 && old <= y && body.y >= y && body.vy >= 0) {
        body.y = y
        body.vy = 0
        body.ride = surface
      }
    }
  }
  move(keys, pressed, dt) {
    const p = this.player
    const dx = Number(keys.has('right')) - Number(keys.has('left'))
    const dy = Number(keys.has('down')) - Number(keys.has('up'))
    p.hurt = Math.max(0, p.hurt - dt)
    p.boost = Math.max(0, p.boost - dt)
    p.phaseDelay = Math.max(0, p.phaseDelay - dt)
    p.buffer = pressed.has('jump') ? 0.12 : p.buffer - dt
    p.grace = p.ground ? 0.09 : p.grace - dt
    if (p.ground || p.ladder) this.charge(p)
    if (dy > 0 && p.buffer > 0 && p.ground && p.y < floorY) {
      p.buffer = p.grace = 0
      p.ground = false
      p.ride = null
      p.y += 3
      p.vy = 56
      this.burst(p.x, p.y - 2, '#83deff', 4)
    }
    if (dx && !p.dash) p.face = dx
    if (pressed.has('dash') && p.charge && !p.dash) {
      p.charge = false
      p.dash = 0.16
      p.phaseDelay = 0.36
      p.ladder = p.ride = null
      p.ground = false
      p.vy = Math.min(0, p.vy)
      p.vx = p.grace = 0
      this.sound('dash')
    }
    if (p.dash > 0) {
      p.x = clamp(p.x + dt * 505 * p.face, 10, 470)
      p.dash = Math.max(0, p.dash - dt)
      this.burst(p.x, p.y - 12, '#fd86ff', 1)
      if (!p.dash) p.vx = p.face * 105
    } else {
      if (!p.ladder && dy && p.hurt < 1.12 && p.vy >= 0) {
        p.ladder = this.deck.ladders?.find(
          ([x, t, b]) => Math.abs(p.x - x) < 12 && p.y >= t && p.y <= b && (dy < 0 ? p.y > t : p.y < b),
        )
      }
      const boost = !p.ladder && p.grace <= 0
      if (p.buffer > 0 && (!boost || p.jet)) {
        if (boost) {
          p.jet = false
          p.boost = 0.22
        }
        if (this.lifts.includes(p.ride)) p.vx += p.carry || 0
        p.buffer = p.grace = 0
        p.ride = p.ladder = null
        p.ground = false
        p.vy = -242
        this.sound(boost ? 'boost' : 'jump')
        this.burst(p.x, p.y - 2, boost ? '#30ffff' : '#83deff', boost ? 16 : 4)
      }
      if (p.ladder && dx && !dy) p.ladder = null
      if (p.ladder) {
        const [x, t, b] = p.ladder
        p.x = x
        p.vy = p.vx = 0
        p.ride = null
        p.ground = false
        p.y = clamp(p.y + dy * 78 * dt, t, b)
        p.walk += Math.abs(dy) * dt * 10
        if (p.y === b || p.y === t) {
          p.ground = true
          p.ladder = null
        }
      } else {
        const carry = Math.abs(p.vx) > 119 && !p.ground && dx * p.vx > 0
        p.vx = approach(p.vx, dx * 119, dt * (p.ground ? 1420 : carry ? 110 : 910))
        const before = p.x
        p.x = clamp(p.x + dt * p.vx, 10, 470)
        for (const [x, top, bottom] of this.deck.walls || []) {
          if (p.y > top && p.y - 25 < bottom && Math.abs(p.x - x) < 9) {
            p.x = x + (before < x ? -9 : 9)
            p.vx = 0
          }
        }
        p.vy = Math.min(325, p.vy + dt * 535)
        this.land(p, dt)
        if (p.y < 55) {
          p.y = 55
          p.vy = Math.max(0, p.vy)
        }
        p.ground = !!p.ride
        if (p.ground) {
          p.walk += Math.abs(p.vx) * dt * 0.12
          this.charge(p)
        }
      }
    }
    for (const s of this.sparks) {
      s.cool = Math.max(0, s.cool - dt)
      if (!s.cool && Math.hypot(s.x - p.x, s.y + 12 - p.y) < 43) {
        s.cool = 1.4
        p.jet = p.charge = true
        p.phaseDelay = 0
        this.burst(s.x, s.y, '#ffa5ff', 15)
        this.sound('boost')
      }
    }
    if (pressed.has('fire')) {
      if (this.rounds) {
        this.rounds--
        this.shots.push({ x: p.x + 9 * p.face, y: p.y - 12, vx: p.face * (this.pierce ? 490 : 350) })
        this.sound('shoot')
      } else this.sound('empty')
    }
    if (pressed.has('bomb')) {
      if (this.stock) {
        this.stock--
        this.bombs.push({ x: p.x, y: p.y, vy: 0, t: 1.35 })
        this.sound('arm')
        if (this.index >= 2) this.say('Hold jump near the blast to launch', 1.35)
      } else this.sound('empty')
    }
    // Empty tools recover one use, so spending the last charge can never strand a run.
    this.reload = this.rounds ? 0 : this.reload + dt
    this.refill = this.stock ? 0 : this.refill + dt
    if (this.reload >= 2.2) {
      this.reload = 0
      this.rounds = 1
      this.sound('ready')
    }
    if (this.refill >= 3.5) {
      this.refill = 0
      this.stock = 1
      this.sound('ready')
    }
  }
  activate(n) {
    n.on = true
    this.burst(n.x, n.y - 12, '#62ffcb')
    if (this.deck.sync && !this.powered) {
      this.syncTime = 1
      return
    }
    const bridges = this.deck.sync ? this.deck.bridges : [this.deck.bridges[this.nodes.indexOf(n)]]
    this.surfaces.push(...bridges)
    this.sound('switch')
    if (this.powered) this.say('Power restored / Grab the card')
  }
  projectile(s, dt) {
    s.x += s.vx * dt
    let hit = false
    for (const n of this.nodes) {
      if (n.type === 'shot' && !n.on && Math.abs(s.x - n.x) < 14 && Math.abs(s.y - n.y + 12) < 11) {
        this.activate(n)
        hit = true
      }
    }
    for (const a of this.aliens) {
      if (!a.dead && Math.abs(s.x - a.x) < 11 && Math.abs(s.y - a.y + 10) < 11) {
        if (a.shell) {
          this.burst(s.x, s.y, '#ef95ff', 5)
          this.say('Armored / Dash or bomb')
          return false
        }
        hit = a.dead = true
      }
    }
    if (hit && !s.refunded && this.crew >= 5) {
      this.rounds = Math.min(6, this.rounds + 1)
      s.refunded = true
    }
    if (this.boss && Math.hypot(s.x - this.boss.x, s.y - this.boss.y) < 18) {
      this.hitBoss(1)
      return false
    }
    return (!hit || this.pierce) && s.x > 0 && s.x < 480
  }
  explode(b, keys) {
    this.shake = 0.18
    b.radius = radiusFor(this.crew)
    this.burst(b.x, b.y - 5, '#ffb32b', 38)
    this.sound('blast')
    // A held jump converts the blast into vertical thrust, even over a gap.
    const p = this.player
    if (this.index >= 2 && keys.has('jump') && Math.hypot(p.x - b.x, p.y - b.y) < 60) {
      p.vy = -396
      p.boost = 0.4
      p.dash = p.grace = p.buffer = 0
      p.ladder = p.ride = null
      p.ground = false
      this.charge(p)
      this.sound('boost')
      this.say(this.jets ? 'Blast jump / Boots recharged' : 'Blast jump')
    }
    const within = (o) => Math.hypot(o.x - b.x, o.y - b.y) < b.radius
    for (const n of this.nodes) if (n.type === 'bomb' && !n.on && within(n)) this.activate(n)
    for (const a of this.aliens) if (within(a)) a.dead = true
    for (const v of this.vents) if (within(v)) v.off = true
    this.orbs = this.orbs.filter((o) => !within(o))
    if (this.boss && within(this.boss)) this.hitBoss(2)
  }
  hitBoss(damage) {
    const b = this.boss
    if (b.transition || b.flash) return
    b.hp -= Math.min(damage, b.hp % 2 || 2)
    b.flash = 0.23
    this.burst(b.x, b.y, '#ffd44a', 24)
    this.sound('pop')
    this.shake = 0.12
    if (!b.hp) {
      this.boss = null
      this.hasKey = true
      this.orbs = []
      this.shake = 0.4
      this.sound('win')
      this.say('Sentinel down / Get to the exit')
    } else if (b.hp % 2 === 0) {
      b.transition = 1
      b.aim = undefined
      b.cool = 1.6
      b.from = b.y
      this.orbs = []
    }
  }
  sentinel(dt) {
    const b = this.boss
    if (!b) return
    b.flash = Math.max(0, b.flash - dt)
    if (b.transition) {
      b.transition = Math.max(0, b.transition - dt)
      b.y = b.from * b.transition + (b.hp === 4 ? 157 : 78) * (1 - b.transition)
      return
    }
    b.cool -= dt
    const p = this.player
    if (b.cool < 0.48 && b.aim === undefined) b.aim = Math.atan2(p.y - 13 - b.y, p.x - b.x)
    if (b.cool <= 0) {
      for (const delta of b.hp <= 2 ? [-0.4, 0, 0.4] : [0]) {
        const angle = b.aim + delta
        this.orbs.push({ x: b.x, y: b.y, vx: 103 * Math.cos(angle), vy: 103 * Math.sin(angle) })
      }
      b.cool = b.hp <= 4 ? 1.55 : 2.1
      b.aim = undefined
      this.sound('pulse')
    }
    if (near(p, b.x, b.y + 12, 23)) this.hurt(b.x)
    const remaining = this.orbs.filter((o) => {
      if (!this.boss || b.transition) return false
      o.x += o.vx * dt
      o.y += o.vy * dt
      if (o.returning) {
        if (Math.hypot(o.x - b.x, o.y - b.y) < 18) {
          this.hitBoss(1)
          return false
        }
      } else if (Math.hypot(p.x - o.x, p.y - 13 - o.y) < 16) {
        if (p.dash) {
          const angle = Math.atan2(b.y - o.y, b.x - o.x)
          o.vx = 243 * Math.cos(angle)
          o.vy = 243 * Math.sin(angle)
          o.returning = true
          this.burst(o.x, o.y, '#83ffff')
          this.sound('switch')
          this.say('Plasma reflected')
          return true
        }
        this.hurt(o.x)
        return false
      }
      return o.x > 0 && o.x < 480 && o.y > 22 && o.y < 250
    })
    if (this.boss && !b.transition) this.orbs = remaining
  }
  combat(dt, keys) {
    const p = this.player
    if (this.syncTime && !this.powered) {
      this.syncTime = Math.max(0, this.syncTime - dt)
      if (!this.syncTime) for (const n of this.nodes) n.on = false
    }
    for (const a of this.aliens) {
      a.x += a.vx * dt
      if (a.x <= a.min || a.x >= a.max) {
        a.vx = -a.vx
        a.x = clamp(a.x, a.min, a.max)
      }
    }
    this.shots = this.shots.filter((s) => this.projectile(s, dt))
    for (const b of this.bombs) {
      b.t -= dt
      b.vy += 535 * dt
      this.land(b, dt)
      if (b.t <= 0 && !b.radius) this.explode(b, keys)
    }
    this.bombs = this.bombs.filter((b) => b.t > -0.27)
    for (const a of this.aliens) {
      if (a.dead || Math.abs(a.x - p.x) >= 16 || p.y < a.y - 18 || p.y - 25 >= a.y) continue
      if (p.dash > 0) a.dead = true
      else if (!a.shell && p.vy > 0 && p.y <= a.y - 11) {
        a.dead = true
        p.vy = -224
        p.y = a.y - 18
        p.grace = 0
        this.charge(p)
        this.rounds = Math.min(6, this.rounds + 1)
        this.sound('boost')
        this.say('Stomp / One shot restored', 1)
      } else this.hurt(a.x)
    }
    this.aliens = this.aliens.filter((a) => {
      if (!a.dead) return true
      this.burst(a.x, a.y - 10, a.shell ? '#ff8af5' : '#bfff28', 18)
      this.sound('pop')
      return false
    })
    for (const v of this.vents) {
      v.age = (this.time + v.offset) % 3.4
      if (!v.off && v.age >= 2.25 && Math.abs(p.x - v.x) < 16 && p.y > v.y - 60 && p.y < v.y + 24)
        this.hurt(v.x)
    }
    this.sentinel(dt)
    if (this.deck.flood && this.hasKey) {
      this.flood = Math.max(116, this.flood - 16 * dt)
      if (p.y > this.flood) this.hurt(240)
    }
  }
  step(keys, pressed, dt = stepTime) {
    if (this.state !== 'playing') return
    this.time += dt
    this.notice = Math.max(0, this.notice - dt)
    this.shake = Math.max(0, this.shake - dt)
    this.liftsStep(dt)
    this.move(keys, pressed, dt)
    this.combat(dt, keys)
    this.dust = this.dust.filter((d) => {
      d.x += d.vx * dt
      d.y += d.vy * dt
      d.vy += 170 * dt
      d.t -= dt
      return d.t > 0
    })
    if (this.state === 'lost') return
    const p = this.player,
      d = this.deck
    if (!this.rescued && near(p, ...d.crew)) {
      this.rescued = true
      this.crew++
      this.life = Math.min(3, this.life + 1)
      if (this.crew === 2) this.shield = true
      this.burst(p.x, p.y - 14, '#5affc6', 22)
      this.sound('rescue')
      this.say('Crew rescued / Finish the deck to save')
    }
    if (d.key && !this.hasKey && near(p, ...d.key, 17)) {
      if (this.powered) {
        this.hasKey = true
        this.burst(d.key[0], d.key[1] - 16, '#ffde43', 20)
        this.sound('key')
        if (d.flood) this.say('Meltdown / Climb now', 3)
      } else this.say('Card locked / ' + this.objective)
    }
    if (this.hasKey) this.open = Math.min(1, this.open + dt * 2)
    if (this.open === 1 && Math.abs(p.x - d.exit[0]) < 13 && Math.abs(p.y - d.exit[1]) < 6 && p.ground)
      this.clear()
  }
}
