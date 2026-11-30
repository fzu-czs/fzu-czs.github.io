import { defineConfig } from 'astro/config'

const site = process.env.SITE_URL?.trim()
const basePath = (process.env.BASE_PATH ?? '').trim().replace(/^\/+|\/+$/g, '')

if (site) {
  const url = new URL(site)
  if (!['https:', 'http:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('SITE_URL must be an http(s) origin, for example https://username.github.io')
  }
}
if (basePath && !/^[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)*$/.test(basePath)) {
  throw new Error('BASE_PATH must be a URL path such as /repository')
}

export default defineConfig({
  ...(site ? { site } : {}),
  base: basePath ? `/${basePath}` : '/',
  output: 'static',
  server: { host: '127.0.0.1' },
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
})
