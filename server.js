import http from 'node:http'
import { readFile } from 'node:fs/promises'

// Only serve the static game. The parent directory can contain private .env files.
const types = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  png: 'image/png',
  svg: 'image/svg+xml',
}
const port = Number(process.env.PORT || 5173)
http
  .createServer(async (req, res) => {
    const name = req.url.split('?')[0].slice(1) || 'index.html'
    const type = types[name.split('.').pop()]
    if (type && /^(art\/)?[a-z0-9-]+\.[a-z]+$/.test(name)) {
      try {
        const file = await readFile(new URL('./game/' + name, import.meta.url))
        res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' })
        return res.end(file)
      } catch {}
    }
    res.writeHead(404).end('Not found')
  })
  .listen(port, process.env.HOST || '127.0.0.1', () => console.log('Johnny Danger  http://localhost:' + port))
