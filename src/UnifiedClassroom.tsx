import {useRef,useState,type ReactNode} from 'react'
import {CourseOutlineContext} from './courseOutlineState'
import CourseOutlineToggle from './CourseOutlineToggle'
import {courseForPath} from './courseAccess'
import {routePath,type LearningRoute} from './routeModel'
import './UnifiedClassroom.css'
export default function UnifiedClassroom({route,children}:{route:LearningRoute;children:ReactNode}) {
 const course=courseForPath(routePath(route))
 return course && !course.id.startsWith('classes/')?<ClassroomFrame key={course.id.startsWith('practice/python')?'python':'other'} courseId={course.id}>{children}</ClassroomFrame>:children
}
function ClassroomFrame({courseId,children}:{courseId:string;children:ReactNode}) {
 const python=courseId.startsWith('practice/python')
 const storageKey=python?'datalab-python-outline-collapsed':'datalab-course-outline-collapsed'
 const container=useRef<HTMLDivElement>(null)
 const [collapsed,setCollapsed]=useState(()=>{try{return (localStorage.getItem(storageKey)??(python?'true':localStorage.getItem('datalab-sql-outline-collapsed')))==='true'}catch{return python}})
 const toggle=()=>{setCollapsed(value=>{try{localStorage.setItem(storageKey,String(!value))}catch{/* Storage is optional. */}return !value})}
 return <CourseOutlineContext.Provider value={{collapsed,toggle}}><div ref={container} className="unified-classroom" data-course={courseId} data-outline-collapsed={collapsed}><CourseOutlineToggle container={container} collapsed={collapsed} onToggle={toggle}/>{children}</div></CourseOutlineContext.Provider>
}
