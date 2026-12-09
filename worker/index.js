// PostHog reverse proxy. The pages send analytics to /q3/… on this site's own domain and this Worker passes them
// on to PostHog EU, because ad blockers block requests to posthog.com. /q3/static/… is the PostHog script
// (cached); everything else is the event API. Every other request goes straight to the static files: wrangler.jsonc
// has run_worker_first: ["/q3/*"], so normal page loads never run this code.
const PROXY_PATH = '/q3'
const API_HOST = 'eu.i.posthog.com'
const ASSET_HOST = 'eu-assets.i.posthog.com'

async function posthogProxy(request) {
  const url = new URL(request.url)
  const path = url.pathname.slice(PROXY_PATH.length) || '/'
  const isAsset = path.startsWith('/static/')
  const target = `https://${isAsset ? ASSET_HOST : API_HOST}${path}${url.search}`

  const headers = new Headers(request.headers)
  headers.delete('cookie') // this site's cookies never go to PostHog
  headers.delete('host')
  // Cookieless mode counts unique visitors with a daily hash that includes the visitor's IP, so pass the real one on
  const ip = request.headers.get('cf-connecting-ip')
  if (ip) headers.set('x-forwarded-for', ip)

  const hasBody = !['GET', 'HEAD'].includes(request.method)
  const res = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: 'manual',
    ...(isAsset ? { cf: { cacheEverything: true, cacheTtl: 3600 } } : {}),
  })
  const out = new Response(res.body, res)
  out.headers.delete('set-cookie')
  return out
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === PROXY_PATH || pathname.startsWith(PROXY_PATH + '/')) return posthogProxy(request)
    return env.ASSETS.fetch(request)
  },
}
