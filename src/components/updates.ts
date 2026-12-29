import { patents, news } from '../lib/data'
import { pageUrl } from '../lib/site'
import type { Locale, NewsItem } from '../lib/types'
import { newsCategories } from '../lib/ui'

export const categories = { ...newsCategories, patent: { zh: '专利授权', en: 'Patent grant' } }
export type Update = Omit<NewsItem, 'category'> & { category: keyof typeof categories }

// Only verified grants with a dated public record belong on the timeline.
export function grantUpdates(locale: Locale): Update[] {
  return patents.filter(p => p.status === 'granted' && p.grantDate && p.grantNumber && p.recordUrl)
    .map(p => ({
      id: 'grant-' + p.id,
      category: 'patent' as const,
      date: p.grantDate,
      title: { zh: '发明专利获授权', en: 'Invention patent granted' },
      description: p.title,
      link: {
        label: { zh: '查看专利', en: 'View patent' },
        url: pageUrl(locale, 'patents') + '#' + p.id,
      },
    }))
}
export const announcements = news.filter(item => !item.date)
export const timeline = (locale: Locale) => [...news.filter(item => item.date), ...grantUpdates(locale)]
  .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
