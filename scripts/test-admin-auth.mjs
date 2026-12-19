// Zero-dependency tests for the Sveltia CMS email + password admin login.
// Run with: npm run test:auth
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { Readable } from 'node:stream'
import { fileURLToPath } from 'node:url'

import {
  DEFAULT_MAX_ATTEMPTS,
  DEFAULT_WINDOW_MS,
  MAX_EMAIL_LENGTH,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  PASSWORD_HASH_PREFIX,
  SCRYPT_PARAMS,
  checkGitHubToken,
  createRateLimiter,
  getClientIp,
  hashPassword,
  isAllowedOrigin,
  normalizeEmail,
  parsePasswordHash,
  readJsonBody,
  routeLogin,
  safeEqualText,
  verifyPassword,
} from '../lib/admin-auth.js'
import loginHandler from '../api/login.js'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const HASH_SCRIPT = resolve(ROOT, 'scripts/hash-admin-password.mjs')

const TEST_EMAIL = 'admin@example.com'
const TEST_PASSWORD = 'correct horse battery staple'
const TEST_TOKEN = 'github_pat_test_token_123'
const TEST_HASH = await hashPassword(TEST_PASSWORD)
const TEST_ENV = {
  ADMIN_EMAIL: `  ${TEST_EMAIL.toUpperCase()} `,
  ADMIN_PASSWORD_HASH: TEST_HASH,
  GITHUB_CMS_TOKEN: TEST_TOKEN,
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const tests = []
const test = (name, fn) => tests.push({ name, fn })

const normalizeHeaders = (headers = {}) => {
  const normalized = {}
  for (const [name, value] of Object.entries(headers)) {
    normalized[name.toLowerCase()] = value
  }
  return normalized
}

const createReq = ({ method = 'POST', url = '/api/login', headers = {}, body, socket } = {}) => ({
  method,
  url,
  headers: normalizeHeaders(headers),
  body,
  socket,
})

const postReq = (body, headers = {}) =>
  createReq({
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body),
  })

const streamReq = (chunks, { method = 'POST', headers = {} } = {}) => {
  const stream = Readable.from(chunks)
  stream.method = method
  stream.url = '/api/login'
  stream.headers = normalizeHeaders({ 'content-type': 'application/json', ...headers })
  return stream
}

const createRes = () => {
  const res = {
    statusCode: 0,
    headers: {},
    body: undefined,
    writableEnded: false,
    headersSent: false,
    setHeader(name, value) {
      res.headers[String(name).toLowerCase()] = value
    },
    end(body) {
      res.body = body === undefined || body === null ? undefined : String(body)
      res.writableEnded = true
    },
  }
  return res
}

const fakeFetch = (result, calls = []) => async (url, init) => {
  calls.push({ url, init })
  if (result instanceof Error) throw result
  if (typeof result === 'function') return result(url, init)
  return result
}

const githubOk = (calls = []) => fakeFetch({ ok: true, status: 200 }, calls)

const assertLoginHeaders = (res) => {
  assert.equal(res.headers['content-type'], 'application/json; charset=UTF-8')
  assert.equal(res.headers['cache-control'], 'no-store, max-age=0')
  assert.equal(res.headers['x-content-type-options'], 'nosniff')
  assert.equal(res.headers['referrer-policy'], 'no-referrer')
  assert.equal(res.headers['access-control-allow-origin'], undefined)
}

const runHashScript = (args = [], options = {}) =>
  spawnSync(process.execPath, [HASH_SCRIPT, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 30000,
    ...options,
  })

// ---------------------------------------------------------------------------
// Pure helpers and hashing
// ---------------------------------------------------------------------------

test('exported limits and defaults match the documented policy', () => {
  assert.equal(PASSWORD_HASH_PREFIX, 'scrypt')
  assert.equal(Object.isFrozen(SCRYPT_PARAMS), true)
  assert.deepEqual({ ...SCRYPT_PARAMS }, { N: 16384, r: 8, p: 1, keylen: 64 })
  assert.equal(MIN_PASSWORD_LENGTH, 12)
  assert.equal(MAX_PASSWORD_LENGTH, 256)
  assert.equal(MAX_EMAIL_LENGTH, 254)
  assert.equal(DEFAULT_MAX_ATTEMPTS, 5)
  assert.equal(DEFAULT_WINDOW_MS, 15 * 60 * 1000)
})

test('normalizeEmail trims, lowercases and tolerates empty values', () => {
  assert.equal(normalizeEmail('  Admin@Example.COM \n'), 'admin@example.com')
  assert.equal(normalizeEmail(undefined), '')
  assert.equal(normalizeEmail(null), '')
  assert.equal(normalizeEmail(''), '')
})

test('safeEqualText compares strings safely', () => {
  assert.equal(safeEqualText('secret', 'secret'), true)
  assert.equal(safeEqualText('secret', 'Secret'), false)
  assert.equal(safeEqualText('secret', 'secret '), false)
  assert.equal(safeEqualText('', ''), true)
  assert.equal(safeEqualText('', 'x'), false)
})

test('hashPassword produces a scrypt hash that verifyPassword accepts', async () => {
  assert.equal(PASSWORD_HASH_PREFIX, TEST_HASH.split(':')[0])
  assert.match(TEST_HASH, /^scrypt:16384:8:1:[A-Za-z0-9_-]+:[A-Za-z0-9_-]+$/)
  assert.equal(TEST_HASH.includes(TEST_PASSWORD), false)
  assert.equal(await verifyPassword(TEST_PASSWORD, TEST_HASH), true)
  assert.equal(await verifyPassword('wrong password 123', TEST_HASH), false)
  assert.equal(await verifyPassword('', TEST_HASH), false)

  await assert.rejects(() => hashPassword(''), TypeError)
  await assert.rejects(() => hashPassword(null), TypeError)
  await assert.rejects(() => hashPassword(undefined), TypeError)
})

test('hashPassword uses a fresh random salt and honours options', async () => {
  const first = await hashPassword('same password twice', { N: 1024, keylen: 32 })
  const second = await hashPassword('same password twice', { N: 1024, keylen: 32 })

  assert.notEqual(first, second)
  assert.match(first, /^scrypt:1024:8:1:/)
  assert.equal(parsePasswordHash(first).hash.length, 32)
  assert.notDeepEqual(parsePasswordHash(first).salt, parsePasswordHash(second).salt)
  assert.equal(await verifyPassword('same password twice', first), true)
  assert.equal(await verifyPassword('same password twice', second), true)
})

test('parsePasswordHash rejects malformed, non-canonical and out-of-range hashes', () => {
  const parsed = parsePasswordHash(TEST_HASH)
  assert.ok(parsed)
  assert.equal(parsed.N, 16384)
  assert.equal(parsed.r, 8)
  assert.equal(parsed.p, 1)
  assert.equal(parsed.salt.length, 16)
  assert.equal(parsed.hash.length, 64)

  const minBoundary = `scrypt:1024:1:1:${Buffer.alloc(16).toString('base64url')}:${Buffer.alloc(16).toString('base64url')}`
  assert.ok(parsePasswordHash(minBoundary))

  const parts = TEST_HASH.split(':')
  const withPart = (index, value) =>
    parts.map((part, i) => (i === index ? value : part)).join(':')

  for (const invalid of [null, undefined, 42, {}, '', 'plain', 'bcrypt:16384:8:1:a:b']) {
    assert.equal(parsePasswordHash(invalid), null)
  }

  assert.equal(parsePasswordHash(parts.slice(0, 5).join(':')), null)
  assert.equal(parsePasswordHash(`${TEST_HASH}:extra`), null)
  assert.equal(parsePasswordHash(withPart(0, 'bcrypt')), null)
  assert.equal(parsePasswordHash(withPart(1, 'abc')), null)
  assert.equal(parsePasswordHash(withPart(1, '1000')), null) // below minN and not a power of two
  assert.equal(parsePasswordHash(withPart(1, '3000')), null) // not a power of two
  assert.equal(parsePasswordHash(withPart(1, String(1 << 21))), null) // above maxN
  assert.equal(parsePasswordHash(withPart(2, '0')), null)
  assert.equal(parsePasswordHash(withPart(2, '33')), null)
  assert.equal(parsePasswordHash(withPart(3, '0')), null)
  assert.equal(parsePasswordHash(withPart(3, '17')), null)
  assert.equal(parsePasswordHash(withPart(4, Buffer.alloc(8).toString('base64url'))), null)
  assert.equal(parsePasswordHash(withPart(4, Buffer.alloc(65).toString('base64url'))), null)
  assert.equal(parsePasswordHash(withPart(5, Buffer.alloc(8).toString('base64url'))), null)
  assert.equal(parsePasswordHash(withPart(5, Buffer.alloc(129).toString('base64url'))), null)
  assert.equal(parsePasswordHash(withPart(4, `${parts[4]}=`)), null)
  assert.equal(parsePasswordHash(withPart(5, `${parts[5]}=`)), null)
  assert.equal(parsePasswordHash(withPart(4, 'not base64!')), null)
})

test('verifyPassword enforces type/length edges and NFKC normalization', async () => {
  assert.equal(await verifyPassword('x'.repeat(MAX_PASSWORD_LENGTH + 1), TEST_HASH), false)
  assert.equal(await verifyPassword(null, TEST_HASH), false)
  assert.equal(await verifyPassword(123, TEST_HASH), false)
  assert.equal(await verifyPassword(TEST_PASSWORD, null), false)
  assert.equal(await verifyPassword(TEST_PASSWORD, 'garbage'), false)

  const precomposed = await hashPassword('caf\u00e9 r\u00e9sum\u00e9 2026', { N: 1024 })
  assert.equal(await verifyPassword('cafe\u0301 re\u0301sume\u0301 2026', precomposed), true)

  const wide = await hashPassword('\uFF30\uFF41\uFF53\uFF53\uFF57\uFF4F\uFF52\uFF44\uFF11\uFF12\uFF13\uFF14', {
    N: 1024,
  })
  assert.equal(await verifyPassword('Password1234', wide), true)
})

// ---------------------------------------------------------------------------
// Request helpers
// ---------------------------------------------------------------------------

test('getClientIp prefers forwarded headers and falls back to the socket', () => {
  assert.equal(getClientIp({ headers: { 'x-forwarded-for': '203.0.113.9, 10.0.0.1' } }), '203.0.113.9')
  assert.equal(
    getClientIp({ headers: { 'x-forwarded-for': ['198.51.100.4, 10.0.0.1'] } }),
    '198.51.100.4',
  )
  assert.equal(getClientIp({ headers: { 'x-real-ip': '198.51.100.7' } }), '198.51.100.7')
  assert.equal(getClientIp({ headers: {}, socket: { remoteAddress: '127.0.0.1' } }), '127.0.0.1')
  assert.equal(getClientIp({ headers: {} }), 'unknown')
  assert.equal(getClientIp(undefined), 'unknown')
})

test('isAllowedOrigin accepts same-origin and non-browser requests', () => {
  const req = (headers) => ({ headers: normalizeHeaders(headers) })

  assert.equal(
    isAllowedOrigin(req({ host: 'portfolio.example.com', origin: 'https://portfolio.example.com' })),
    true,
  )
  assert.equal(
    isAllowedOrigin(req({ host: 'localhost:5173', origin: 'http://localhost:5173' })),
    true,
  )
  assert.equal(
    isAllowedOrigin(req({ host: '[::1]:5173', origin: 'http://[::1]:5173' })),
    true,
  )
  // Platform proxy terminates TLS and rewrites the host header.
  assert.equal(
    isAllowedOrigin(
      req({
        host: 'internal:3000',
        'x-forwarded-host': 'portfolio.example.com',
        'x-forwarded-proto': 'https',
        origin: 'https://portfolio.example.com',
      }),
    ),
    true,
  )
  // No Origin header: non-browser client (curl, server-to-server).
  assert.equal(isAllowedOrigin(req({ host: 'portfolio.example.com' })), true)
  // Array header values use the first entry.
  assert.equal(
    isAllowedOrigin(
      req({ host: 'portfolio.example.com', origin: ['https://portfolio.example.com'] }),
    ),
    true,
  )

  assert.equal(
    isAllowedOrigin(req({ host: 'portfolio.example.com', origin: 'https://evil.example.com' })),
    false,
  )
  // Scheme mismatch is rejected when the scheme is known from the proxy header
  // or an encrypted socket.
  assert.equal(
    isAllowedOrigin(
      req({
        host: 'portfolio.example.com',
        'x-forwarded-proto': 'https',
        origin: 'http://portfolio.example.com',
      }),
    ),
    false,
  )
  assert.equal(
    isAllowedOrigin(
      req({
        host: 'portfolio.example.com',
        'x-forwarded-proto': 'https',
        origin: 'https://portfolio.example.com:444',
      }),
    ),
    false,
  )
  assert.equal(
    isAllowedOrigin({
      headers: { host: 'portfolio.example.com', origin: 'https://portfolio.example.com' },
      socket: { encrypted: true },
    }),
    true,
  )
  assert.equal(
    isAllowedOrigin({
      headers: { host: 'portfolio.example.com', origin: 'http://portfolio.example.com' },
      socket: { encrypted: true },
    }),
    false,
  )
  // Without a scheme hint, either scheme is accepted for the same host.
  assert.equal(
    isAllowedOrigin(req({ host: 'portfolio.example.com', origin: 'http://portfolio.example.com' })),
    true,
  )
  assert.equal(isAllowedOrigin(req({ host: 'portfolio.example.com', origin: 'null' })), false)
  assert.equal(isAllowedOrigin(req({ host: 'portfolio.example.com', origin: 'not a url' })), false)
  assert.equal(isAllowedOrigin(req({ origin: 'https://portfolio.example.com' })), false)
})

test('createRateLimiter blocks after max attempts and recovers after the window', () => {
  let now = 1000
  const limiter = createRateLimiter({ maxAttempts: 3, windowMs: 60000, now: () => now })

  assert.deepEqual(limiter.check('ip'), { allowed: true, remaining: 3 })
  limiter.recordFailure('ip')
  assert.deepEqual(limiter.check('ip'), { allowed: true, remaining: 2 })
  limiter.recordFailure('ip')
  limiter.recordFailure('ip')

  const blocked = limiter.check('ip')
  assert.equal(blocked.allowed, false)
  assert.equal(blocked.retryAfterSeconds, 60)
  assert.deepEqual(limiter.check('other'), { allowed: true, remaining: 3 })

  now += 15000
  assert.equal(limiter.check('ip').retryAfterSeconds, 45)

  now += 45000 // exactly at resetAt → entry expired
  assert.deepEqual(limiter.check('ip'), { allowed: true, remaining: 3 })

  limiter.recordFailure('ip')
  limiter.reset('ip')
  assert.deepEqual(limiter.check('ip'), { allowed: true, remaining: 3 })

  limiter.recordFailure('a')
  limiter.recordFailure('b')
  limiter.clear()
  assert.deepEqual(limiter.check('a'), { allowed: true, remaining: 3 })
  assert.deepEqual(limiter.check('b'), { allowed: true, remaining: 3 })
})

test('readJsonBody parses objects, strings, buffers and streams within the size cap', async () => {
  assert.deepEqual(await readJsonBody({ body: { email: 'a' } }), { email: 'a' })
  assert.deepEqual(await readJsonBody({ body: '{"a":1}' }), { a: 1 })
  assert.deepEqual(await readJsonBody({ body: Buffer.from('{"a":2}') }), { a: 2 })
  assert.deepEqual(await readJsonBody({ body: '[]' }), [])
  assert.equal(await readJsonBody({ body: '{bad' }), undefined)
  assert.equal(await readJsonBody({ body: 42 }), undefined)
  assert.equal(await readJsonBody({ body: 'x'.repeat(4097) }), undefined)
  assert.equal(await readJsonBody({ body: Buffer.alloc(4097) }), undefined)
  assert.deepEqual(await readJsonBody({ body: '[1]', headers: { 'content-length': '9999' } }), [1])
  assert.equal(await readJsonBody({ readableEnded: true, headers: {}, on() { throw new Error('nope') } }), undefined)
  assert.equal(await readJsonBody(undefined), undefined)

  assert.deepEqual(
    await readJsonBody(streamReq([Buffer.from('{"stream":'), Buffer.from('true}')])),
    { stream: true },
  )
  assert.equal(await readJsonBody(streamReq([Buffer.from('x'.repeat(5000))])), undefined)
  assert.equal(await readJsonBody(streamReq([])), undefined)

  const declaredTooBig = streamReq([Buffer.from('{"a":1}')], {
    headers: { 'content-length': '5000' },
  })
  assert.equal(await readJsonBody(declaredTooBig), undefined)

  const failing = new Readable({
    read() {
      this.destroy(new Error('boom'))
    },
  })
  failing.headers = {}
  assert.equal(await readJsonBody(failing), undefined)
})

test('checkGitHubToken verifies the server token against GitHub /user', async () => {
  const calls = []
  const okFetch = fakeFetch({ ok: true, status: 200 }, calls)

  assert.deepEqual(await checkGitHubToken('tok_123', okFetch), { ok: true })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://api.github.com/user')
  assert.equal(calls[0].init.method, 'GET')
  assert.equal(calls[0].init.headers.Authorization, 'Bearer tok_123')
  assert.equal(calls[0].init.headers.Accept, 'application/vnd.github+json')
  assert.equal(calls[0].init.headers['X-GitHub-Api-Version'], '2022-11-28')

  assert.deepEqual(await checkGitHubToken('bad', fakeFetch({ ok: false, status: 401 })), {
    ok: false,
    error: 'token_invalid',
  })
  assert.deepEqual(await checkGitHubToken('bad', fakeFetch({ ok: false, status: 403 })), {
    ok: false,
    error: 'token_invalid',
  })
  assert.deepEqual(await checkGitHubToken('tok', fakeFetch({ ok: false, status: 500 })), {
    ok: false,
    error: 'token_check_failed',
  })
  assert.deepEqual(await checkGitHubToken('tok', fakeFetch(new Error('offline'))), {
    ok: false,
    error: 'token_check_failed',
  })
  assert.deepEqual(await checkGitHubToken('tok', null), {
    ok: false,
    error: 'token_check_failed',
  })
  assert.deepEqual(await checkGitHubToken('tok', async () => undefined), {
    ok: false,
    error: 'token_check_failed',
  })
  assert.deepEqual(await checkGitHubToken('tok', async () => { throw new Error('dns') }), {
    ok: false,
    error: 'token_check_failed',
  })
})

// ---------------------------------------------------------------------------
// POST /api/login routing
// ---------------------------------------------------------------------------

test('routeLogin rejects non-POST methods, cross-origin calls and wrong content types', async () => {
  const calls = []
  const deps = { env: TEST_ENV, limiter: createRateLimiter(), fetchImpl: githubOk(calls) }

  let res = createRes()
  await routeLogin(createReq({ method: 'GET', headers: {} }), res, deps)
  assert.equal(res.statusCode, 405)
  assert.equal(res.headers.allow, 'POST')
  assert.deepEqual(JSON.parse(res.body), { error: 'method_not_allowed' })
  assertLoginHeaders(res)

  res = createRes()
  await routeLogin(
    postReq(
      { email: TEST_EMAIL, password: TEST_PASSWORD },
      { host: 'portfolio.example.com', origin: 'https://evil.example.com' },
    ),
    res,
    deps,
  )
  assert.equal(res.statusCode, 403)
  assert.deepEqual(JSON.parse(res.body), { error: 'forbidden_origin' })
  assertLoginHeaders(res)

  res = createRes()
  await routeLogin(
    createReq({
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD }),
    }),
    res,
    deps,
  )
  assert.equal(res.statusCode, 415)
  assert.deepEqual(JSON.parse(res.body), { error: 'unsupported_media_type' })

  res = createRes()
  await routeLogin(
    createReq({
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: `email=${TEST_EMAIL}&password=${TEST_PASSWORD}`,
    }),
    res,
    deps,
  )
  assert.equal(res.statusCode, 415)
  assert.equal(calls.length, 0)
})

test('routeLogin reports missing or invalid server configuration with 503', async () => {
  const variants = [
    { ...TEST_ENV, ADMIN_EMAIL: '' },
    { ...TEST_ENV, ADMIN_EMAIL: '   ' },
    { ...TEST_ENV, ADMIN_PASSWORD_HASH: '' },
    { ...TEST_ENV, ADMIN_PASSWORD_HASH: 'not-a-hash' },
    { ...TEST_ENV, ADMIN_PASSWORD_HASH: 'scrypt:16384:8:1:bad:bad' },
    { ...TEST_ENV, GITHUB_CMS_TOKEN: '' },
    { ...TEST_ENV, GITHUB_CMS_TOKEN: '   ' },
  ]

  for (const env of variants) {
    const res = createRes()
    const fetchImpl = fakeFetch(() => {
      throw new Error('must not be called')
    })
    await routeLogin(
      postReq({ email: TEST_EMAIL, password: TEST_PASSWORD }),
      res,
      { env, limiter: createRateLimiter(), fetchImpl },
    )
    assert.equal(res.statusCode, 503)
    assert.deepEqual(JSON.parse(res.body), { error: 'not_configured' })
    assertLoginHeaders(res)
  }
})

test('routeLogin validates the JSON body with 400 invalid_request', async () => {
  const calls = []
  const fetchImpl = githubOk(calls)
  const tooLongEmail = `${'a'.repeat(250)}@example.com`
  const bodies = [
    '{bad',
    '',
    '[]',
    'null',
    { },
    { email: 123, password: TEST_PASSWORD },
    { email: TEST_EMAIL },
    { email: TEST_EMAIL, password: 123 },
    { email: '', password: TEST_PASSWORD },
    { email: TEST_EMAIL, password: '' },
    { email: tooLongEmail, password: TEST_PASSWORD },
    { email: TEST_EMAIL, password: 'x'.repeat(MAX_PASSWORD_LENGTH + 1) },
  ]

  for (const body of bodies) {
    const res = createRes()
    await routeLogin(postReq(body), res, {
      env: TEST_ENV,
      limiter: createRateLimiter(),
      fetchImpl,
    })
    assert.equal(res.statusCode, 400, `expected 400 for ${JSON.stringify(body)}`)
    assert.deepEqual(JSON.parse(res.body), { error: 'invalid_request' })
  }

  // Oversized streamed body and missing body stream.
  let res = createRes()
  await routeLogin(postReq('[1]'), res, {
    env: TEST_ENV,
    limiter: createRateLimiter(),
    fetchImpl,
  })
  assert.equal(res.statusCode, 400)

  res = createRes()
  await routeLogin(
    streamReq([Buffer.alloc(2500, 0x20), Buffer.alloc(2500, 0x20)]),
    res,
    { env: TEST_ENV, limiter: createRateLimiter(), fetchImpl },
  )
  assert.equal(res.statusCode, 400)
  assert.deepEqual(JSON.parse(res.body), { error: 'invalid_request' })
  assert.equal(calls.length, 0)
})

test('routeLogin rejects wrong credentials, rate limits failures and scopes limits by IP', async () => {
  let now = 0
  const limiter = createRateLimiter({ maxAttempts: 2, windowMs: 60000, now: () => now })
  const calls = []
  const fetchImpl = githubOk(calls)
  const ip = { 'x-forwarded-for': '198.51.100.20' }

  // Wrong password.
  let res = createRes()
  await routeLogin(
    postReq({ email: TEST_EMAIL, password: 'wrong password 123' }, ip),
    res,
    { env: TEST_ENV, limiter, fetchImpl },
  )
  assert.equal(res.statusCode, 401)
  assert.deepEqual(JSON.parse(res.body), { error: 'invalid_credentials' })
  assertLoginHeaders(res)

  // Wrong email (correct password) → same generic response.
  res = createRes()
  await routeLogin(
    postReq({ email: 'someone@example.com', password: TEST_PASSWORD }, ip),
    res,
    { env: TEST_ENV, limiter, fetchImpl },
  )
  assert.equal(res.statusCode, 401)
  assert.deepEqual(JSON.parse(res.body), { error: 'invalid_credentials' })

  // Limit reached: even the correct password is refused, before any GitHub call.
  res = createRes()
  await routeLogin(
    postReq({ email: TEST_EMAIL, password: TEST_PASSWORD }, ip),
    res,
    { env: TEST_ENV, limiter, fetchImpl },
  )
  assert.equal(res.statusCode, 429)
  assert.deepEqual(JSON.parse(res.body), { error: 'too_many_attempts' })
  assert.equal(res.headers['retry-after'], '60')

  // A different IP is unaffected and succeeds.
  res = createRes()
  await routeLogin(
    postReq({ email: TEST_EMAIL, password: TEST_PASSWORD }, { 'x-forwarded-for': '198.51.100.21' }),
    res,
    { env: TEST_ENV, limiter, fetchImpl },
  )
  assert.equal(res.statusCode, 200)
  assert.deepEqual(JSON.parse(res.body), { token: TEST_TOKEN })

  // Once the window expires the original IP may try again.
  now = 60000
  res = createRes()
  await routeLogin(
    postReq({ email: TEST_EMAIL, password: TEST_PASSWORD }, ip),
    res,
    { env: TEST_ENV, limiter, fetchImpl },
  )
  assert.equal(res.statusCode, 200)
  assert.deepEqual(JSON.parse(res.body), { token: TEST_TOKEN })

  assert.equal(calls.length, 2)
  for (const call of calls) {
    assert.equal(call.url, 'https://api.github.com/user')
    assert.equal(call.init.headers.Authorization, `Bearer ${TEST_TOKEN}`)
  }
})

test('routeLogin succeeds with normalized email and string, buffer or streamed bodies', async () => {
  const requests = [
    // Serialized JSON string body + email casing/whitespace differences.
    postReq(
      JSON.stringify({ email: '  ADMIN@Example.com ', password: TEST_PASSWORD }),
      { 'x-forwarded-for': '203.0.113.1' },
    ),
    // Pre-parsed Buffer body.
    createReq({
      method: 'POST',
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'x-forwarded-for': '203.0.113.2',
      },
      body: Buffer.from(JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD })),
    }),
    // Streamed body, like a plain Node server / Vite middleware.
    streamReq([Buffer.from('{"email":"admin@example.com","pass'), Buffer.from('word":"correct horse battery staple"}')], {
      headers: { 'x-forwarded-for': '203.0.113.3' },
    }),
  ]

  for (const req of requests) {
    const calls = []
    const res = createRes()
    await routeLogin(req, res, {
      env: TEST_ENV,
      limiter: createRateLimiter(),
      fetchImpl: githubOk(calls),
    })
    assert.equal(res.statusCode, 200)
    assert.deepEqual(JSON.parse(res.body), { token: TEST_TOKEN })
    assert.equal(res.body.includes(TEST_PASSWORD), false)
    assert.equal(res.body.includes(TEST_EMAIL), false)
    assertLoginHeaders(res)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].init.headers.Authorization, `Bearer ${TEST_TOKEN}`)
  }
})

test('routeLogin reports token verification failures without leaking the token', async () => {
  const cases = [
    [{ ok: false, status: 401 }, 503, 'token_invalid'],
    [{ ok: false, status: 403 }, 503, 'token_invalid'],
    [{ ok: false, status: 500 }, 502, 'token_check_failed'],
    [new Error('offline'), 502, 'token_check_failed'],
  ]

  for (const [result, expectedStatus, expectedError] of cases) {
    const res = createRes()
    await routeLogin(
      postReq({ email: TEST_EMAIL, password: TEST_PASSWORD }),
      res,
      { env: TEST_ENV, limiter: createRateLimiter(), fetchImpl: fakeFetch(result) },
    )
    assert.equal(res.statusCode, expectedStatus)
    assert.deepEqual(JSON.parse(res.body), { error: expectedError })
    assert.equal(res.body.includes(TEST_TOKEN), false)
    assertLoginHeaders(res)
  }
})

test('api/login handler delegates to routeLogin with process.env and global fetch', async () => {
  assert.equal(typeof loginHandler, 'function')

  const saved = {
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH,
    GITHUB_CMS_TOKEN: process.env.GITHUB_CMS_TOKEN,
    fetch: globalThis.fetch,
  }

  const restoreEnv = (name, value) => {
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }

  try {
    process.env.ADMIN_EMAIL = TEST_EMAIL
    process.env.ADMIN_PASSWORD_HASH = TEST_HASH
    process.env.GITHUB_CMS_TOKEN = TEST_TOKEN

    const calls = []
    globalThis.fetch = githubOk(calls)

    let res = createRes()
    await loginHandler(
      postReq(
        { email: TEST_EMAIL, password: TEST_PASSWORD },
        { 'x-forwarded-for': '192.0.2.10' },
      ),
      res,
    )
    assert.equal(res.statusCode, 200)
    assert.deepEqual(JSON.parse(res.body), { token: TEST_TOKEN })
    assert.equal(calls.length, 1)
    assert.equal(calls[0].init.headers.Authorization, `Bearer ${TEST_TOKEN}`)

    // Missing configuration → 503 not_configured from the handler.
    delete process.env.ADMIN_EMAIL
    res = createRes()
    await loginHandler(
      postReq(
        { email: TEST_EMAIL, password: TEST_PASSWORD },
        { 'x-forwarded-for': '192.0.2.11' },
      ),
      res,
    )
    assert.equal(res.statusCode, 503)
    assert.deepEqual(JSON.parse(res.body), { error: 'not_configured' })

    // Method guard passes through the handler too.
    res = createRes()
    await loginHandler(createReq({ method: 'GET', headers: {} }), res)
    assert.equal(res.statusCode, 405)
    assert.equal(res.headers.allow, 'POST')
  } finally {
    restoreEnv('ADMIN_EMAIL', saved.ADMIN_EMAIL)
    restoreEnv('ADMIN_PASSWORD_HASH', saved.ADMIN_PASSWORD_HASH)
    restoreEnv('GITHUB_CMS_TOKEN', saved.GITHUB_CMS_TOKEN)
    globalThis.fetch = saved.fetch
  }
})

// ---------------------------------------------------------------------------
// Password hash generator script
// ---------------------------------------------------------------------------

test('hash-admin-password script prints only a verifiable hash for an argument', async () => {
  const result = runHashScript(['test passphrase 123'])
  assert.equal(result.status, 0, result.stderr)

  const lines = result.stdout.trim().split(/\r?\n/)
  assert.equal(lines.length, 1)
  assert.match(
    lines[0],
    /^ADMIN_PASSWORD_HASH=scrypt:16384:8:1:[A-Za-z0-9_-]+:[A-Za-z0-9_-]+$/,
  )

  const hash = lines[0].slice('ADMIN_PASSWORD_HASH='.length)
  assert.equal(await verifyPassword('test passphrase 123', hash), true)
  assert.equal(await verifyPassword('test passphrase 124', hash), false)
})

test('hash-admin-password reads piped stdin and enforces length and argument rules', async () => {
  let result = runHashScript([], { input: 'piped passphrase 456\r\n' })
  assert.equal(result.status, 0, result.stderr)
  let hash = result.stdout.trim()
  assert.match(hash, /^ADMIN_PASSWORD_HASH=scrypt:/)
  assert.equal(
    await verifyPassword('piped passphrase 456', hash.slice('ADMIN_PASSWORD_HASH='.length)),
    true,
  )

  // Exactly 12 characters is allowed; 11 is rejected.
  result = runHashScript(['123456789012'])
  assert.equal(result.status, 0, result.stderr)

  result = runHashScript(['12345678901'])
  assert.notEqual(result.status, 0)
  assert.equal(result.stdout.trim(), '')
  assert.match(result.stderr, /too short/i)

  result = runHashScript([], { input: 'too short\n' })
  assert.notEqual(result.status, 0)
  assert.equal(result.stdout.trim(), '')
  assert.match(result.stderr, /too short/i)

  result = runHashScript(['x'.repeat(MAX_PASSWORD_LENGTH + 1)])
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /too long/i)

  result = runHashScript([], { input: '' })
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /empty/i)

  result = runHashScript(['one', 'two'])
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /single quoted argument/i)

  result = runHashScript(['--help'])
  assert.equal(result.status, 0)
  assert.match(result.stdout, /Usage:/)
  assert.match(result.stdout, /ADMIN_PASSWORD_HASH=scrypt/)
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

console.log(`\n${passed}/${tests.length} admin auth checks passed.`)

if (failures.length) {
  for (const { name, error } of failures) {
    console.error(`\nFAIL: ${name}\n${error.stack || error}`)
  }
  process.exitCode = 1
}
