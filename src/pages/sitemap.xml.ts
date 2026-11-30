import type { APIRoute } from 'astro'
import { absoluteUrl, htmlLanguage, pageRoutes, pageUrl } from '../lib/site'
import { locales } from '../lib/types'

export const GET: APIRoute = ({ site }) => {
  const entries = site ? pageRoutes.map(({ locale, section }) => {
    const alternateLinks = locales.map(language =>
      `<xhtml:link rel="alternate" hreflang="${htmlLanguage[language]}" href="${absoluteUrl(pageUrl(language, section), site)}"/>`
    )
    return `<url><loc>${absoluteUrl(pageUrl(locale, section), site)}</loc>${alternateLinks.join('')}</url>`
  }) : []
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
