import {useLearningProgress} from './LearningProgress'
import catalog from '../server/ranking-catalog.json'
import './CourseStudyBar.css'
const lessonCatalog=catalog as Record<string,string[]>
export default function CourseStudyBar({course,introductionHref}:{course:string;introductionHref?:string}) {
 const {entries}=useLearningProgress()
 const lessons=lessonCatalog[course] ?? []
 const completed=new Set(entries.filter(e=>e.course===course && e.completed && lessons.includes(e.lesson)).map(e=>e.lesson)).size
 const percent=lessons.length?Math.round(completed/lessons.length*100):0
 return <section className="course-study-bar" aria-label="Tiến độ lớp học">
  <div className="course-study-progress"><div><strong>Tiến độ của bạn</strong><span>{completed}/{lessons.length} bài hoàn thành</span></div><progress aria-label="Tiến độ hoàn thành lớp" value={completed} max={Math.max(1,lessons.length)}/></div>
  <span className="course-study-percent">{percent}%</span>
  {introductionHref && <nav aria-label="Giới thiệu lớp"><a href={introductionHref}>Lời mở đầu</a></nav>}
 </section>
}
