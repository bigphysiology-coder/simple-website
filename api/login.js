// Vercel Function: POST /api/login
// Verifies the admin email + password for the /admin/ content manager and, only
// on success, returns the repository-scoped GitHub token Sveltia CMS uses.
import { createRateLimiter, routeLogin } from '../lib/admin-auth.js'

// Reused across warm invocations so repeated failures are rate limited per IP.
const limiter = createRateLimiter()

export default function handler(req, res) {
  return routeLogin(req, res, { env: process.env, limiter, fetchImpl: globalThis.fetch })
}
