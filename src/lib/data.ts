import profileData from '../data/profile.json'
import biographyData from '../data/biography.json'
import researchData from '../data/research.json'
import publicationData from '../data/publications.json'
import projectData from '../data/projects.json'
import patentData from '../data/patents.json'
import honorData from '../data/honors.json'
import newsData from '../data/news.json'
import teachingData from '../data/teaching.json'
import studentData from '../data/students.json'
import type { ContentEntry, Experience, Honor, NewsItem, Patent, Profile, Project, Publication, ResearchArea, studentGroups, teachingGroups } from './types'

export const profile: Profile = profileData
export const biography = biographyData as Experience[]
export const research: ResearchArea[] = researchData
export const publications = (publicationData as Publication[]).slice().sort((a, b) => b.year - a.year)
export const projects = projectData as Project[]
export const patents = patentData as Patent[]
export const honors = (honorData as Honor[]).slice().sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
export const news = newsData as NewsItem[]
export const teaching: Record<typeof teachingGroups[number], ContentEntry[]> = teachingData
export const students: Record<typeof studentGroups[number], ContentEntry[]> = studentData
