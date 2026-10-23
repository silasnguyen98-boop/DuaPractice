import proOnlyCourses from '../server/pro-only-courses.json'
export const isProOnlyCourse = (course:string) => proOnlyCourses.includes(course) || course.startsWith('elearning/')
import upcomingDomainCourses from '../server/upcoming-domain-courses.json'
export const isUpcomingDomainCourse = (course:string) => upcomingDomainCourses.includes(course)
import adminOnlyCourses from '../server/admin-only-courses.json'
export const isAdminOnlyCourse = (course:string) => adminOnlyCourses.includes(course)
import catalog from '../server/course-catalog.json'
export function courseForPath(path: string) {
  const pathname = path.split('?')[0].replace(/\/$/, '')
  return catalog.find(course => course.path === pathname || `/${course.id}` === pathname)
}
export const enrollmentIntentKey = 'datalab-enrollment-intent'

export const hasCourseTier = (role: string | undefined, course: string) => role === 'admin' || role === 'student' || (role === 'plus' && (course.startsWith('theory/') || course.startsWith('practice/')))
