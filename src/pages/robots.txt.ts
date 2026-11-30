import type { APIRoute } from 'astro'
import { absoluteUrl, asset } from '../lib/site'

export const GET: APIRoute = ({ site }) => {
  const sitemap = absoluteUrl(asset('sitemap.xml'), site)
  return new Response(`User-agent: *\nAllow: /\n${sitemap ? `Sitemap: ${sitemap}\n` : ''}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
