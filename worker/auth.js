// Sign-in with a one-time code sent by email, then a session cookie.
// Only hashes of codes and session tokens are stored.

export const COOKIE = 'tb_session'
const CODE_MINUTES = 10
const SESSION_DAYS = 30
const MAX_CODES_PER_HOUR = 5
const MAX_ATTEMPTS = 5
export const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
export const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
const randomToken = () => hex(crypto.getRandomValues(new Uint8Array(32)))
const randomCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0')
const isoIn = (ms) => new Date(Date.now() + ms).toISOString()

export const normEmail = (e) => String(e || '').trim().toLowerCase()
const editorEmails = (env) => String(env.EDITOR_EMAILS || '').split(',').map(normEmail).filter(Boolean)

/** Turns a name into a URL-safe slug; Chinese names fall back to "author". */
export function slugify(s) {
  const base = String(s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  return base || 'author'
}

async function uniqueSlug(db, wanted, exceptId = 0) {
  const base = slugify(wanted)
  for (let i = 0; i < 50; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`
    const hit = await db.prepare('SELECT id FROM users WHERE slug = ? AND id != ?').bind(slug, exceptId).first()
    if (!hit) return slug
  }
  return `${base}-${randomCode()}`
}
export { uniqueSlug }

async function sendCodeEmail(env, email, code, lang) {
  const zh = lang === 'zh'
  const subject = zh ? `您的三桥登录码：${code}` : `Your Three Bridges sign-in code: ${code}`
  const text = zh
    ? `您的登录码是 ${code}，${CODE_MINUTES} 分钟内有效。\n\n如果不是您本人操作，请忽略此邮件。\n\n三桥 · 3bridges.org.uk`
    : `Your sign-in code is ${code}. It works for ${CODE_MINUTES} minutes.\n\nIf you didn't ask for it, you can ignore this email.\n\nThree Bridges · 3bridges.org.uk`
  const html = `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5">${text.split('\n\n').map((p) => `<p>${p.replace(code, `<strong style="font-size:22px;letter-spacing:3px">${code}</strong>`)}</p>`).join('')}</div>`
  if (env.EMAIL && env.MAIL_FROM) {
    await env.EMAIL.send({ to: email, from: { email: env.MAIL_FROM, name: zh ? '三桥 Three Bridges' : 'Three Bridges' }, subject, html, text })
    return true
  }
  if (env.RESEND_API_KEY && env.EMAIL_FROM) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.EMAIL_FROM, to: email, subject, html, text }),
    })
    if (!res.ok) throw new Error(`email failed ${res.status}`)
    return true
  }
  return false
}

/** Step 1: email a code. In local development (DEV_LOGIN=true) the code is returned instead. */
export async function startLogin(env, body) {
  const email = normEmail(body.email)
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'bad_email')
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_codes WHERE email = ? AND created_at > datetime('now', '-1 hour')").bind(email).first()
  if (recent.n >= MAX_CODES_PER_HOUR) throw new HttpError(429, 'too_many_codes')
  const code = randomCode()
  await env.DB.prepare('INSERT INTO login_codes (email, code_hash, expires_at) VALUES (?, ?, ?)')
    .bind(email, await sha256(`${email}:${code}`), isoIn(CODE_MINUTES * 60000)).run()
  if (env.DEV_LOGIN === 'true') return { sent: true, dev_code: code }
  const sent = await sendCodeEmail(env, email, code, body.lang === 'zh' ? 'zh' : 'en').catch((e) => { console.error(e); return false })
  if (!sent) throw new HttpError(503, 'email_unavailable')
  return { sent: true }
}

/** Step 2: check the code, create the account on first sign-in, start a session. */
export async function verifyLogin(env, body) {
  const email = normEmail(body.email)
  const code = String(body.code || '').replace(/\D/g, '')
  const row = await env.DB.prepare('SELECT * FROM login_codes WHERE email = ? AND used = 0 ORDER BY id DESC LIMIT 1').bind(email).first()
  if (!row || row.expires_at < new Date().toISOString() || row.attempts >= MAX_ATTEMPTS) throw new HttpError(400, 'code_expired')
  if (row.code_hash !== await sha256(`${email}:${code}`)) {
    await env.DB.prepare('UPDATE login_codes SET attempts = attempts + 1 WHERE id = ?').bind(row.id).run()
    throw new HttpError(400, 'wrong_code')
  }
  await env.DB.prepare('UPDATE login_codes SET used = 1 WHERE id = ?').bind(row.id).run()

  let user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first()
  const created = !user
  if (!user) {
    const name = email.split('@')[0].slice(0, 40)
    user = await env.DB.prepare('INSERT INTO users (email, name, slug, lang) VALUES (?, ?, ?, ?) RETURNING *')
      .bind(email, name, await uniqueSlug(env.DB, name), body.lang === 'zh' ? 'zh' : 'en').first()
  }
  if (user.blocked) throw new HttpError(403, 'blocked')
  // Editors are whoever EDITOR_EMAILS lists; removing an email takes the role away at their next sign-in
  const role = editorEmails(env).includes(email) ? 'editor' : 'reader'
  if (role !== user.role) {
    await env.DB.prepare('UPDATE users SET role = ? WHERE id = ?').bind(role, user.id).run()
    user.role = role
  }
  const token = randomToken()
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(await sha256(token), user.id, isoIn(SESSION_DAYS * 86400000)).run()
  return { user, token, created, maxAge: SESSION_DAYS * 86400 }
}

export const sessionCookie = (token, maxAge, secure) =>
  `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`

export function readCookie(request) {
  const m = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`))
  return m ? m[1] : null
}

/** The signed-in user for this request, or null. */
export async function currentUser(env, request) {
  const token = readCookie(request)
  if (!token) return null
  const user = await env.DB.prepare(
    'SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?'
  ).bind(await sha256(token), new Date().toISOString()).first()
  return user && !user.blocked ? user : null
}

export async function logout(env, request) {
  const token = readCookie(request)
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run()
}
