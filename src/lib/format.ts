import type { Locale, Publication } from './types'

export function dateLabel(date: string, locale: Locale) {
  const [year, month, day] = date.split('-')
  if (!month) return year
  if (locale === 'zh') return `${year}年${Number(month)}月${day ? `${Number(day)}日` : ''}`
  const value = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day ?? 1)))
  return new Intl.DateTimeFormat('en', {
    month: 'short', year: 'numeric', ...(day ? { day: 'numeric' } : {}), timeZone: 'UTC',
  }).format(value)
}

export function dateRange(from: string, to: string | undefined, locale: Locale) {
  return `${dateLabel(from, locale)} – ${to ? dateLabel(to, locale) : locale === 'zh' ? '至今' : 'Present'}`
}

export function ccfLabel(ccf: NonNullable<Publication['ccf']>) {
  return `CCF ${ccf}`
}

export function doiUrl(doi: string) {
  return `https://doi.org/${doi}`
}

export function bibtex(publication: Publication) {
  const types = { journal: 'article', conference: 'inproceedings', chapter: 'incollection' }
  const fields: [string, string | undefined][] = [
    ['author', publication.authors.map(author => author.name).join(' and ')],
    ['title', `{${publication.title}}`],
    [publication.kind === 'journal' ? 'journal' : 'booktitle', publication.venueName],
    ['year', String(publication.issueYear ?? publication.year)],
    ['publisher', publication.publisher],
    ['volume', publication.volume],
    ['number', publication.issue],
    ['pages', publication.pages?.replace(/\s*[-–—]+\s*/g, '--')],
    ['eid', publication.articleNumber],
    ['doi', publication.doi],
    ['url', publication.doi ? doiUrl(publication.doi) : publication.paper],
    ['note', publication.status === 'accepted' ? 'Accepted for publication' : undefined],
  ]
  const body = fields.flatMap(([field, value]) => value ? [`  ${field} = {${value}}`] : []).join(',\n')
  return `@${types[publication.kind]}{${publication.id},\n${body}\n}\n`
}
