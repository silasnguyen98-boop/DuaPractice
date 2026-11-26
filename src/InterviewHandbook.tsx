import AnswerReveal from './AnswerReveal'
import ThinkingCharacters from './ThinkingCharacters'
import type {ThinkingCharacterScene} from './thinkingCharactersContent'
import {useState} from 'react'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import {interviewHandbookCourse,interviewHandbookTitle,interviewHandbookLessons,type InterviewLesson} from './interviewHandbookLessons'
import useEditableLessons from './useEditableLessons'
import {useLearningProgress,initialLesson,TheoryProgress} from './LearningProgress'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import AppNavigation from './AppNavigation'
import type {LearningRoute} from './routeModel'
import './ThinkingVisual.css'
import './ClassroomReading.css'
import './Da101Reading.css'
import './InterviewHandbook.css'
const scenes:ThinkingCharacterScene[]=['question','desk','team','detective','present','decision']
type HandbookNavigation={onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}
export function HandbookCourse({course,title,sourceLessons,showPractice=true,practiceTitle='Thử nói bằng lời của bạn',practiceIntro='Trả lời thành lời trước khi mở gợi ý. Bạn không cần trả lời giống câu mẫu.',onLanguage,onSection}:HandbookNavigation&{course:string;title:string;sourceLessons:InterviewLesson[];showPractice?:boolean;practiceTitle?:string;practiceIntro?:string}){
 const lessons=useEditableLessons(course,sourceLessons)
 const {entries}=useLearningProgress()
 const [active,setActive]=useState(()=>new URLSearchParams(window.location.search).get('intro')==='1'?lessons[0].id:initialLesson(course,lessons,entries))
 const lesson=lessons.find(item=>item.id===active)??lessons[0],index=lessons.indexOf(lesson)
 function select(id:string){setActive(id);const url=new URL(window.location.href);url.searchParams.delete('intro');url.searchParams.set('lesson',id);window.history.replaceState(null,'',url.pathname+url.search);window.scrollTo({top:0,behavior:'auto'})}
 return <div className="app-shell ai-shell ai-docs-shell ai-sharing-shell thinking-course classroom-reading interview-handbook-shell">
  <aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>{title}</span><span>{index+1}/{lessons.length}</span></div><KnowledgeTopicNav topics={lessons} selected={lesson} onSelect={select}/></aside>
  <main className="main-area"><AppNavigation section="knowledge" language="da101" theoryTitle={title} onLanguage={onLanguage} onSection={onSection} trail="Luyện phỏng vấn"/>
   <div className="ai-mobile-lesson-picker"><label htmlFor="interview-chapter">Chọn bài học</label><select id="interview-chapter" value={lesson.id} onChange={event=>select(event.target.value)}>{[...new Set(lessons.map(item=>item.category))].map(category=><optgroup key={category} label={category}>{lessons.filter(item=>item.category===category).map(item=><option key={item.id} value={item.id}>{String(lessons.indexOf(item)+1).padStart(2,'0')}. {item.title}</option>)}</optgroup>)}</select></div>
   <div className="ai-docs-layout"><article className="ai-doc-article thinking-article interview-article" key={lesson.id}>
    <header className="ai-doc-header classroom-lesson-header"><p className="thinking-lesson-meta">{lesson.category} <span>·</span> Bài {index+1}/{lessons.length} · {lesson.duration}</p><h1>{lesson.title}</h1><p className="ai-doc-lead">{lesson.intro}</p><span className="classroom-lesson-state">{entries.some(entry=>entry.course===course&&entry.lesson===lesson.id&&entry.completed)?'Đã hoàn thành':'Đang học'}</span></header>
    <ThinkingCharacters lessonId={lesson.id} story={{...lesson.opening,scene:scenes[index%scenes.length]}}/>
    <div className="interview-reading">{lesson.sections.map((section,i)=><section className="ai-doc-section thinking-prose da101-reading interview-section" key={i}><h2>{section.title}</h2>{(section.paragraphs??section.dialogue?.map(turn=>turn.text)??[]).map((paragraph,j)=><p key={j}>{paragraph}</p>)}{section.code&&<pre tabIndex={0} aria-label={`Ví dụ: ${section.title}`}><code>{section.code}</code></pre>}{section.bullets&&<ul>{section.bullets.map((bullet,j)=><li key={j}>{bullet}</li>)}</ul>}{section.table&&<div className="interview-table-scroll" role="region" aria-label={section.title} tabIndex={0}><table><thead><tr>{section.table.columns.map((column,j)=><th key={j} scope="col">{column}</th>)}</tr></thead><tbody>{section.table.rows.map((row,j)=><tr key={j}>{row.map((cell,k)=><td key={k}>{cell}</td>)}</tr>)}</tbody></table></div>}{section.example&&<div className="interview-example"><h3>Ví dụ</h3><p><strong>{section.example.question}</strong></p><blockquote>{section.example.answer}</blockquote><p>{section.example.note}</p></div>}</section>)}</div>
    <section className="ai-doc-section thinking-prose interview-checklist"><h2>Tự kiểm tra</h2><ul>{lesson.checklist.map((item,i)=><li key={i}>{item}</li>)}</ul></section>
    {showPractice&&<section className="ai-doc-section thinking-prose interview-practice"><h2>{practiceTitle}</h2><p>{practiceIntro}</p>{lesson.practice.map((exercise,i)=><div key={i}><h3>{exercise.prompt}</h3><AnswerReveal<{practice:{answer:string}[]}> course={course} lesson={lesson.id} label="Xem cách trả lời gợi ý">{content=><p>{content.practice[i].answer}</p>}</AnswerReveal></div>)}</section>}

    <section className="ai-doc-section thinking-prose da101-reading-conclusion"><h2>Điều cần nhớ</h2><p>{lesson.takeaway}</p></section>
    <TheoryProgress course={course} lesson={lesson.id} onComplete={()=>{if(lessons[index+1])select(lessons[index+1].id)}}/>
    <nav className="ai-doc-pagination" aria-label="Điều hướng bài"><button disabled={index===0} onClick={()=>select(lessons[index-1].id)}><ArrowLeft size={16}/><span><small>Bài trước</small>{lessons[index-1]?.title??'Bắt đầu cẩm nang'}</span></button><button disabled={index===lessons.length-1} onClick={()=>select(lessons[index+1].id)}><span><small>Bài tiếp</small>{lessons[index+1]?.title??'Hoàn thành cẩm nang'}</span><ArrowRight size={16}/></button></nav>
   </article></div>
  </main>
 </div>
}

export default function InterviewHandbook(props:HandbookNavigation){
 return <HandbookCourse key={interviewHandbookCourse} course={interviewHandbookCourse} title={interviewHandbookTitle} sourceLessons={interviewHandbookLessons} {...props}/>
}
