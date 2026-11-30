export const locales = ['zh', 'en'] as const
export type Locale = typeof locales[number]
export type Localized = Record<Locale, string>

export const sections = [
  'home', 'biography', 'research', 'publications', 'projects',
  'patents', 'teaching', 'students', 'honors', 'news', 'contact',
] as const
export type Section = typeof sections[number]
export type Resource = { label: Localized; url: string }

export type Profile = {
  name: Localized
  position: Localized
  school: Localized
  university: Localized
  schoolUrl: string
  officialNameSource: string
  email: string
  portrait: { path: string; width: number; height: number }
  headline: Localized
  bio: Localized[]
  collaboration: Localized
  teachingContact: Localized
  recruitment: Localized
  links: Resource[]
}

export type Experience = {
  id: string
  category: 'employment' | 'postdoc' | 'education' | 'service'
  from: string
  to?: string
  title: Localized
  organization: Localized
  detail?: Localized
}

export type ResearchArea = {
  id: string
  title: Localized
  description: Localized
  topics: Localized[]
}

export type Author = {
  name: string
  coFirst?: boolean
  corresponding?: boolean
}

export type PublicationKind = 'journal' | 'conference' | 'chapter'
export type PublicationStatus = 'published' | 'accepted'
export type Ccf = 'A' | 'B' | 'C' | 'T1' | 'T2'
export type Publication = {
  id: string
  title: string
  language: 'zh-CN' | 'en'
  authors: Author[]
  year: number
  venue: string
  venueName: string
  kind: PublicationKind
  status: PublicationStatus
  ccf?: Ccf
  indexes?: string[]
  volume?: string
  issue?: string
  pages?: string
  articleNumber?: string
  publisher?: string
  doi?: string
  paper?: string
  code?: string
  program?: string
  featured?: boolean
  issueYear?: number
  yearNote?: Localized
}

export type ProjectRole = 'lead' | 'key' | 'participant'
export type Project = {
  id: string
  title: Localized
  sponsor: Localized
  type: Localized
  from: string
  to: string
  role: ProjectRole
}

export type PatentStatus = 'granted' | 'filed' | 'unverified'
export type Patent = {
  id: string
  title: Localized
  applicationNumber: string
  grantNumber?: string
  patentNumber?: string
  inventorRank: number
  inventors?: string[]
  status: PatentStatus
  grantDate?: string
  recordUrl?: string
}

export type Honor = {
  id: string
  category: 'research' | 'scholarship' | 'campus'
  title: Localized
  year?: number
}

export type NewsItem = {
  id: string
  category: 'acceptance' | 'publication' | 'project' | 'conference' | 'exchange' | 'student-research' | 'competition'
  date?: string
  context?: string
  title: Localized
  description?: Localized
  publicationId?: string
  projectId?: string
  link?: Resource
  featured?: boolean
}

export type ContentEntry = {
  title: Localized
  date?: string
  description?: Localized
  image?: { path: string; alt: Localized; width: number; height: number }
  links?: Resource[]
}

export const teachingGroups = ['undergraduate', 'graduate', 'resources', 'labs', 'competitions'] as const
export const studentGroups = ['current', 'alumni', 'undergraduate', 'research', 'competitions'] as const
