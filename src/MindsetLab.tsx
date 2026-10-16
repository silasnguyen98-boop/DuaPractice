import { useLearningProgress, initialLesson, TheoryProgress } from './LearningProgress'
import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import MindsetVisual from './MindsetVisual'
import { mindsetLessons } from './mindsetLessons'
import type { LearningRoute } from './routeModel'
const topics = mindsetLessons.map(({ id, title, category }) => ({ id, title, category }))
const groups = [...new Set(topics.map(topic => topic.category))]
export default function MindsetLab({ onLanguage, onSection }: { onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { entries } = useLearningProgress()
  const [activeId, setActiveId] = useState(() => initialLesson('theory/data-mindset', mindsetLessons, entries))
  const index = mindsetLessons.findIndex(lesson => lesson.id === activeId)
  const lesson = mindsetLessons[index]
  function select(id: string) {
    setActiveId(id)
    const url = new URL(window.location.href)
    url.searchParams.set('lesson', id)
    window.history.replaceState(null, '', `${url.pathname}${url.search}`)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  return <div className="app-shell ai-shell ai-docs-shell ai-sharing-shell mindset-shell">
    <aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>DATA MINDSET</span><span>{index + 1}/{mindsetLessons.length}</span></div><KnowledgeTopicNav topics={topics} selected={topics[index]} onSelect={select}/></aside>
    <main className="main-area"><AppNavigation language="data-mindset" section="knowledge" onLanguage={onLanguage} onSection={onSection} trail={lesson.category}/>
      <div className="ai-mobile-lesson-picker"><label htmlFor="mindset-lesson">Data Mindset · Chọn bài</label><select id="mindset-lesson" value={activeId} onChange={event => select(event.target.value)}>{groups.map(group => <optgroup key={group} label={group}>{topics.filter(topic => topic.category === group).map(topic => <option key={topic.id} value={topic.id}>{topic.id.slice(-2)} · {topic.title}</option>)}</optgroup>)}</select></div>
      <div className="ai-docs-layout"><article className="ai-doc-article" key={activeId}>
        <header className="ai-doc-header"><p className="ai-doc-breadcrumb">Data Mindset <span>/</span> {lesson.category}</p><p className="ai-doc-kicker">BÀI {String(index + 1).padStart(2, '0')} · 15 BÀI VIẾT · 5 CHUYÊN MỤC</p><h1>{lesson.title}</h1><p className="ai-doc-lead">{lesson.intro}</p></header>
        <nav className="sheets-toc" aria-label="Mục lục bài viết">{lesson.sections.map((section, i) => <a key={section.title} href={`#mindset-section-${i}`}>{section.title}</a>)}<a href="#mindset-visual">Sơ đồ minh họa</a>{lesson.table && <a href="#mindset-table">Số liệu đối chiếu</a>}</nav>
        {lesson.sections.map((section, i) => <section className="ai-doc-section" id={`mindset-section-${i}`} key={section.title}><h2>{section.title}</h2><p>{section.text}</p></section>)}
        <section className="ai-doc-section" id="mindset-visual"><h2>Nhìn lại cách lập luận</h2><MindsetVisual key={activeId} lesson={lesson} index={index}/></section>
        {lesson.table && <section className="ai-doc-section" id="mindset-table"><h2>Số liệu đối chiếu</h2><div className="ai-case-table"><table><caption>{lesson.table.caption}</caption><thead><tr>{lesson.table.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{lesson.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div><p className="mindset-data-caption">Số liệu giả lập phục vụ bài học, không phải kết quả của doanh nghiệp thực tế.</p></section>}
        <section className="ai-doc-section sheets-sources"><h2>Tài liệu đọc thêm</h2><ul>{lesson.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul></section>
        <nav className="ai-doc-pagination" aria-label="Điều hướng bài"><button disabled={index === 0} onClick={() => select(mindsetLessons[index - 1].id)}><ArrowLeft size={16}/><span><small>Bài trước</small>{mindsetLessons[index - 1]?.title ?? 'Bắt đầu Data Mindset'}</span></button><button disabled={index === mindsetLessons.length - 1} onClick={() => select(mindsetLessons[index + 1].id)}><span><small>Bài tiếp</small>{mindsetLessons[index + 1]?.title ?? 'Hoàn thành Data Mindset'}</span><ArrowRight size={16}/></button></nav>
      <TheoryProgress course="theory/data-mindset" lesson={activeId} /></article></div>
    </main>
  </div>
}
