import { describe, it, expect } from 'vitest'
import { exports } from 'cloudflare:workers'
import { slugify } from '../worker/auth.js'

// A tiny client that keeps its own session cookie, like a browser would
function client() {
  let cookie = ''
  const call = async (method, path, body, headers = {}) => {
    const res = await exports.default.fetch(new Request(`https://3bridges.test${path}`, {
      method,
      headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }))
    const set = res.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0]
    return { status: res.status, data: await res.json().catch(() => null), headers: res.headers }
  }
  return {
    call,
    get: (p) => call('GET', p),
    post: (p, b = {}) => call('POST', p, b),
    put: (p, b = {}) => call('PUT', p, b),
    del: (p) => call('DELETE', p, {}),
    async signIn(email) {
      const s = await call('POST', '/api/auth/start', { email })
      expect(s.status).toBe(200)
      const v = await call('POST', '/api/auth/verify', { email, code: s.data.dev_code })
      expect(v.status).toBe(200)
      return v.data.user
    },
  }
}

const BODY = 'A bridge is not built in a day. '.repeat(5)

describe('sign-in', () => {
  it('signs in with an emailed code and sets a secure session cookie', async () => {
    const c = client()
    expect((await c.get('/api/me')).data.user).toBeNull()
    const s = await c.post('/api/auth/start', { email: 'Reader@Example.com ' })
    expect(s.data.dev_code).toMatch(/^\d{6}$/)
    const v = await c.post('/api/auth/verify', { email: 'reader@example.com', code: s.data.dev_code })
    expect(v.data.new).toBe(true)
    expect(v.headers.get('set-cookie')).toMatch(/HttpOnly; SameSite=Lax; Max-Age=\d+; Secure/)
    expect((await c.get('/api/me')).data.user).toMatchObject({ email: 'reader@example.com', role: 'reader', slug: 'reader' })
    await c.post('/api/auth/logout')
    expect((await c.get('/api/me')).data.user).toBeNull()
  })
  it('rejects wrong codes and locks the code after 5 tries', async () => {
    const c = client()
    const s = await c.post('/api/auth/start', { email: 'guess@example.com' })
    const wrong = s.data.dev_code === '000000' ? '111111' : '000000'
    for (let i = 0; i < 5; i++) expect((await c.post('/api/auth/verify', { email: 'guess@example.com', code: wrong })).data.error).toBe('wrong_code')
    expect((await c.post('/api/auth/verify', { email: 'guess@example.com', code: s.data.dev_code })).data.error).toBe('code_expired')
  })
  it('limits how many codes one email can ask for', async () => {
    const c = client()
    for (let i = 0; i < 5; i++) expect((await c.post('/api/auth/start', { email: 'many@example.com' })).status).toBe(200)
    expect((await c.post('/api/auth/start', { email: 'many@example.com' })).status).toBe(429)
    expect((await c.post('/api/auth/start', { email: 'not-an-email' })).data.error).toBe('bad_email')
  })
  it('makes EDITOR_EMAILS editors', async () => {
    expect((await client().signIn('editor@example.com')).role).toBe('editor')
  })
  it('refuses writes from other sites and non-JSON bodies', async () => {
    const c = client()
    expect((await c.call('POST', '/api/auth/start', { email: 'x@example.com' }, { Origin: 'https://evil.example' })).status).toBe(403)
    const res = await exports.default.fetch(new Request('https://3bridges.test/api/auth/start', { method: 'POST', body: 'email=x@example.com', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }))
    expect(res.status).toBe(415)
  })
  it('makes URL-safe author slugs', () => {
    expect(slugify('Lǐ Míng')).toBe('li-ming')
    expect(slugify('方天亮')).toBe('author')
  })
})

describe('works and editor review', () => {
  it('keeps works private until an editor publishes them', async () => {
    const author = client(); const reader = client(); const editor = client()
    await author.signIn('writer@example.com')
    await author.put('/api/me', { name: 'Wang Fang', bio: 'I write about rivers.', lang: 'zh' })
    await editor.signIn('editor@example.com')

    const draft = await author.post('/api/works', { title: '河流', summary: '关于河流', body: BODY, lang: 'zh', category: 'poetry' })
    expect(draft.status).toBe(201)
    const id = draft.data.work.id
    expect(draft.data.work.status).toBe('draft')
    expect((await reader.get(`/api/works/${id}`)).status).toBe(404)

    expect((await author.put(`/api/works/${id}`, { title: '河流', summary: '关于河流', body: 'short', submit: true })).data.error).toBe('too_short')
    expect((await author.put(`/api/works/${id}`, { title: '河流', summary: '关于河流', body: BODY, lang: 'zh', category: 'poetry', submit: true })).data.work.status).toBe('submitted')

    expect((await reader.get('/api/editor/queue')).status).toBe(401)
    expect((await author.get('/api/editor/queue')).status).toBe(403)
    const queue = await editor.get('/api/editor/queue')
    expect(queue.data.works.map((w) => w.id)).toContain(id)
    expect((await editor.get(`/api/works/${id}`)).data.work.body).toBe(BODY.trim())

    expect((await editor.post(`/api/editor/works/${id}`, { action: 'reject' })).data.error).toBe('need_note')
    await editor.post(`/api/editor/works/${id}`, { action: 'publish', note: 'Lovely.' })
    const pub = await reader.get(`/api/works/${id}`)
    expect(pub.data.work).toMatchObject({ status: 'published', lang: 'zh', author: { name: 'Wang Fang', slug: 'wang-fang' } })

    expect((await reader.get('/api/works?lang=zh')).data.works.map((w) => w.id)).toContain(id)
    expect((await reader.get('/api/works?lang=en')).data.works.map((w) => w.id)).not.toContain(id)
    expect((await reader.get('/api/works?q=河')).data.works.map((w) => w.id)).toContain(id)
    expect((await reader.get('/api/authors/wang-fang')).data.works.map((w) => w.id)).toEqual([id])

    // Editing a published work sends it back for review
    await author.put(`/api/works/${id}`, { title: '河流（修订）', body: BODY, lang: 'zh', category: 'poetry' })
    expect((await reader.get(`/api/works/${id}`)).status).toBe(404)
    expect((await author.get('/api/my/works')).data.works[0].status).toBe('submitted')
  })
  it('only lets authors change their own works', async () => {
    const a = client(); const b = client()
    await a.signIn('a@example.com'); await b.signIn('b@example.com')
    const { data } = await a.post('/api/works', { title: 'Mine', body: BODY })
    expect((await b.put(`/api/works/${data.work.id}`, { title: 'Stolen', body: BODY })).status).toBe(404)
    expect((await b.del(`/api/works/${data.work.id}`)).status).toBe(404)
    expect((await a.del(`/api/works/${data.work.id}`)).status).toBe(200)
    expect((await client().post('/api/works', { title: 'x', body: BODY })).status).toBe(401)
  })
})

describe('comments', () => {
  it('lets signed-in readers comment, report, and editors hide', async () => {
    const r = client(); const other = client(); const ed = client(); const anon = client()
    await r.signIn('commenter@example.com'); await other.signIn('other@example.com'); await ed.signIn('editor@example.com')
    const target = 'post:the-afternoon-no-one-was-watching-am-i-still-a-good-person'
    expect((await anon.post('/api/comments', { target, body: 'hi' })).status).toBe(401)
    const c = await r.post('/api/comments', { target, body: '  Thank you for this.  ' })
    expect(c.status).toBe(201)
    expect(c.data.comment.body).toBe('Thank you for this.')
    expect((await anon.get(`/api/comments?target=${target}`)).data.comments).toHaveLength(1)

    await other.post(`/api/comments/${c.data.comment.id}/report`, { reason: 'spam' })
    expect((await ed.get('/api/editor/queue')).data.reported_comments.map((x) => x.id)).toContain(c.data.comment.id)
    await ed.post(`/api/editor/comments/${c.data.comment.id}`, { action: 'hide' })
    expect((await anon.get(`/api/comments?target=${target}`)).data.comments).toHaveLength(0)
    expect((await ed.get(`/api/comments?target=${target}`)).data.comments[0].status).toBe('hidden')
  })
  it('only allows comments on published works', async () => {
    const a = client()
    await a.signIn('drafter@example.com')
    const { data } = await a.post('/api/works', { title: 'Draft', body: BODY })
    expect((await a.post('/api/comments', { target: `work:${data.work.id}`, body: 'hi' })).status).toBe(404)
    expect((await a.post('/api/comments', { target: 'nonsense', body: 'hi' })).status).toBe(400)
  })
})

describe('edit site text', () => {
  it('lets editors retype text, cleans markup, and keeps a history to put it back', async () => {
    const reader = client(); await reader.signIn('reader-text@example.com')
    expect((await reader.put('/api/editor/text', { key: 'home.h1', lang: 'en', value: 'Hi' })).status).toBe(403)

    const ed = client(); await ed.signIn('editor@example.com')
    expect((await ed.put('/api/editor/text', { key: 'home.h1', lang: 'en', value: 'Pause. Breathe.' })).status).toBe(200)
    const html = await ed.put('/api/editor/text', {
      key: 'privacy.3', lang: 'zh', html: true,
      value: '<b class="x">Hi</b> <a href="javascript:alert(1)" onclick="x()">bad</a> <a href="terms.html">ok</a><script>alert(1)</script><div style="color:red">text</div><span class="num">01</span>',
    })
    expect(html.data.value).toBe('<b class="x">Hi</b> <a>bad</a> <a href="terms.html">ok</a>text<span class="num">01</span>')
    expect((await ed.put('/api/editor/text', { key: 'Bad Key!', lang: 'en', value: 'x' })).status).toBe(400)
    expect((await ed.put('/api/editor/text', { key: 'home.h1', lang: 'fr', value: 'x' })).status).toBe(400)
    // 3q.org.uk's texts share the table but can't be changed from here
    expect((await ed.put('/api/editor/text', { key: '3q.zh.abc', lang: 'zh', value: 'x' })).status).toBe(400)

    const all = await reader.get('/api/text')
    expect(all.data.text['home.h1']).toEqual({ en: 'Pause. Breathe.' })
    expect(all.data.text['privacy.3'].zh).toContain('terms.html')

    // Empty puts the built-in text back; history can undo that
    await ed.put('/api/editor/text', { key: 'home.h1', lang: 'en', value: '' })
    expect((await reader.get('/api/text')).data.text['home.h1']).toBeUndefined()
    expect((await reader.get('/api/editor/text/history')).status).toBe(403)
    const h = (await ed.get('/api/editor/text/history')).data.history
    expect(h[0]).toMatchObject({ key: 'home.h1', before: 'Pause. Breathe.', after: null })
    await ed.post(`/api/editor/text/history/${h[0].id}/restore`)
    expect((await reader.get('/api/text')).data.text['home.h1']).toEqual({ en: 'Pause. Breathe.' })
  })
})
