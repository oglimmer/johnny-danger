// Seven-row pixel type. Each entry holds the five bits in each scanline.
const glyphs = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [30, 1, 1, 14, 16, 16, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  6: [14, 16, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
  '/': [1, 1, 2, 4, 8, 16, 16],
  '-': [0, 0, 0, 31, 0, 0, 0],
}
export function print(c, word, x, y, color = '#fff', bold = false) {
  c.fillStyle = color
  for (const char of word.toUpperCase()) {
    glyphs[char]?.forEach((bits, row) => {
      for (let i = 0; i < 5; i++) if (bits & (16 >> i)) c.fillRect(x + i, y + row, bold ? 2 : 1, 1)
    })
    x += bold ? 7 : 6
  }
}

const icons = {
  play: [
    '11000000000',
    '11110000000',
    '11111100000',
    '11111111000',
    '11111111110',
    '11111111111',
    '11111111110',
    '11111111000',
    '11111100000',
    '11110000000',
    '11000000000',
  ],
  pad: [
    '001111111111100',
    '011111111111110',
    '011101111111110',
    '111000111110111',
    '111101111011111',
    '111111111111111',
    '111110000011111',
    '111100000001111',
    '011000000000110',
  ],
  sound: [
    '000001100100',
    '000011100010',
    '000111101001',
    '111111100101',
    '111111100101',
    '111111100101',
    '111111100101',
    '000111101001',
    '000011100010',
    '000001100100',
  ],
  mute: [
    '0000011000000',
    '0000111000000',
    '0001111010001',
    '1111111001010',
    '1111111000100',
    '1111111001010',
    '1111111010001',
    '0001111000000',
    '0000111000000',
    '0000011000000',
  ],
  expand: [
    '111110011111',
    '111110011111',
    '110000000011',
    '110000000011',
    '110000000011',
    '000000000000',
    '000000000000',
    '110000000011',
    '110000000011',
    '110000000011',
    '111110011111',
    '111110011111',
  ],
  shrink: [
    '000110011000',
    '000110011000',
    '000110011000',
    '111110011111',
    '111110011111',
    '000000000000',
    '000000000000',
    '111110011111',
    '111110011111',
    '000110011000',
    '000110011000',
    '000110011000',
  ],
  pause: Array(10).fill('1111001111'),
  up: [
    '000001100000',
    '000011110000',
    '000111111000',
    '001111111100',
    '011111111110',
    '111111111111',
    '000011110000',
    '000011110000',
    '000011110000',
    '000011110000',
  ],
  bomb: [
    '000000000101',
    '000000011010',
    '000000100101',
    '000011110000',
    '001111111100',
    '011001111110',
    '010011111110',
    '111111111111',
    '111111111111',
    '011111111110',
    '011111111110',
    '001111111100',
    '000111111000',
  ],
  shot: [
    '000001100000',
    '000011110000',
    '001111111100',
    '011001100110',
    '001000000100',
    '111100001111',
    '111100001111',
    '001000000100',
    '011001100110',
    '001111111100',
    '000011110000',
    '000001100000',
  ],
}
export function icon(c, name, x, y, color) {
  const grid = icons[name] || icons.up
  c.save()
  c.translate(x, y)
  c.rotate((({ right: 1, down: 2, left: 3 }[name] || 0) * Math.PI) / 2)
  c.fillStyle = color
  grid.forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (v === '1') c.fillRect(i - (row.length >> 1), j - (grid.length >> 1), 1, 1)
    }),
  )
  c.restore()
}
export function label(el, word, symbol) {
  const canvas = document.createElement('canvas')
  el.replaceChildren(canvas)
  const heading = el.tagName === 'H2'
  canvas.width = heading ? word.length * 7 - 1 : word ? 88 : 14
  canvas.height = word ? (heading ? 7 : 12) : 14
  const c = canvas.getContext('2d')
  const color = heading ? '#ffd748' : el.classList.contains('primary') ? '#170f32' : '#f6fcff'
  if (word)
    print(
      c,
      word,
      heading ? 0 : Math.round((89 - word.length * 7 + (symbol ? 19 : 0)) / 2),
      3 * +!heading,
      color,
      true,
    )
  if (symbol) icon(c, symbol, word ? 9 : 7, word ? 6 : 7, color)
}

// Logo cut from a 16-by-22 grid, then extruded and sheared one scanline at a time.
function letter(ch, x, y) {
  const bevel = Math.min(x, 15 - x) + Math.min(y, 21 - y) < 3
  const bars = x < 5 || x >= 11
  switch (ch) {
    case 'J':
      return (y < 5 && x >= 3) || (x >= 11 && y < 18) || (y >= 12 && !bevel && (bars || y >= 17))
    case 'O':
      return !bevel && (bars || y < 5 || y >= 17)
    case 'H':
      return bars || (y >= 8 && y < 13)
    case 'N':
      return bars || (x >= Math.floor(y / 2) && x < Math.floor(y / 2) + 6)
    case 'Y':
      return y < 8 ? bars : y < 13 ? x >= y - 8 && x < 24 - y : x >= 5 && x < 11
    case 'D':
      return x < 5 || (!bevel && (x >= 11 || y < 5 || y >= 17))
    case 'A':
      return !(y < 5 && bevel) && (bars || y < 5 || (y >= 10 && y < 15))
    case 'G':
      return (
        !bevel &&
        (x < 5 || y < 5 || y >= 17 || (x >= 11 && (y < 7 || y >= 9)) || (x >= 8 && y >= 9 && y < 13))
      )
    case 'E':
      return x < 5 || y < 5 || y >= 17 || (y >= 8 && y < 13 && x < 14)
    case 'R':
      return (
        x < 5 ||
        (y < 13 && !bevel && (y < 5 || y >= 9 || x >= 11) && !(x + y > 25)) ||
        (y >= 12 && x >= 6 + Math.floor((y - 12) / 2) && x < 12 + Math.floor((y - 12) / 2))
      )
  }
}
export function logo(c) {
  const dot = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  const dark = '#080524'
  for (const [row, word] of ['JOHNNY', 'DANGER'].entries()) {
    const points = []
    for (let i = 0; i < 6; i++)
      for (let y = 0; y < 22; y++)
        for (let x = 0; x < 16; x++)
          if (letter(word[i], x, y))
            points.push([17 + i * 18 + x - Math.floor((y + row * 24) / 5), 5 + y + row * 25, y])
    const colors = row
      ? ['#fffda0', '#ffde2c', '#ffbe1b', '#ff9e14', '#ff7413', '#ff4b11', '#ed2913']
      : ['#fff', '#fff', '#f3ffff', '#deefff', '#b2d8ff', '#92bcff', '#6499fa']
    for (const [s, dy, color] of [
      [2, 5, dark],
      [2, 0, dark],
      [1, 4, row ? '#8f1237' : '#243692'],
      [1, 2, row ? '#cc211d' : '#4062cd'],
      [1, 0, dark],
    ]) {
      for (const [x, y] of points) dot(x - s, y + dy - s, s * 2 + 1, s * 2 + 1, color)
    }
    for (const [x, y, h] of points)
      dot(x, y, 1, 1, colors[h < 2 ? 0 : h < 7 ? 1 : h < 10 ? 2 : h < 12 ? 3 : h < 16 ? 4 : h < 20 ? 5 : 6])
  }
  for (const [x, y] of [
    [38, 5],
    [112, 30],
    [11, 47],
    [96, 3],
  ]) {
    dot(x - 4, y, 9, 1, '#fff')
    dot(x, y - 4, 1, 9, '#fff')
    dot(x - 1, y - 1, 3, 3, '#fff')
  }
}
