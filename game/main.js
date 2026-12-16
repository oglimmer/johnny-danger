import { World, stepTime, crewCount } from './world.js'
import { decks, perks } from './decks.js'
import { Score } from './score.js'
import { bindings, Input, gamepadInput } from './controls.js'
import { logo, label } from './lettering.js'
import { render, departure } from './render.js'

const $ = (id) => document.getElementById(id)
const main = document.querySelector('main')
const ctx = $('scene').getContext('2d', { alpha: false })
const backgrounds = []
function loadArt(src, first, count) {
  const image = new Image()
  image.onload = () => {
    for (let i = 0; i < count; i++) {
      const background = document.createElement('canvas')
      background.width = 480
      background.height = 270
      const c = background.getContext('2d')
      const h = image.height / count
      c.drawImage(image, 0, h * i, image.width, h, 0, 0, 480, 270)
      c.fillStyle = first ? '#04042755' : '#04042738'
      c.fillRect(0, 0, 480, 270)
      backgrounds[first + i] = background
    }
    draw()
  }
  image.src = src
}
loadArt('art/bay.png', 0, 1)
loadArt('art/sectors.png', 1, 3)
const saveKey = 'johnny-danger-campaign-1'
function readSave() {
  try {
    const data = JSON.parse(window.localStorage.getItem(saveKey))
    if (
      Array.isArray(data) &&
      data.length <= decks.length &&
      data.every((r) => Number.isFinite(r?.time) && r.time > 0)
    )
      return data
  } catch {}
  return []
}
const records = readSave()
function checkpoint() {
  try {
    window.localStorage.setItem(saveKey, JSON.stringify(records))
  } catch {
    world.lastClear = 'Storage unavailable / Session save only'
  }
}
function refreshMenu() {
  const start = document.querySelector('[data-action=start]')
  const text = records.length === decks.length ? 'Play again' : records.length ? 'Continue' : 'Start game'
  start.setAttribute('aria-label', text)
  label(start, text, 'play')
  $('log').hidden = !records.length
  $('menu').classList.toggle('saved', !!records.length)
}
logo($('logo').getContext('2d'))
for (const button of document.querySelectorAll('button')) {
  label(button, button.matches('#menu button') ? button.getAttribute('aria-label') : '', button.dataset.icon)
}
refreshMenu()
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
const score = new Score()
let music = true
const tones = {
  dash: [980, 610, 320],
  boost: [370, 560, 780],
  rescue: [523, 659, 784, 1047],
  switch: [330, 494, 660],
  pulse: [255, 190, 115],
  ready: [688],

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
    if (mode === 'controls' || mode === 'log') show(back)
    else if (mode === 'paused') show('playing')
    else if (mode !== 'title') show('title')
    else if (key === 'pause') act('start')
    return
  }
  const buttons = choices()
  if (mode === 'log' && ['up', 'down', 'right', 'left'].includes(key)) {
    document.activeElement?.blur()
    const delta = { up: -4, down: 4, left: -1, right: 1 }[key]
    selection = (selection + delta + buttons.length * 4) % buttons.length
    selectEntry()
    sound('move')
    return
  }
  if (key === 'down' || key === 'up') {
    document.activeElement?.blur()
    selection = (selection + (key === 'down' ? 1 : -1) + buttons.length) % buttons.length
    buttons.forEach((b, i) => b.classList.toggle('selected', selection === i))
    buttons[selection].scrollIntoView?.({ block: 'nearest' })
    sound('move')
  }
  if (key === 'confirm' || key === 'jump') act(buttons[selection].dataset.action)
})
function choices() {
  const css =
    mode === 'title' ? '#menu button' : mode === 'log' ? '#tiles button, #options button' : '#options button'
  return Array.from(document.querySelectorAll(css)).filter((b) => !b.hidden && !b.disabled)
}
function selectEntry() {
  const buttons = choices()
  buttons.forEach((b, i) => b.classList.toggle('selected', selection === i))
  const selected = buttons[selection]
  if (!selected) return
  const i = Number(selected.dataset.action.split('-')[1])
  if (!decks[i]) return
  const r = records[i]
  $('details').textContent =
    decks[i].name +
    ' · ' +
    (r ? r.time.toFixed(1) + 's best' : 'Uncleared') +
    ' · ' +
    decks[i].par +
    's target'
}
function chart() {
  $('tiles').replaceChildren()
  decks.forEach((d, i) => {
    const r = records[i]
    const b = document.createElement('button')
    b.disabled = i > records.length
    b.dataset.action = 'deck-' + i
    b.setAttribute('aria-label', 'Deck ' + (i + 1) + ' ' + d.name)
    const num = document.createElement('strong')
    num.textContent = b.disabled ? '–' : String(i + 1).padStart(2, '0')
    b.append(num)
    const badges = document.createElement('span')
    for (const [ok, color] of [
      [r?.crew, '#68ffce'],
      [r?.clean, '#ffe45b'],
      [r?.time <= d.par, '#ff93ec'],
    ]) {
      const gem = document.createElement('i')
      gem.style.background = ok ? color : '#10132e'
      badges.append(gem)
    }
    b.append(badges)
    b.onpointerenter = () => {
      if (!b.disabled) {
        selection = i
        selectEntry()
      }
    }
    b.onfocus = () => {
      selection = i
      selectEntry()
    }
    $('tiles').append(b)
  })
  $('perks').replaceChildren()
  const count = crewCount(records)
  for (const [n, name, description] of perks) {
    const row = document.createElement('div')
    row.textContent = (count >= n ? '✓ ' : n + ' bots · ') + name + ' — ' + description
    if (count >= n) row.className = 'earned'
    $('perks').append(row)
  }
  selection = back === 'title' ? Math.min(records.length, decks.length - 1) : world.index
  selectEntry()
}
function show(next) {
  mode = next
  selection = 0
  input.pressed.clear()
  accumulator = 0
  document.activeElement?.blur()
  document.querySelectorAll('.selected').forEach((el) => el.classList.remove('selected'))
  if (mode === 'title') refreshMenu()
  const playing = mode === 'playing'
  const inGame = mode !== 'title' && (!['log', 'controls'].includes(mode) || back !== 'title')
  main.classList.toggle('playing', inGame)
  $('title').hidden = inGame
  $('playfield').hidden = !inGame
  $('pause').hidden = !playing
  $('touch').hidden = !touch || !playing
  $('overlay').hidden = mode === 'title' || playing
  $('title').inert = $('playfield').inert = document.querySelector('nav').inert = !$('overlay').hidden
  if (!$('overlay').hidden) {
    const count = crewCount(records)
    const screens = {
      log: ['Deck log', ['Back', 'back']],
      controls: ['Controls', ['Back', 'back']],
      paused: [
        'Paused',
        ['Resume', 'resume'],
        ['Controls', 'help'],
        ['Retry deck', 'retry'],
        ['Deck log', 'log'],
        [music ? 'Music on' : 'Music off', 'music'],
        ['Main menu', 'menu'],
      ],
      won: [
        count === decks.length ? 'All aboard' : 'Ship escaped',
        ['Deck log', 'log'],
        ['Play again', 'start'],
        ['Main menu', 'menu'],
      ],
      lost: ['Suit offline', ['Retry deck', 'retry'], ['Deck log', 'log'], ['Main menu', 'menu']],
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
    $('departure').hidden = mode !== 'won'
    $('panel').dataset.screen = mode
    $('chart').hidden = mode !== 'log'
    $('summary').hidden = mode === 'controls'
    const summary = {
      paused: world
        ? world.deck.name +
          ' · ' +
          world.time.toFixed(1) +
          's / ' +
          world.deck.par +
          's · ' +
          world.crew +
          ' bots'
        : '',
      lost: world ? 'Deck ' + (world.index + 1) + ' · ' + world.deck.tip : '',
      won:
        count === decks.length
          ? 'All twelve bots made it to the shuttle. The whole crew is going home.'
          : 'Sentinel defeated. ' + count + ' of 12 bots came home. Replay decks to rescue the others.',
    }
    $('summary').textContent = summary[mode] || ''
    if (mode === 'log') {
      chart()
      const legend = $('summary')
      legend.textContent = count + '/' + decks.length + ' bots'
      for (const [text, color] of [
        ['Rescue', '#68ffce'],
        ['No damage', '#ffe45b'],
        ['Speed', '#ff93ec'],
      ]) {
        const key = document.createElement('span')
        key.style.color = color
        key.textContent = ' ◆ ' + text
        legend.append(key)
      }
    }
    $('panel').scrollTop = 0
  }
}
function draw() {
  if (!world) return
  const bg = backgrounds[Math.floor(world.index / 3)]
  if (bg) render(ctx, world, bg, touch ? 'touch' : input.sources.has('pad') ? 'pad' : 'keys')
  $('dash').hidden = !world.phase
  $('dash').classList.toggle('spent', !world.player.charge)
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
    world.objective +
    ' / ' +
    world.crew +
    ' rescued.'
  if ($('status').textContent !== text) $('status').textContent = text
}
function act(action) {
  unlock()
  if (action.startsWith('deck-') || action === 'start' || action === 'retry') {
    const index =
      action === 'start'
        ? records.length % decks.length
        : action === 'retry'
          ? world.index
          : Number(action.slice(5))
    if (index > records.length || !decks[index]) return
    world = new World(sound, index, records, checkpoint)
    show('playing')
    draw()
    sound('start')
    return
  }
  switch (action) {
    case 'log':
      back = mode
      show('log')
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
    case 'music': {
      music = !music
      const b = document.querySelector('[data-action=music]')
      b.ariaLabel = music ? 'Music on' : 'Music off'
      label(b, b.ariaLabel)
      b.blur()
      break
    }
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
    if (mode === 'won') departure($('departure').getContext('2d'), world.crew, now / 1000)
    const pad = controller()
    if (pad || input.sources.has('pad')) input.update('pad', pad ? gamepadInput(pad) : new Set())
    if (mode === 'playing' && backgrounds[Math.floor(world.index / 3)]) {
      if (audio?.state === 'running' && !muted && music) score.update(audio, world.index)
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
