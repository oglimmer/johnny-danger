import test from 'node:test'
import assert from 'node:assert/strict'
import { World, floorY } from '../game/world.js'
import { Input, gamepadInput } from '../game/controls.js'

// Exercise only the controls available to the player. No teleports or changed patrols.
function route(w) {
  function hold(count, ...keys) {
    const held = new Set(keys)
    const start = w.index
    for (let i = 0; w.index === start && i < count; i++) w.step(held, i ? new Set() : held)
  }
  function until(done, ...keys) {
    const held = new Set(keys)
    for (let i = 0; i < 600; i++) {
      if (done()) return
      w.step(held, i ? new Set() : held)
    }
    assert.fail('Deck ' + (w.index + 1) + ' stuck holding ' + keys + ' at ' + JSON.stringify(w.player))
  }
  function walk(x) {
    const p = w.player
    const right = x > p.x
    until(() => w.player !== p || (right ? p.x >= x : p.x <= x), right ? 'right' : 'left')
  }
  function climb(y) {
    until(() => w.player.y === y, 'up')
  }
  function leap(dir, y) {
    hold(1, dir, 'jump')
    until(() => w.player.ground, dir)
    assert.equal(w.player.y, y, 'Deck ' + (w.index + 1) + ' landed at ' + w.player.x)
  }
  return { hold, walk, climb, leap, until }
}

test('inventory limits, fall, grounded bombs and delayed blasts', () => {
  const w = new World()
  const { hold } = route(w)
  assert.equal(w.stock, 3)
  assert.equal(w.rounds, 6)
  hold(12, 'jump')
  assert.ok(w.player.y < floorY)
  hold(1, 'bomb')
  hold(120)
  assert.equal(w.bombs[0].y, floorY)
  assert.ok(w.bombs[0].t > 0)
  hold(90)
  assert.equal(w.bombs.length, 0)
  for (let i = 0; i < 9; i++) hold(1, 'fire', 'bomb')
  assert.equal(w.shots.length, 6)
  assert.equal(w.bombs.length, 2)
  assert.equal(w.rounds, 0)
  assert.equal(w.stock, 0)
})
test('descending a ladder, damage invulnerability, loss and restart', () => {
  const w = new World()
  const { walk, climb, hold } = route(w)
  walk(103)
  climb(176)
  hold(120, 'down')
  assert.equal(w.player.y, floorY)
  walk(240)
  hold(180, 'right')
  assert.equal(w.life, 2)
  hold(240, 'right')
  assert.equal(w.index, 0, 'locked exit')
  const sentry = new World(() => {}, 11)
  route(sentry).hold(2400)
  assert.equal(sentry.state, 'lost')

  assert.equal(new World().life, 3)
})
test('overlapping inputs, held buttons, standard gamepad mapping', () => {
  const events = []
  const input = new Input((key) => events.push(key))
  const pad = {
    axes: [-0.5, 0],
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: [0, 1, 2, 9, 12].includes(i) })),
  }
  input.update('pad', gamepadInput(pad))
  input.update('pad', gamepadInput(pad))
  input.update(5, new Set(['jump']))
  input.update('pad', new Set())
  assert.deepEqual(events, ['jump', 'bomb', 'fire', 'pause', 'up', 'left'])
  assert.deepEqual([...input.held], ['jump'])
  input.update(5, new Set())
  assert.equal(input.held.size, 0)
})

function pilot(w) {
  const { hold, walk, climb, until, leap } = route(w)
  const p = w.player
  const shot = (dir) => hold(1, 'fire', dir)
  const bomb = () => {
    hold(1, 'bomb')
    hold(165)
  }
  const dash = (dir) => hold(21, 'dash', dir)
  const land = (y) => {
    until(() => p.ground)
    if (y) assert.equal(p.y, y, 'landed at x ' + Math.round(p.x) + ' on deck ' + (w.index + 1))
  }
  function jump(x, y, twice = true) {
    const dir = p.x < x ? 'right' : 'left'
    const step = () => {
      const keys = Math.abs(x - p.x) > 6 ? [p.x < x ? 'right' : 'left'] : []
      hold(1, ...keys)
    }
    hold(1, 'jump', dir)
    if (twice) {
      for (let i = 0; i < 52; i++) step()
      hold(1, 'jump')
    }
    for (let i = 0; i < 200 && !p.ground; i++) step()
    land(y)
  }
  return { hold, walk, climb, until, leap, shot, bomb, dash, land, jump }
}
const routes = [
  ({ shot, walk, climb, jump, leap }) => {
    shot('right')
    walk(102)
    climb(176)
    jump(24, 143, false)
    walk(186)
    leap('right', 151)
    shot('right')
    walk(365)
    climb(84)
    walk(201)
    walk(469)
  },
  ({ shot, walk, climb, leap }) => {
    shot('right')
    walk(405)
    climb(187)
    shot('right')
    walk(357)
    leap('left', 183)
    walk(121)
    walk(222)
    climb(105)
    shot('right')
    walk(199)
    leap('left', 93)
    walk(48)
    walk(119)
    leap('right', 105)
    walk(302)
    leap('right', 84)
  },
  ({ walk, shot, climb, bomb, leap, jump }) => {
    shot('right')
    walk(76)
    climb(165)
    walk(94)
    leap('right', 192)
    bomb()
    walk(288)
    leap('right', 158)
    shot('right')
    walk(448)
    walk(379)
    climb(87)
    shot('left')
    walk(278)
    leap('left', 110)
    walk(159)
    leap('left', 81)
    walk(49)
    walk(438)
  },
  ({ shot, walk, jump }) => {
    shot('right')
    jump(97, 161)
    walk(146)
    jump(262, 81)
    shot('right')
    walk(343)
    walk(441)
    jump(326, 81)
    walk(246)
    jump(110, 161)
    jump(51, 78)
  },
  ({ shot, walk, jump, hold, until }, w) => {
    shot('right')
    walk(213)
    jump(221, 191)
    until(() => w.time >= 4.8)
    jump(208)
    until(() => w.player.ride === w.lifts[0])
    until(() => w.lifts[0][0] > 242)
    jump(410, 104)
    shot('right')
    walk(438)
    walk(381)
    until(() => w.lifts[0][0] > 236)
    jump(287)
    until(() => w.player.ride === w.lifts[0])
    until(() => w.lifts[0][0] < 140)
    jump(74, 151)
  },
  ({ shot, bomb, walk, jump, hold }) => {
    shot('right')
    walk(67)
    bomb()
    walk(222)
    bomb()
    walk(456)
    jump(411, 174)
    bomb()
    jump(289, 91)
    shot('left')
    hold(90)
    walk(263)
    walk(28)
  },
  ({ walk, dash, jump, hold }) => {
    jump(93, 163)
    jump(50, 83)
    walk(95)
    dash('right')
    hold(70)
    walk(254)
    hold(95)
    dash('right')
    jump(393, 171)
    jump(441, 85)
    walk(425)
    walk(464)
    walk(465)
    hold(65)
  },
  ({ walk, dash, jump, hold, land, shot }) => {
    jump(73, 146)
    walk(98)
    hold(5, 'right', 'jump')
    dash('right')
    walk(234)
    hold(1, 'jump')
    walk(264)
    dash('right')
    walk(413)
    land(126)
    shot('right')
    walk(449)
    walk(393)
    hold(6, 'left', 'jump')
    dash('left')
    walk(247)
    hold(1, 'jump')
    walk(218)
    dash('left')
    walk(70)
    land(146)
  },
  ({ walk, dash, jump, shot, bomb, hold }) => {
    jump(74, 164)
    walk(126)
    dash('right')
    hold(70)
    walk(295)
    dash('right')
    shot('right')
    walk(458)
    jump(447, 162)
    shot('left')
    walk(410)
    walk(353)
    dash('left')
    hold(38)
    jump(233, 79)
    bomb()
    walk(190)
    dash('left')
    walk(73)
    hold(95)
    walk(128)
    dash('right')
    hold(60)
    jump(254, 79)
    walk(270)
    dash('right')
    walk(434)
  },
  ({ jump, walk, shot, dash, hold }) => {
    jump(80, 167)
    shot('right')
    hold(65)
    walk(209)
    dash('right')
    walk(445)
    walk(344)
    jump(273, 89)
    walk(266)
    dash('left')
    walk(10)
    hold(90)
    hold(85, 'down', 'jump')
  },
  ({ jump, walk, shot, dash, hold, bomb, until }, w) => {
    walk(124)
    dash('right')
    jump(256, 159)
    bomb()
    hold(52, 'jump')
    hold(17, 'jump')
    shot('left')
    hold(75)
    jump(262, 94)
    walk(183)
    dash('left')
    hold(40)
    walk(133)
    dash('right')
    hold(110)
    walk(301)
    dash('right')
    walk(448)
    hold(30)
    jump(394)
    walk(359)
    until(() => w.player.y < 145)
    dash('left')
    hold(57)
    jump(261, 94)
    walk(226)
    hold(5, 'jump', 'left')
    dash('left')
    walk(44)
  },
  ({ shot, walk, jump, dash, hold, land }) => {
    function pair() {
      shot('right')
      hold(36)
      shot('right')
      hold(128)
    }
    pair()
    jump(95, 169)
    pair()
    jump(111, 90)
    pair()
    walk(128)
    hold(22, 'jump', 'right')
    dash('right')
    walk(240)
    hold(1, 'jump')
    dash('right')
    walk(411)
    land(90)
    walk(439)
    walk(300)
    hold(110)
  },
]
function complete(w, run, i) {
  const controls = pilot(w)
  run(controls, w)
  if (w.index === i && w.state === 'playing')
    controls.until(() => w.index !== i || w.state === 'won', w.player.x < w.deck.exit[0] ? 'right' : 'left')
  assert.ok(w.records[i]?.crew, 'Failed rescue on ' + (i + 1))
}
routes.forEach((run, i) =>
  test('Deck ' + (i + 1) + ' rescue and escape', () => complete(new World(() => {}, i), run, i)),
)
test('continuous campaign with upgrades and the full crew ending', () => {
  const w = new World()
  routes.forEach((run, i) => {
    assert.equal(w.index, i)
    assert.equal(w.crew, i)
    complete(w, run, i)
  })
  assert.equal(w.state, 'won')
  assert.equal(w.crew, 12)
})

test('blast jump recharges the boots and landing restores a dash', () => {
  const w = new World(() => {}, 6)
  const { hold } = route(w)
  hold(1, 'bomb')
  hold(160)
  hold(4, 'jump')
  assert.ok(w.player.vy < -350)
  assert.ok(w.player.jet)
  hold(21, 'dash', 'right')
  assert.ok(!w.player.charge)
  hold(180)
  assert.ok(w.player.charge)
})

test('Empty tool recharge always leaves a way to trigger a relay', () => {
  const w = new World(() => {}, 2)
  const { hold } = route(w)
  for (let i = 0; i < 6; i++) hold(1, 'fire', 'bomb')
  assert.equal(w.rounds, 0)
  assert.equal(w.stock, 0)
  hold(465)
  assert.equal(w.rounds, 1)
  assert.equal(w.stock, 1)
})

test('a dash reflects the sentinel pulse back into the eye', () => {
  const w = new World(() => {}, 11)
  const { hold, until } = route(w)
  until(() => w.orbs[0]?.x < 110)
  hold(22, 'right', 'dash')
  assert.ok(w.orbs.some((o) => o.returning))
  hold(80)
  assert.equal(w.boss.hp, 5)
  assert.equal(w.life, 3)
})

test('a single piercing shot powers both relays and both bridges', () => {
  const w = new World(() => {}, 9)
  const { jump, shot, hold } = pilot(w)
  jump(80, 167)
  shot('right')
  hold(68)
  assert.equal(w.rounds, 5)
  assert.ok(w.powered)
  assert.ok(w.deck.bridges.every((b) => w.surfaces.includes(b)))
})

test('replays preserve rescues, best times, clean clears and crew upgrades', () => {
  const best = { time: 1, crew: true, clean: true }
  const records = Array.from({ length: 8 }, () => ({ ...best }))
  const w = new World(() => {}, 0, records)
  const { hold } = route(w)
  assert.ok(w.shield)
  hold(1, 'fire')
  hold(93)
  assert.equal(w.rounds, 6)
  hold(1, 'bomb')
  hold(165)
  assert.equal(w.bombs[0].radius, 113)
  w.enter(0)
  complete(w, routes[0], 0)
  assert.deepEqual(records[0], best)
  assert.equal(w.crew, 8)
})
