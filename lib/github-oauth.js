/**
 * GitHub OAuth helper for Sveltia CMS, adapted for Vercel Node.js Functions.
 *
 * Flow (OAuth 2.0 Authorization Code, server-side):
 *   1. GET  /api/auth?provider=github&site_id=<host>&scope=public_repo,user
 *      → sets a short-lived HttpOnly CSRF cookie and redirects to GitHub.
 *   2. GET  /api/callback?code=...&state=...
 *      → verifies the state against the cookie, exchanges the code for a token
 *      with the client secret (server-side only), and returns a tiny popup page
 *      that hands the result to Sveltia CMS via postMessage.
 *   3. POST /api/auth   (token refresh)
 *      OPTIONS /api/auth (CORS preflight)
 *      → Sveltia derives the refresh URL from the auth URL, so refreshes land
 *        on the same /api/auth endpoint. Requests are only answered for allowed
 *        origins.
 *
 * The protocol mirrors https://github.com/sveltia/sveltia-cms-auth so the CMS
 * accepts the popup messages without changes.
 *
 * Environment variables (server-only — never expose the secret with VITE_):
 *   GITHUB_CLIENT_ID             GitHub OAuth App client ID
 *   GITHUB_CLIENT_SECRET         GitHub OAuth App client secret
 *   ALLOWED_DOMAINS              Optional comma-separated hostnames/patterns
 *                                that may use the OAuth endpoints; `*` wildcard
 *                                is supported (e.g. `example.com,*.vercel.app`).
 *   GITHUB_ALLOW_WORKFLOW_SCOPE  Set to "true" to allow the `workflow` scope.
 *   GITHUB_HOSTNAME              Optional GitHub host for testing/enterprise.
 */

export const PROVIDER = 'github'

/** Matches the CSRF cookie inside a `Cookie` request header. */
export const CSRF_COOKIE_PATTERN = new RegExp(`\\bcsrf-token=${PROVIDER}_([0-9a-f]{32})\\b`)

const CSRF_COOKIE_PATH = '/api'
const CSRF_COOKIE_MAX_AGE = 600
const DEFAULT_GITHUB_HOSTNAME = 'github.com'

/**
 * OAuth scopes: the scope requested when the client does not ask for one, and
 * the scopes a client may ask for. Anything unrecognized falls back to the
 * default rather than being taken on trust.
 */
const GITHUB_SCOPES = {
  default: 'repo,user',
  allowed: ['repo', 'public_repo', 'user', 'read:user', 'user:email'],
}

/** Error codes Sveltia CMS can localize, with English fallbacks. */
export const ERROR_MESSAGES = {
  UNSUPPORTED_BACKEND: 'Your Git backend is not supported by the authenticator.',
  UNSUPPORTED_DOMAIN: 'Your domain is not allowed to use the authenticator.',
  MISCONFIGURED_CLIENT: 'GitHub OAuth client ID or secret is not configured.',
  AUTH_CODE_REQUEST_FAILED: 'Failed to receive an authorization code. Please try again later.',
  CSRF_DETECTED: 'Potential CSRF attack detected. Authentication flow aborted.',
  TOKEN_REQUEST_FAILED: 'Failed to request an access token. Please try again later.',
  MALFORMED_RESPONSE: 'Server responded with malformed data. Please try again later.',
}

const POPUP_CONTENT_SECURITY_POLICY =
  "default-src 'none'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"

// ---------------------------------------------------------------------------
// Pure helpers (exported for tests)
// ---------------------------------------------------------------------------

/**
 * Work out the OAuth scope to request from GitHub.
 * @param {string | null | undefined} requested Scope query parameter.
 * @param {Record<string, string | undefined>} env Environment variables.
 * @returns {string} Scope string.
 */
export const getScope = (requested, env = {}) => {
  const { default: fallback, allowed } = GITHUB_SCOPES
  let scopes = String(requested ?? '')
    .split(/[\s,]+/)
    .filter(Boolean)
  const allowWorkflow = env.GITHUB_ALLOW_WORKFLOW_SCOPE === 'true'

  // The `workflow` scope lets a token edit GitHub Actions workflows, so it
  // needs explicit operator consent. Drop it instead of falling back to the
  // default, which could be wider than what was requested.
  if (!allowWorkflow && scopes.includes('workflow')) {
    console.warn(
      '[cms-oauth] Ignoring the "workflow" scope. Set GITHUB_ALLOW_WORKFLOW_SCOPE=true to allow it.',
    )
    scopes = scopes.filter((scope) => scope !== 'workflow')
  }

  if (!scopes.length) {
    return fallback
  }

  if (scopes.every((scope) => allowed.includes(scope) || (allowWorkflow && scope === 'workflow'))) {
    return scopes.join(',')
  }

  console.warn(`[cms-oauth] Ignoring unsupported "${requested}" scope; requesting "${fallback}".`)
  return fallback
}

/**
 * Escape a string for literal use in a regular expression.
 * @param {string} str Input string.
 * @returns {string} Escaped string.
 */
export const escapeRegExp = (str) =>
  String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Convert ALLOWED_DOMAINS into anchored regular-expression sources.
 * @param {string | undefined} allowedDomains Comma-separated hostnames, `*` wildcard allowed.
 * @returns {string[]} Regular-expression sources.
 */
export const getDomainPatterns = (allowedDomains) =>
  String(allowedDomains ?? '')
    .split(',')
    .map((str) => str.trim())
    .filter(Boolean)
    // Escape the input first, then turn each wildcard into a regex wildcard
    .map((str) => `^${escapeRegExp(str).replaceAll('\\*', '.+')}$`)

/**
 * Test a hostname against patterns from {@link getDomainPatterns}.
 * @param {string} hostname Hostname to test.
 * @param {string[]} patterns Pattern sources.
 * @returns {boolean} Result.
 */
export const isAllowedHostname = (hostname, patterns) =>
  patterns.some((pattern) => new RegExp(pattern).test(hostname))

/**
 * Serialize a value so it can be embedded safely inside an inline <script>.
 * `<` is escaped so `</script>` and `<!--` cannot terminate the script block.
 * @param {unknown} value Value to serialize.
 * @returns {string} JavaScript literal.
 */
export const serialize = (value) =>
  JSON.stringify(value ?? null)
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029')

/**
 * Build the popup page that reports an OAuth result or error to the opener.
 * The page runs a handshake with Sveltia CMS and only delivers a token when
 * the opener origin matches ALLOWED_DOMAINS (or ALLOWED_DOMAINS is unset).
 * @param {object} args Result values.
 * @param {string} [args.provider] Backend name echoed to the CMS.
 * @param {string} [args.token] Access token.
 * @param {string} [args.refreshToken] Refresh token, when GitHub issued one.
 * @param {string} [args.error] Error message.
 * @param {string} [args.errorCode] Error code Sveltia can localize.
 * @param {Record<string, string | undefined>} [args.env] Environment variables.
 * @returns {string} HTML document.
 */
export const buildPopupHtml = ({
  provider = PROVIDER,
  token,
  refreshToken,
  error,
  errorCode,
  env = {},
} = {}) => {
  const state = error ? 'error' : 'success'
  const content = error ? { provider, error, errorCode } : { provider, token, refreshToken }
  const handshake = `authorizing:${provider}`
  const message = `authorization:${provider}:${state}:${JSON.stringify(content)}`
  const trustedPatterns = serialize(getDomainPatterns(env.ALLOWED_DOMAINS))
  const hasToken = serialize(Boolean(token))

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Signing in…</title>
</head>
<body>
<script>
(() => {
  const trustedPatterns = ${trustedPatterns};
  const hasToken = ${hasToken};
  const handshake = ${serialize(handshake)};
  const message = ${serialize(message)};

  const isTrusted = (origin) => {
    try {
      const { hostname } = new URL(origin);
      return trustedPatterns.some((pattern) => new RegExp(pattern).test(hostname));
    } catch {
      return false;
    }
  };

  window.addEventListener('message', ({ data, origin }) => {
    if (data !== handshake) {
      return;
    }

    // Errors carry no secret and are always passed through so the sign-in
    // screen stays informative. Tokens only go to a trusted opener origin.
    if (hasToken && trustedPatterns.length && !isTrusted(origin)) {
      return;
    }

    window.opener?.postMessage(message, origin);
  });

  window.opener?.postMessage(handshake, '*');
})();
</script>
</body>
</html>
`
}

/**
 * Decide whether an origin may call the refresh endpoint / receive CORS headers.
 * @param {string | undefined} origin Request Origin header.
 * @param {Record<string, string | undefined>} [env] Environment variables.
 * @returns {Record<string, string> | undefined} CORS headers, or undefined if disallowed.
 */
export const getCorsHeaders = (origin, env = {}) => {
  if (!origin) {
    return undefined
  }

  let hostname = ''

  try {
    ;({ hostname } = new URL(origin))
  } catch {
    // Opaque origins (`null`) and malformed values leave hostname empty
    return undefined
  }

  const domainPatterns = getDomainPatterns(env.ALLOWED_DOMAINS)

  if (!hostname || (domainPatterns.length && !isAllowedHostname(hostname, domainPatterns))) {
    return undefined
  }

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Accept, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

// ---------------------------------------------------------------------------
// Node request/response helpers
// ---------------------------------------------------------------------------

const isClientConfigured = (env = {}) =>
  Boolean(env.GITHUB_CLIENT_ID) && Boolean(env.GITHUB_CLIENT_SECRET)

const getGithubHostname = (env = {}) => env.GITHUB_HOSTNAME || DEFAULT_GITHUB_HOSTNAME

const headerValue = (req, name) => {
  const value = req?.headers?.[name]
  if (Array.isArray(value)) {
    return value[0] ?? ''
  }
  return value === undefined || value === null ? '' : String(value)
}

const getRequestUrl = (req) => new URL(req?.url || '/', 'http://localhost')

const isSecureRequest = (req) => {
  const forwardedProto = headerValue(req, 'x-forwarded-proto').split(',')[0].trim().toLowerCase()
  if (forwardedProto) {
    return forwardedProto === 'https'
  }
  return Boolean(req?.socket?.encrypted)
}

const buildCsrfCookie = (csrfToken, secure) =>
  `csrf-token=${PROVIDER}_${csrfToken}; HttpOnly; Path=${CSRF_COOKIE_PATH}; ` +
  `Max-Age=${CSRF_COOKIE_MAX_AGE}; SameSite=Lax${secure ? '; Secure' : ''}`

const buildClearedCsrfCookie = (secure) =>
  `csrf-token=deleted; HttpOnly; Path=${CSRF_COOKIE_PATH}; Max-Age=0; ` +
  `SameSite=Lax${secure ? '; Secure' : ''}`

const send = (res, statusCode, body, headers = {}) => {
  res.statusCode = statusCode
  Object.entries(headers).forEach(([name, value]) => {
    if (value !== undefined) {
      res.setHeader(name, value)
    }
  })
  res.end(body ?? undefined)
  return res
}

const htmlHeaders = (req, extra = {}) => ({
  'Content-Type': 'text/html; charset=UTF-8',
  'Cache-Control': 'no-store, max-age=0',
  Pragma: 'no-cache',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': POPUP_CONTENT_SECURITY_POLICY,
  'Set-Cookie': buildClearedCsrfCookie(isSecureRequest(req)),
  ...extra,
})

const jsonHeaders = (extra = {}) => ({
  'Content-Type': 'application/json; charset=UTF-8',
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
  ...extra,
})

const sendJson = (res, statusCode, body, extraHeaders = {}) =>
  send(res, statusCode, JSON.stringify(body), jsonHeaders(extraHeaders))

const sendPopup = (req, res, payload) =>
  send(res, 200, buildPopupHtml(payload), htmlHeaders(req))

const sendPopupError = (req, res, errorCode, env, provider) =>
  sendPopup(req, res, {
    env,
    provider,
    error: ERROR_MESSAGES[errorCode] || 'Authentication error.',
    errorCode,
  })

/**
 * Exchange an authorization code or refresh token with GitHub.
 * @param {Record<string, string>} params Grant parameters.
 * @param {Record<string, string | undefined>} env Environment variables.
 * @param {typeof fetch} fetchImpl Fetch implementation.
 * @returns {Promise<Response | undefined>} GitHub response, or undefined on network failure.
 */
const requestToken = async (params, env, fetchImpl) => {
  if (typeof fetchImpl !== 'function') {
    return undefined
  }

  try {
    return await fetchImpl(`https://${getGithubHostname(env)}/login/oauth/access_token`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...params,
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
      }),
    })
  } catch {
    return undefined
  }
}

/**
 * Read a JSON request body from Vercel's parsed `req.body` or the raw stream.
 * @param {any} req Request.
 * @returns {Promise<Record<string, any> | undefined>} Parsed object, if valid.
 */
const readJsonBody = async (req) => {
  let raw = req?.body

  if (raw === undefined && typeof req?.on === 'function') {
    raw = await new Promise((resolve) => {
      const chunks = []
      let settled = false
      const finish = (value) => {
        if (!settled) {
          settled = true
          resolve(value)
        }
      }
      req.on('data', (chunk) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
      })
      req.on('end', () => finish(Buffer.concat(chunks).toString('utf8')))
      req.on('error', () => finish(undefined))
    })
  }

  if (raw && typeof raw === 'object' && !Buffer.isBuffer(raw)) {
    return raw
  }

  if (typeof raw === 'string' || Buffer.isBuffer(raw)) {
    try {
      const parsed = JSON.parse(String(raw))
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : undefined
    } catch {
      return undefined
    }
  }

  return undefined
}

// ---------------------------------------------------------------------------
// Route handlers
// ---------------------------------------------------------------------------

/**
 * GET /api/auth — validate the request, set the CSRF cookie, redirect to GitHub.
 * @param {any} req Request.
 * @param {any} res Response.
 * @param {{ env?: Record<string, string | undefined> }} [options] Options.
 */
export const handleAuth = (req, res, { env = process.env } = {}) => {
  const url = getRequestUrl(req)
  const provider = url.searchParams.get('provider') ?? undefined
  const domain = url.searchParams.get('site_id') ?? ''
  const requestedScope = url.searchParams.get('scope') ?? undefined

  if (provider !== PROVIDER) {
    // Echo a safe backend name so Sveltia accepts the error message
    const echoed = /^[a-z-]+$/.test(provider ?? '') ? provider : 'unknown'
    return sendPopupError(req, res, 'UNSUPPORTED_BACKEND', env, echoed)
  }

  const domainPatterns = getDomainPatterns(env.ALLOWED_DOMAINS)

  if (domainPatterns.length && !isAllowedHostname(domain, domainPatterns)) {
    return sendPopupError(req, res, 'UNSUPPORTED_DOMAIN', env)
  }

  if (!isClientConfigured(env)) {
    return sendPopupError(req, res, 'MISCONFIGURED_CLIENT', env)
  }

  const scope = getScope(requestedScope, env)
  const csrfToken = globalThis.crypto.randomUUID().replaceAll('-', '')
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    scope,
    state: csrfToken,
  })
  const authUrl = `https://${getGithubHostname(env)}/login/oauth/authorize?${params.toString()}`

  return send(res, 302, '', {
    Location: authUrl,
    'Set-Cookie': buildCsrfCookie(csrfToken, isSecureRequest(req)),
    'Cache-Control': 'no-store, max-age=0',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
  })
}

/**
 * GET /api/callback — verify state, exchange the code, message the opener.
 * @param {any} req Request.
 * @param {any} res Response.
 * @param {{ env?: Record<string, string | undefined>, fetchImpl?: typeof fetch }} [options] Options.
 */
export const handleCallback = async (
  req,
  res,
  { env = process.env, fetchImpl = globalThis.fetch } = {},
) => {
  const url = getRequestUrl(req)
  const code = url.searchParams.get('code') ?? ''
  const state = url.searchParams.get('state') ?? ''
  const [, csrfToken] = headerValue(req, 'cookie').match(CSRF_COOKIE_PATTERN) ?? []

  if (!code || !state) {
    return sendPopupError(req, res, 'AUTH_CODE_REQUEST_FAILED', env)
  }

  if (!csrfToken || state !== csrfToken) {
    return sendPopupError(req, res, 'CSRF_DETECTED', env)
  }

  if (!isClientConfigured(env)) {
    return sendPopupError(req, res, 'MISCONFIGURED_CLIENT', env)
  }

  const response = await requestToken({ code }, env, fetchImpl)

  if (!response) {
    return sendPopupError(req, res, 'TOKEN_REQUEST_FAILED', env)
  }

  let result

  try {
    result = await response.json()
  } catch {
    result = undefined
  }

  const token = result?.access_token
  const refreshToken = result?.refresh_token
  const error = result?.error

  if (!token && !error) {
    return sendPopupError(req, res, 'MALFORMED_RESPONSE', env)
  }

  return sendPopup(req, res, { env, token, refreshToken, error })
}

/**
 * OPTIONS /api/auth — CORS preflight for the token refresh request.
 * @param {any} req Request.
 * @param {any} res Response.
 * @param {{ env?: Record<string, string | undefined> }} [options] Options.
 */
export const handlePreflight = (req, res, { env = process.env } = {}) => {
  const corsHeaders = getCorsHeaders(headerValue(req, 'origin'), env)

  return send(res, 204, null, {
    ...(corsHeaders ?? {}),
    'Cache-Control': 'no-store, max-age=0',
  })
}

/**
 * POST /api/auth — refresh an expired GitHub access token.
 * @param {any} req Request.
 * @param {any} res Response.
 * @param {{ env?: Record<string, string | undefined>, fetchImpl?: typeof fetch }} [options] Options.
 */
export const handleRefresh = async (
  req,
  res,
  { env = process.env, fetchImpl = globalThis.fetch } = {},
) => {
  const corsHeaders = getCorsHeaders(headerValue(req, 'origin'), env)

  if (!corsHeaders) {
    return sendJson(res, 403, { error: 'unsupported_domain' })
  }

  const params = await readJsonBody(req)
  const refreshToken = params?.refresh_token

  if (
    params?.grant_type !== 'refresh_token' ||
    typeof refreshToken !== 'string' ||
    !refreshToken
  ) {
    return sendJson(res, 400, { error: 'invalid_request' }, corsHeaders)
  }

  if (!isClientConfigured(env)) {
    return sendJson(res, 500, { error: 'misconfigured_client' }, corsHeaders)
  }

  const response = await requestToken(
    { grant_type: 'refresh_token', refresh_token: refreshToken },
    env,
    fetchImpl,
  )

  let result

  try {
    result = await response?.json()
  } catch {
    result = undefined
  }

  if (!response || !result || typeof result !== 'object' || Array.isArray(result)) {
    return sendJson(res, 502, { error: 'token_request_failed' }, corsHeaders)
  }

  // GitHub reports invalid or expired refresh tokens with an `error` property,
  // which Sveltia handles, so the result is passed through as-is.
  const status =
    Number.isInteger(response.status) && response.status >= 200 && response.status <= 599
      ? response.status
      : 200

  return sendJson(res, status, result, corsHeaders)
}

/**
 * Router for /api/auth: GET starts OAuth, POST refreshes a token, OPTIONS is CORS.
 * @param {any} req Request.
 * @param {any} res Response.
 * @param {{ env?: Record<string, string | undefined>, fetchImpl?: typeof fetch }} [options] Options.
 */
export const routeAuth = (req, res, options = {}) => {
  const method = String(req?.method || 'GET').toUpperCase()

  if (method === 'GET') {
    return handleAuth(req, res, options)
  }

  if (method === 'OPTIONS') {
    return handlePreflight(req, res, options)
  }

  if (method === 'POST') {
    return handleRefresh(req, res, options)
  }

  return sendJson(res, 405, { error: 'method_not_allowed' }, { Allow: 'GET, POST, OPTIONS' })
}

/**
 * Router for /api/callback: GET only.
 * @param {any} req Request.
 * @param {any} res Response.
 * @param {{ env?: Record<string, string | undefined>, fetchImpl?: typeof fetch }} [options] Options.
 */
export const routeCallback = (req, res, options = {}) => {
  const method = String(req?.method || 'GET').toUpperCase()

  if (method !== 'GET') {
    return sendJson(res, 405, { error: 'method_not_allowed' }, { Allow: 'GET' })
  }

  return handleCallback(req, res, options)
}
