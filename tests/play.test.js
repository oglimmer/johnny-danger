import test from 'node:test'
import assert from 'node:assert/strict'
import { World, floorY } from '../game/world.js'
import { Input, gamepadInput } from '../game/controls.js'

// Exercise only the controls available to the player. No teleports or changed patrols.
function route(w) {
  function hold(count, ...keys) {
    const held = new Set(keys)
    for (let i = 0; i < count; i++) w.step(held, i ? new Set() : held)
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
    until(() => (right ? p.x >= x : p.x <= x), right ? 'right' : 'left')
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

test('escape all three decks on one loadout', () => {
  const w = new World()
  const { hold, walk, climb, leap, until } = route(w)
  hold(1, 'fire')
  walk(102)
  climb(176)
  walk(185)
  leap('right', 151)
  hold(1, 'fire')
  walk(365)
  climb(84)
  walk(201)
  assert.ok(w.hasKey)
  walk(442)
  until(() => w.index === 1)

  hold(1, 'fire')
  walk(405)
  climb(187)
  walk(357)
  leap('left', 183)
  hold(1, 'fire')
  walk(222)
  climb(105)
  hold(1, 'right', 'fire')
  walk(199)
  leap('left', 93)
  walk(48)
  assert.ok(w.hasKey)
  walk(119)
  leap('right', 105)
  walk(302)
  leap('right', 84)
  until(() => w.index === 2, 'right')

  walk(76)
  climb(165)
  walk(94)
  leap('right', 192)
  hold(1, 'bomb')
  hold(170)
  walk(288)
  leap('right', 158)
  walk(379)
  climb(87)
  hold(1, 'left', 'fire')
  walk(278)
  leap('left', 110)
  walk(159)
  leap('left', 81)
  walk(49)
  assert.ok(w.hasKey)
  until(() => w.state === 'won', 'right')
  assert.ok(w.life > 0)
})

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
  walk(210)
  hold(4500)
  assert.equal(w.state, 'lost')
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

test('it is possible to escape without ammunition', () => {
  const w = new World()
  const { walk, climb, leap, until, hold } = route(w)
  function shortJump(x) {
    hold(1, 'right', 'jump')
    walk(x)
    until(() => w.player.ground)
  }
  walk(103)
  climb(176)
  walk(166)
  leap('right', 151)
  leap('right', 151)
  walk(367)
  climb(84)
  walk(201)
  walk(442)
  until(() => w.index === 1)
  walk(110)
  leap('right', 247)
  walk(405)
  climb(187)
  walk(357)
  leap('left', 183)
  walk(222)
  climb(105)
  walk(199)
  leap('left', 93)
  walk(48)
  walk(119)
  leap('right', 105)
  shortJump(296)
  leap('right', 84)
  until(() => w.index === 2, 'right')
  walk(77)
  climb(165)
  walk(94)
  leap('right', 192)
  shortJump(282)
  leap('right', 158)
  walk(379)
  climb(87)
  leap('left', 87)
  leap('left', 110)
  walk(159)
  leap('left', 81)
  walk(49)
  until(() => w.state === 'won', 'right')
  assert.equal(w.stock, 3)
  assert.equal(w.rounds, 6)
})
