import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import seoPlugin from './scripts/vite-plugin-seo.mjs'

// Vite's dev server serves public/admin/index.html only at its exact file path,
// while production (Vercel) serves /admin/ via a redirect + directory index and
// `vite preview` serves it as a directory index. Rewrite /admin and /admin/ to
// the CMS HTML so the same URL works under `npm run dev` too.
function adminIndexFallback() {
  let root = process.cwd()

  return {
    name: 'academic-portfolio-admin-index',
    apply: 'serve',
    configResolved(config) {
      root = config.root
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const method = (req.method || 'GET').toUpperCase()
        const pathname = (req.url || '').split('?')[0]

        if (method !== 'GET' || (pathname !== '/admin' && pathname !== '/admin/')) {
          next()
          return
        }

        try {
          const html = readFileSync(resolve(root, 'public/admin/index.html'), 'utf8')
          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store')
          res.setHeader('X-Robots-Tag', 'noindex, nofollow')
          res.end(html)
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoPlugin(), adminIndexFallback()],
})
