import {useAuth} from './authState'
import LessonStudyTools from './LessonStudyTools'
import CourseShareButton from './CourseShareButton'
import {useLearningProgress} from './LearningProgress'
import catalog from '../server/ranking-catalog.json'
import './CourseStudyBar.css'
const lessonCatalog=catalog as Record<string,string[]>
export default function CourseStudyBar({course,introductionHref,disabled=false,lessonTools=true}:{course:string;introductionHref?:string;disabled?:boolean;lessonTools?:boolean}) {
 const {user}=useAuth()
 const {entries}=useLearningProgress()
 const lessons=lessonCatalog[course] ?? []
 const requested=new URLSearchParams(window.location.search)
 const recent=entries.filter(e=>e.course===course&&lessons.includes(e.lesson)).sort((a,b)=>b.updatedAt-a.updatedAt)[0]
 const active=requested.get('lesson')??recent?.lesson??lessons[0]
 const showTools=lessonTools&&!requested.has('intro')&&lessons.includes(active)&&/^(theory|practice|certification)\//.test(course)
 const completed=new Set(entries.filter(e=>e.course===course && e.completed && lessons.includes(e.lesson)).map(e=>e.lesson)).size
 const percent=lessons.length?Math.round(completed/lessons.length*100):0
 return <><section className="course-study-bar" aria-label="Tiến độ lớp học">
  <div className="course-study-progress"><div><strong>Tiến độ của bạn</strong><span>{completed}/{lessons.length} bài hoàn thành</span></div><progress aria-label="Tiến độ hoàn thành lớp" value={completed} max={Math.max(1,lessons.length)}/></div>
  <CourseShareButton key={course} course={course}/>
  <span className="course-study-percent">{percent}%</span>
  {introductionHref && <nav aria-label="Giới thiệu lớp"><a href={introductionHref}>Lời mở đầu</a></nav>}
 </section>{showTools&&<div className="lesson-tools-bar"><LessonStudyTools key={`${user?.id??'guest'}:${course}:${active}`} course={course} lesson={active} disabled={disabled}/></div>}</>
}
