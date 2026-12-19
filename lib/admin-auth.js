// Email + password authentication for the /admin/ content manager login.
//
// Zero dependencies: password hashes use Node's built-in scrypt, comparisons are
// timing-safe, and failed attempts are rate limited per client IP. The login
// endpoint only ever returns the repository-scoped GitHub token after both the
// emailed password and the configured admin email match, and the token has been
// checked against GitHub.

import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)

export const PASSWORD_HASH_PREFIX = 'scrypt'
export const SCRYPT_PARAMS = Object.freeze({ N: 16384, r: 8, p: 1, keylen: 64 })
export const MIN_PASSWORD_LENGTH = 12
export const MAX_PASSWORD_LENGTH = 256
export const MAX_EMAIL_LENGTH = 254
export const DEFAULT_MAX_ATTEMPTS = 5
export const DEFAULT_WINDOW_MS = 15 * 60 * 1000

const MAX_BODY_BYTES = 4096
const HASH_LIMITS = { maxN: 1 << 20, minN: 1024, minR: 1, maxR: 32, minP: 1, maxP: 16 }

// A syntactically valid hash that no password will ever match. Verifying against
// it when the email is wrong keeps the response time similar to a wrong password
// so timing does not reveal whether the email exists.
const DUMMY_PASSWORD_HASH = `scrypt:16384:8:1:${Buffer.alloc(16).toString('base64url')}:${Buffer.alloc(64).toString('base64url')}`

const isPowerOfTwo = (value) =>
  Number.isInteger(value) && value > 0 && (value & (value - 1)) === 0

const firstHeaderValue = (value) => {
  const text = Array.isArray(value) ? value.join(',') : String(value ?? '')
  return text.split(',')[0].trim()
}

const digest = (value) => createHash('sha256').update(String(value)).digest()

/**
 * Normalize an email address for comparison.
 * @param {unknown} value Raw input.
 * @returns {string} Normalized email.
 */
export const normalizeEmail = (value) => String(value ?? '').trim().toLowerCase()

/**
 * Timing-safe string comparison (hashing hides length differences).
 * @param {unknown} a First value.
 * @param {unknown} b Second value.
 * @returns {boolean} Whether both values are equal.
 */
export const safeEqualText = (a, b) => timingSafeEqual(digest(a), digest(b))

/**
 * Parse a stored password hash of the form `scrypt:N:r:p:salt:hash`.
 * @param {unknown} encoded Stored value.
 * @returns {{ N: number, r: number, p: number, salt: Buffer, hash: Buffer } | null} Parsed hash.
 */
export const parsePasswordHash = (encoded) => {
  if (typeof encoded !== 'string') return null

  const parts = encoded.trim().split(':')
  if (parts.length !== 6 || parts[0] !== PASSWORD_HASH_PREFIX) return null

  const [, nText, rText, pText, saltText, hashText] = parts
  if (!/^\d+$/.test(nText) || !/^\d+$/.test(rText) || !/^\d+$/.test(pText)) return null

  const N = Number(nText)
  const r = Number(rText)
  const p = Number(pText)

  if (!isPowerOfTwo(N) || N < HASH_LIMITS.minN || N > HASH_LIMITS.maxN) return null
  if (r < HASH_LIMITS.minR || r > HASH_LIMITS.maxR) return null
  if (p < HASH_LIMITS.minP || p > HASH_LIMITS.maxP) return null
  if (!/^[A-Za-z0-9_-]+$/.test(saltText) || !/^[A-Za-z0-9_-]+$/.test(hashText)) return null

  const salt = Buffer.from(saltText, 'base64url')
  const hash = Buffer.from(hashText, 'base64url')

  if (salt.length < 16 || salt.length > 64) return null
  if (hash.length < 16 || hash.length > 128) return null
  // Reject non-canonical base64url padding/characters.
  if (salt.toString('base64url') !== saltText || hash.toString('base64url') !== hashText) {
    return null
  }

  return { N, r, p, salt, hash }
}

const deriveKey = (password, { N, r, p, salt, keylen }) =>
  scrypt(password.normalize('NFKC'), salt, keylen, { N, r, p, maxmem: 256 * N * r })

/**
 * Hash a password with scrypt and a fresh random salt.
 * @param {string} password Plain-text password.
 * @param {{ N?: number, r?: number, p?: number, keylen?: number, salt?: Buffer }} [options] Overrides.
 * @returns {Promise<string>} Encoded hash safe for environment variables (no `$` or spaces).
 */
export const hashPassword = async (password, options = {}) => {
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('Password must be a non-empty string')
  }

  const params = { ...SCRYPT_PARAMS, ...options }
  const salt = options.salt ? Buffer.from(options.salt) : randomBytes(16)
  const hash = await deriveKey(password, {
    N: params.N,
    r: params.r,
    p: params.p,
    salt,
    keylen: params.keylen,
  })

  return [
    PASSWORD_HASH_PREFIX,
    params.N,
    params.r,
    params.p,
    salt.toString('base64url'),
    hash.toString('base64url'),
  ].join(':')
}

/**
 * Verify a password against an encoded hash.
 * @param {unknown} password Candidate password.
 * @param {unknown} encoded Encoded hash.
 * @returns {Promise<boolean>} Whether the password matches.
 */
export const verifyPassword = async (password, encoded) => {
  if (
    typeof password !== 'string' ||
    password.length === 0 ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    return false
  }

  const parsed = parsePasswordHash(encoded)
  if (!parsed) return false

  try {
    const derived = await deriveKey(password, {
      N: parsed.N,
      r: parsed.r,
      p: parsed.p,
      salt: parsed.salt,
      keylen: parsed.hash.length,
    })

    return derived.length === parsed.hash.length && timingSafeEqual(derived, parsed.hash)
  } catch {
    return false
  }
}

/**
 * Get the client IP used for rate limiting.
 * @param {object} req Request-like object.
 * @returns {string} IP address or `unknown`.
 */
export const getClientIp = (req) => {
  const headers = req?.headers ?? {}
  const forwarded = firstHeaderValue(headers['x-forwarded-for'])
  if (forwarded) return forwarded

  const realIp = firstHeaderValue(headers['x-real-ip'])
  if (realIp) return realIp

  return req?.socket?.remoteAddress || 'unknown'
}

/**
 * Whether a POST request comes from the same origin that served the admin page.
 * Requests without an `Origin` header (non-browser clients) are allowed through;
 * browsers always send `Origin` on cross-origin POST requests.
 *
 * The expected scheme comes from `X-Forwarded-Proto` (set by Vercel) or from an
 * encrypted socket. If neither is available (plain Node server without proxy
 * headers), either `http` or `https` is accepted for the same host, because the
 * request itself does not reveal which scheme the browser used.
 * @param {object} req Request-like object.
 * @returns {boolean} Whether the origin is acceptable.
 */
export const isAllowedOrigin = (req) => {
  const headers = req?.headers ?? {}
  const origin = firstHeaderValue(headers.origin)
  if (!origin) return true

  const host = firstHeaderValue(headers['x-forwarded-host']) || firstHeaderValue(headers.host)
  if (!host) return false

  const forwardedProto = firstHeaderValue(headers['x-forwarded-proto']).toLowerCase()
  const proto = forwardedProto || (req?.socket?.encrypted ? 'https' : '')

  try {
    const originUrl = new URL(origin)
    if (originUrl.protocol !== 'http:' && originUrl.protocol !== 'https:') return false

    if (proto === 'http' || proto === 'https') {
      return originUrl.origin === new URL(`${proto}://${host}`).origin
    }

    return originUrl.host === new URL(`${originUrl.protocol}//${host}`).host
  } catch {
    return false
  }
}

/**
 * Create an in-memory failed-attempt limiter.
 * Note: Vercel Functions are stateless across cold starts and instances, so this
 * stops sustained guessing against a warm instance but is not a durable lock.
 * @param {{ maxAttempts?: number, windowMs?: number, now?: () => number }} [options] Options.
 * @returns {{ check: Function, recordFailure: Function, reset: Function, clear: Function }} Limiter.
 */
export const createRateLimiter = ({
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
  windowMs = DEFAULT_WINDOW_MS,
  now = () => Date.now(),
} = {}) => {
  /** @type {Map<string, { count: number, resetAt: number }>} */
  const failures = new Map()

  const prune = (time) => {
    if (failures.size < 1000) return
    for (const [key, entry] of failures) {
      if (entry.resetAt <= time) failures.delete(key)
    }
  }

  return {
    check(key) {
      const time = now()
      const entry = failures.get(key)
      if (!entry || entry.resetAt <= time) return { allowed: true, remaining: maxAttempts }
      if (entry.count >= maxAttempts) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - time) / 1000)),
        }
      }
      return { allowed: true, remaining: maxAttempts - entry.count }
    },
    recordFailure(key) {
      const time = now()
      const entry = failures.get(key)
      if (!entry || entry.resetAt <= time) {
        failures.set(key, { count: 1, resetAt: time + windowMs })
      } else {
        entry.count += 1
      }
      prune(time)
    },
    reset(key) {
      failures.delete(key)
    },
    clear() {
      failures.clear()
    },
  }
}

const parseJson = (text) => {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

/**
 * Read a JSON request body (pre-parsed by the platform, or streamed).
 * @param {object} req Request-like object.
 * @param {{ maxBytes?: number }} [options] Options.
 * @returns {Promise<unknown>} Parsed body or `undefined`.
 */
export const readJsonBody = async (req, { maxBytes = MAX_BODY_BYTES } = {}) => {
  const body = req?.body

  if (body !== undefined && body !== null) {
    if (Buffer.isBuffer(body)) {
      if (body.length > maxBytes) return undefined
      return parseJson(body.toString('utf8'))
    }
    if (typeof body === 'string') {
      if (Buffer.byteLength(body) > maxBytes) return undefined
      return parseJson(body)
    }
    if (typeof body === 'object' && !Array.isArray(body)) return body
    return undefined
  }

  if (!req || typeof req.on !== 'function') return undefined
  if (req.readableEnded) return undefined

  const declaredLength = Number(req.headers?.['content-length'])
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) return undefined

  return new Promise((resolve) => {
    const chunks = []
    let size = 0
    let settled = false

    const settle = (value) => {
      if (settled) return
      settled = true
      resolve(value)
    }

    req.on('data', (chunk) => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
      size += buffer.length
      if (size > maxBytes) {
        settle(undefined)
        return
      }
      chunks.push(buffer)
    })
    req.on('end', () => {
      settle(size > 0 ? parseJson(Buffer.concat(chunks).toString('utf8')) : undefined)
    })
    req.on('error', () => settle(undefined))
    req.on('close', () => settle(undefined))
  })
}

const sendJson = (res, statusCode, payload, headers = {}) => {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=UTF-8')
  res.setHeader('Cache-Control', 'no-store, max-age=0')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value)
  res.end(JSON.stringify(payload))
}

/**
 * Check that the server-held GitHub token is still accepted by GitHub.
 * @param {string} token GitHub token.
 * @param {typeof fetch | undefined} fetchImpl Fetch implementation.
 * @returns {Promise<{ ok: boolean, error?: string }>} Result.
 */
export const checkGitHubToken = async (token, fetchImpl = globalThis.fetch) => {
  if (typeof fetchImpl !== 'function') return { ok: false, error: 'token_check_failed' }

  let response

  try {
    response = await fetchImpl('https://api.github.com/user', {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'academic-portfolio-admin-login',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    })
  } catch {
    return { ok: false, error: 'token_check_failed' }
  }

  if (!response) return { ok: false, error: 'token_check_failed' }
  if (response.status === 401 || response.status === 403) {
    return { ok: false, error: 'token_invalid' }
  }
  if (!response.ok) return { ok: false, error: 'token_check_failed' }

  return { ok: true }
}

/**
 * Handle `POST /api/login`: check admin email + password, then return the
 * repository-scoped GitHub token Sveltia CMS uses to read and commit content.
 * @param {object} req Request-like object.
 * @param {object} res Response-like object.
 * @param {{
 *   env?: Record<string, string | undefined>,
 *   limiter?: ReturnType<typeof createRateLimiter>,
 *   fetchImpl?: typeof fetch | null,
 * }} [options] Dependencies.
 * @returns {Promise<void>} Resolves when the response has been sent.
 */
export const routeLogin = async (
  req,
  res,
  { env = process.env, limiter = createRateLimiter(), fetchImpl = globalThis.fetch } = {},
) => {
  const method = String(req?.method || 'GET').toUpperCase()
  if (method !== 'POST') {
    sendJson(res, 405, { error: 'method_not_allowed' }, { Allow: 'POST' })
    return
  }

  if (!isAllowedOrigin(req)) {
    sendJson(res, 403, { error: 'forbidden_origin' })
    return
  }

  const contentType = String(req?.headers?.['content-type'] ?? '')
    .split(';')[0]
    .trim()
    .toLowerCase()
  if (contentType !== 'application/json') {
    sendJson(res, 415, { error: 'unsupported_media_type' })
    return
  }

  const adminEmail = normalizeEmail(env?.ADMIN_EMAIL)
  const adminPasswordHash = String(env?.ADMIN_PASSWORD_HASH ?? '').trim()
  const githubToken = String(env?.GITHUB_CMS_TOKEN ?? '').trim()

  if (!adminEmail || !githubToken || !parsePasswordHash(adminPasswordHash)) {
    sendJson(res, 503, { error: 'not_configured' })
    return
  }

  const clientKey = getClientIp(req)
  const limit = limiter.check(clientKey)
  if (!limit.allowed) {
    sendJson(
      res,
      429,
      { error: 'too_many_attempts' },
      { 'Retry-After': String(limit.retryAfterSeconds) },
    )
    return
  }

  const body = await readJsonBody(req)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    sendJson(res, 400, { error: 'invalid_request' })
    return
  }

  const email = typeof body.email === 'string' ? normalizeEmail(body.email) : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (
    !email ||
    !password ||
    email.length > MAX_EMAIL_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    sendJson(res, 400, { error: 'invalid_request' })
    return
  }

  const emailMatches = safeEqualText(email, adminEmail)
  const passwordMatches = await verifyPassword(
    password,
    emailMatches ? adminPasswordHash : DUMMY_PASSWORD_HASH,
  )

  if (!emailMatches || !passwordMatches) {
    limiter.recordFailure(clientKey)
    sendJson(res, 401, { error: 'invalid_credentials' })
    return
  }

  const tokenCheck = await checkGitHubToken(githubToken, fetchImpl)
  if (!tokenCheck.ok) {
    const status = tokenCheck.error === 'token_invalid' ? 503 : 502
    sendJson(res, status, { error: tokenCheck.error })
    return
  }

  limiter.reset(clientKey)
  sendJson(res, 200, { token: githubToken })
}
