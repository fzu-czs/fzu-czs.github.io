import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = join(root, 'dist')
const readData = name => JSON.parse(readFileSync(join(root, 'src/data', `${name}.json`), 'utf8'))
const readBuild = path => readFileSync(join(dist, path), 'utf8')
const site = process.env.SITE_URL?.trim()
const base = (process.env.BASE_PATH || '').trim().replace(/^\/+|\/+$/g, '')
const prefix = base ? `/${base}/` : '/'
const sections = Object.keys(readData('site').pages)
const locales = ['zh', 'en']
const lang = { zh: 'zh-CN', en: 'en' }
const route = (locale, section) => [
  locale === 'en' ? 'en' : '', section === 'home' ? '' : section,
].filter(Boolean).map(segment => `${segment}/`).join('')

const profile = readData('profile')
const publications = readData('publications')
const projectIds = new Set(readData('projects').map(project => project.id))
const publicationIds = new Map(publications.map(publication => [publication.id, publication]))
assert.equal(publicationIds.size, publications.length, 'Publication IDs must be unique')
for (const item of readData('news')) {
  if (item.publicationId) assert(publicationIds.has(item.publicationId), `Unknown publication in news item ${item.id}`)
  if (item.projectId) assert(projectIds.has(item.projectId), `Unknown project in news item ${item.id}`)
}
for (const { id, status, doi, title } of publications) {
  assert(/^[a-z0-9-]+$/.test(id), `Invalid BibTeX filename for ${id}`)
  assert(['published', 'accepted'].includes(status), `Invalid status for ${id}`)
  if (doi) assert(/^10\.\d{4,9}\/[^\s]+$/.test(doi), `Invalid DOI for ${id}`)
  const bibliography = readBuild(`bibtex/${id}.bib`)
  assert(bibliography.includes(title), `BibTeX title missing for ${id}`)
  if (status === 'accepted') assert(bibliography.includes('Accepted for publication'), `Acceptance note missing for ${id}`)
}
for (const patent of readData('patents')) {
  if (patent.status === 'granted') {
    assert(patent.grantNumber && patent.recordUrl, `Missing public grant record for ${patent.id}`)
  }
  if (patent.inventors) {
    assert.equal(patent.inventors[patent.inventorRank - 1], profile.name.zh, `Inventor rank mismatch in ${patent.id}`)
  }
}

const pages = new Map()
for (const locale of locales) {
  for (const section of sections) {
    const path = route(locale, section)
    const html = readBuild(`${path}index.html`)
    pages.set(path, html)
    assert(html.includes(`<html lang="${lang[locale]}"`), `Incorrect language for ${path || '/'}`)
    assert(/<title>[^<]+<\/title>/.test(html), `Missing title for ${path || '/'}`)
    assert(html.includes('name="description"') && html.includes('property="og:title"'), `Missing SEO metadata for ${path || '/'}`)
    const alternate = `${prefix}${route(locale === 'zh' ? 'en' : 'zh', section)}`
    assert(html.includes(`class="language-switch" href="${alternate}"`), `Language switch points to the wrong page for ${path || '/'}`)
    if (site) {
      const canonical = new URL(`${prefix}${path}`, site).href
      assert(html.includes(`rel="canonical" href="${canonical}"`), `Canonical URL is incorrect for ${path || '/'}`)
      assert(html.includes('property="og:image"') && html.includes('hreflang="x-default"'), `Sharing or locale metadata is missing for ${path || '/'}`)
    }
    if (section === 'home') {
      assert(html.includes('"@type":"Person"') && html.includes(profile.email), `Person metadata is missing for ${path || '/'}`)
      assert(html.includes(`${prefix}${profile.portrait.path}`), `Portrait is missing for ${path || '/'}`)
    }
    if (section === 'publications') {
      assert.equal([...html.matchAll(/data-publication="/g)].length, publications.length, `Publication count differs for ${path}`)
    }
  }
}

function verifyLink(value, current, html) {
  if (value.startsWith('#') && value.length > 1) {
    assert(html.includes(`id="${decodeURIComponent(value.slice(1))}"`), `Missing local anchor ${value} in ${current || '/'}`)
    return
  }
  if (!value.startsWith('/') || value.startsWith('//')) return
  const url = new URL(value, 'https://check.invalid')
  assert(url.pathname.startsWith(prefix), `Link escapes the configured site path in ${current || '/'}`)
  const path = decodeURIComponent(url.pathname.slice(prefix.length))
  const file = path === '' || path.endsWith('/') ? `${path}index.html` : path
  assert(existsSync(join(dist, file)), `Missing internal link target ${value} in ${current || '/'}`)
  if (url.hash && pages.has(path)) {
    assert(pages.get(path).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `Missing anchor target ${value} in ${current || '/'}`)
  }
}
for (const [path, html] of pages) {
  for (const [, value] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) verifyLink(value, path, html)
}
const sitemap = readBuild('sitemap.xml')
const robots = readBuild('robots.txt')
assert(robots.includes('Allow: /'), 'robots.txt must allow indexing')
if (site) {
  assert.equal([...sitemap.matchAll(/<loc>/g)].length, pages.size, 'Sitemap page count differs')
  assert(robots.includes(`Sitemap: ${new URL(`${prefix}sitemap.xml`, site).href}`), 'robots.txt sitemap URL differs')
}

const confidentialMarkers = [
  /(?:^|[^\d.])(?:\+?86[\s-]?)?1[3-9]\d{9}(?![\d.])/,
  /(?:ghp_|gho_|github_pat_|sk-proj-|AKIA)[A-Za-z0-9_-]{16,}/,
  /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/,
  /政治面貌|出生日期|身份证号|籍贯/,
]
function auditDirectory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      auditDirectory(path)
      continue
    }
    assert(!/\.(?:docx?|env|zip|map)$/i.test(entry.name), `Unexpected public file: ${entry.name}`)
    if (/\.(?:html|bib|js|css|json|txt|xml|svg)$/i.test(entry.name)) {
      const contents = readFileSync(path, 'utf8')
      assert(!confidentialMarkers.some(marker => marker.test(contents)), `Possible private data in public file: ${entry.name}`)
    }
  }
}
auditDirectory(dist)
console.log(`Verified ${pages.size} pages, ${publications.length} BibTeX files, internal links, indexing metadata, and public-file checks.`)
