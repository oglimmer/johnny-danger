// Bundle local modules and artwork so the game also works from file://.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (name) => readFileSync('game/' + name, 'utf8')
const image = (name) =>
  'data:image/png;base64,' + readFileSync('game/art/' + name + '.png').toString('base64')
const script = ['lettering', 'controls', 'world', 'render', 'main']
  .map((mod) =>
    read(mod + '.js')
      .replace(/^import .*$/gm, '')
      .replace(/^export /gm, ''),
  )
  .join('\n')
  .replace('art/bay.png', () => image('bay'))
const styles = read('style.css').replace('art/title.png', () => image('title'))
const html = read('index.html')
  .replace(/<link rel="preload".*>/, '')
  .replace(/<link rel="stylesheet".*>/, () => '<style>' + styles + '</style>')
  .replace(/<script type="module".*<\/script>/, () => '<script type="module">' + script + '</script>')
writeFileSync('Johnny Danger.html', html)
