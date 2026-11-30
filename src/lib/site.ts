import site from '../data/site.json'
import { locales, sections, type Locale, type Section } from './types'

export const htmlLanguage = { zh: 'zh-CN', en: 'en' }
export const alternateLocale = (locale: Locale): Locale => locale === 'zh' ? 'en' : 'zh'
export const navigation = site.navigation as Section[]
export const pageInfo = site.pages

export function asset(path: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return `${base}/${path.replace(/^\/+/, '')}`
}

export function routePath(locale: Locale, section: Section) {
  return [locale === 'en' ? 'en' : '', section === 'home' ? '' : section].filter(Boolean).join('/')
}

export function pageUrl(locale: Locale, section: Section) {
  const path = routePath(locale, section)
  return asset(path ? `${path}/` : '')
}

export function absoluteUrl(path: string, origin?: URL) {
  return origin ? new URL(path, origin).href : undefined
}

export const pageRoutes = locales.flatMap(locale => sections.map(section => ({
  locale,
  section,
  path: routePath(locale, section),
})))

export const emailLink = (email: string) => `mailto:${email}`
