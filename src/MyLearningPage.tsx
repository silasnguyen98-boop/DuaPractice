import {useState, type ReactNode} from 'react'
import {isAdminOnlyCourse} from './courseAccess'
import PendingEnrollmentContact from './PendingEnrollmentContact'
import {useCourseEnrollment} from './courseEnrollmentState'
import LoadingScreen from './LoadingScreen'
import {BarChart3, BookOpen, CheckCircle2, Code2, Database, Flame, GraduationCap} from 'lucide-react'
import {useAuth} from './authState'
import {useLearningProgress} from './LearningProgress'
import learningCourses from './courseSummaries.json'

const learningViews = [
  {id:'self',label:'Tự học'},
  {id:'classes',label:'Lớp học'},
  {id:'calendar',label:'Lịch học'},
  {id:'history',label:'Lịch sử'},
] as const

type LearningView = typeof learningViews[number]['id']

function courseIcon(id:string) {
  if (id.includes('sql')) return Database
  if (id.includes('python')) return Code2
  if (id.includes('excel') || id.includes('power-bi')) return BarChart3
  return BookOpen
}

export default function LearningCollection({completed,finished,streak,calendar,history,initialCalendar}:{
  completed:number
  finished:number
  streak?:number
  initialCalendar:boolean
  calendar:ReactNode
  history:ReactNode
}){
  const [view,setView]=useState<LearningView>(initialCalendar?'calendar':'self')
  const [visibleCount,setVisibleCount]=useState(6)
  const {user,requestLogin}=useAuth()
  const {entries,status,retry}=useLearningProgress()
  const {courses:policies,enrollments,loading,error,reload}=useCourseEnrollment()
  const courses=loading||error?[]:learningCourses.flatMap(course=>{
    if (isAdminOnlyCourse(course.id)&&user?.role!=='admin') return []
    const enrollment=enrollments.find(item=>item.course===course.id)
    if (!enrollment) return []
    const policy=policies.find(item=>item.id===course.id)
    const isClass=policy?.mode==='approval'||course.kind==='E-learning'||enrollment.status!=='approved'
    if (isClass!==(view==='classes')) return []
    const progress=entries.filter(entry=>entry.course===course.id&&course.lessons.some(lesson=>lesson.id===entry.lesson)).sort((a,b)=>b.updatedAt-a.updatedAt)
    const done=new Set(progress.filter(entry=>entry.completed).map(entry=>entry.lesson)).size
    const recent=progress[0]
    const next=recent&&!recent.completed
      ? course.lessons.find(lesson=>lesson.id===recent.lesson)
      : course.lessons.find(lesson=>!progress.some(entry=>entry.lesson===lesson.id&&entry.completed))??course.lessons[0]
    return [{...course,title:policy?.title??course.title,enrollment,progress,done,next,finished:enrollment.status==='approved'&&course.lessons.length>0&&done===course.lessons.length}]
  })
  const groups=[
    {label:'Đang học',courses:courses.filter(course=>course.enrollment.status==='approved'&&!course.finished)},
    {label:'Đã hoàn thành',courses:courses.filter(course=>course.finished)},
    {label:'Ghi danh',courses:courses.filter(course=>course.enrollment.status!=='approved')},
  ]
  let remaining=visibleCount
  const link=(course:typeof courses[number],lesson=course.next)=>lesson
    ? `${course.path??'/'+course.id}?lesson=${encodeURIComponent(lesson.id)}`
    : course.path??'/'+course.id

  if (!user) return <button className="check-button" onClick={()=>requestLogin()}>Đăng nhập để theo dõi tiến độ</button>

  return <section className="profile-panel profile-social-card profile-learning-journey" aria-labelledby="profile-journey-title">
    <header><h2 id="profile-journey-title">Hành trình học tập</h2><BookOpen size={23} aria-hidden="true"/></header>
    <dl className="profile-journey-stats">
      <div><dt><BookOpen size={20} aria-hidden="true"/>Bài hoàn thành</dt><dd>{completed}</dd></div>
      <div><dt><Flame size={20} aria-hidden="true"/>Chuỗi điểm danh</dt><dd>{streak===undefined?'—':`${streak} ngày`}</dd></div>
      <div><dt><GraduationCap size={20} aria-hidden="true"/>Khóa hoàn thành</dt><dd>{finished}</dd></div>
    </dl>
    <div className="profile-journey-views" role="group" aria-label="Nội dung việc học">
      {learningViews.map(item=><button key={item.id} type="button" aria-pressed={view===item.id} onClick={()=>{setView(item.id);setVisibleCount(6)}}>{item.label}</button>)}
    </div>
    {view==='calendar'?calendar:view==='history'?history:<>
      {status.startsWith('Chưa')&&<div className="progress-sync-status" role="status">{status}<button onClick={retry}>Thử đồng bộ lại</button></div>}
      {loading?<LoadingScreen compact message="Đang tải lớp đã ghi danh…"/>:error?<p role="alert">{error} <button onClick={reload}>Thử lại</button></p>:!courses.length?
        <div className="profile-journey-empty"><p>{view==='classes'?'Bạn chưa ghi danh lớp học nào.':'Bạn chưa có khóa tự học nào.'}</p><a href="/theory">Khám phá khóa học</a></div>:
        groups.map(group=>{
          const visible=group.courses.slice(0,remaining)
          remaining-=visible.length
          if (!visible.length) return null
          return <section className="profile-journey-group" key={group.label}>
            <header><h3>{group.label}</h3><span>{group.courses.length} khóa học</span></header>
            {visible.map(course=>{
              const Icon=course.finished?CheckCircle2:courseIcon(course.id)
              const approved=course.enrollment.status==='approved'
              const percent=course.lessons.length?Math.round(course.done/course.lessons.length*100):0
              return <article className="profile-journey-course" key={course.id}>
                <a className="profile-journey-link" href={link(course)}>
                  <span className="profile-journey-icon"><Icon size={24} aria-hidden="true"/></span>
                  <span><strong>{course.title}</strong><small>{approved?(course.finished?'Hoàn thành 100%':`${course.done}/${course.lessons.length} bài đã hoàn thành`):course.enrollment.status==='pending'?'Chờ duyệt':'Chưa được duyệt'}</small></span>
                  <span className="profile-journey-action">{approved?(course.finished?'Ôn lại':course.progress.length?'Học tiếp':'Bắt đầu'):'Xem trạng thái'}</span>
                </a>
                {approved&&!course.finished&&course.lessons.length>0&&<div className="profile-journey-meter">
                  <progress max={course.lessons.length} value={course.done} aria-label={`Tiến độ ${course.title} ${course.kind}`}/><span>{percent}%</span>
                </div>}
                <details><summary>{approved?'Chi tiết bài học':'Chi tiết ghi danh'}</summary>{approved?
                  <ul className="learning-lesson-list">{course.lessons.map(lesson=>{
                    const entry=course.progress.find(item=>item.lesson===lesson.id)
                    return <li key={lesson.id}><a href={link(course,lesson)}>{lesson.title}</a><span>{entry?.completed?'Hoàn thành':entry?'Đang học':'Chưa học'}</span></li>
                  })}</ul>:course.enrollment.status==='pending'?<PendingEnrollmentContact courseTitle={course.title} email={user.email}/>:<p>Yêu cầu ghi danh chưa được chấp thuận.</p>}</details>
              </article>
            })}
          </section>
        })}
      {courses.length>6&&<div className="learning-list-controls">
        {visibleCount<courses.length&&<button type="button" onClick={()=>setVisibleCount(count=>count+6)}>Xem thêm {Math.min(6,courses.length-visibleCount)} khóa</button>}
        {visibleCount>6&&<button type="button" onClick={()=>setVisibleCount(6)}>Thu gọn</button>}
      </div>}
    </>}
  </section>
}
