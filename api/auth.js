// Vercel Function: /api/auth
// GET  → start GitHub OAuth (sets CSRF cookie, redirects to GitHub)
// POST → refresh a GitHub access token (CORS-restricted)
// OPTIONS → CORS preflight for the refresh request
import { routeAuth } from '../lib/github-oauth.js'

export default function handler(req, res) {
  return routeAuth(req, res, { env: process.env, fetchImpl: globalThis.fetch })
}
