import {sqlCaseGraphics} from './courseCoverGraphics'
import {courseForPath} from './courseAccess'
import {useCourseEnrollment} from './courseEnrollmentState'
import CourseStudyBar from './CourseStudyBar'
import CourseCoverGraphic,{type GraphicKind} from './CourseCoverGraphic'
import {statisticsPythonCourse} from './statisticsPythonCatalog'
function graphic(id:string):GraphicKind {
 const sqlCase=sqlCaseGraphics[id.split("/").at(-1)!]
 if(sqlCase)return sqlCase
 if(id==='theory/database-foundations')return 'sql'
 if(id===statisticsPythonCourse)return 'statistics'
 if(id==='theory/data-storytelling')return 'visualization'
 if(id==='theory/business-thinking')return 'dashboard'
 if(id==='theory/kpi-metrics')return 'statistics'
 if(id==='theory/cv-portfolio-da'||id==='theory/da-interview-intern')return 'interview'
 if(id.includes('sql'))return 'sql'
 if(id.includes('python'))return 'python'
 if(id.includes('power-bi'))return 'dashboard'
 if(id.includes('math'))return 'math'
 if(id.includes('growth'))return 'dashboard'
 if(id.includes('statistics'))return 'statistics'
 if(id.includes('machine-learning'))return 'ml'
 if(id.includes('excel')||id.includes('google-sheets'))return 'sheets'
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
 return <div className="unified-course-summary"><div className="unified-course-cover"><CourseCoverGraphic kind={graphic(course.id)}/><span>{course.kind}</span><h2>{course.title}</h2></div><CourseStudyBar lessonTools={false} course={course.id} introductionHref={`${window.location.pathname}?${search}`}/><p className="unified-curriculum-label">Danh sách bài học</p></div>
}
