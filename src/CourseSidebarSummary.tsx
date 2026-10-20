import {courseForPath} from './courseAccess'
import {useCourseEnrollment} from './courseEnrollmentState'
import CourseStudyBar from './CourseStudyBar'
import CourseCoverGraphic,{type GraphicKind} from './CourseCoverGraphic'
function graphic(id:string):GraphicKind {
 if(id.includes('sql'))return 'sql'
 if(id.includes('python'))return 'python'
 if(id.includes('power-bi'))return 'dashboard'
 if(id.includes('math'))return 'math'
 if(id.includes('growth'))return 'dashboard'
 if(id.includes('statistics'))return 'statistics'
 if(id.includes('machine-learning'))return 'ml'
 if(id.includes('google-sheets'))return 'sheets'
 if(id.endsWith('/ai'))return 'ai'
 return id.includes('da101')?'foundation':'mindset'
}
export default function CourseSidebarSummary() {
 const {courses}=useCourseEnrollment()
 const base=courseForPath(window.location.pathname)
 if(!base)return null
 const course=courses.find(c=>c.id===base.id) ?? base
 const search=new URLSearchParams(window.location.search)
 if(course.id==='theory/applied-math'){search.delete('intro');search.set('lesson','math-introduction')}
 else search.set('intro','1')
 return <div className="unified-course-summary"><div className="unified-course-cover"><CourseCoverGraphic kind={graphic(course.id)}/><span>{course.kind}</span><h2>{course.title}</h2></div><CourseStudyBar course={course.id} introductionHref={`${window.location.pathname}?${search}`}/><p className="unified-curriculum-label">Danh sách bài học</p></div>
}
