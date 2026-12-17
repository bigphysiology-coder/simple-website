// Zero-dependency tests for the Sveltia CMS GitHub OAuth Vercel Functions.
// Run with: npm run test:cms
import assert from 'node:assert/strict'

import {
  CSRF_COOKIE_PATTERN,
  ERROR_MESSAGES,
  buildPopupHtml,
  escapeRegExp,
  getCorsHeaders,
  getDomainPatterns,
  getScope,
  isAllowedHostname,
  routeAuth,
  routeCallback,
  serialize,
} from '../lib/github-oauth.js'
import authHandler from '../api/auth.js'
import callbackHandler from '../api/callback.js'

const CLIENT_ENV = {
  GITHUB_CLIENT_ID: 'client-id-123',
  GITHUB_CLIENT_SECRET: 'client-secret-456',
}

const STATE = '0123456789abcdef0123456789abcdef'

const createRes = () => {
  const res = {
    statusCode: 0,
    headers: {},
    body: undefined,
    setHeader(name, value) {
      res.headers[String(name).toLowerCase()] = value
    },
    end(body) {
      res.body = body === undefined || body === null ? undefined : String(body)
    },
  }
  return res
}

const createReq = ({ method = 'GET', url = '/', headers = {}, body, socket } = {}) => {
  const normalized = {}
  for (const [name, value] of Object.entries(headers)) {
    normalized[name.toLowerCase()] = value
  }
  return { method, url, headers: normalized, body, socket }
}

const fakeFetch = (result, calls = []) => async (url, init) => {
  calls.push({ url, init, body: init?.body ? JSON.parse(init.body) : undefined })
  if (result instanceof Error) throw result
  if (typeof result === 'function') return result()
  return result
}

const jsonResponse = (payload, status = 200) => ({
  status,
  json: async () => payload,
})

const callbackReq = (query, cookie = `csrf-token=github_${STATE}`) =>
  createReq({
    method: 'GET',
    url: `/api/callback?${query}`,
    headers: cookie ? { cookie } : {},
  })

const tests = []
const test = (name, fn) => tests.push({ name, fn })

const withMutedWarn = async (fn) => {
  const original = console.warn
  const messages = []
  console.warn = (...args) => messages.push(args.join(' '))
  try {
    return await fn(messages)
  } finally {
    console.warn = original
  }
}

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

test('escapeRegExp escapes regex metacharacters', () => {
  assert.equal(escapeRegExp('a.b*c+d?'), 'a\\.b\\*c\\+d\\?')
})

test('getDomainPatterns splits, trims and converts wildcards', () => {
  assert.deepEqual(getDomainPatterns(' example.com , *.vercel.app ,,'), [
    '^example\\.com$',
    '^.+\\.vercel\\.app$',
  ])
  assert.deepEqual(getDomainPatterns(undefined), [])
  assert.deepEqual(getDomainPatterns('  '), [])
})

test('isAllowedHostname honors exact and wildcard patterns', () => {
  const patterns = getDomainPatterns('example.com,*.vercel.app')
  assert.equal(isAllowedHostname('example.com', patterns), true)
  assert.equal(isAllowedHostname('exampleXcom', patterns), false)
  assert.equal(isAllowedHostname('sub.example.com', patterns), false)
  assert.equal(isAllowedHostname('demo.vercel.app', patterns), true)
  assert.equal(isAllowedHostname('a.b.vercel.app', patterns), true)
  assert.equal(isAllowedHostname('vercel.app', patterns), false)
  assert.equal(isAllowedHostname('evil-vercel.app', patterns), false)
})

test('CSRF cookie pattern extracts the 32-hex state token', () => {
  const match = `other=1; csrf-token=github_${STATE}; theme=dark`.match(CSRF_COOKIE_PATTERN)
  assert.ok(match)
  assert.equal(match[1], STATE)
  assert.equal(`csrf-token=github_${STATE.toUpperCase()}`.match(CSRF_COOKIE_PATTERN), null)
  assert.equal(`csrf-token=gitlab_${STATE}`.match(CSRF_COOKIE_PATTERN), null)
  assert.equal('csrf-token=github_short'.match(CSRF_COOKIE_PATTERN), null)
})

test('serialize escapes script-breaking characters', () => {
  const lineSeparator = String.fromCharCode(0x2028)
  const paragraphSeparator = String.fromCharCode(0x2029)
  const out = serialize({ v: `</script><!-- ${lineSeparator}${paragraphSeparator}` })
  assert.equal(out.includes('</script>'), false)
  assert.equal(out.includes('<!--'), false)
  assert.equal(out.includes(lineSeparator), false)
  assert.equal(out.includes(paragraphSeparator), false)
  assert.ok(out.includes('\\u003c/script>'))
  assert.equal(serialize(undefined), 'null')
})

test('getScope applies defaults, allow-list, and workflow gating', async () => {
  assert.equal(getScope(undefined, {}), 'repo,user')
  assert.equal(getScope('', {}), 'repo,user')
  assert.equal(getScope('public_repo,user', {}), 'public_repo,user')
  assert.equal(
    getScope('public_repo user read:user user:email', {}),
    'public_repo,user,read:user,user:email',
  )

  await withMutedWarn(async (warnings) => {
    assert.equal(getScope('delete_repo', {}), 'repo,user')
    assert.equal(warnings.length, 1)
    assert.match(warnings[0], /Ignoring unsupported/)
  })

  // workflow is dropped unless explicitly enabled; remaining scopes survive
  await withMutedWarn(async (warnings) => {
    assert.equal(getScope('public_repo,workflow', {}), 'public_repo')
    assert.equal(getScope('workflow', {}), 'repo,user')
    assert.equal(warnings.length, 2)
  })

  assert.equal(
    getScope('public_repo,workflow', { GITHUB_ALLOW_WORKFLOW_SCOPE: 'true' }),
    'public_repo,workflow',
  )
  assert.equal(getScope('workflow', { GITHUB_ALLOW_WORKFLOW_SCOPE: 'true' }), 'workflow')
})

test('getCorsHeaders only allows trusted, parseable origins', () => {
  assert.equal(getCorsHeaders(undefined, {}), undefined)
  assert.equal(getCorsHeaders('null', {}), undefined)
  assert.equal(getCorsHeaders('not a url', {}), undefined)

  const open = getCorsHeaders('http://localhost:5173', {})
  assert.equal(open['Access-Control-Allow-Origin'], 'http://localhost:5173')
  assert.equal(open['Access-Control-Allow-Credentials'], 'true')
  assert.equal(open.Vary, 'Origin')

  const restrictedEnv = { ALLOWED_DOMAINS: 'example.com,*.vercel.app' }
  assert.equal(getCorsHeaders('https://evil.test', restrictedEnv), undefined)
  assert.equal(getCorsHeaders('https://app.example.com', restrictedEnv), undefined)
  assert.equal(
    getCorsHeaders('https://example.com', restrictedEnv)['Access-Control-Allow-Origin'],
    'https://example.com',
  )
  assert.equal(
    getCorsHeaders('https://demo-123.vercel.app', restrictedEnv)['Access-Control-Allow-Origin'],
    'https://demo-123.vercel.app',
  )
})

test('buildPopupHtml emits a success handshake with escaped token', () => {
  const html = buildPopupHtml({
    token: 'tok_</script><!--',
    refreshToken: 'refresh_1',
    env: { ALLOWED_DOMAINS: 'example.com,*.vercel.app' },
  })
  assert.ok(html.startsWith('<!doctype html>'))
  assert.ok(html.includes('authorizing:github'))
  assert.ok(html.includes('authorization:github:success:'))
  assert.ok(html.includes('refresh_1'))
  assert.equal(html.includes('tok_</script>'), false)
  assert.equal(html.includes('<!--'), false)
  assert.ok(html.includes('tok_\\u003c/script>'))
  assert.equal(html.split('</script>').length - 1, 1)
  assert.ok(html.includes('["^example\\\\.com$","^.+\\\\.vercel\\\\.app$"]'))
  assert.equal(html.includes('${'), false)
})

test('buildPopupHtml emits error handshake with code', () => {
  const html = buildPopupHtml({
    error: ERROR_MESSAGES.CSRF_DETECTED,
    errorCode: 'CSRF_DETECTED',
    provider: 'gitlab',
    env: {},
  })
  assert.ok(html.includes('authorizing:gitlab'))
  assert.ok(html.includes('authorization:gitlab:error:'))
  assert.ok(html.includes('CSRF_DETECTED'))
  assert.ok(html.includes('const trustedPatterns = [];'))
  assert.ok(html.includes('const hasToken = false;'))
})

// ---------------------------------------------------------------------------
// GET /api/auth — start OAuth
// ---------------------------------------------------------------------------

test('GET /api/auth redirects to GitHub with CSRF cookie and requested scope', async () => {
  const req = createReq({
    url: '/api/auth?provider=github&site_id=localhost&scope=public_repo%2Cuser',
  })
  const res = createRes()
  await routeAuth(req, res, { env: CLIENT_ENV })

  assert.equal(res.statusCode, 302)
  assert.equal(res.headers['cache-control'], 'no-store, max-age=0')
  const location = new URL(res.headers.location)
  assert.equal(location.origin, 'https://github.com')
  assert.equal(location.pathname, '/login/oauth/authorize')
  assert.equal(location.searchParams.get('client_id'), 'client-id-123')
  assert.equal(location.searchParams.get('scope'), 'public_repo,user')
  const state = location.searchParams.get('state')
  assert.match(state, /^[0-9a-f]{32}$/)
  assert.equal(
    res.headers['set-cookie'],
    `csrf-token=github_${state}; HttpOnly; Path=/api; Max-Age=600; SameSite=Lax`,
  )
})

test('GET /api/auth marks the CSRF cookie Secure behind HTTPS and honors GITHUB_HOSTNAME', async () => {
  const req = createReq({
    url: '/api/auth?provider=github&site_id=portfolio.example.com&scope=public_repo,user',
    headers: { 'x-forwarded-proto': 'https, http' },
  })
  const res = createRes()
  await routeAuth(req, res, {
    env: { ...CLIENT_ENV, GITHUB_HOSTNAME: 'ghe.example.com' },
  })
  assert.equal(res.statusCode, 302)
  assert.equal(new URL(res.headers.location).origin, 'https://ghe.example.com')
  assert.match(res.headers['set-cookie'], /; Secure$/)
})

test('GET /api/auth supports TLS sockets without a proxy header', async () => {
  const req = createReq({
    url: '/api/auth?provider=github&site_id=localhost',
    socket: { encrypted: true },
  })
  const res = createRes()
  await routeAuth(req, res, { env: CLIENT_ENV })
  assert.match(res.headers['set-cookie'], /; Secure$/)
})

test('GET /api/auth enforces ALLOWED_DOMAINS and falls back on unknown scope', async () => {
  const env = { ...CLIENT_ENV, ALLOWED_DOMAINS: 'example.com,*.vercel.app' }

  const blockedRes = createRes()
  await routeAuth(
    createReq({ url: '/api/auth?provider=github&site_id=evil.test' }),
    blockedRes,
    { env },
  )
  assert.equal(blockedRes.statusCode, 200)
  assert.match(blockedRes.headers['content-type'], /^text\/html/)
  assert.ok(blockedRes.body.includes('authorization:github:error:'))
  assert.ok(blockedRes.body.includes('UNSUPPORTED_DOMAIN'))
  assert.match(blockedRes.headers['set-cookie'], /^csrf-token=deleted; .*Max-Age=0;/)

  await withMutedWarn(async () => {
    const allowedRes = createRes()
    await routeAuth(
      createReq({
        url: '/api/auth?provider=github&site_id=preview-1.vercel.app&scope=delete_repo',
      }),
      allowedRes,
      { env },
    )
    assert.equal(allowedRes.statusCode, 302)
    const location = new URL(allowedRes.headers.location)
    assert.equal(location.searchParams.get('scope'), 'repo,user')
    assert.match(allowedRes.headers['set-cookie'], /^csrf-token=github_[0-9a-f]{32};/)
  })
})

test('GET /api/auth rejects unsupported backends and misconfigured clients', async () => {
  const gitlabRes = createRes()
  await routeAuth(
    createReq({ url: '/api/auth?provider=gitlab&site_id=localhost' }),
    gitlabRes,
    { env: CLIENT_ENV },
  )
  assert.equal(gitlabRes.statusCode, 200)
  assert.ok(gitlabRes.body.includes('authorizing:gitlab'))
  assert.ok(gitlabRes.body.includes('UNSUPPORTED_BACKEND'))
  assert.ok(gitlabRes.headers['set-cookie'].includes('Max-Age=0'))

  const missingProviderRes = createRes()
  await routeAuth(createReq({ url: '/api/auth' }), missingProviderRes, { env: CLIENT_ENV })
  assert.ok(missingProviderRes.body.includes('authorizing:unknown'))
  assert.ok(missingProviderRes.body.includes('UNSUPPORTED_BACKEND'))

  const noClientRes = createRes()
  await routeAuth(
    createReq({ url: '/api/auth?provider=github&site_id=localhost' }),
    noClientRes,
    { env: {} },
  )
  assert.equal(noClientRes.statusCode, 200)
  assert.ok(noClientRes.body.includes('MISCONFIGURED_CLIENT'))
  assert.match(noClientRes.headers['set-cookie'], /Max-Age=0/)

  const partialRes = createRes()
  await routeAuth(
    createReq({ url: '/api/auth?provider=github&site_id=localhost' }),
    partialRes,
    { env: { GITHUB_CLIENT_ID: 'only-id' } },
  )
  assert.ok(partialRes.body.includes('MISCONFIGURED_CLIENT'))
})

// ---------------------------------------------------------------------------
// GET /api/callback — finish OAuth
// ---------------------------------------------------------------------------

test('GET /api/callback exchanges the code and returns a success popup', async () => {
  const calls = []
  const res = createRes()
  await routeCallback(callbackReq(`code=auth-code-1&state=${STATE}`), res, {
    env: CLIENT_ENV,
    fetchImpl: fakeFetch(
      jsonResponse({
        access_token: 'gho_token',
        token_type: 'bearer',
        refresh_token: 'ghr_refresh',
      }),
      calls,
    ),
  })

  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://github.com/login/oauth/access_token')
  assert.equal(calls[0].init.method, 'POST')
  assert.equal(calls[0].init.headers.Accept, 'application/json')
  assert.deepEqual(calls[0].body, {
    code: 'auth-code-1',
    client_id: 'client-id-123',
    client_secret: 'client-secret-456',
  })

  assert.equal(res.statusCode, 200)
  assert.match(res.headers['content-type'], /^text\/html/)
  assert.equal(res.headers['cache-control'], 'no-store, max-age=0')
  assert.equal(res.headers['referrer-policy'], 'no-referrer')
  assert.equal(res.headers['x-content-type-options'], 'nosniff')
  assert.ok(res.headers['content-security-policy'].includes("default-src 'none'"))
  assert.equal(
    res.headers['set-cookie'],
    'csrf-token=deleted; HttpOnly; Path=/api; Max-Age=0; SameSite=Lax',
  )
  assert.ok(res.body.includes('authorization:github:success:'))
  assert.ok(res.body.includes('gho_token'))
  assert.ok(res.body.includes('ghr_refresh'))
})

test('GET /api/callback relays GitHub token errors to the popup', async () => {
  const res = createRes()
  await routeCallback(callbackReq(`code=expired&state=${STATE}`), res, {
    env: CLIENT_ENV,
    fetchImpl: fakeFetch(
      jsonResponse({
        error: 'bad_verification_code',
        error_description: 'The code passed is incorrect or expired.',
      }),
    ),
  })
  assert.equal(res.statusCode, 200)
  assert.ok(res.body.includes('authorization:github:error:'))
  assert.ok(res.body.includes('bad_verification_code'))
  assert.equal(res.body.includes('gho_'), false)
})

test('GET /api/callback rejects missing params, CSRF mismatches and unconfigured clients', async () => {
  const calls = []
  const fetchSpy = fakeFetch(jsonResponse({ access_token: 'should_not_be_used' }), calls)

  const missingCodeRes = createRes()
  await routeCallback(callbackReq(`state=${STATE}`), missingCodeRes, {
    env: CLIENT_ENV,
    fetchImpl: fetchSpy,
  })
  assert.ok(missingCodeRes.body.includes('AUTH_CODE_REQUEST_FAILED'))

  const missingStateRes = createRes()
  await routeCallback(callbackReq('code=abc'), missingStateRes, {
    env: CLIENT_ENV,
    fetchImpl: fetchSpy,
  })
  assert.ok(missingStateRes.body.includes('AUTH_CODE_REQUEST_FAILED'))

  const mismatchRes = createRes()
  await routeCallback(
    callbackReq('code=abc&state=ffffffffffffffffffffffffffffffff'),
    mismatchRes,
    { env: CLIENT_ENV, fetchImpl: fetchSpy },
  )
  assert.ok(mismatchRes.body.includes('CSRF_DETECTED'))

  const noCookieRes = createRes()
  await routeCallback(callbackReq(`code=abc&state=${STATE}`, ''), noCookieRes, {
    env: CLIENT_ENV,
    fetchImpl: fetchSpy,
  })
  assert.ok(noCookieRes.body.includes('CSRF_DETECTED'))

  const wrongCookieRes = createRes()
  await routeCallback(
    callbackReq(`code=abc&state=${STATE}`, 'csrf-token=github_00000000000000000000000000000000'),
    wrongCookieRes,
    { env: CLIENT_ENV, fetchImpl: fetchSpy },
  )
  assert.ok(wrongCookieRes.body.includes('CSRF_DETECTED'))

  const noClientRes = createRes()
  await routeCallback(callbackReq(`code=abc&state=${STATE}`), noClientRes, {
    env: {},
    fetchImpl: fetchSpy,
  })
  assert.ok(noClientRes.body.includes('MISCONFIGURED_CLIENT'))

  assert.equal(calls.length, 0)
})

test('GET /api/callback reports token request failures and malformed responses', async () => {
  const networkRes = createRes()
  await routeCallback(callbackReq(`code=abc&state=${STATE}`), networkRes, {
    env: CLIENT_ENV,
    fetchImpl: fakeFetch(new Error('network down')),
  })
  assert.ok(networkRes.body.includes('TOKEN_REQUEST_FAILED'))
  assert.ok(networkRes.headers['set-cookie'].includes('Max-Age=0'))

  const nullFetchRes = createRes()
  await routeCallback(callbackReq(`code=abc&state=${STATE}`), nullFetchRes, {
    env: CLIENT_ENV,
    fetchImpl: null,
  })
  assert.ok(nullFetchRes.body.includes('TOKEN_REQUEST_FAILED'))

  const badJsonRes = createRes()
  await routeCallback(callbackReq(`code=abc&state=${STATE}`), badJsonRes, {
    env: CLIENT_ENV,
    fetchImpl: fakeFetch({
      status: 200,
      json: async () => {
        throw new SyntaxError('bad json')
      },
    }),
  })
  assert.ok(badJsonRes.body.includes('MALFORMED_RESPONSE'))

  const emptyRes = createRes()
  await routeCallback(callbackReq(`code=abc&state=${STATE}`), emptyRes, {
    env: CLIENT_ENV,
    fetchImpl: fakeFetch(jsonResponse({})),
  })
  assert.ok(emptyRes.body.includes('MALFORMED_RESPONSE'))

  const secureRes = createRes()
  await routeCallback(
    createReq({
      url: `/api/callback?code=abc&state=${STATE}`,
      headers: { cookie: `csrf-token=github_${STATE}`, 'x-forwarded-proto': 'https' },
    }),
    secureRes,
    { env: {}, fetchImpl: null },
  )
  assert.match(secureRes.headers['set-cookie'], /Max-Age=0; SameSite=Lax; Secure$/)
})

// ---------------------------------------------------------------------------
// POST /api/auth — token refresh
// ---------------------------------------------------------------------------

test('POST /api/auth refreshes tokens and returns GitHub results with CORS headers', async () => {
  const calls = []
  const env = { ...CLIENT_ENV, ALLOWED_DOMAINS: 'example.com,*.vercel.app' }
  const res = createRes()
  await routeAuth(
    createReq({
      method: 'POST',
      url: '/api/auth',
      headers: { origin: 'https://example.com', 'content-type': 'application/json' },
      body: { grant_type: 'refresh_token', refresh_token: 'ghr_old' },
    }),
    res,
    {
      env,
      fetchImpl: fakeFetch(
        jsonResponse({ access_token: 'gho_new', refresh_token: 'ghr_new', expires_in: 28800 }),
        calls,
      ),
    },
  )

  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://github.com/login/oauth/access_token')
  assert.deepEqual(calls[0].body, {
    grant_type: 'refresh_token',
    refresh_token: 'ghr_old',
    client_id: 'client-id-123',
    client_secret: 'client-secret-456',
  })

  assert.equal(res.statusCode, 200)
  assert.equal(res.headers['content-type'], 'application/json; charset=UTF-8')
  assert.equal(res.headers['cache-control'], 'no-store, max-age=0')
  assert.equal(res.headers['access-control-allow-origin'], 'https://example.com')
  assert.equal(res.headers['access-control-allow-credentials'], 'true')
  assert.equal(res.headers.vary, 'Origin')
  assert.deepEqual(JSON.parse(res.body), {
    access_token: 'gho_new',
    refresh_token: 'ghr_new',
    expires_in: 28800,
  })
})

test('POST /api/auth passes through GitHub error statuses', async () => {
  const res = createRes()
  await routeAuth(
    createReq({
      method: 'POST',
      url: '/api/auth',
      headers: { origin: 'https://example.com' },
      body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: 'ghr_revoked' }),
    }),
    res,
    {
      env: { ...CLIENT_ENV, ALLOWED_DOMAINS: 'example.com' },
      fetchImpl: fakeFetch(
        jsonResponse(
          { error: 'invalid_grant', error_description: 'The refresh token is invalid.' },
          422,
        ),
      ),
    },
  )
  assert.equal(res.statusCode, 422)
  assert.equal(res.headers['access-control-allow-origin'], 'https://example.com')
  assert.equal(JSON.parse(res.body).error, 'invalid_grant')
})

test('POST /api/auth accepts streamed request bodies', async () => {
  const handlers = {}
  const req = createReq({
    method: 'POST',
    url: '/api/auth',
    headers: { origin: 'http://localhost:5173' },
  })
  req.on = (event, callback) => {
    handlers[event] = callback
  }
  const res = createRes()
  const pending = routeAuth(req, res, {
    env: { ...CLIENT_ENV, ALLOWED_DOMAINS: 'localhost' },
    fetchImpl: fakeFetch(jsonResponse({ access_token: 'gho_stream' })),
  })
  handlers.data(Buffer.from('{"grant_type":"refresh_token",'))
  handlers.data(Buffer.from('"refresh_token":"ghr_stream"}'))
  handlers.end()
  await pending
  assert.equal(res.statusCode, 200)
  assert.equal(JSON.parse(res.body).access_token, 'gho_stream')
})

test('POST /api/auth rejects disallowed or missing origins and invalid bodies', async () => {
  const calls = []
  const fetchSpy = fakeFetch(jsonResponse({ access_token: 'nope' }), calls)
  const env = { ...CLIENT_ENV, ALLOWED_DOMAINS: 'example.com' }

  for (const origin of [undefined, 'null', 'https://evil.test', 'https://sub.example.com']) {
    const res = createRes()
    const headers = origin === undefined ? {} : { origin }
    await routeAuth(
      createReq({
        method: 'POST',
        url: '/api/auth',
        headers,
        body: { grant_type: 'refresh_token', refresh_token: 'r' },
      }),
      res,
      { env, fetchImpl: fetchSpy },
    )
    assert.equal(res.statusCode, 403, `expected 403 for origin ${origin}`)
    assert.deepEqual(JSON.parse(res.body), { error: 'unsupported_domain' })
    assert.equal(res.headers['access-control-allow-origin'], undefined)
  }

  const badBodyCases = [
    undefined,
    {},
    { grant_type: 'refresh_token' },
    { grant_type: 'authorization_code', refresh_token: 'r' },
    { grant_type: 'refresh_token', refresh_token: 123 },
    'not json',
    [],
  ]

  for (const body of badBodyCases) {
    const res = createRes()
    await routeAuth(
      createReq({
        method: 'POST',
        url: '/api/auth',
        headers: { origin: 'https://example.com' },
        body,
      }),
      res,
      { env, fetchImpl: fetchSpy },
    )
    assert.equal(res.statusCode, 400, `expected 400 for body ${JSON.stringify(body)}`)
    assert.deepEqual(JSON.parse(res.body), { error: 'invalid_request' })
    assert.equal(res.headers['access-control-allow-origin'], 'https://example.com')
  }

  assert.equal(calls.length, 0)
})

test('POST /api/auth handles missing configuration and token endpoint failures', async () => {
  const request = (body) =>
    createReq({
      method: 'POST',
      url: '/api/auth',
      headers: { origin: 'http://localhost:5173' },
      body,
    })
  const refreshBody = { grant_type: 'refresh_token', refresh_token: 'r' }

  const misconfigured = createRes()
  await routeAuth(request(refreshBody), misconfigured, { env: {}, fetchImpl: null })
  assert.equal(misconfigured.statusCode, 500)
  assert.deepEqual(JSON.parse(misconfigured.body), { error: 'misconfigured_client' })
  assert.equal(misconfigured.headers['access-control-allow-origin'], 'http://localhost:5173')

  const network = createRes()
  await routeAuth(request(refreshBody), network, {
    env: CLIENT_ENV,
    fetchImpl: fakeFetch(new Error('offline')),
  })
  assert.equal(network.statusCode, 502)
  assert.deepEqual(JSON.parse(network.body), { error: 'token_request_failed' })

  const badJson = createRes()
  await routeAuth(request(refreshBody), badJson, {
    env: CLIENT_ENV,
    fetchImpl: fakeFetch({
      status: 200,
      json: async () => {
        throw new Error('bad')
      },
    }),
  })
  assert.equal(badJson.statusCode, 502)
  assert.deepEqual(JSON.parse(badJson.body), { error: 'token_request_failed' })
})

// ---------------------------------------------------------------------------
// Preflight, method guards and Vercel entry points
// ---------------------------------------------------------------------------

test('OPTIONS /api/auth returns CORS preflight headers only for allowed origins', async () => {
  const env = { ...CLIENT_ENV, ALLOWED_DOMAINS: 'example.com,*.vercel.app' }

  const allowed = createRes()
  await routeAuth(
    createReq({
      method: 'OPTIONS',
      url: '/api/auth',
      headers: { origin: 'https://preview.vercel.app' },
    }),
    allowed,
    { env },
  )
  assert.equal(allowed.statusCode, 204)
  assert.equal(allowed.body, undefined)
  assert.equal(allowed.headers['access-control-allow-origin'], 'https://preview.vercel.app')
  assert.equal(allowed.headers['access-control-allow-methods'], 'POST')
  assert.equal(allowed.headers['access-control-allow-headers'], 'Accept, Content-Type')
  assert.equal(allowed.headers['cache-control'], 'no-store, max-age=0')

  const blocked = createRes()
  await routeAuth(
    createReq({ method: 'OPTIONS', url: '/api/auth', headers: { origin: 'https://evil.test' } }),
    blocked,
    { env },
  )
  assert.equal(blocked.statusCode, 204)
  assert.equal(blocked.headers['access-control-allow-origin'], undefined)
})

test('Unsupported HTTP methods return 405 with an Allow header', async () => {
  const putRes = createRes()
  await routeAuth(createReq({ method: 'PUT', url: '/api/auth' }), putRes, { env: CLIENT_ENV })
  assert.equal(putRes.statusCode, 405)
  assert.equal(putRes.headers.allow, 'GET, POST, OPTIONS')
  assert.deepEqual(JSON.parse(putRes.body), { error: 'method_not_allowed' })

  const deleteRes = createRes()
  await routeAuth(createReq({ method: 'delete', url: '/api/auth' }), deleteRes, {
    env: CLIENT_ENV,
  })
  assert.equal(deleteRes.statusCode, 405)

  const postCallbackRes = createRes()
  await routeCallback(createReq({ method: 'POST', url: '/api/callback' }), postCallbackRes, {
    env: CLIENT_ENV,
    fetchImpl: null,
  })
  assert.equal(postCallbackRes.statusCode, 405)
  assert.equal(postCallbackRes.headers.allow, 'GET')
  assert.deepEqual(JSON.parse(postCallbackRes.body), { error: 'method_not_allowed' })
})

test('Vercel function entry points delegate to the shared router', async () => {
  assert.equal(typeof authHandler, 'function')
  assert.equal(typeof callbackHandler, 'function')

  const authRes = createRes()
  authHandler(createReq({ url: '/api/auth?provider=gitlab&site_id=localhost' }), authRes)
  assert.equal(authRes.statusCode, 200)
  assert.ok(authRes.body.includes('authorizing:gitlab'))

  const callbackRes = createRes()
  await callbackHandler(createReq({ method: 'POST', url: '/api/callback' }), callbackRes)
  assert.equal(callbackRes.statusCode, 405)
  assert.equal(callbackRes.headers.allow, 'GET')
})

// ---------------------------------------------------------------------------
// Runner
// ---------------------------------------------------------------------------

let passed = 0
const failures = []

for (const { name, fn } of tests) {
  try {
    await fn()
    passed += 1
    console.log(`ok - ${name}`)
  } catch (error) {
    failures.push({ name, error })
    console.error(`not ok - ${name}`)
  }
}

console.log(`\n${passed}/${tests.length} OAuth checks passed.`)

if (failures.length) {
  for (const { name, error } of failures) {
    console.error(`\nFAIL: ${name}\n${error.stack || error}`)
  }
  process.exitCode = 1
}
