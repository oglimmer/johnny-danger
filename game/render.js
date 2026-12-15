import { print, icon } from './lettering.js'
import { floorY } from './world.js'
const ink = '#070625',
  steel = '#687cb4',
  light = '#c7edff',
  aqua = '#29f9ff',
  gold = '#ffd333'
const palette = {
  '#': ink,
  w: '#ffffff',
  c: '#aafaff',
  s: '#b9ccf3',
  b: '#6582bf',
  d: '#303668',
  v: '#111849',
  t: '#16f4ff',
  u: '#0578df',
  r: '#ff2435',
  m: '#a30838',
  p: '#ff8080',
  g: '#89db17',
  y: '#d8ff3b',
  j: '#439820',
  f: '#1a5331',
  a: '#ffb634',
}
function sprite(c, rows, x, y) {
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (palette[ch]) {
        c.fillStyle = palette[ch]
        c.fillRect(x + i, y + j, 1, 1)
      }
    }),
  )
}
const helmet = [
  '      #########    ',
  '    ##wwwwrrpww##  ',
  '   #wwwwwrrrwwwww# ',
  '  #swwwwrrrwwwwwws#',
  ' #bswwwwrr#########',
  ' #bswwww##cctttuvv#',
  ' #bssww#ccttuuvvvv#',
  '##dbssw#cttvvvvvvv#',
  '#s##bsw#ttuvvvvvvv#',
  '#rb#bss#uuvvvvvvtu#',
  '#m##dbs#vvvvvvvttu#',
  ' #dddbbs#vvvvvvuu# ',
  '  #dddbbs######### ',
  '   ##dddbbssssbb#  ',
  '     ###########   ',
]
const body = [
  '  ##rrrprrrrm#  ',
  '##bs#mmrrrrm#s# ',
  '#ssb#wwwssswws# ',
  '#bsd#wws#tt#ss# ',
  '#rrd#ssb#uu#sb# ',
  '#mmd#bbssssssb# ',
  '#bsd#dddddrrdd# ',
  ' ##b#bbssbrrbb# ',
  '   ###########  ',
]
const blaster = [
  '       #######  ',
  '   ####rrmm#ww# ',
  ' ##wwwwwwss#bt# ',
  '#ws#b#tt#bd#bt# ',
  '#sb#d#uu#dd#bu# ',
  ' ##bd###### ##  ',
  '   ###          ',
]
const creature = [
  '      #######     ',
  '    ##yyyyygg##   ',
  '   #yyww#####gg#  ',
  '  #gyww#wwwww#g#  ',
  '  #gyy#wwwwwvw#g# ',
  ' #ggyg#wwww###wg# ',
  ' #gggg#wsww###wg# ',
  ' #jggg#wswwwvwwg# ',
  ' #jgggg#sswww#g## ',
  ' #jggggg#####gg#  ',
  ' #jjg########gj#  ',
  ' #jjj#ww###w#gj#  ',
  '  #jjj#wrpr#gj#   ',
  '   #fjj####jjf#   ',
  '    ##fffffff#    ',
]
const heart = [' ##  ## ', '#rr##rr#', '#rprrrr#', '#rrrrrm#', ' #rrrm# ', '  #rm#  ', '   ##   ']
function rect(c, x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'transparent')
  rect(c, x - r, y - r, r * 2, r * 2, g)
}
function foot(c, x, y) {
  rect(c, x, y, 6, 7, ink)
  rect(c, x + 1, y + 1, 4, 3, '#c9ddff')
  rect(c, x, y + 3, 7, 4, ink)
  rect(c, x + 1, y + 4, 5, 1, '#ed253d')
  rect(c, x + 1, y + 5, 5, 1, steel)
}
function astronaut(c, p, time) {
  if (p.hurt && ((p.hurt * 14) | 0) % 2) c.globalAlpha = 0.48
  c.save()
  c.translate(Math.round(p.x), Math.round(p.y))
  c.scale(p.face, 1)
  const stride = p.ladder || Math.abs(p.vx) > 1 ? Math.round(Math.sin(p.walk) * 3) : 0
  const leg = p.ground || p.ladder ? stride : 3
  foot(c, -6 - leg, -7 - Math.max(0, leg))
  foot(c, 1 + leg, -7 + Math.min(0, leg) - (p.ground || p.ladder ? 0 : 1))
  const bob = p.ground ? (Math.abs(stride) > 1 ? 1 : 0) : 0
  c.translate(0, bob)
  const flap = Math.round(Math.sin(time * 10))
  sprite(c, ['####   ######', '#rrr###rrrrr#', ' #mmrrrmm### ', '  #######    '], -15, -16 + flap)
  sprite(c, body, -10, -15)
  sprite(c, helmet, -10, -29)
  if (!p.ladder) sprite(c, blaster, 2, -16)
  else rect(c, 6, -18 + leg, 5, 5, light)
  sprite(c, [' #### ', '#wwww#', '#wsbb#', ' #bd# ', '  ##  '], -7, p.ladder ? -18 - leg : -14)
  c.restore()
  c.globalAlpha = 1
}
function alien(c, a, t) {
  c.save()
  c.translate(Math.round(a.x), a.y)
  c.scale(Math.sign(a.vx), 1)
  const phase = Math.sin(t * 7 + a.min)
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    sprite(
      c,
      ['   ##### ', '  #yyggg#', ' #gg##gg#', '#ggg# ## ', '#jg#     ', '#ff#     '],
      6,
      -12 + Math.round(phase * s * 2),
    )
    sprite(c, [' #####  ', '#ggggg# ', '#jj##gg#', ' ##  ## '], 2, -4 - (phase * s > 0.3 ? 1 : 0))
    c.restore()
  }
  sprite(c, creature, -9, -18 + Math.round(phase))
  c.restore()
}
function ladder(c, [x, y, b]) {
  rect(c, x - 10, y, 21, b - y, '#080e30ab')
  for (let i = y + 6; i < b; i += 8) {
    rect(c, x - 7, i, 15, 4, ink)
    rect(c, x - 7, i + 1, 15, 2, '#ac5c17')
    rect(c, x - 7, i + 1, 15, 1, '#ffde68')
  }
  for (const z of [x - 10, x + 6]) {
    rect(c, z, y - 4, 5, b - y + 4, ink)
    rect(c, z + 1, y - 3, 3, b - y + 3, '#bc5d1a')
    rect(c, z + 1, y - 3, 2, b - y + 2, '#ffa923')
    rect(c, z + 1, y - 3, 1, b - y + 2, '#ffe686')
    for (let i = y; i < b; i += 24) rect(c, z + 1, i, 3, 2, '#87512b')
  }
}
function platform(c, [x, y, w]) {
  c.save()
  c.translate(x, y)
  rect(c, 0, 0, w, 13, ink)
  rect(c, 3, 12, w - 6, 3, ink)
  rect(c, 1, 0, w - 2, 2, light)
  rect(c, 1, 2, w - 2, 2, steel)
  rect(c, 2, 5, w - 4, 7, '#253464')
  rect(c, 3, 5, w - 6, 1, '#586e9e')
  for (let i = 8; i < w - 9; i += 24) {
    rect(c, i, 0, 1, 4, '#46567f')
    rect(c, i - 2, 6, 4, 6, '#121945')
    rect(c, i - 1, 7, 2, 2, steel)
    if (i + 20 < w) {
      rect(c, i + 4, 7, 16, 4, ink)
      if ((i - 8) % 48 === 0) {
        rect(c, i + 6, 8, 12, 2, '#0283c8')
        rect(c, i + 7, 8, 10, 1, aqua)
        glow(c, i + 12, 9, 10, '#1bcaff66')
      } else for (let j = 6; j < 19; j += 4) rect(c, i + j, 8, 2, 2, '#465990')
    }
  }
  for (const j of [2, w - 7]) {
    rect(c, j, 2, 5, 9, ink)
    rect(c, j + 1, 3, 3, 7, '#ff8b1c')
    rect(c, j + 1, 3, 3, 3, '#ffe468')
  }
  c.restore()
}
function door(c, [x, y], open) {
  c.save()
  c.translate(x, y)
  const lamp = open ? '#65ff92' : '#ff3841'
  rect(c, -21, -48, 42, 48, ink)
  rect(c, -25, -43, 50, 43, ink)
  rect(c, -19, -46, 38, 46, steel)
  rect(c, -23, -42, 46, 42, steel)
  rect(c, -22, -40, 44, 40, '#344477')
  rect(c, -17, -40, 34, 40, ink)
  rect(c, -15, -38, 30, 38, '#07404c')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    for (let i = -38; i < -2; i += 8) {
      rect(c, 19, i, 3, 6, ink)
      rect(c, 20, i + 1, 1, 3, light)
    }
    const offset = Math.round(open * 15)
    rect(c, offset, -38, 15 - offset, 38, '#53649b')
    if (offset < 14) {
      rect(c, offset, -38, 1, 38, ink)
      rect(c, offset + 1, -37, 14 - offset, 1, light)
      rect(c, offset + 1, -32, 14 - offset, 6, '#2d3962')
      rect(c, offset + 1, -8, 14 - offset, 6, '#2d3962')
    }
    c.restore()
  }
  if (!open) {
    rect(c, -7, -25, 14, 15, ink)
    rect(c, -3, -23, 6, 6, gold)
    rect(c, -2, -22, 4, 4, ink)
    rect(c, -4, -19, 8, 6, gold)
    rect(c, -1, -18, 2, 3, ink)
  } else {
    glow(c, 0, -18, 25, '#24ffbbaa')
    for (let i = 0; i < 6; i++) rect(c, i - 3, -25 + i, 2, 12 - i * 2, '#a5fff2')
  }
  rect(c, -13, -46, 26, 6, ink)
  rect(c, -11, -45, 22, 3, lamp)
  glow(c, 0, -44, 19, open ? '#46ff7d77' : '#ff214589')
  c.restore()
}
function card(c, x, y) {
  glow(c, x, y, 22, '#ffb90a9e')
  rect(c, x - 10, y - 7, 20, 14, ink)
  rect(c, x - 9, y - 6, 18, 12, '#ff931c')
  rect(c, x - 9, y - 6, 18, 10, gold)
  rect(c, x - 9, y - 6, 18, 1, '#ffffbb')
  rect(c, x - 9, y - 3, 18, 3, '#4d2543')
  rect(c, x - 6, y + 1, 4, 2, '#fff')
  rect(c, x + 2, y + 1, 5, 1, '#965413')
  rect(c, x + 7, y - 7, 7, 1, 'white')
  rect(c, x + 10, y - 10, 1, 7, 'white')
}
function hud(c, w) {
  rect(c, 0, 0, 480, 26, '#050925e8')
  rect(c, 0, 25, 480, 1, '#536dad')
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(11 + i * 17, 7)
    c.scale(1.6, 1.6)
    if (i >= w.life) c.globalAlpha = 0.24
    sprite(c, heart, 0, 0)
    c.restore()
  }
  sprite(c, blaster, 68, 9)
  print(c, String(w.rounds), 88, 9, aqua, true)
  icon(c, 'bomb', 112, 12, '#ffae46')
  print(c, String(w.stock), 123, 9, '#ffcf53', true)
  print(c, 'DECK 0' + (w.index + 1) + '/03', 201, 9, light, true)
  print(c, w.hasKey ? 'EXIT OPEN' : 'FIND CARD', 300, 9, w.hasKey ? '#83ffbd' : gold, true)
}
export function render(c, w, background) {
  const t = w.time
  c.save()
  if (w.shake) c.translate(Math.round(Math.sin(t * 139) * 2), Math.round(Math.cos(t * 173) * 2))
  c.drawImage(background, 0, 0, 480, 270)
  for (let i = 0; i < 22; i++) {
    c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i)
    rect(c, 77 + ((i * 83) % 330), 57 + ((i * 53) % 117), 1, 1, 'white')
  }
  c.globalAlpha = 1
  door(c, w.deck.exit, w.open)
  for (const surface of w.surfaces) platform(c, surface)
  for (const l of w.deck.ladders) ladder(c, l)
  rect(c, 0, floorY + 13, 480, 12, ink)
  for (let x = 0; x < 480; x += 32) {
    rect(c, x + 1, 261, 30, 9, '#222950')
    rect(c, x + 3, 263, 26, 3, '#504c77')
    for (let i = 0; i < 5; i++) rect(c, x + 6 + i * 5, 263, 2, 4, ink)
  }
  if (!w.hasKey) card(c, w.deck.key[0], w.deck.key[1] - 17 + Math.round(3 * Math.sin(t * 3)))
  for (const a of w.aliens) alien(c, a, t)
  astronaut(c, w.player, t)
  for (const s of w.shots) {
    glow(c, s.x, s.y, 15, '#2affffca')
    rect(c, s.x - 6, s.y - 2, 12, 4, aqua)
    rect(c, s.x - 5, s.y - 1, 10, 2, 'white')
  }
  for (const b of w.bombs) {
    if (b.t > 0) {
      icon(c, 'bomb', Math.round(b.x), Math.round(b.y) - 7, ((b.t * 12) | 0) % 2 ? '#ff3030' : '#ffbe12')
    } else {
      c.beginPath()
      c.arc(b.x, b.y - 5, Math.min(83, -b.t * 430), 0, Math.PI * 2)
      c.strokeStyle = gold
      c.lineWidth = 3
      c.globalAlpha = 1 + b.t / 0.27
      c.fillStyle = '#ff902694'
      c.fill()
      c.stroke()
      c.globalAlpha = 1
    }
  }
  for (const d of w.dust) rect(c, Math.round(d.x), Math.round(d.y), 2, 2, d.color)
  c.restore()
  hud(c, w)
}
