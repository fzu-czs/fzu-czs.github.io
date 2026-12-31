import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { publicationStatus } from '../src/lib/ui.ts'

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
const projects = readData('projects')
const patents = readData('patents')
const news = readData('news')
const projectIds = new Set(projects.map(project => project.id))
const publicationIds = new Map(publications.map(publication => [publication.id, publication]))
assert.equal(publicationIds.size, publications.length, 'Publication IDs must be unique')
for (const item of news) {
  if (item.publicationId) assert(publicationIds.has(item.publicationId), `Unknown publication in news item ${item.id}`)
  if (item.projectId) assert(projectIds.has(item.projectId), `Unknown project in news item ${item.id}`)
}
for (const { id, status, doi, title, year, issueYear, authors } of publications) {
  assert(/^[a-z0-9-]+$/.test(id), `Invalid BibTeX filename for ${id}`)
  assert(['published', 'accepted'].includes(status), `Invalid status for ${id}`)
  if (doi) assert(/^10\.\d{4,9}\/[^\s]+$/.test(doi), `Invalid DOI for ${id}`)
  const bibliography = readBuild(`bibtex/${id}.bib`)
  assert(bibliography.includes(title), `BibTeX title missing for ${id}`)
  assert(bibliography.includes(`{${id},`), `BibTeX key mismatch for ${id}`)
  assert(bibliography.includes(`author = {${authors.map(a => a.name).join(' and ')}}`), `BibTeX authors differ for ${id}`)
  assert(bibliography.includes(`year = {${issueYear ?? year}}`), `BibTeX publication year differs for ${id}`)
  if (doi) assert(bibliography.includes(`doi = {${doi}}`), `BibTeX DOI differs for ${id}`)
  assert.equal(bibliography.includes('note = {Accepted for publication}'), status === 'accepted', `BibTeX status differs for ${id}`)
}
for (const patent of patents) {
  if (patent.status === 'granted') {
    assert(patent.grantNumber && patent.recordUrl, `Missing public grant record for ${patent.id}`)
  }
  if (patent.inventors) {
    assert.equal(patent.inventors[patent.inventorRank - 1], profile.name.zh, `Inventor rank mismatch in ${patent.id}`)
  }
}

// Check all stable deep links in both languages, even if no page currently links to them.
const grants = patents.filter(p => p.status === 'granted' && p.grantDate && p.grantNumber && p.recordUrl)
const records = {
  research: readData('research'), honors: readData('honors'),
  publications, projects, patents, news: [...news, ...grants.map(p => ({ id: `grant-${p.id}` }))],
}

const decode = value => value.replaceAll('&quot;', '"').replace(/&apos;|&#39;|&#x27;/gi, "'")
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
const compact = value => value.replace(/\s+/g, '')
function verifyPublications(html, path, locale) {
  const articles = new Map()
  for (const [, tag, content] of html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)) {
    const attrs = Object.fromEntries([...tag.matchAll(/\s([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k, decode(v)]))
    if (attrs['data-publication']) articles.set(attrs['data-publication'], { attrs, content })
  }
  for (const p of publications) {
    const key = `${path}#${p.id}`
    const row = articles.get(p.id)
    assert(row && row.attrs.id === p.id, `Publication anchor mismatch at ${key}`)
    const { attrs, content } = row
    const filters = { status: p.status, year: p.year, kind: p.kind, venue: p.venue, ccf: p.ccf ?? 'unspecified' }
    for (const [name, value] of Object.entries(filters)) {
      assert.equal(attrs[`data-${name}`], String(value), `Incorrect ${name} filter at ${key}`)
    }
    const text = compact(decode(content.replace(/<[^>]*>/g, '')))
    const authors = p.authors.map(a => a.name + (a.coFirst ? '†' : '') + (a.corresponding ? '*' : ''))
    assert(text.includes(compact(authors.join(p.language === 'zh-CN' ? '、' : ','))), `Author order or markers differ at ${key}`)
    assert(text.includes(compact(p.title)), `Missing title at ${key}`)
    assert(text.includes(compact(publicationStatus[p.status][locale])), `Missing status at ${key}`)
    if (p.yearNote) assert(text.includes(compact(p.yearNote[locale])), `Missing year note at ${key}`)
    assert(content.includes(`href="${prefix}bibtex/${p.id}.bib"`), `Missing BibTeX download at ${key}`)
  }
}

const archivedHistory = readData('biography').filter(item => item.category !== 'service')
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
    const switchLink = html.match(/<a\b[^>]*\sdata-language-switch\b[^>]*>/)?.[0]
    assert(switchLink?.includes(`href="${alternate}"`), `Language switch points to the wrong page for ${path || '/'}`)
    const anchors = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1])
    for (const { id } of records[section] ?? []) {
      assert.equal(anchors.filter(anchor => anchor === id).length, 1, `Missing or duplicate anchor at ${path}#${id}`)
    }
    if (site) {
      const canonical = new URL(`${prefix}${path}`, site).href
      assert(html.includes(`rel="canonical" href="${canonical}"`), `Canonical URL is incorrect for ${path || '/'}`)
      assert(html.includes('property="og:image"') && html.includes('hreflang="x-default"'), `Sharing or locale metadata is missing for ${path || '/'}`)
    }
    if (section === 'home' || section === 'biography') {
      assert(!html.includes('alumniOf') && !/教育与任职经历|Education and academic appointments/.test(html), 'Career or education metadata found')
      for (const record of archivedHistory) {
        assert(!anchors.includes(record.id), 'Unexpected biographical timeline item ' + record.id)
      }
      assert(!html.includes('{patents}'), 'Unresolved patent count')
    }
    if (section === 'research') {
      for (const area of records.research) {
        for (const subset of area.architectures ?? []) {
          assert(html.includes(subset.title[locale]), 'Missing research subheading ' + subset.title[locale])
          for (const id of subset.papers) {
            assert(publicationIds.has(id) && html.includes(`href="${prefix}${route(locale,'publications')}#${id}"`), 'Missing research reference ' + id)
          }
        }
      }
    }
    if (section === 'home') {
      assert(html.includes('"@type":"Person"') && html.includes(profile.email), `Person metadata is missing for ${path || '/'}`)
      assert(html.includes(`${prefix}${profile.portrait.path}`), `Portrait is missing for ${path || '/'}`)
    }
    if (section === 'publications') {
      assert.equal([...html.matchAll(/data-publication="/g)].length, publications.length, `Publication count differs for ${path}`)
      verifyPublications(html, path, locale)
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
