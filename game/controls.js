export const bindings = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyZ: 'dash',
  KeyL: 'dash',
  Space: 'jump',
  KeyX: 'fire',
  KeyJ: 'fire',
  KeyC: 'bomb',
  KeyK: 'bomb',
  Escape: 'pause',
  KeyP: 'pause',
  Enter: 'confirm',
  KeyM: 'sound',
}
export function gamepadInput(pad) {
  const down = (i) => pad.buttons[i]?.pressed
  const actions = new Set()
  for (const [index, name] of [
    [0, 'jump'],
    [1, 'bomb'],
    [2, 'fire'],
    [3, 'dash'],
    [5, 'dash'],
    [9, 'pause'],
    [12, 'up'],
    [13, 'down'],
    [14, 'left'],
    [15, 'right'],
  ]) {
    if (down(index)) actions.add(name)
  }
  if (pad.axes[0] < -0.34) actions.add('left')
  if (pad.axes[0] > 0.34) actions.add('right')
  if (pad.axes[1] < -0.44) actions.add('up')
  if (pad.axes[1] > 0.44) actions.add('down')
  return actions
}

export class Input {
  sources = new Map()
  held = new Set()
  pressed = new Set()
  constructor(onPress) {
    this.onPress = onPress
  }
  update(id, actions) {
    if (actions.size) this.sources.set(id, actions)
    else this.sources.delete(id)
    const previous = this.held
    this.held = new Set()
    for (const source of this.sources.values()) for (const key of source) this.held.add(key)
    for (const key of this.held) {
      if (!previous.has(key)) {
        this.pressed.add(key)
        this.onPress(key)
      }
    }
  }
  reset() {
    this.sources.clear()
    this.pressed.clear()
    this.held.clear()
  }
}
