// "Edit site": editors retype the site's text in place. Saved per text key and language;
// everything not saved here shows the text built into the pages.
import { HttpError } from './auth.js'

// 3q.org.uk keeps its texts in the same table, all starting "3q."
export const KEY = /^(?!3q\.)[a-z0-9][a-z0-9_.-]{0,79}$/
const LANGS = ['en', 'zh']
const MAX = 8000

// Markup editors may keep: emphasis, line breaks, links and styled spans. Everything else is reduced to its text.
const KEEP = new Set(['em', 'i', 'strong', 'b', 'br', 'a', 'span', 'small'])
const DROP = 'script, style, iframe, object, embed, template, noscript, svg, math, form, input, textarea, select, button, img, video, audio, link, meta, head, title'
const SAFE_HREF = /^(https?:\/\/[^\s"'<>]+|mailto:[^\s"'<>]+|\/(?!\/)[^\s"'<>]*|#[\w-]*|[a-z0-9][\w-]*\.html(\?[^\s"'<>]*)?(#[\w-]*)?)$/i
const SAFE_CLASS = /^[a-z][a-z0-9 _-]{0,60}$/i

export async function cleanHtml(html) {
  const res = new HTMLRewriter()
    .on(DROP, { element: (e) => e.remove() })
    .on('*', {
      element(e) {
        if (!KEEP.has(e.tagName)) return e.removeAndKeepContent()
        const href = e.tagName === 'a' ? (e.getAttribute('href') || '').trim() : null
        const cls = (e.getAttribute('class') || '').trim()
        for (const [name] of [...e.attributes]) e.removeAttribute(name)
        if (href !== null && SAFE_HREF.test(href)) e.setAttribute('href', href)
        if (cls && SAFE_CLASS.test(cls)) e.setAttribute('class', cls)
      },
    })
    .onDocument({ comments: (c) => c.remove() })
    .transform(new Response(`<body>${html}</body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))
  return (await res.text()).replace(/^<body>|<\/body>$/g, '').trim()
}

/** { key: { en?, zh? } } for every edited text */
export async function allText(env) {
  const { results } = await env.DB.prepare("SELECT key, lang, value FROM site_text WHERE key NOT LIKE '3q.%'").all()
  const out = {}
  for (const r of results) (out[r.key] ||= {})[r.lang] = r.value
  return out
}

/** Save (or with an empty value, put back) one text. `html` texts keep links and emphasis; others are plain. */
export async function saveText(env, user, body) {
  const key = String(body?.key || '')
  const lang = String(body?.lang || '')
  if (!KEY.test(key) || !LANGS.includes(lang)) throw new HttpError(400, 'bad_text')
  const html = body?.html ? 1 : 0
  let value = String(body?.value ?? '').replace(/\r\n?/g, '\n').replace(/ /g, ' ').trim()
  if (value.length > MAX) throw new HttpError(400, 'too_long')
  value = html ? await cleanHtml(value) : value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
  const empty = !value.replace(/<br\s*\/?>/gi, '').replace(/&nbsp;/g, '').trim()
  const before = await env.DB.prepare('SELECT value FROM site_text WHERE key = ? AND lang = ?').bind(key, lang).first()
  const now = new Date().toISOString()
  const log = (after) => env.DB.prepare('INSERT INTO site_text_history (key, lang, before, after, html, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(key, lang, before?.value ?? null, after, html, user.id, now)
  if (empty) {
    if (!before) return { key, lang, value: null }
    await env.DB.batch([env.DB.prepare('DELETE FROM site_text WHERE key = ? AND lang = ?').bind(key, lang), log(null)])
    return { key, lang, value: null }
  }
  if (before?.value === value) return { key, lang, value }
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO site_text (key, lang, value, html, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT (key, lang) DO UPDATE SET value = excluded.value, html = excluded.html, updated_by = excluded.updated_by, updated_at = excluded.updated_at`)
      .bind(key, lang, value, html, user.id, now),
    log(value),
  ])
  return { key, lang, value }
}

export async function textHistory(env) {
  const { results } = await env.DB.prepare(`SELECT h.id, h.key, h.lang, h.before, h.after, h.created_at, u.name AS by_name
    FROM site_text_history h LEFT JOIN users u ON u.id = h.user_id WHERE h.key NOT LIKE '3q.%' ORDER BY h.id DESC LIMIT 100`).all()
  return results
}

/** Put a text back to what it was before one change */
export async function restoreText(env, user, id) {
  const h = await env.DB.prepare("SELECT key, lang, before, html FROM site_text_history WHERE id = ? AND key NOT LIKE '3q.%'").bind(Number(id) || 0).first()
  if (!h) throw new HttpError(404, 'not_found')
  return saveText(env, user, { key: h.key, lang: h.lang, value: h.before ?? '', html: !!h.html })
}
