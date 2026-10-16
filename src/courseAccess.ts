import catalog from '../server/course-catalog.json'
export function courseForPath(path: string) {
  const pathname = path.split('?')[0].replace(/\/$/, '')
  return catalog.find(course => course.path === pathname || `/${course.id}` === pathname)
}
export const enrollmentIntentKey = 'datalab-enrollment-intent'
