import CourseNewBadge from './CourseNewBadge'
import {memberCourseLabel} from './courseAccess'
import CoursePrice from './CoursePrice'
import CourseParticipants from './CourseParticipants'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import {useCourseEnrollment} from './courseEnrollmentState'
import {useLearningProgress} from './LearningProgress'
import CourseCoverGraphic, {type GraphicKind} from './CourseCoverGraphic'
import {useRef, useId, useState} from 'react'
import {ArrowRight, Flame, X} from 'lucide-react'
import {matchingCertificates} from './certificationCoursesModel'
import './CertificationCourses.css'
const illustrations: Record<string,GraphicKind> = {'hackerrank-basic':'sql','hackerrank-advanced':'workflow','power-bi':'dashboard',tableau:'visualization',datacamp:'mindset','google-data':'case',ibm:'python-data','google-advanced':'statistics'}
export default function CertificationCourses({subject,search,onExpand,focused}:{subject:string;search:string;onExpand:()=>void;focused:boolean}) {
  const {courses,enrollments}=useCourseEnrollment()
  const {entries}=useLearningProgress()
  const dialog=useRef<HTMLDialogElement>(null),heading=useId()
  const [title,setTitle]=useState(''),[level,setLevel]=useState('Tất cả')
  const matches=matchingCertificates(subject,search).sort((a,b)=>Number(courses.find(item=>item.id===a.course)?.mode==='approval')-Number(courses.find(item=>item.id===b.course)?.mode==='approval'))
  if(!matches.length)return null
  return <section id="library-certification" className="theory-library-section library-certification"><header><div><h2>Luyện thi chứng chỉ</h2><p>Ôn luyện theo từng chứng chỉ, từ kiến thức nền tảng đến kỳ thi.</p></div>{!focused&&<button onClick={onExpand} aria-label="Xem tất cả: Luyện thi chứng chỉ">Xem tất cả<ArrowRight size={14}/></button>}</header>
    <nav className="theory-level-filters" aria-label="Mức độ: Luyện thi chứng chỉ">{['Tất cả','Cơ bản','Nâng cao'].map(value=><button key={value} aria-pressed={level===value} onClick={()=>setLevel(value)}>{value}</button>)}</nav>
    <div className="theory-course-grid">{matches.filter(item=>level==='Tất cả'||item.level===level).map(item=>{const policy=courses.find(course=>course.id===item.course),approved=enrollments.some(enrollment=>enrollment.course===item.course&&enrollment.status==='approved'),progress=entries.filter(entry=>entry.course===item.course),completed=progress.filter(entry=>entry.completed).length,latest=[...progress].sort((a,b)=>b.updatedAt-a.updatedAt)[0],href=latest?`${item.path}${item.path.includes('?')?'&':'?'}lesson=${encodeURIComponent(latest.lesson)}`:item.path;return <div className="theory-course-item certification-course" key={item.id}>
      <div className="theory-course-card"><div className="theory-course-cover certification-course-image"><CourseCoverGraphic kind={illustrations[item.id] ?? 'foundation'} certification/></div><div className="theory-course-copy">{item.path&&<CourseNewBadge course={item.course}/>}
      {policy?.isPopular&&<span className="course-popular-badge"><Flame size={12}/>Phổ biến</span>}<div className="theory-course-heading"><h3>{item.title}</h3>{item.path&&<CoursePrice course={item.course}/>}</div><p className="theory-course-description">{item.description}</p><div className="theory-course-meta"><span>{item.code}</span>{item.lessons>0&&<span>{item.lessons} bài học</span>}{item.path&&policy?.mode==='approval'&&<span className="course-pro-row"><span className="course-pro-badge">{memberCourseLabel(item.course)}</span></span>}</div>{completed>0&&<div className="theory-card-progress"><span>{completed} bài hoàn thành</span></div>}</div></div>
      <div className="theory-course-footer certification-course-action">{item.path?<><CourseParticipants policy={policy}/>{approved?<a className="theory-course-study-link" href={href}>{progress.length?'Tiếp tục học':'Bắt đầu học'}<ArrowRight size={14}/></a>:<CourseEnrollmentButton course={item.course} title={item.title}/>}</>:<><span>{item.provider}</span><button onClick={()=>{setTitle(item.title);dialog.current?.showModal()}}>Đang cập nhật</button></>}</div>
    </div>})}</div>
    {!matches.some(item=>level==='Tất cả'||item.level===level)&&<p className="theory-level-empty">Chưa có lớp học ở mức này.</p>}
    <dialog ref={dialog} className="domain-dialog theory-case-dialog" aria-labelledby={heading} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}><button className="domain-dialog-close" aria-label="Đóng thông báo" onClick={()=>dialog.current?.close()}><X size={18}/></button><h2 id={heading}>Nội dung đang cập nhật</h2><p>{title}</p><p>Lớp học sẽ được bổ sung nội dung trong thời gian tới.</p></dialog>
  </section>
}
