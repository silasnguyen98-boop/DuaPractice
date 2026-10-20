import type {ReactNode} from 'react'
import {courseForPath} from './courseAccess'
import {routePath,type LearningRoute} from './routeModel'
import './UnifiedClassroom.css'
export default function UnifiedClassroom({route,children}:{route:LearningRoute;children:ReactNode}) {
 const course=courseForPath(routePath(route))
 return course && !course.id.startsWith('classes/')?<div className="unified-classroom" data-course={course.id}>{children}</div>:children
}
