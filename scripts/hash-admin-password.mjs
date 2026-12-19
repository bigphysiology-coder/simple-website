#!/usr/bin/env node
// Generate the ADMIN_PASSWORD_HASH value used by POST /api/login.
//
// Usage:
//   npm run hash-password                    Prompt (hidden input + confirmation)
//   printf '%s' 'my long passphrase' | npm run hash-password
//   npm run hash-password -- 'my long passphrase'   (visible in shell history)
//
// Only `ADMIN_PASSWORD_HASH=...` is written to stdout, so it can be piped or
// copied straight into Vercel → Project → Settings → Environment Variables or
// .env.local. Passwords must be 12–256 characters (Unicode NFKC-normalized).
import { hashPassword, MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH } from '../lib/admin-auth.js'

class CliError extends Error {}

const fail = (message) => {
  throw new CliError(message)
}

const USAGE = `Generate ADMIN_PASSWORD_HASH for the portfolio admin login.

Usage:
  npm run hash-password
      Prompt for the password twice with hidden input.
  printf '%s' 'your passphrase' | npm run hash-password
      Read the password from piped stdin (one trailing newline is ignored).
  npm run hash-password -- 'your passphrase'
      Read the password from an argument (it will be visible in shell history).

The password must be ${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters after Unicode NFKC normalization.
Output: ADMIN_PASSWORD_HASH=scrypt:...
`

const readHidden = (promptText) =>
  new Promise((resolve, reject) => {
    const input = process.stdin
    const output = process.stderr

    if (!input.isTTY) {
      reject(new CliError('Cannot prompt for a password without a terminal. Pipe it on stdin or pass it as an argument.'))
      return
    }

    const chars = []
    let done = false
    let previousRaw = false

    const cleanup = () => {
      input.removeListener('data', onData)
      try {
        input.setRawMode(previousRaw)
      } catch {
        // Restoring the terminal mode is best-effort.
      }
      input.pause()
    }

    const onData = (chunk) => {
      for (const ch of String(chunk)) {
        if (done) break

        if (ch === '\u0003') {
          // Ctrl+C: restore the terminal and exit without printing a hash.
          done = true
          cleanup()
          output.write('\n')
          process.exit(130)
        } else if (ch === '\r' || ch === '\n') {
          done = true
          cleanup()
          output.write('\n')
          resolve(chars.join(''))
        } else if (ch === '\u007f' || ch === '\b') {
          chars.pop()
        } else if (ch >= ' ') {
          chars.push(ch)
        }
      }
    }

    output.write(promptText)
    previousRaw = Boolean(input.isRaw)
    input.setRawMode(true)
    input.resume()
    input.setEncoding('utf8')
    input.on('data', onData)
  })

const readPiped = async () => {
  const chunks = []
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
  }
  return Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/, '')
}

const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length === 0) {
    fail('The password is empty.')
  }

  const normalized = password.normalize('NFKC')

  if (normalized.length < MIN_PASSWORD_LENGTH) {
    fail(
      `The password is too short: ${normalized.length} character${normalized.length === 1 ? '' : 's'}. ` +
        `Use at least ${MIN_PASSWORD_LENGTH} characters (a passphrase of a few words works well).`,
    )
  }

  if (normalized.length > MAX_PASSWORD_LENGTH) {
    fail(`The password is too long: ${normalized.length} characters. The maximum is ${MAX_PASSWORD_LENGTH}.`)
  }

  return normalized
}

const main = async () => {
  const args = process.argv.slice(2)

  if (args.includes('--help') || args.includes('-h')) {
    process.stdout.write(USAGE)
    return
  }

  if (args.length > 1) {
    fail('Pass the password as a single quoted argument, or omit it to use a prompt or piped input.')
  }

  let password

  if (args.length === 1) {
    password = args[0]
  } else if (process.stdin.isTTY) {
    process.stderr.write(
      `Choose an admin password (${MIN_PASSWORD_LENGTH}-${MAX_PASSWORD_LENGTH} characters). ` +
        'Input is hidden; press Enter when done.\n',
    )
    password = await readHidden('Password: ')
    const confirmation = await readHidden('Confirm password: ')

    if (password !== confirmation) {
      fail('The passwords do not match.')
    }
  } else {
    password = await readPiped()
  }

  const normalized = validatePassword(password)
  const hash = await hashPassword(normalized)
  process.stdout.write(`ADMIN_PASSWORD_HASH=${hash}\n`)
}

main().catch((error) => {
  process.stderr.write(`Error: ${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
})
