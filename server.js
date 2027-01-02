/**
 * Production server for hosting the website on our own machine (the Hostinger VPS), in place of Vercel.
 * It serves the built site from dist/ and runs the same server routes as the Vercel functions in /api.
 *
 *   npm run build
 *   npm start                  # listens on 127.0.0.1:3000 (PORT / HOST to change); Nginx sits in front
 *
 * Keys are read from a .env file next to this one (same names as on Vercel, see .env.example).
 * No extra packages: Node 20.12+ only.
 */
import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { Readable } from 'node:stream'
import { fileURLToPath } from 'node:url'
import { handleCareers } from './server/careers.js'
import { handleEnquiry } from './server/enquiry.js'

const ROOT = fileURLToPath(new URL('.', import.meta.url))
const DIST = resolve(ROOT, 'dist')

for (const file of ['.env', '.env.local']) {
  try {
    process.loadEnvFile(join(ROOT, file))
  } catch {
    // file not there: fine
  }
}

// same routes as the Vercel functions in /api and the dev server in vite.config.js
const ROUTES = [
  ['/api/public/careers', handleCareers],
  ['/api/enquiry', handleEnquiry],
]

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf',
}

async function runRoute(handler, req, res) {
  const hasBody = !['GET', 'HEAD'].includes(req.method)
  const request = new Request(new URL(req.url, `http://${req.headers.host || 'localhost'}`), {
    method: req.method,
    headers: req.headers,
    body: hasBody ? Readable.toWeb(req) : undefined,
    duplex: 'half',
  })
  const response = await handler(request, process.env)
  res.statusCode = response.status
  response.headers.forEach((value, key) => res.setHeader(key, value))
  res.end(Buffer.from(await response.arrayBuffer()))
}

async function fileFor(pathname) {
  // stay inside dist/, whatever the URL says
  const path = normalize(join(DIST, decodeURIComponent(pathname)))
  if (path !== DIST && !path.startsWith(DIST + sep)) return null
  try {
    const info = await stat(path)
    if (info.isFile()) return { path, info }
    if (info.isDirectory()) {
      const index = join(path, 'index.html')
      const indexInfo = await stat(index)
      return { path: index, info: indexInfo }
    }
  } catch {
    // not found
  }
  return null
}

function sendFile(res, { path, info }, method) {
  const type = TYPES[extname(path).toLowerCase()] || 'application/octet-stream'
  res.setHeader('Content-Type', type)
  res.setHeader('Content-Length', info.size)
  // Vite puts a content hash in /assets file names, so those can be cached for a year
  res.setHeader(
    'Cache-Control',
    path.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate',
  )
  if (method === 'HEAD') return res.end()
  createReadStream(path).pipe(res)
}

const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost')

    const route = ROUTES.find(([prefix]) => pathname === prefix || pathname.startsWith(prefix + '/'))
    if (route) return await runRoute(route[1], req, res)
    if (pathname.startsWith('/api/')) {
      res.statusCode = 404
      return res.end('Not found')
    }

    if (!['GET', 'HEAD'].includes(req.method)) {
      res.statusCode = 405
      return res.end()
    }

    // real files first (images, /assets, /chat-widget/...), then every other path is the React app
    const file = (await fileFor(pathname)) || (await fileFor('/index.html'))
    if (!file) {
      res.statusCode = 500
      return res.end('Site not built. Run: npm run build')
    }
    sendFile(res, file, req.method)
  } catch (e) {
    console.error('[server]', e)
    if (!res.headersSent) res.statusCode = 500
    res.end()
  }
})

const PORT = Number(process.env.PORT) || 3000
const HOST = process.env.HOST || '127.0.0.1'
server.listen(PORT, HOST, () => console.log(`Build Together website on http://${HOST}:${PORT}`))
