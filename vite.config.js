import { Readable } from 'node:stream'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// /api/* routes served during `npm run dev` by the same handlers as the Vercel functions in /api
const DEV_ROUTES = [
  ['/api/public/careers', '/server/careers.js', 'handleCareers'],
  ['/api/enquiry', '/server/enquiry.js', 'handleEnquiry'],
]

/** Runs the server routes in Node during development; the keys they read never reach the browser. */
function serverRoutes(env) {
  return {
    name: 'server-routes',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const route = DEV_ROUTES.find(([prefix]) => req.url.startsWith(prefix))
        if (!route) return next()
        try {
          const handler = (await server.ssrLoadModule(route[1]))[route[2]]
          const hasBody = !['GET', 'HEAD'].includes(req.method)
          const request = new Request(new URL(req.url, `http://${req.headers.host}`), {
            method: req.method,
            headers: req.headers,
            body: hasBody ? Readable.toWeb(req) : undefined,
            duplex: 'half',
          })
          const response = await handler(request, env)
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (e) {
          next(e)
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' loads every variable from .env files for the server side; only VITE_* ever reach the client
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  return {
    plugins: [react(), serverRoutes(env)],
  }
})
