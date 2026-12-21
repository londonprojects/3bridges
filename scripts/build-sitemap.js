// Writes sitemap.xml: every public page plus every post in data.js. Run with: npm run sitemap
// Left out on purpose: noindex pages (account, write, editor, 404) and the bare post/work/author templates.
import { readFileSync, writeFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const ORIGIN = 'https://3bridges.org.uk'
const PAGES = ['/', '/works', '/community', '/reading', '/membership', '/privacy', '/terms']
const root = new URL('../', import.meta.url)

const window = {}
runInNewContext(readFileSync(new URL('data.js', root), 'utf8'), { window })

// Some slugs are stored percent-encoded; decode first so they are encoded once, as in post.html's canonical link
const posts = window.FTL.posts.map((p) => '/post?p=' + encodeURIComponent(decodeURIComponent(p.slug)))
const xml = (s) => s.replace(/&/g, '&amp;').replace(/'/g, '&apos;')
const urls = [...new Set([...PAGES, ...posts])]

writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${xml(ORIGIN + u)}</loc></url>`).join('\n')}
</urlset>
`)
console.log(`sitemap.xml: ${urls.length} addresses`)
