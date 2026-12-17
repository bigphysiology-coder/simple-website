// Vercel Function: /api/callback
// GET → GitHub OAuth redirect target; exchanges the code (server-side) and
//       returns a popup page that passes the result to Sveltia CMS.
import { routeCallback } from '../lib/github-oauth.js'

export default function handler(req, res) {
  return routeCallback(req, res, { env: process.env, fetchImpl: globalThis.fetch })
}
