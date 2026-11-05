import {readFileSync} from 'node:fs'
const courses=new Set(JSON.parse(readFileSync(new URL('./pro-only-courses.json',import.meta.url),'utf8')))
export const requiresProAccount = course => courses.has(course) || course.startsWith('elearning/')

export {hasCourseTier} from '../src/courseMembership.mjs'
