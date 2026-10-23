import {readFileSync} from 'node:fs'
const courses=new Set(JSON.parse(readFileSync(new URL('./pro-only-courses.json',import.meta.url),'utf8')))
export const requiresProAccount = course => courses.has(course) || course.startsWith('elearning/')

export const hasCourseTier = (role, course) => role === 'admin' || role === 'student' || (role === 'plus' && (course.startsWith('theory/') || course.startsWith('practice/')))
