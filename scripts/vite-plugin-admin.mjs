// Dev/preview support for the /admin/ content manager:
// - /api/login runs the same routeLogin handler as the Vercel Function
// - /admin and /admin/ serve the admin HTML with no-store / noindex headers
// This keeps the email + password sign-in working under `npm run dev` and
// `npm run preview` without needing `vercel dev`.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'
import { createRateLimiter, routeLogin } from '../lib/admin-auth.js'

const ADMIN_PATHS = new Set(['/admin', '/admin/'])
const LOGIN_PATH = '/api/login'

const pathnameOf = (req) => {
  const url = req.url || '/'
  const queryIndex = url.indexOf('?')
  return queryIndex === -1 ? url : url.slice(0, queryIndex)
}

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=UTF-8')
  res.setHeader('Cache-Control', 'no-store, max-age=0')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.end(JSON.stringify(payload))
}

// Connect middleware for the CMS login endpoint. Mirrors api/login.js.
const createLoginMiddleware = (getEnv) => {
  const limiter = createRateLimiter()

  return async (req, res, next) => {
    if (pathnameOf(req) !== LOGIN_PATH) {
      next()
      return
    }

    try {
      await routeLogin(req, res, { env: getEnv(), limiter, fetchImpl: globalThis.fetch })
    } catch (error) {
      console.error('[admin-login] Unexpected error while handling /api/login:', error)
      if (!res.headersSent && !res.writableEnded) {
        sendJson(res, 500, { error: 'server_error' })
      } else if (!res.writableEnded) {
        res.end()
      }
    }
  }
}

const createAdminHtmlMiddleware = (htmlPath) => (req, res, next) => {
  const method = String(req.method || 'GET').toUpperCase()
  if ((method !== 'GET' && method !== 'HEAD') || !ADMIN_PATHS.has(pathnameOf(req))) {
    next()
    return
  }

  try {
    const html = readFileSync(htmlPath, 'utf8')
    res.statusCode = 200
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.end(method === 'HEAD' ? undefined : html)
  } catch (error) {
    next(error)
  }
}

/**
 * Vite plugin that serves the admin HTML and the /api/login endpoint in dev
 * and preview servers.
 * @returns {import('vite').Plugin}
 */
export default function adminPlugin() {
  let publicDir = resolve(process.cwd(), 'public')
  let outDir = resolve(process.cwd(), 'dist')
  let mode = 'development'
  let envDir = process.cwd()

  // The empty prefix loads ADMIN_EMAIL, ADMIN_PASSWORD_HASH and
  // GITHUB_CMS_TOKEN (no VITE_ prefix) from .env files and from process.env.
  const getEnv = () => loadEnv(mode, envDir, '')

  return {
    name: 'academic-portfolio-admin',
    apply: 'serve',
    configResolved(config) {
      publicDir = config.publicDir || resolve(config.root, 'public')
      outDir = resolve(config.root, config.build.outDir)
      mode = config.mode
      envDir = config.envDir || config.root
    },
    configureServer(server) {
      server.middlewares.use(createLoginMiddleware(getEnv))
      server.middlewares.use(createAdminHtmlMiddleware(resolve(publicDir, 'admin/index.html')))
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLoginMiddleware(getEnv))
      server.middlewares.use(createAdminHtmlMiddleware(resolve(outDir, 'admin/index.html')))
    },
  }
}
