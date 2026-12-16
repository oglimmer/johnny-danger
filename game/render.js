import { print, icon } from './lettering.js'
import { decks } from './world.js'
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
  if (p.boost > 0) {
    for (const x of [-4, 3]) {
      rect(c, x, 0, 4, Math.round(p.boost * 53), aqua)
      rect(c, x + 1, 0, 2, Math.round(p.boost * 36), 'white')
    }
  }
  if (p.dash > 0) {
    for (let i = 0; i < 5; i++) rect(c, -20 - i * 4, -6 - i * 4, 24 + i * 4, 2, i % 2 ? '#fa61f6' : 'white')
  }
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
  if (a.shell) {
    sprite(
      c,
      [
        '  #    #    #    #  ',
        ' #p#  #p#  #p#  #p# ',
        ' #pp##ppp##ppp##pp# ',
        '#ssssssssssssssssss#',
        '#pppppppppppppppppp#',
        '#dd##############dd#',
        '#dp#            #pd#',
        '#dp#            #pd#',
        '#dp##############pd#',
        ' #pppppppppppppppp# ',
        '  ################  ',
      ],
      -10,
      -22,
    )
    rect(c, -8, -18, 16, 2, '#be3ee9')
    rect(c, -9, -13, 18, 2, '#be3ee9')
  }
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
function crewBot(c, x, y, t) {
  const bob = Math.round(Math.sin(t * 5))
  glow(c, x, y - 10, 20, '#26ff9c88')
  sprite(
    c,
    [
      '     ###     ',
      '     #t#     ',
      '     #d#     ',
      '  #########  ',
      ' #wcccccccs# ',
      ' #s#######b# ',
      ' #s#tt#tt#b# ',
      ' #s#tt#tt#b# ',
      ' #s#######b# ',
      ' ##sssssss## ',
      '#cs#ttttt#sc#',
      '#cs#udwdu#sc#',
      ' ##bbbbbbs## ',
      '   #######   ',
      '    t   t    ',
    ],
    x - 6,
    y - 16 + bob,
  )
  for (let i = 0; i < 3; i++) rect(c, x - 4 + i, y - 24 + i + bob, 9 - i * 2, 1, '#73ffad')
}
function relay(c, n, t) {
  const x = n.x,
    y = n.y - 13,
    col = n.on ? '#5aff86' : n.type === 'shot' ? aqua : '#ff9524'
  glow(c, x, y, 23, col + '66')
  rect(c, x - 9, y - 12, 19, 24, ink)
  rect(c, x - 12, y - 9, 25, 18, ink)
  rect(c, x - 8, y - 11, 17, 22, col)
  rect(c, x - 11, y - 8, 23, 16, col)
  rect(c, x - 7, y - 9, 15, 18, ink)
  rect(c, x - 9, y - 7, 19, 14, ink)
  if (!n.on) {
    icon(c, n.type, x, y, col)
    if (t % 1 < 0.6) rect(c, x - 2, y - 14, 5, 2, '#fff')
  } else
    sprite(
      c,
      ['        gg', '       gg ', 'g     gg  ', 'gg   gg   ', ' gg gg    ', '  ggg     '],
      x - 5,
      y - 3,
    )
}
function machinery(c, w) {
  const t = w.time
  for (const [x, top, bottom] of w.deck.walls || []) {
    rect(c, x - 3, top, 7, bottom - top, '#b637dd80')
    rect(c, x, top, 1, bottom - top, '#ffbafe')
    for (let y = top + (Math.floor(t * 40) % 19); y < bottom; y += 19) {
      icon(c, 'dash', x, y, '#fe6dff')
    }
    for (const y of [top, bottom - 5]) {
      rect(c, x - 8, y, 17, 5, ink)
      rect(c, x - 6, y + 1, 13, 3, '#ea64ff')
    }
  }
  for (const [i, [x, y, width]] of w.deck.bridges?.entries() || []) {
    const active = w.deck.sync ? w.powered : w.nodes[i].on
    const color = w.nodes[i].type === 'shot' ? aqua : '#ffae37'
    if (active) rect(c, x + 1, y, width - 2, 2, color)
    else {
      for (let j = 0; j < width - 4; j += 8) rect(c, x + j, y, 4, 2, color + 'b0')
      for (const edge of [x, x + width - 4]) rect(c, edge, y, 4, 7, color)
    }
  }
  for (const [x, y, width] of w.lifts) {
    for (let j = 4; j < width - 6; j += 9) {
      for (let k = 0; k < 4; k++) rect(c, x + j + k, y + 9 - k, 4, 1, gold)
    }
    glow(c, x + width / 2, y + 14, 12, '#33edff99')
  }
  for (const n of w.nodes) relay(c, n, t)
  for (const v of w.vents) {
    const x = v.x,
      y = v.y
    rect(c, x - 13, y - 2, 26, 6, ink)
    const col = v.off ? steel : v.age < 1.6 ? '#bf7035' : Math.floor(t * 12) % 2 ? 'white' : '#ff5533'
    for (let j = -10; j <= 10; j += 5) rect(c, x + j, y - 1, 3, 3, col)
    if (v.off) continue
    if (v.age >= 2.25) {
      glow(c, x, y - 28, 42, '#ff5417aa')
      for (let j = 0; j < 7; j++) {
        const h = 57 + Math.round(6 * Math.sin(j + t * 38))
        rect(c, x - 10 + j * 3, y - h, 3, h - 2, '#ff6035')
        rect(c, x - 10 + j * 3, y - h + 10, 3, h - 12, j % 2 ? '#ffe170' : '#fff6b8')
      }
    } else if (v.age > 1.6) {
      for (let j = 0; j < 10; j++)
        rect(c, x + ((j * 7) % 20) - 9, y - 4 - (Math.floor(t * 35 + j * 6) % 37), 2, 3, col)
    }
  }
  for (const s of w.sparks) {
    c.globalAlpha = s.cool ? 0.18 : 1
    glow(c, s.x, s.y, 20, '#ff6aff99')
    for (let i = -9; i <= 9; i++) {
      const d = Math.floor((10 - Math.abs(i)) * 0.7)
      rect(c, s.x - d, s.y + i, d * 2 + 1, 1, d > 4 ? '#fff' : '#ff8aff')
    }
    c.globalAlpha = 1
  }
  if (w.syncTime && !w.powered) {
    rect(c, 192, 132, 96, 5, ink)
    rect(c, 193, 133, 94 * w.syncTime, 3, aqua)
  }
  if (w.flood < 269) {
    const y = Math.floor(w.flood)
    rect(c, 0, y, 480, 270 - y, '#cc1f42cc')
    for (let x = 0; x < 480; x += 5)
      rect(c, x, y + Math.round(2 * Math.sin(t * 7 + x * 0.18)), 5, 4, '#ffae22')
  }
}
function sentinelArt(c, w) {
  const b = w.boss
  if (!b) return
  const x = b.x,
    y = Math.round(b.y),
    t = w.time
  if (b.cool < 0.48 && b.aim !== undefined) {
    for (let d = 27; d < 500; d += 8)
      rect(c, x + d * Math.cos(b.aim), y + d * Math.sin(b.aim), 3, 2, '#ff684f')
  }
  for (let side of [-1, 1]) {
    for (let i = 0; i < 22; i++) {
      const tx = x + side * (26 + 3 * i),
        ty = y + Math.round(9 * Math.sin(i * 0.27 + t * 4)) + Math.floor(i * 0.36)
      const size = 8 - Math.floor(i / 4)
      rect(c, tx - size / 2, ty - size / 2, size + 2, size + 2, ink)
      rect(c, tx - size / 2 + 1, ty - size / 2 + 1, size, size, i % 3 ? '#7b2170' : '#ee4588')
      rect(c, tx - size / 2 + 1, ty - size / 2 + 1, 3, 1, '#ffabc9')
    }
  }
  for (let i = 0; i < 8; i++) {
    const angle = t * 0.9 + (i * Math.PI) / 4
    const u = Math.round(x + Math.cos(angle) * 29),
      v = Math.round(y + Math.sin(angle) * 29)
    rect(c, u - 6, v - 6, 13, 13, ink)
    rect(c, u - 4, v - 4, 9, 9, steel)
    rect(c, u - 3, v - 3, 7, 7, '#562662')
    rect(c, u - 2, v - 2, 5, 5, '#ff4499')
  }
  for (const [r, col] of [
    [29, ink],
    [26, steel],
    [23, '#670a47'],
    [20, '#fe3189'],
    [17, '#ffae43'],
    [14, '#fff3c4'],
    [9, ink],
  ]) {
    for (let i = -r; i <= r; i++) {
      const h = Math.round(Math.sqrt(r * r - i * i))
      rect(c, x + i, y - h, 1, 2 * h + 1, b.flash ? 'white' : col)
    }
  }
  rect(c, x - 3, y - 7, 7, 14, b.cool < 0.48 ? '#ff3e27' : '#ff58a6')
  rect(c, x - 5, y - 6, 4, 4, 'white')
  for (let i = 0; i < 6; i++) rect(c, x - 27 + i * 9, y - 39, 7, 4, b.hp > i ? '#ff5881' : '#453b65')
  for (const o of w.orbs) {
    glow(c, o.x, o.y, 14, o.returning ? '#41ffffcc' : '#ff2828cc')
    rect(c, o.x - 5, o.y - 5, 10, 10, o.returning ? aqua : '#ff452e')
    rect(c, o.x - 3, o.y - 3, 6, 6, o.returning ? 'white' : '#ffe381')
  }
}
function hud(c, w, device) {
  rect(c, 0, 0, 480, 26, '#050925f5')
  rect(c, 0, 25, 480, 1, '#536dad')
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(8 + i * 15, 7)
    c.scale(1.6, 1.6)
    if (i >= w.life) c.globalAlpha = 0.24
    sprite(c, heart, 0, 0)
    c.restore()
  }
  sprite(c, blaster, 61, 9)
  print(c, String(w.rounds), 81, 9, aqua, true)
  icon(c, 'bomb', 103, 12, '#ffae46')
  print(c, String(w.stock), 114, 9, '#ffcf53', true)
  if (w.reload) rect(c, 61, 20, (25 * w.reload) / 2.2, 2, aqua)
  if (w.refill) rect(c, 99, 20, (22 * w.refill) / 3.5, 2, gold)
  crewBot(c, 137, 20, w.time)
  print(c, String(w.crew), 148, 9, '#66ff9e', true)
  if (w.jets) icon(c, 'up', 177, 12, w.player.jet ? aqua : '#425180')
  if (w.phase) icon(c, 'dash', 195, 12, w.player.charge ? '#ff83ef' : '#425180')
  const title = String(w.index + 1).padStart(2, '0') + ' / ' + String(decks.length)
  print(c, title, 211, 4, light, true)
  print(c, w.time.toFixed(1) + 's', 211, 15, '#99b6e4')
  print(c, w.objective, 279, 9, w.hasKey ? '#83ffbd' : gold, true)
  rect(c, 0, 258, 480, 12, '#070824')
  let note = w.notice ? w.message : w.deck.tip
  if (!w.notice && w.index === 6) {
    const button = device === 'touch' ? 'Pink arrows' : device === 'pad' ? 'Y or RB' : 'Shift or Z'
    note = button + ' / Dash through violet walls and shells'
  }
  if (!w.notice && w.index === 0 && w.time % 10 > 5)
    note = 'Rescue the green bot for suit upgrades / Finish to save'
  if (w.flood < 270 && !w.notice) note = 'Meltdown / Climb to the exit'
  print(c, note, Math.round(240 - note.length * 3), 261, w.notice ? gold : light)
  if (w.time < 3.2) {
    const text = w.time < 1.6 && w.banner ? w.banner : w.deck.name
    c.globalAlpha = Math.min(1, (3.2 - w.time) * 2)
    const x = Math.floor(240 - text.length * 3.5)
    rect(c, x - 7, 29, text.length * 7 + 14, 15, '#040722e8')
    print(c, text, x, 33, aqua, true)
    c.globalAlpha = 1
  }
}
export function render(c, w, background, device) {
  const t = w.time
  c.save()
  if (w.shake) c.translate(Math.round(Math.sin(t * 139) * 2), Math.round(Math.cos(t * 173) * 2))
  c.drawImage(background, 0, 0, 480, 270)
  for (let i = 0; i < 22; i++) {
    c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i)
    const y = 57 + ((i * 53) % 117)
    rect(
      c,
      77 + ((i * 83) % 330),
      w.index < 3 ? y : 40 + ((y * 3 - (Math.floor(t * 12) % 180)) % 180),
      1,
      1,
      ['white', '#ffc864', '#7fffd9', '#ffc6ff'][Math.floor(w.index / 3)],
    )
  }
  c.globalAlpha = 1
  door(c, w.deck.exit, w.open)
  for (const [x, y, width] of w.surfaces) platform(c, [Math.round(x), Math.round(y), width])
  for (const l of w.deck.ladders || []) ladder(c, l)
  machinery(c, w)
  if (!w.hasKey && w.deck.key) {
    const [x, y] = w.deck.key
    card(c, x, y - 17 + Math.round(3 * Math.sin(t * 3)))
    if (!w.powered) {
      rect(c, x - 13, y - 29, 26, 24, '#1c154496')
      for (let i = -12; i <= 12; i += 6) rect(c, x + i, y - 29, 1, 24, '#ff708a')
    }
  }
  if (!w.rescued) crewBot(c, ...w.deck.crew, t)
  for (const a of w.aliens) alien(c, a, t)
  sentinelArt(c, w)
  const p = w.player
  if (w.shield) {
    c.strokeStyle = '#65ffdfa8'
    c.beginPath()
    c.arc(p.x, p.y - 14, 19, 0, Math.PI * 2)
    c.stroke()
  }
  astronaut(c, p, t)
  for (const s of w.shots) {
    glow(c, s.x, s.y, 15, '#2affffca')
    rect(c, s.x - 6, s.y - 2, 12, 4, w.pierce ? '#ff60fa' : aqua)
    rect(c, s.x - 5, s.y - 1, 10, 2, 'white')
  }
  for (const b of w.bombs) {
    if (b.t > 0) {
      icon(c, 'bomb', Math.round(b.x), Math.round(b.y) - 7, ((b.t * 12) | 0) % 2 ? '#ff3030' : '#ffbe12')
      rect(c, b.x - 6, b.y - 17, (12 * b.t) / 1.35, 2, gold)
    } else {
      c.beginPath()
      c.arc(b.x, b.y - 5, Math.min(b.radius, -b.t * 560), 0, Math.PI * 2)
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
  hud(c, w, device)
}

// The shuttle carries one lit passenger window for each rescued robot.
export function departure(c, count, t) {
  rect(c, 0, 0, 240, 64, '#040622')
  glow(c, 215, 100, 100, '#7344ff')
  for (let i = 0; i < 55; i++) {
    const x = 239 - Math.floor((i * 73 + t * (14 + (i % 5) * 11)) % 240)
    rect(c, x, (i * 53) % 64, 1 + (i % 3), 1, i % 3 ? '#5158b1' : light)
  }
  c.save()
  c.translate(24 + Math.round(9 * Math.sin(t * 0.6)), Math.round(3 * Math.sin(t * 2)))
  for (const s of [-1, 1]) {
    c.save()
    c.translate(0, 32)
    c.scale(1, s)
    for (let i = 0; i < 14; i++) {
      rect(c, 44 - i, 10 + i, 42 - i * 2, 1, i < 11 ? steel : '#fa384d')
    }
    rect(c, 27, 9, 38, 10, ink)
    rect(c, 31, 11, 32, 6, '#a1b5db')
    rect(c, 29, 10, 6, 9, '#fe374f')
    const length = 19 + Math.round(5 * Math.sin(t * 40))
    rect(c, 29 - length, 12, length, 5, aqua)
    rect(c, 34 - length, 13, length - 5, 3, 'white')
    c.restore()
  }
  for (let row = -13; row <= 13; row++) {
    const d = Math.abs(row)
    rect(c, 40 + d, 32 + row, 155 - d * 3, 1, row > 7 ? steel : row > 5 ? '#ed2744' : light)
  }
  rect(c, 53, 24, 112, 13, ink)
  for (let i = 0; i < 12; i++) {
    const x = 55 + i * 9
    rect(c, x, 26, 7, 9, '#272c5b')
    if (i < count) {
      rect(c, x, 28, 7, 6, '#affff2')
      rect(c, x + 1, 29, 5, 4, ink)
      if ((t + i * 0.35) % 3 < 2.8) {
        rect(c, x + 2, 30, 1, 2, aqua)
        rect(c, x + 4, 30, 1, 2, aqua)
      }
    }
  }
  for (let i = 0; i < 8; i++) rect(c, 168, 25 + i, 9 + i * 2, 1, i < 2 ? aqua : '#2b4c91')
  c.restore()
}
