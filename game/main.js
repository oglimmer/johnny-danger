import { World, stepTime } from './world.js'
import { bindings, Input, gamepadInput } from './controls.js'
import { logo, label } from './lettering.js'
import { render } from './render.js'

const $ = (id) => document.getElementById(id)
const main = document.querySelector('main')
const ctx = $('scene').getContext('2d', { alpha: false })
const bay = new Image()
bay.src = 'art/bay.png'
const backgrounds = []
bay.onload = () => {
  for (const hue of [0, 55, -42]) {
    const background = document.createElement('canvas')
    background.width = 480
    background.height = 270
    const c = background.getContext('2d')
    c.filter = 'hue-rotate(' + hue + 'deg) brightness(78%)'
    c.drawImage(bay, 0, 0, 480, 270)
    backgrounds.push(background)
  }
  draw()
}
logo($('logo').getContext('2d'))
for (const button of document.querySelectorAll('button')) {
  label(button, button.matches('#menu button') ? button.getAttribute('aria-label') : '', button.dataset.icon)
}
for (let i = 0; i < 54; i++) {
  const star = document.createElement('i')
  star.style.cssText =
    'left:' +
    Math.random() * 65 +
    '%;top:' +
    Math.random() * 82 +
    '%;color:' +
    ['#87c6ff', '#fff', '#6663ff', '#1ce3fe'][i % 4] +
    ';animation-delay:-' +
    Math.random() * 3 +
    's'
  if (i % 11 === 0) star.className = 'big'
  $('stars').append(star)
}

let audio,
  muted = false
const tones = {
  start: [330, 520, 660],
  move: [520],
  jump: [200, 380],
  shoot: [1050, 390, 110],
  arm: [440, 440],
  blast: [130, 72, 48, 38],
  empty: [90],
  pop: [320, 155],
  hurt: [170, 99, 68],
  key: [660, 880, 1320],
  door: [430, 570, 860],
  win: [440, 554, 660, 880, 1108, 1320],
}
function unlock() {
  if (!window.AudioContext || muted) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume().catch(() => {})
}
function sound(name) {
  if (!audio || muted) return
  const duration = name === 'win' ? 0.14 : name === 'shoot' ? 0.04 : 0.075
  tones[name].forEach((freq, i) => {
    const start = audio.currentTime + i * duration
    const osc = audio.createOscillator(),
      gain = audio.createGain()
    osc.type = name === 'blast' ? 'sawtooth' : 'square'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.035, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 1.35)
    osc.connect(gain).connect(audio.destination)
    osc.start(start)
    osc.stop(start + duration * 1.4)
  })
}

let mode = 'title',
  back = 'title',
  world,
  selection = 0,
  accumulator = 0
let touch = navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches
main.classList.toggle('touch', touch)
const input = new Input((key) => {
  if (key === 'sound') return act('sound')
  if (mode === 'playing') {
    if (key === 'pause') act('pause')
    return
  }
  if (key === 'pause' || key === 'bomb') {
    if (mode === 'controls') show(back)
    else if (mode === 'paused') show('playing')
    else if (mode !== 'title') show('title')
    else if (key === 'pause') act('start')
    return
  }
  const buttons = choices()
  if (key === 'down' || key === 'up') {
    document.activeElement?.blur()
    selection = (selection + (key === 'down' ? 1 : -1) + buttons.length) % buttons.length
    buttons.forEach((b, i) => b.classList.toggle('selected', selection === i))
    sound('move')
  }
  if (key === 'confirm' || key === 'jump') act(buttons[selection].dataset.action)
})
const choices = () =>
  Array.from(document.querySelectorAll(mode === 'title' ? '#menu button' : '#options button'))
function show(next) {
  mode = next
  selection = 0
  input.pressed.clear()
  accumulator = 0
  document.activeElement?.blur()
  document.querySelectorAll('.selected').forEach((el) => el.classList.remove('selected'))
  const playing = mode === 'playing'
  const inGame = mode !== 'title' && (mode !== 'controls' || back !== 'title')
  main.classList.toggle('playing', inGame)
  $('title').hidden = inGame
  $('playfield').hidden = !inGame
  $('pause').hidden = !playing
  $('touch').hidden = !touch || !playing
  $('overlay').hidden = mode === 'title' || playing
  $('title').inert = $('playfield').inert = document.querySelector('nav').inert = !$('overlay').hidden
  if (!$('overlay').hidden) {
    const screens = {
      controls: ['Controls', ['Back', 'back']],
      paused: [
        'Paused',
        ['Resume', 'resume'],
        ['Controls', 'help'],
        ['Restart', 'start'],
        ['Main menu', 'menu'],
      ],
      won: ['Ship escaped', ['Play again', 'start'], ['Main menu', 'menu']],
      lost: ['Game over', ['Retry', 'start'], ['Main menu', 'menu']],
    }
    const [heading, ...actions] = screens[mode]
    $('heading').ariaLabel = heading
    label($('heading'), heading)
    $('help').hidden = mode !== 'controls'
    $('options').replaceChildren()
    for (const [text, action] of actions) {
      const button = document.createElement('button')
      button.ariaLabel = text
      button.dataset.action = action
      if (!$('options').childElementCount) button.className = 'primary'
      label(button, text)
      $('options').append(button)
    }
    $('panel').scrollTop = 0
  }
}
function draw() {
  if (!world) return
  if (backgrounds.length) render(ctx, world, backgrounds[world.index])
  const text =
    'Deck ' +
    (world.index + 1) +
    ', ' +
    world.life +
    ' health, ' +
    world.rounds +
    ' shots, ' +
    world.stock +
    ' bombs. ' +
    (world.hasKey ? 'Airlock open.' : 'Find the gold keycard.')
  if ($('status').textContent !== text) $('status').textContent = text
}
function act(action) {
  unlock()
  switch (action) {
    case 'start':
      world = new World(sound)
      show('playing')
      draw()
      sound('start')
      break
    case 'menu':
      show('title')
      break
    case 'help':
      back = mode
      show('controls')
      break
    case 'back':
      show(back)
      break
    case 'pause':
      show('paused')
      break
    case 'resume':
      show('playing')
      break
    case 'sound':
      muted = !muted
      $('sound').ariaLabel = muted ? 'Unmute' : 'Mute'
      label($('sound'), '', muted ? 'mute' : 'sound')
      if (!muted) {
        unlock()
        sound('move')
      }
      break
    case 'expand':
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      else document.documentElement.requestFullscreen().catch(() => {})
      break
  }
}
if (!document.fullscreenEnabled) $('expand').hidden = true
document.addEventListener('fullscreenchange', () => {
  const expanded = !!document.fullscreenElement
  $('expand').ariaLabel = expanded ? 'Exit fullscreen' : 'Fullscreen'
  label($('expand'), '', expanded ? 'shrink' : 'expand')
})
document.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-action]')
  if (button) {
    if (e.detail) button.blur()
    act(button.dataset.action)
  }
})
window.addEventListener('keydown', (e) => {
  const key = bindings[e.code]
  if (!key || e.metaKey || e.ctrlKey || e.altKey) return
  if ((e.code === 'Enter' || e.code === 'Space') && e.target.matches('button[data-action]')) return
  e.preventDefault()
  if (e.repeat) return
  unlock()
  input.update(e.code, new Set([key]))
})
window.addEventListener('keyup', (e) => input.update(e.code, new Set()))
document.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') {
    touch = true
    main.classList.add('touch')
    if (mode === 'playing') $('touch').hidden = false
  }
  unlock()
})
function touchKey(e) {
  const pad = e.currentTarget
  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-key]')
  input.update(e.pointerId, new Set(el && pad.contains(el) ? [el.dataset.key] : []))
}
for (const pad of document.querySelectorAll('#touch>div')) {
  pad.onpointerdown = (e) => {
    e.preventDefault()
    pad.setPointerCapture(e.pointerId)
    touchKey(e)
  }
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) touchKey(e)
  }
  pad.onlostpointercapture =
    pad.onpointerup =
    pad.onpointercancel =
      (e) => input.update(e.pointerId, new Set())
}
main.oncontextmenu = (e) => e.preventDefault()
function leave() {
  input.reset()
  if (mode === 'playing') show('paused')
}
window.addEventListener('blur', leave)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leave()
})
let canPoll = typeof navigator.getGamepads === 'function'
function controller() {
  // Some embedding pages disallow the Gamepad API.
  if (!canPoll) return
  try {
    return Array.from(navigator.getGamepads()).find(Boolean)
  } catch {
    canPoll = false
  }
}
let previous = performance.now()
function frame(now) {
  const elapsed = Math.min(0.1, (now - previous) / 1000)
  previous = now
  if (!document.hidden) {
    const pad = controller()
    if (pad || input.sources.has('pad')) input.update('pad', pad ? gamepadInput(pad) : new Set())
    if (mode === 'playing') {
      accumulator += elapsed
      while (accumulator >= stepTime) {
        world.step(input.held, input.pressed)
        input.pressed.clear()
        accumulator -= stepTime
      }
      draw()
      if (touch)
        for (const button of $('touch').querySelectorAll('button')) {
          button.classList.toggle('pressed', input.held.has(button.dataset.key))
        }
      if (world.state !== 'playing') show(world.state)
    }
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
