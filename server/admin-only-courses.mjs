import {readFileSync} from 'node:fs'
const courses=new Set(JSON.parse(readFileSync(new URL('./admin-only-courses.json',import.meta.url),'utf8')))
export const isAdminOnlyCourse=course=>courses.has(course)

const upcoming=new Set(JSON.parse(readFileSync(new URL('./upcoming-domain-courses.json',import.meta.url),'utf8')))
export const isUpcomingDomainCourse=course=>upcoming.has(course)
