import {sqlCaseGraphics} from './courseCoverGraphics'
import type {ReactNode} from 'react'
import AppNavigation from './AppNavigation'
import {courseForPath} from './courseAccess'
import {courseIntroductions} from './courseIntroductions'
import {routePath} from './routeModel'
import type useLearningRoute from './useLearningRoute'
import './CourseIntroduction.css'
import CourseCoverGraphic, {type GraphicKind} from './CourseCoverGraphic'
import {ArrowDown, ArrowRight, BookOpen, Compass} from 'lucide-react'

function introductionGraphic(id:string):GraphicKind {
 const sqlCase=sqlCaseGraphics[id.split("/").at(-1)!]
 if(sqlCase)return sqlCase
 if(id==='theory/database-foundations')return 'sql'
 if(id==='theory/data-storytelling')return 'visualization'
 if(id==='theory/business-thinking')return 'dashboard'
 if(id==='theory/kpi-metrics')return 'statistics'
 if(id==='theory/cv-portfolio-da')return 'interview'
 if(id.includes('sql'))return 'sql'
 if(id.includes('visualization') || id.includes('growth'))return 'visualization'
 if(id.includes('python'))return 'python'
 if(id.includes('power-bi'))return 'dashboard'
 if(id.includes('statistics'))return 'statistics'
 if(id.includes('excel')||id.includes('sheets'))return 'sheets'
 if(id.includes('mindset') || id.includes('data-driven'))return 'mindset'
 if(id.includes('machine-learning') || id.endsWith('/ml'))return 'ml'
 if(id.includes('ai'))return 'ai'
 return 'foundation'
}
export default function CourseIntroduction({route,children}:{route:ReturnType<typeof useLearningRoute>;children:ReactNode}) {
 const course=courseForPath(routePath(route))
 const introduction=course && courseIntroductions[course.id]
 if(!course || !introduction || new URLSearchParams(window.location.search).get('intro')!=='1')return children
 const search=new URLSearchParams(window.location.search);search.delete('intro')
 const continueTo=window.location.pathname+(search.size?'?'+search.toString():'')
 return <div className="app-shell general-shell course-introduction-shell">
  <AppNavigation language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail="Lời mở đầu" hideEnrollment hideIntroduction/>
  <main className="course-introduction-main"><article aria-label={`Lời mở đầu - ${course.title}`}>
   <header className="course-introduction-hero"><div><p className="course-introduction-label">{course.title}</p><p className="course-introduction-kicker"><BookOpen size={15} aria-hidden="true"/> Lời mở đầu</p><h1>{introduction.title}</h1><a className="course-introduction-read" href="#opening-letter">Đọc lời nhắn dành cho bạn <ArrowDown size={16} aria-hidden="true"/></a></div><div className="course-introduction-art" aria-hidden="true"><CourseCoverGraphic kind={introductionGraphic(course.id)}/><span>Mỗi hành trình bắt đầu<br/>từ một câu hỏi.</span></div></header>
   <div className="course-introduction-body"><aside className="course-introduction-note"><Compass size={25} aria-hidden="true"/><strong>Trước khi bắt đầu</strong><p>Dành một chút thời gian đọc lời nhắn này, rồi bắt đầu lớp học theo nhịp của bạn.</p><span>Đọc · Suy ngẫm · Bắt đầu</span></aside><div className="course-introduction-prose" id="opening-letter">{introduction.paragraphs.map((paragraph,i)=><p key={i} data-step={String(i+1).padStart(2,'0')}>{paragraph}</p>)}</div></div>
   <p className="course-introduction-signature">DUA Edu</p>
   <footer><div><strong>Sẵn sàng bắt đầu?</strong><p>Hẹn gặp bạn trong bài học.</p></div><a className="course-introduction-continue" href={continueTo}>Vào lớp học <ArrowRight size={18} aria-hidden="true"/></a><a href={course.id.startsWith('practice/')?'/practice':'/theory'}>Về danh sách lớp</a></footer>
  </article></main>
 </div>
}
