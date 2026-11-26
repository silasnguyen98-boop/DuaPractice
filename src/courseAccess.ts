export {isLoginOnlyCourse} from '../shared/login-course-access.mjs'
import proOnlyCourses from '../server/pro-only-courses.json'
export const isProOnlyCourse = (course:string) => proOnlyCourses.includes(course) || course.startsWith('elearning/')
import upcomingDomainCourses from '../server/upcoming-domain-courses.json'
const upcomingDomainCourseIds = new Set<string>(upcomingDomainCourses)
export const isUpcomingDomainCourse = (course:string) => upcomingDomainCourseIds.has(course)
import adminOnlyCourses from '../server/admin-only-courses.json'
export const isAdminOnlyCourse = (course:string) => adminOnlyCourses.includes(course)
import catalog from '../server/course-catalog.json'
export function courseForPath(path: string) {
  const pathname = path.split('?')[0].replace(/\/$/, '')
  return catalog.find(course => course.path === pathname || `/${course.id}` === pathname)
}
export const enrollmentIntentKey = 'datalab-enrollment-intent'

export {hasCourseTier} from './courseMembership.mjs'
import {hasCourseTier} from './courseMembership.mjs'
export const memberCourseLabel=(course:string)=>hasCourseTier('plus',course)?'Miễn phí cho Plus và Pro':'Dành riêng cho DataLab Pro'
