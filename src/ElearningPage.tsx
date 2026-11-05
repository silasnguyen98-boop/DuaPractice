import {hasCourseTier} from './courseMembership.mjs'
import ElearningVideoPlayer from './ElearningVideoPlayer'
import {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, CheckCircle2, FileText, PlayCircle, Menu, X} from 'lucide-react'
import AppNavigation from './AppNavigation'
import ElearningPreview from './ElearningPreview'
import ElearningCourseCards from './ElearningCourseCards'
import LoadingScreen from './LoadingScreen'
import {useAuth} from './authState'
import {useCourseEnrollment} from './courseEnrollmentState'
import {useLearningProgress} from './LearningProgress'
import type useLearningRoute from './useLearningRoute'
import catalog from './elearningCatalog.json'
import './ElearningPage.css'
type Resource={title:string;url:string;description?:string}
type Lesson={id:string;title:string;description:string;lessonType:string;textContent:string;youtubeId:string;durationMinutes:number;resources:Resource[]}
type Content={id:string;slug:string;modules:{id:string;title:string;description:string;lessons:Lesson[]}[];resources:Resource[]}
function safeUrl(value:string) {try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:undefined}catch{return undefined}}
function LessonText({text}:{text:string}) {
  return <div className="elearning-text">{text.replace(/\\n/g,'\n').split(/(https?:\/\/[^\s<>]+)/g).map((part,index)=>/^https?:\/\//.test(part)?<a key={index} href={safeUrl(part)} target="_blank" rel="noopener noreferrer">{part}</a>:part)}</div>
}
function Resources({items}:{items:Resource[]}) {return items.length?<section className="elearning-resources"><h3>Tài liệu học tập</h3>{items.filter(item=>safeUrl(item.url)).map((item,index)=><a key={index} href={safeUrl(item.url)} target="_blank" rel="noopener noreferrer"><FileText size={16}/>{item.title || 'Mở tài liệu'}</a>)}</section>:null}
function ElearningClassroom({course,content,active,progress,completed,onSelect,onComplete,syncStatus,retry}:{course:typeof catalog[number];content:Content;active:Lesson;progress:{lesson:string;completed:boolean}[];completed:number;onSelect:(id:string)=>void;onComplete:()=>void;syncStatus:string;retry:()=>void}) {
  const [mobile,setMobile]=useState(()=>window.matchMedia('(max-width:900px)').matches)
  const [sidebarOpen,setSidebarOpen]=useState(false)
  const drawer=useRef<HTMLDialogElement>(null),main=useRef<HTMLElement>(null)
  useEffect(()=>{main.current?.scrollTo({top:0})},[active.id])
  useEffect(()=>{
    const previous=document.body.style.overflow;document.body.style.overflow='hidden'
    const media=window.matchMedia('(max-width:900px)')
    const resize=()=>setMobile(media.matches);media.addEventListener('change',resize)
    return()=>{document.body.style.overflow=previous;media.removeEventListener('change',resize)}
  },[])
  useEffect(()=>{if(mobile&&sidebarOpen&&!drawer.current?.open)drawer.current?.showModal();else drawer.current?.close()},[mobile,sidebarOpen])
  const lessons=content.modules.flatMap(module=>module.lessons)
  const index=lessons.findIndex(lesson=>lesson.id===active.id),next=lessons[index+1],previous=lessons[index-1]
  const done=progress.some(entry=>entry.lesson===active.id&&entry.completed)
  const percent=Math.round(completed/course.lessons.length*100)
  function select(id:string){onSelect(id);if(mobile)drawer.current?.close()}
  const outline=<><div className="elearning-classroom-outline-heading"><div><h2>Nội dung lớp học</h2><p>{completed}/{course.lessons.length} bài hoàn thành</p></div>{mobile&&<button type="button" onClick={()=>drawer.current?.close()} aria-label="Đóng danh sách bài"><X size={20}/></button>}</div><div className="elearning-classroom-progress"><div><span>Tiến độ học</span><strong>{percent}%</strong></div><progress max={course.lessons.length} value={completed} aria-label="Tiến độ lớp học"/></div><div className="elearning-outline">{content.modules.map((module,moduleIndex)=><details key={module.id} open><summary><small>PHẦN {moduleIndex+1}</small><strong>{module.title}</strong><span>{module.lessons.filter(lesson=>progress.some(entry=>entry.lesson===lesson.id&&entry.completed)).length}/{module.lessons.length} bài</span></summary>{module.lessons.map(lesson=>{const finished=progress.some(entry=>entry.lesson===lesson.id&&entry.completed);return <button key={lesson.id} type="button" className={active.id===lesson.id?'is-active':''} aria-current={active.id===lesson.id?'step':undefined} onClick={()=>select(lesson.id)}>{finished?<CheckCircle2 size={18}/>:lesson.lessonType==='video'?<PlayCircle size={18}/>:<FileText size={18}/>}<span><strong>{lesson.title}</strong><small>{lesson.lessonType==='video'?'Video bài giảng':'Bài giảng text'}</small></span>{finished&&<em>Xong</em>}</button>})}</details>)}</div></>
  return <div className="elearning-classroom"><header className="elearning-classroom-header"><a href="/elearning" aria-label="Về các khóa E-learning"><ArrowLeft size={21}/></a><div><span>E-learning</span><h1>{course.title}</h1></div><span className="elearning-classroom-header-progress">{percent}% hoàn thành</span>{mobile&&<button type="button" className="elearning-classroom-menu" aria-label="Mở nội dung lớp học" aria-expanded={sidebarOpen} onClick={()=>setSidebarOpen(true)}><Menu size={20}/><span>Nội dung</span></button>}</header><div className="elearning-classroom-body"><main className="elearning-classroom-main" ref={main}><section className={`elearning-classroom-stage${!active.youtubeId?' is-text':''}`} aria-label="Bài học đang mở">{active.youtubeId?<ElearningVideoPlayer key={active.id} videoId={active.youtubeId} title={active.title}/>:<div aria-hidden="true"><FileText size={38}/><span>BÀI GIẢNG TEXT</span><h2>{active.title}</h2></div>}</section><section className="elearning-classroom-lesson"><div className="elearning-classroom-lesson-heading"><div><span>BÀI {index+1} / {course.lessons.length}</span><h2>{active.title}</h2><p>{course.title}</p></div><button className={`course-enrollment-button${done?' is-enrolled':''}`} type="button" disabled={done} onClick={onComplete}><CheckCircle2 size={16}/>{done?'Đã hoàn thành':'Đánh dấu đã học xong'}</button></div><section className="elearning-classroom-notes"><h3>Nội dung bài học</h3>{active.description&&<LessonText text={active.description}/ >}{active.textContent&&active.textContent!==active.description&&<LessonText text={active.textContent}/ >}{!active.description&&!active.textContent&&<p>Theo dõi video và thực hành cùng bài học. Bạn có thể chọn bài khác trong nội dung lớp học.</p>}</section><Resources items={[...active.resources,...content.resources]}/><div className="elearning-classroom-lesson-navigation">{previous&&<button type="button" className="theory-course-study-link" onClick={()=>select(previous.id)}><ArrowLeft size={16}/>Bài trước</button>}{next&&<button type="button" className="theory-course-study-link" onClick={()=>select(next.id)}>Bài tiếp theo<ArrowRight size={16}/></button>}</div><p className="progress-sync-status" role="status">{syncStatus}{syncStatus.startsWith('Chưa')&&<button onClick={retry}>Thử đồng bộ lại</button>}</p></section></main>{!mobile&&<aside className="elearning-classroom-sidebar" aria-label="Nội dung lớp học">{outline}</aside>}</div>{mobile&&<dialog ref={drawer} className="elearning-classroom-drawer" aria-label="Nội dung lớp học" onClose={()=>setSidebarOpen(false)} onClick={event=>{if(event.target===event.currentTarget)drawer.current?.close()}}>{outline}</dialog>}</div>
}
export default function ElearningPage({route}:{route:ReturnType<typeof useLearningRoute>}) {
  const {user,loading:authLoading}=useAuth()
  const {enrollments,loading,error:enrollmentError,reload}=useCourseEnrollment()
  const {entries,update,status:syncStatus,retry}=useLearningProgress()
  const slug=route.elearningCourse ?? new URLSearchParams(window.location.search).get('course')
  const course=catalog.find(item=>item.slug===slug)
  const pro=hasCourseTier(user?.role,'elearning/')||enrollments.some(entry=>entry.giftAccess&&entry.course===course?.id)
  const approved=Boolean(course&&enrollments.some(item=>item.course===course.id&&item.status==='approved'))
  const [content,setContent]=useState<Content|null>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0)
  const [lessonId,setLessonId]=useState(()=>new URLSearchParams(window.location.search).get('lesson')??'')
  useEffect(()=>{
    const previous=document.title;document.title=`${course?.title ?? 'E-learning'} · DataLab`
    return()=>{document.title=previous}
  },[course?.title])
  useEffect(()=>{
    setContent(null);setError('')
    if(!course||!pro||!approved||loading||enrollmentError)return
    const controller=new AbortController()
    void fetch(`/api/elearning/courses/${course.slug}`,{credentials:'same-origin',cache:'no-store',signal:controller.signal}).then(async response=>{
      if(!response.ok){const body=await response.json().catch(()=>null);throw new Error(body?.error||'Chưa tải được nội dung học.')}
      const body=await response.json();if(!controller.signal.aborted)setContent(body.course)
    }).catch(failure=>{if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được nội dung học.')})
    return()=>controller.abort()
  },[course,pro,approved,loading,enrollmentError,attempt])
  const lessons=content?.modules.flatMap(module=>module.lessons)??[]
  const progress=entries.filter(entry=>entry.course===course?.id)
  const recent=[...progress].sort((a,b)=>b.updatedAt-a.updatedAt)[0]
  const active=lessons.find(lesson=>lesson.id===lessonId)||lessons.find(lesson=>lesson.id===recent?.lesson)||lessons[0]
  const completed=course?.lessons.filter(lesson=>progress.some(entry=>entry.lesson===lesson.id&&entry.completed)).length??0
  function selectLesson(id:string){
    setLessonId(id)
    const url=new URL(window.location.href);url.searchParams.set('lesson',id);window.history.replaceState(null,'',url.pathname+url.search)
    if(course)update({course:course.id,lesson:id,completed:false})
  }
  const nav=<AppNavigation hideEnrollment hideIntroduction language={route.language} section="elearning" onLanguage={route.setLanguage} onSection={route.setSection} trail="E-learning"/>
  if(!slug)return <div className="app-shell general-shell">{nav}<main className="elearning-main elearning-listing"><header className="elearning-listing-heading"><span className="elearning-listing-eyebrow"><PlayCircle size={15}/>HỌC THEO NHỊP CỦA BẠN</span><h1>Khám phá các lớp E-learning</h1><p>Học qua video cùng chuyên gia, thực hành với tài liệu đi kèm và tiếp tục bất cứ lúc nào.</p></header><ElearningCourseCards hideHeading/></main></div>
  if(!course)return <div className="app-shell general-shell">{nav}<main className="elearning-main"><h1>Không tìm thấy lớp học</h1><a href="/elearning">Xem các khóa E-learning</a></main></div>
  if(pro&&approved&&!authLoading&&!loading&&!enrollmentError&&!error&&content&&active) return <ElearningClassroom course={course} content={content} active={active} progress={progress} completed={completed} onSelect={selectLesson} onComplete={()=>{update({course:course.id,lesson:active.id,completed:true});const next=lessons[lessons.findIndex(lesson=>lesson.id===active.id)+1];if(next)selectLesson(next.id)}} syncStatus={syncStatus} retry={retry}/>
  return <div className="app-shell general-shell">{nav}<main className="elearning-main"><a className="elearning-back" href="/elearning"><ArrowLeft size={16}/>Các khóa E-learning</a><header className="elearning-heading"><span className="elearning-format"><PlayCircle size={15}/>E-learning · {course.lessons.length} bài học</span><h1>{course.title}</h1><p>{course.description}</p><span className="elearning-pro-tag">Chỉ dành cho Pro</span></header>
    {authLoading||loading?<LoadingScreen compact message="Đang kiểm tra quyền học…"/>:enrollmentError?<p role="alert">{enrollmentError}<button onClick={reload}>Thử lại</button></p>:!pro||!approved?<ElearningPreview course={course}/>:error?<p role="alert">{error} <button onClick={()=>setAttempt(value=>value+1)}>Thử lại</button></p>:!content?<LoadingScreen compact message="Đang mở nội dung học…"/>:<p>Lớp học chưa có bài học.</p>}
  </main></div>
}
