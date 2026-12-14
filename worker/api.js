// Community API: profiles, works (editors approve before anything is public) and comments.
import { allText, saveText, textHistory, restoreText } from './sitetext.js'
import { HttpError, startLogin, verifyLogin, currentUser, logout, sessionCookie, uniqueSlug } from './auth.js'

export const CATEGORIES = ['essay', 'story', 'poetry', 'reflection', 'health', 'book']
const LANGS = ['en', 'zh']
const LIMITS = { name: 60, bio: 600, title: 200, summary: 500, body: 200000, comment: 4000, note: 1000 }
const COMMENTS_PER_HOUR = 20
const WORKS_PER_DAY = 20

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } })
const text = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max)
const oneLine = (v, max) => text(v, max).replace(/\s+/g, ' ')
const now = () => new Date().toISOString()

const publicUser = (u) => u && { id: u.id, name: u.name, slug: u.slug, bio: u.bio }
const meUser = (u) => u && { ...publicUser(u), email: u.email, lang: u.lang, role: u.role }

function requireUser(user) {
  if (!user) throw new HttpError(401, 'sign_in')
  return user
}
function requireEditor(user) {
  requireUser(user)
  if (user.role !== 'editor') throw new HttpError(403, 'editors_only')
  return user
}

const WORK_COLS = `w.id, w.title, w.summary, w.lang, w.category, w.status, w.editor_note, w.created_at, w.updated_at,
  w.submitted_at, w.published_at, w.author_id, u.name AS author_name, u.slug AS author_slug,
  (SELECT COUNT(*) FROM comments c WHERE c.target = 'work:' || w.id AND c.status = 'visible') AS comments`
const shapeWork = (w, withBody = false) => w && {
  id: w.id, title: w.title, summary: w.summary, lang: w.lang, category: w.category, status: w.status,
  editor_note: w.editor_note, created_at: w.created_at, updated_at: w.updated_at, submitted_at: w.submitted_at,
  published_at: w.published_at, comments: w.comments ?? 0,
  author: { id: w.author_id, name: w.author_name, slug: w.author_slug },
  ...(withBody && { body: w.body }),
}

function cleanWork(b) {
  const w = {
    title: oneLine(b.title, LIMITS.title),
    summary: oneLine(b.summary, LIMITS.summary),
    body: text(b.body, LIMITS.body),
    lang: LANGS.includes(b.lang) ? b.lang : 'en',
    category: CATEGORIES.includes(b.category) ? b.category : 'essay',
  }
  if (!w.title) throw new HttpError(400, 'need_title')
  if (b.submit && w.body.length < 50) throw new HttpError(400, 'too_short')
  return w
}

async function getWork(env, id) {
  return env.DB.prepare(`SELECT ${WORK_COLS}, w.body FROM works w JOIN users u ON u.id = w.author_id WHERE w.id = ?`).bind(Number(id) || 0).first()
}

/** A comment target is a published community work ("work:12") or one of the site's own posts ("post:<slug>"). */
async function checkTarget(env, target) {
  const t = String(target || '')
  let m = t.match(/^work:(\d{1,10})$/)
  if (m) {
    const w = await env.DB.prepare("SELECT id FROM works WHERE id = ? AND status = 'published'").bind(Number(m[1])).first()
    if (!w) throw new HttpError(404, 'not_found')
    return t
  }
  m = t.match(/^post:([\w%.-]{1,200})$/)
  if (m) return t
  throw new HttpError(400, 'bad_target')
}

const routes = []
const on = (method, pattern, handler) => {
  const keys = []
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)' }) + '$')
  routes.push({ method, re, keys, handler })
}

// ---- Sign-in ----
on('POST', '/api/auth/start', async ({ env, body }) => json(await startLogin(env, body)))
on('POST', '/api/auth/verify', async ({ env, body, url }) => {
  const { user, token, created, maxAge } = await verifyLogin(env, body)
  return json({ user: meUser(user), new: created },
    200, { 'Set-Cookie': sessionCookie(token, maxAge, url.protocol === 'https:') })
})
on('POST', '/api/auth/logout', async ({ env, request, url }) => {
  await logout(env, request)
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0, url.protocol === 'https:') })
})

// ---- Profile ----
on('GET', '/api/me', async ({ user }) => json({ user: meUser(user) }))
on('PUT', '/api/me', async ({ env, user, body }) => {
  requireUser(user)
  const name = oneLine(body.name, LIMITS.name) || user.name
  const bio = text(body.bio, LIMITS.bio)
  const lang = LANGS.includes(body.lang) ? body.lang : user.lang
  const slug = name !== user.name ? await uniqueSlug(env.DB, name, user.id) : user.slug
  const u = await env.DB.prepare('UPDATE users SET name = ?, bio = ?, lang = ?, slug = ? WHERE id = ? RETURNING *').bind(name, bio, lang, slug, user.id).first()
  return json({ user: meUser(u) })
})
on('GET', '/api/authors/:slug', async ({ env, params }) => {
  const u = await env.DB.prepare('SELECT * FROM users WHERE slug = ? AND blocked = 0').bind(params.slug).first()
  if (!u) throw new HttpError(404, 'not_found')
  const { results } = await env.DB.prepare(`SELECT ${WORK_COLS} FROM works w JOIN users u ON u.id = w.author_id
    WHERE w.author_id = ? AND w.status = 'published' ORDER BY w.published_at DESC`).bind(u.id).all()
  return json({ author: { ...publicUser(u), since: u.created_at }, works: results.map((w) => shapeWork(w)) })
})

// ---- Works ----
on('GET', '/api/works', async ({ env, url }) => {
  const p = url.searchParams
  const where = ["w.status = 'published'", 'u.blocked = 0']
  const args = []
  if (LANGS.includes(p.get('lang'))) { where.push('w.lang = ?'); args.push(p.get('lang')) }
  if (CATEGORIES.includes(p.get('cat'))) { where.push('w.category = ?'); args.push(p.get('cat')) }
  const q = oneLine(p.get('q'), 100)
  if (q) { where.push("(w.title LIKE ? ESCAPE '\\' OR w.summary LIKE ? ESCAPE '\\' OR u.name LIKE ? ESCAPE '\\')"); const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`; args.push(like, like, like) }
  const limit = Math.min(60, Math.max(1, Number(p.get('limit')) || 24))
  const offset = Math.max(0, Number(p.get('offset')) || 0)
  const { results } = await env.DB.prepare(`SELECT ${WORK_COLS} FROM works w JOIN users u ON u.id = w.author_id
    WHERE ${where.join(' AND ')} ORDER BY w.published_at DESC LIMIT ? OFFSET ?`).bind(...args, limit + 1, offset).all()
  return json({ works: results.slice(0, limit).map((w) => shapeWork(w)), more: results.length > limit })
})
on('GET', '/api/works/:id', async ({ env, user, params }) => {
  const w = await getWork(env, params.id)
  // Unpublished works are only visible to their author and to editors
  const mine = user && w && w.author_id === user.id
  if (!w || (w.status !== 'published' && !mine && user?.role !== 'editor')) throw new HttpError(404, 'not_found')
  return json({ work: shapeWork(w, true), mine: !!mine })
})
on('GET', '/api/my/works', async ({ env, user }) => {
  requireUser(user)
  const { results } = await env.DB.prepare(`SELECT ${WORK_COLS} FROM works w JOIN users u ON u.id = w.author_id
    WHERE w.author_id = ? ORDER BY w.updated_at DESC`).bind(user.id).all()
  return json({ works: results.map((w) => shapeWork(w)) })
})
on('POST', '/api/works', async ({ env, user, body }) => {
  requireUser(user)
  const today = await env.DB.prepare("SELECT COUNT(*) AS n FROM works WHERE author_id = ? AND created_at > datetime('now', '-1 day')").bind(user.id).first()
  if (today.n >= WORKS_PER_DAY) throw new HttpError(429, 'slow_down')
  const w = cleanWork(body)
  const status = body.submit ? 'submitted' : 'draft'
  const row = await env.DB.prepare(`INSERT INTO works (author_id, title, summary, body, lang, category, status, submitted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`).bind(user.id, w.title, w.summary, w.body, w.lang, w.category, status, body.submit ? now() : null).first()
  return json({ work: shapeWork(await getWork(env, row.id), true) }, 201)
})
on('PUT', '/api/works/:id', async ({ env, user, params, body }) => {
  requireUser(user)
  const old = await getWork(env, params.id)
  if (!old || old.author_id !== user.id) throw new HttpError(404, 'not_found')
  const w = cleanWork(body)
  // Any change to a published work goes back to the editors before it's public again
  const status = body.submit || old.status === 'published' || old.status === 'submitted' ? 'submitted' : 'draft'
  await env.DB.prepare(`UPDATE works SET title = ?, summary = ?, body = ?, lang = ?, category = ?, status = ?, updated_at = ?,
    submitted_at = CASE WHEN ? = 'submitted' AND status != 'submitted' THEN ? ELSE submitted_at END WHERE id = ?`)
    .bind(w.title, w.summary, w.body, w.lang, w.category, status, now(), status, now(), old.id).run()
  return json({ work: shapeWork(await getWork(env, old.id), true) })
})
on('DELETE', '/api/works/:id', async ({ env, user, params }) => {
  requireUser(user)
  const w = await getWork(env, params.id)
  if (!w || (w.author_id !== user.id && user.role !== 'editor')) throw new HttpError(404, 'not_found')
  await env.DB.batch([
    env.DB.prepare('DELETE FROM reports WHERE comment_id IN (SELECT id FROM comments WHERE target = ?)').bind(`work:${w.id}`),
    env.DB.prepare('DELETE FROM comments WHERE target = ?').bind(`work:${w.id}`),
    env.DB.prepare('DELETE FROM works WHERE id = ?').bind(w.id),
  ])
  return json({ ok: true })
})

// ---- Editors ----
on('GET', '/api/editor/queue', async ({ env, user }) => {
  requireEditor(user)
  const { results } = await env.DB.prepare(`SELECT ${WORK_COLS} FROM works w JOIN users u ON u.id = w.author_id
    WHERE w.status = 'submitted' ORDER BY w.submitted_at`).all()
  const reported = await env.DB.prepare(`SELECT c.id, c.target, c.body, c.status, c.created_at, u.name AS author_name, u.slug AS author_slug,
      COUNT(r.id) AS reports, GROUP_CONCAT(r.reason, ' · ') AS reasons
    FROM reports r JOIN comments c ON c.id = r.comment_id JOIN users u ON u.id = c.user_id
    WHERE c.status = 'visible' GROUP BY c.id ORDER BY reports DESC, c.created_at DESC LIMIT 100`).all()
  return json({ works: results.map((w) => shapeWork(w)), reported_comments: reported.results })
})
on('POST', '/api/editor/works/:id', async ({ env, user, params, body }) => {
  requireEditor(user)
  const w = await getWork(env, params.id)
  if (!w) throw new HttpError(404, 'not_found')
  const note = text(body.note, LIMITS.note)
  if (body.action === 'publish') {
    await env.DB.prepare("UPDATE works SET status = 'published', editor_note = ?, published_at = COALESCE(published_at, ?) WHERE id = ?").bind(note, now(), w.id).run()
  } else if (body.action === 'reject') {
    if (!note) throw new HttpError(400, 'need_note')
    await env.DB.prepare("UPDATE works SET status = 'rejected', editor_note = ? WHERE id = ?").bind(note, w.id).run()
  } else throw new HttpError(400, 'bad_action')
  return json({ work: shapeWork(await getWork(env, w.id)) })
})
on('POST', '/api/editor/comments/:id', async ({ env, user, params, body }) => {
  requireEditor(user)
  if (!['hide', 'show', 'dismiss'].includes(body.action)) throw new HttpError(400, 'bad_action')
  const id = Number(params.id) || 0
  if (body.action === 'dismiss') await env.DB.prepare('DELETE FROM reports WHERE comment_id = ?').bind(id).run()
  else await env.DB.prepare('UPDATE comments SET status = ? WHERE id = ?').bind(body.action === 'hide' ? 'hidden' : 'visible', id).run()
  return json({ ok: true })
})

// ---- Comments ----
on('GET', '/api/comments', async ({ env, user, url }) => {
  const target = String(url.searchParams.get('target') || '')
  const editor = user?.role === 'editor'
  const { results } = await env.DB.prepare(`SELECT c.id, c.body, c.status, c.created_at, c.user_id, u.name AS author_name, u.slug AS author_slug
    FROM comments c JOIN users u ON u.id = c.user_id WHERE c.target = ? ${editor ? '' : "AND c.status = 'visible' AND u.blocked = 0"}
    ORDER BY c.created_at LIMIT 500`).bind(target).all()
  return json({
    comments: results.map((c) => ({
      id: c.id, body: c.body, status: c.status, created_at: c.created_at, mine: c.user_id === user?.id,
      author: { name: c.author_name, slug: c.author_slug },
    })),
    can_moderate: editor,
  })
})
on('POST', '/api/comments', async ({ env, user, body }) => {
  requireUser(user)
  const target = await checkTarget(env, body.target)
  const msg = text(body.body, LIMITS.comment)
  if (!msg) throw new HttpError(400, 'empty')
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM comments WHERE user_id = ? AND created_at > datetime('now', '-1 hour')").bind(user.id).first()
  if (recent.n >= COMMENTS_PER_HOUR) throw new HttpError(429, 'slow_down')
  const c = await env.DB.prepare('INSERT INTO comments (target, user_id, body) VALUES (?, ?, ?) RETURNING id, body, status, created_at').bind(target, user.id, msg).first()
  return json({ comment: { ...c, mine: true, author: { name: user.name, slug: user.slug } } }, 201)
})
on('DELETE', '/api/comments/:id', async ({ env, user, params }) => {
  requireUser(user)
  const c = await env.DB.prepare('SELECT * FROM comments WHERE id = ?').bind(Number(params.id) || 0).first()
  if (!c || (c.user_id !== user.id && user.role !== 'editor')) throw new HttpError(404, 'not_found')
  await env.DB.batch([
    env.DB.prepare('DELETE FROM reports WHERE comment_id = ?').bind(c.id),
    env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(c.id),
  ])
  return json({ ok: true })
})
on('POST', '/api/comments/:id/report', async ({ env, user, params, body }) => {
  requireUser(user)
  const c = await env.DB.prepare("SELECT id FROM comments WHERE id = ? AND status = 'visible'").bind(Number(params.id) || 0).first()
  if (!c) throw new HttpError(404, 'not_found')
  await env.DB.prepare('INSERT OR IGNORE INTO reports (comment_id, user_id, reason) VALUES (?, ?, ?)').bind(c.id, user.id, oneLine(body.reason, 200)).run()
  return json({ ok: true })
})

// ---- Edit site: text editors have retyped ----
on('GET', '/api/text', async ({ env }) => json({ text: await allText(env) }))
on('PUT', '/api/editor/text', async ({ env, user, body }) => json(await saveText(env, requireEditor(user), body)))
on('GET', '/api/editor/text/history', async ({ env, user }) => { requireEditor(user); return json({ history: await textHistory(env) }) })
on('POST', '/api/editor/text/history/:id/restore', async ({ env, user, params }) => json(await restoreText(env, requireEditor(user), params.id)))

/** Handles /api/* requests. Errors come back as { error: code } for the pages to translate. */
export async function handleApi(request, env) {
  const url = new URL(request.url)
  const method = request.method
  try {
    let body = {}
    if (!['GET', 'HEAD'].includes(method)) {
      // Writes must come from this site: JSON only, and the Origin (when sent) must match
      const origin = request.headers.get('origin')
      if (origin && origin !== url.origin) throw new HttpError(403, 'bad_origin')
      if (!(request.headers.get('content-type') || '').includes('application/json')) throw new HttpError(415, 'json_only')
      body = await request.json().catch(() => null)
      if (!body || typeof body !== 'object') throw new HttpError(400, 'bad_json')
    }
    for (const r of routes) {
      if (r.method !== method) continue
      const m = url.pathname.match(r.re)
      if (!m) continue
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]))
      const user = await currentUser(env, request)
      return await r.handler({ request, env, url, params, body, user })
    }
    return json({ error: 'not_found' }, 404)
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status)
    console.error(e)
    return json({ error: 'server' }, 500)
  }
}
