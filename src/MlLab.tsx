import AnswerReveal from './AnswerReveal'
import useEditableLessons from './useEditableLessons'
import { useLearningProgress, initialLesson, TheoryProgress } from './LearningProgress'
import { useState } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import MlVisual from './MlVisual'
import { mlLessons } from './mlLessons'
import type { LearningRoute } from './routeModel'

const topics = mlLessons.map(({id,title,category})=>({id,title,category}))
const groups = [...new Set(topics.map(topic=>topic.category))]
const glossary = [
  ['Feature (X)', 'Thông tin đầu vào dùng để dự đoán, ví dụ số ngày từ lần mua cuối.'],
  ['Target / nhãn (y)', 'Kết quả cần dự đoán, ví dụ có rời bỏ trong 30 ngày tới không.'],
  ['Training / fit', 'Học các tham số từ dữ liệu train.'],
  ['Prediction', 'Áp dụng mô hình đã học cho một đầu vào.'],
  ['Baseline', 'Cách làm đơn giản để so xem mô hình có cải thiện không.'],
  ['Validation / test', 'Dữ liệu dùng để chọn thiết kế / kiểm tra cuối sau khi đã chốt lựa chọn.'],
  ['Metric', 'Chỉ số đánh giá, cần chọn theo bài toán và chi phí sai lầm.'],
  ['Data leakage', 'Dùng thông tin chưa được phép có lúc dự đoán hoặc để dữ liệu đánh giá ảnh hưởng đến việc học.'],
]
export default function MlLab({onLanguage,onSection}: {onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}) {
  const editedLessons = useEditableLessons('theory/machine-learning', mlLessons)
  const { entries } = useLearningProgress()
  const [activeId, setActiveId] = useState(() => initialLesson('theory/machine-learning', editedLessons, entries))
  const index=editedLessons.findIndex(item=>item.id===activeId)
  const lesson=editedLessons[index]
  function select(id:string) {
    setActiveId(id)
    const params=new URLSearchParams(window.location.search)
    params.set('lesson',id)
    window.history.replaceState(null,'',`${window.location.pathname}?${params.toString()}`)
    window.scrollTo({top:0,behavior:'auto'})
  }
  return <div className="app-shell ai-shell ai-docs-shell ai-sharing-shell ml-shell">
    <aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>Machine Learning nền tảng</span><span>{index+1}/{editedLessons.length}</span></div><KnowledgeTopicNav topics={editedLessons.map(({id,title,category})=>({id,title,category}))} selected={lesson} onSelect={select}/></aside>
    <main className="main-area"><AppNavigation language="machine-learning" section="knowledge" onLanguage={onLanguage} onSection={onSection} trail={lesson.category}/>
      <div className="ai-mobile-lesson-picker"><label htmlFor="ml-lesson">Machine Learning · Chọn bài</label><select id="ml-lesson" value={activeId} onChange={e=>select(e.target.value)}>{groups.map(group=><optgroup key={group} label={group}>{topics.filter(item=>item.category===group).map(item=><option key={item.id} value={item.id}>{item.id.slice(-2)} · {item.title}</option>)}</optgroup>)}</select></div>
      <div className="ai-docs-layout"><article className="ai-doc-article" key={activeId}>
        <header className="ai-doc-header"><p className="ai-doc-breadcrumb">Machine Learning nền tảng <span>/</span> {lesson.category}</p><p className="ai-doc-kicker">BÀI {String(index+1).padStart(2,'0')} · 16 BÀI VIẾT · 5 CHUYÊN MỤC</p><h1>{lesson.title}</h1><p className="ai-doc-lead">{lesson.intro}</p></header>
        <aside className="ml-objectives"><strong>Sau bài này, bạn sẽ</strong><ul>{lesson.goals.map(goal=><li key={goal}>{goal}</li>)}</ul></aside>
        <nav className="sheets-toc" aria-label="Mục lục bài viết">{lesson.sections.map((section,i)=><a key={section.title} href={`#ml-section-${i}`}>{section.title}</a>)}<a href="#ml-visual">Khám phá trực quan</a><a href="#ml-worked">Ví dụ từng bước</a></nav>
        <details className="ml-glossary"><summary>Mới học ML? Xem các thuật ngữ thường gặp</summary><dl>{glossary.map(([term,detail])=><div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}</dl><p>Các bài dùng ví dụ nhỏ, không yêu cầu bạn biết lập trình trước. Nếu muốn tự triển khai mô hình, hãy học thêm Python, pandas và thống kê cơ bản.</p></details>
        {lesson.sections.map((section,i)=><section className="ai-doc-section" id={`ml-section-${i}`} key={section.title}><h2>{section.title}</h2><p>{section.text}</p>
          {section.formula && <div className="ml-formula"><div className="stat-math-expression" dangerouslySetInnerHTML={{__html:katex.renderToString(section.formula.math,{displayMode:true,throwOnError:false})}}/><p>{section.formula.reading}</p></div>}
          {section.table && <div className="ml-table-scroll"><table><caption>{section.table.caption}</caption><thead><tr>{section.table.columns.map(column=><th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{section.table.rows.map((row,rowIndex)=><tr key={rowIndex}>{row.map((cell,cellIndex)=><td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>}
          {section.code && <pre className="ml-code"><code>{section.code}</code></pre>}
        </section>)}
        <section className="ai-doc-section" id="ml-visual"><h2>Khám phá trực quan</h2><MlVisual key={activeId} lesson={index}/></section>
        <section className="ai-doc-section" id="ml-worked"><h2>{lesson.worked.title}</h2><AnswerReveal<{worked:{steps:string[]}}> course="theory/machine-learning" lesson={lesson.id} label="Xem lời giải từng bước">{content=><ol className="stat-worked-steps">{content.worked.steps.map(step=><li key={step}>{step}</li>)}</ol>}</AnswerReveal></section>
        <nav className="ai-doc-pagination" aria-label="Điều hướng bài"><button disabled={index===0} onClick={()=>select(editedLessons[index-1].id)}><ArrowLeft size={16}/><span><small>Bài trước</small>{editedLessons[index-1]?.title??'Bắt đầu Machine Learning'}</span></button><button disabled={index===editedLessons.length-1} onClick={()=>select(editedLessons[index+1].id)}><span><small>Bài tiếp</small>{editedLessons[index+1]?.title??'Hoàn thành Machine Learning'}</span><ArrowRight size={16}/></button></nav>
      <TheoryProgress course="theory/machine-learning" lesson={activeId} onComplete={() => { const next = editedLessons[index + 1]; if (next) select(next.id) }} /></article></div>
    </main>
  </div>
}
