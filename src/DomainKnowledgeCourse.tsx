import {productAnalyticsCourse,productAnalyticsTitle} from './productAnalyticsCatalog'
import {operationsAnalyticsCourse,operationsAnalyticsTitle} from './operationsAnalyticsCatalog'
import {ecommerceAnalyticsCourse,ecommerceAnalyticsTitle} from './ecommerceAnalyticsCatalog'
import {bankingAnalyticsCourse,bankingAnalyticsTitle} from './bankingAnalyticsCatalog'
import {financialAnalyticsCourse,financialAnalyticsTitle} from './financialAnalyticsCatalog'
import {dataDrivenMarketingCourse,dataDrivenMarketingTitle} from './dataDrivenMarketingCatalog'
import {useEffect,useState} from 'react'
import {ArrowLeft,ArrowRight,CheckCircle2} from 'lucide-react'
import AppNavigation from './AppNavigation'
import LoadingScreen from './LoadingScreen'
import {TheoryProgress} from './LearningProgress'
import {domainKnowledgeCourse,domainKnowledgeTitle} from './domainKnowledgeCatalog'
import type useLearningRoute from './useLearningRoute'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import {useLearningProgress} from './LearningProgress'
import CourseStudyBar from './CourseStudyBar'
import './UnifiedClassroom.css'
import './ClassroomReading.css'
import './DomainKnowledgeCourse.css'
import MarketingLessonBody,{type MarketingLesson as Lesson} from './MarketingLessonBody'
type Content = {title:string;description:string;domain:string;subtitle:string;audience:string;objective:string;tools:string;outcome:string;sources?:{title:string;url:string}[];lessons:Lesson[];exercises:{title:string;requirement:string;deliverable:string}[]}
export default function DomainKnowledgeCourse({route}:{route:ReturnType<typeof useLearningRoute>}) {
 const fundamentals=route.theoryCourse==='data-driven-marketing'
 const product=route.theoryCourse==='product-analytics'
 const operations=route.theoryCourse==='operations-analytics'
 const ecommerce=route.theoryCourse==='ecommerce-analytics'
 const banking=route.theoryCourse==='banking-analytics'
 const finance=route.theoryCourse==='financial-analytics'
 const course=product?productAnalyticsCourse:operations?operationsAnalyticsCourse:ecommerce?ecommerceAnalyticsCourse:banking?bankingAnalyticsCourse:finance?financialAnalyticsCourse:fundamentals?dataDrivenMarketingCourse:domainKnowledgeCourse
 const title=product?productAnalyticsTitle:operations?operationsAnalyticsTitle:ecommerce?ecommerceAnalyticsTitle:banking?bankingAnalyticsTitle:finance?financialAnalyticsTitle:fundamentals?dataDrivenMarketingTitle:domainKnowledgeTitle
 const {entries}=useLearningProgress()
 const groupTitle=fundamentals?'Tư duy dữ liệu theo nghề nghiệp':'Domain Knowledge cho Data Analyst'
 const [content,setContent]=useState<Content|null>(null)
 const [error,setError]=useState('')
 const [version,setVersion]=useState(0)
 const [active,setActive]=useState(()=>new URLSearchParams(window.location.search).get('intro')==='1'?'overview':new URLSearchParams(window.location.search).get('lesson')??'overview')
 useEffect(()=>{
  const controller=new AbortController()
  void fetch(`/api/admin/${route.theoryCourse}`,{credentials:'same-origin',cache:'no-store',signal:controller.signal}).then(async response=>{
   if(!response.ok)throw new Error(response.status===401||response.status===403?'Bạn không có quyền xem nội dung lớp này.':'Chưa tải được nội dung lớp học.')
   return response.json() as Promise<Content>
  }).then(value=>{if(!controller.signal.aborted)setContent(value)}).catch(reason=>{if(!controller.signal.aborted)setError(reason.message)})
  return ()=>controller.abort()
 },[version,route.theoryCourse])
 useEffect(()=>{const read=()=>setActive(new URLSearchParams(window.location.search).get('intro')==='1'?'overview':new URLSearchParams(window.location.search).get('lesson')??'overview');window.addEventListener('popstate',read);return ()=>window.removeEventListener('popstate',read)},[])
 function select(id:string){setActive(id);const url=new URL(window.location.href);url.searchParams.delete('intro');if(id==='overview')url.searchParams.delete('lesson');else url.searchParams.set('lesson',id);window.history.pushState(null,'',url.pathname+url.search);window.scrollTo({top:0,behavior:'instant'})}
 const index=content?.lessons.findIndex(lesson=>lesson.id===active)??-1
 const lesson=content?.lessons[index]
 const topics=content?[{id:'overview',title:'Lời mở đầu',category:'Giới thiệu lớp học'},...content.lessons.map(item=>({id:item.id,title:item.title,category:item.category??(product?'Digital Product Analytics':operations?'Operations Analytics':ecommerce?'E-commerce Analytics':banking?'Banking Analytics':finance?'Financial Analytics':fundamentals?'Marketing Fundamentals':'Marketing Analytics')}))]:[]
 const topicGroups=[...new Set(topics.map(item=>item.category))]
 return <div className="unified-classroom" data-course={course}><div className="app-shell ai-shell ai-docs-shell ai-sharing-shell mindset-shell thinking-course classroom-reading thinking-growth marketing-classroom">
 {content&&<aside className="sidebar ai-sidebar" aria-label={`${title} - chương trình học`}><KnowledgeTopicNav topics={topics} selected={topics.find(item=>item.id===active)??topics[0]} onSelect={select}/></aside>}
 <main className="main-area"><AppNavigation hideEnrollment language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail={groupTitle}/>
 {error?<div role="alert"><p>{error}</p><button onClick={()=>{setError('');setVersion(value=>value+1)}}>Thử lại</button></div>:!content?<LoadingScreen message="Đang mở lớp học…"/>:<>
 <CourseStudyBar course={course} introductionHref={`${window.location.pathname}?intro=1`}/><div className="ai-mobile-lesson-picker"><label htmlFor="marketing-lesson">Chọn bài học</label><select id="marketing-lesson" value={lesson?.id??'overview'} onChange={event=>select(event.target.value)}>{topicGroups.map(category=><optgroup key={category} label={category}>{topics.filter(item=>item.category===category).map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>)}</select></div>
 <div className="ai-docs-layout">
 <article className="ai-doc-article thinking-article" key={active}>{lesson?<><header className="ai-doc-header classroom-lesson-header"><p className="thinking-lesson-meta">{product?'DIGITAL PRODUCT':operations?'OPERATIONS':ecommerce?'E-COMMERCE':banking?'BANKING':finance?'FINANCE':'MARKETING'} · BÀI {index+1}/{content.lessons.length}</p><h1>{lesson.title}</h1><p className="ai-doc-lead">{lesson.intro}</p><span className="classroom-lesson-state">{entries.some(entry=>entry.course===course&&entry.lesson===lesson.id&&entry.completed)?'Đã hoàn thành':'Đang học'}</span></header><section className="classroom-goals" aria-label="Mục tiêu bài học"><h2>Sau bài này, bạn có thể</h2>{lesson.goals?<ul>{lesson.goals.map(goal=><li key={goal}>{goal}</li>)}</ul>:<p>{lesson.heading}</p>}</section><MarketingLessonBody lesson={lesson}/><TheoryProgress course={course} lesson={lesson.id} onComplete={() => { const next = content.lessons[index + 1]; if (next) select(next.id) }}/><nav className="ai-doc-pagination" aria-label="Điều hướng bài"><button onClick={()=>select(index===0?'overview':content.lessons[index-1].id)}><ArrowLeft size={16}/>{index===0?'Tổng quan':'Bài trước'}</button>{index<content.lessons.length-1?<button onClick={()=>select(content.lessons[index+1].id)}>Bài tiếp<ArrowRight size={16}/></button>:<button onClick={()=>select('overview')}>Về đề cương<CheckCircle2 size={16}/></button>}</nav></>:<>
 <header className="ai-doc-header classroom-lesson-header"><p className="eyebrow">ĐỀ CƯƠNG LỚP HỌC</p><h1>{title}</h1><p className="domain-course-lead">{content.subtitle}</p></header><section><h3>Dành cho ai?</h3><p>{content.audience}</p><h3>Mục tiêu</h3><p>{content.objective}</p></section><section><h3>Chương trình học chi tiết</h3><div className="domain-course-table"><table><thead><tr><th scope="col">Bài</th><th scope="col">Chủ đề</th><th scope="col">Nội dung học</th></tr></thead>{[...new Set(content.lessons.map(item=>item.category??''))].map(category=><tbody key={category}>{category&&<tr className="domain-syllabus-group"><th colSpan={3} scope="rowgroup">{category} · {content.lessons.filter(item=>item.category===category).length} bài</th></tr>}{content.lessons.filter(item=>(item.category??'')===category).map(item=><tr key={item.id}><td>{content.lessons.indexOf(item)+1}</td><th scope="row"><button onClick={()=>select(item.id)}>{item.title}</button></th><td>{item.heading}</td></tr>)}</tbody>)}</table></div></section><section><h3>Bài tập thực hành đề xuất</h3><p>Dùng dữ liệu của bạn hoặc dữ liệu giả lập. Các ví dụ trong chương chỉ phục vụ minh họa.</p><div className="domain-course-table"><table><thead><tr><th scope="col">Bài tập</th><th scope="col">Yêu cầu & sản phẩm</th></tr></thead><tbody>{content.exercises.map(item=><tr key={item.title}><th scope="row">{item.title}</th><td>{item.requirement}<small>{item.deliverable}</small></td></tr>)}</tbody></table></div></section><section className="domain-course-outcome"><h3>Công cụ</h3><p>{content.tools}</p><h3>Đầu ra</h3><p>{content.outcome}</p></section>{content.sources && <section><h3>Tài liệu tham khảo</h3><ul>{content.sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul></section>}<button className="domain-course-start" onClick={()=>select(content.lessons[0].id)}>Bắt đầu học<ArrowRight size={17}/></button>
 </>}</article></div></>}
 </main></div></div>
}
