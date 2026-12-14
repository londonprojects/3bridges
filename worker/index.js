// The Worker runs only for /api/* (community features) and /q3/* (analytics proxy) – see run_worker_first in
// wrangler.jsonc. Every other request is a static file from the repository.
import { handleApi } from './api.js'
import { posthogProxy, PROXY_PATH } from './posthog.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === PROXY_PATH || pathname.startsWith(PROXY_PATH + '/')) return posthogProxy(request)
    if (pathname.startsWith('/api/')) return handleApi(request, env)
    return env.ASSETS.fetch(request)
  },
}
