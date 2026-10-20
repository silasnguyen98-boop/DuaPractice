import ThinkingCharacters from './ThinkingCharacters'
import {thinkingLessonGoals} from './thinkingLessonGoals'
import { useState } from 'react'
import { ArrowLeft, ArrowRight, Download } from 'lucide-react'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import { useLearningProgress, initialLesson, TheoryProgress } from './LearningProgress'
import ThinkingVisual from './ThinkingVisual'
import { thinkingCaseWorkshops } from './thinkingCaseWorkshops'
import { thinkingLessonDetails } from './thinkingLessonDetails'
import type { LearningRoute } from './routeModel'
import './ClassroomReading.css'
type Lesson = { id: string; title: string; category: string; intro: string; sections: {title:string;text:string}[] }
function Paragraphs({text}:{text:string}) {return <>{text.split('\n\n').map((paragraph,i)=><p key={i}>{paragraph}</p>)}</>}
export function ThinkingLessonBody({lesson}:{lesson:Lesson}) {
 const detail=thinkingLessonDetails[lesson.id]
 const number=Number(lesson.id.slice(-2))
 const growth=lesson.id.startsWith('growth')
 return <>

 <section className="ai-doc-section thinking-prose" id="lesson-understand"><h2>{detail.explanation.title}</h2><Paragraphs text={lesson.sections[0].text}/><Paragraphs text={detail.explanation.text}/></section>
 <section className="ai-doc-section thinking-prose" id="lesson-data"><h2>{growth&&number>=22||!growth&&number>=19?'Dữ liệu của case':'Làm việc với một ví dụ cụ thể'}</h2><ThinkingCharacters lessonId={lesson.id}/><Paragraphs text={lesson.sections[1].text}/>
 <div className="thinking-data-heading"><p>Số liệu giả lập · {detail.table.rows.length} dòng</p><a download href={`/datasets/thinking/${lesson.id}.csv`}><Download size={14} aria-hidden="true"/> Tải bảng CSV</a></div>
 <div className="thinking-data-table"><table><caption>{detail.table.caption}</caption><thead><tr>{detail.table.columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead><tbody>{detail.table.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=>j===0?<th scope="row" key={j}>{cell}</th>:<td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>
 <ThinkingVisual key={lesson.id} lessonId={lesson.id}/></section>
 <section className="ai-doc-section thinking-prose" id="lesson-analysis"><h2>{detail.worked.title}</h2><Paragraphs text={detail.worked.text}/><aside className="thinking-caution"><h3>Điểm dễ nhầm</h3><p>{detail.pitfall}</p></aside></section>
 {thinkingCaseWorkshops[lesson.id]?.map((section,i)=><section className="ai-doc-section thinking-prose" id={`case-workshop-${i}`} key={section.title}><h2>{section.title}</h2><Paragraphs text={section.text}/></section>)}
 <section className="ai-doc-section thinking-prose thinking-case-conclusion" id="lesson-conclusion"><h2>Kết luận từ tình huống</h2><Paragraphs text={detail.conclusion}/></section>
 </>
}
export default function ThinkingCourse({lessons,title,language,onLanguage,onSection}:{lessons:Lesson[];title:string;language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}) {
 const course=`theory/${language}`
 const {entries}=useLearningProgress()
 const [activeId,setActiveId]=useState(()=>initialLesson(course,lessons,entries))
 const index=Math.max(0,lessons.findIndex(lesson=>lesson.id===activeId))
 const lesson=lessons[index]
 const topics=lessons.map(({id,title,category})=>({id,title,category}))
 const groups=[...new Set(topics.map(topic=>topic.category))]

 function select(id:string){setActiveId(id);const url=new URL(window.location.href);url.searchParams.set('lesson',id);window.history.replaceState(null,'',`${url.pathname}${url.search}`);window.scrollTo({top:0,behavior:'auto'})}
 return <div className={`app-shell ai-shell ai-docs-shell ai-sharing-shell mindset-shell thinking-course classroom-reading ${language==='growth-analytics'?'thinking-growth':''}`}>
 <aside className="sidebar ai-sidebar" aria-label={`${title} - chương trình học`}><KnowledgeTopicNav topics={topics} selected={topics[index]} onSelect={select}/></aside>
 <main className="main-area"><AppNavigation language={language} section="knowledge" onLanguage={onLanguage} onSection={onSection} trail={lesson.category}/>
 <div className="ai-mobile-lesson-picker"><label htmlFor="thinking-lesson">Chọn bài học</label><select id="thinking-lesson" value={lesson.id} onChange={event=>select(event.target.value)}>{groups.map(group=><optgroup key={group} label={group}>{topics.filter(t=>t.category===group).map(t=><option key={t.id} value={t.id}>{t.id.slice(-2)} · {t.title}</option>)}</optgroup>)}</select></div>
 <div className="ai-docs-layout"><article className="ai-doc-article thinking-article" key={lesson.id}>
 <header className="ai-doc-header classroom-lesson-header"><p className="thinking-lesson-meta">{lesson.category} <span>·</span> Bài {index+1}/{lessons.length}</p><h1>{lesson.title}</h1><p className="ai-doc-lead">{lesson.intro}</p><span className="classroom-lesson-state">{entries.some(e=>e.course===course && e.lesson===lesson.id && e.completed)?'Đã hoàn thành':'Đang học'}</span></header>
 <section className="classroom-goals" aria-label="Mục tiêu bài học"><h2>Sau bài này, bạn có thể</h2><ul>{thinkingLessonGoals[lesson.id].map(goal=><li key={goal}>{goal}</li>)}</ul></section>
 <ThinkingLessonBody lesson={lesson}/>
 <TheoryProgress course={course} lesson={lesson.id}/>
 <nav className="ai-doc-pagination" aria-label="Điều hướng bài"><button disabled={index===0} onClick={()=>select(lessons[index-1].id)}><ArrowLeft size={16}/><span><small>Bài trước</small>{lessons[index-1]?.title??'Bắt đầu lớp học'}</span></button><button disabled={index===lessons.length-1} onClick={()=>select(lessons[index+1].id)}><span><small>Bài tiếp</small>{lessons[index+1]?.title??'Hoàn thành lớp học'}</span><ArrowRight size={16}/></button></nav>
 </article></div></main></div>
}
