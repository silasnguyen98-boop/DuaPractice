import useEditableLessons from './useEditableLessons'
import {TheoryProgress} from './LearningProgress'
import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Target } from 'lucide-react'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import type { LearningRoute } from './routeModel'
import CodeBlock from './CodeBlock'
import tutorialData from './hackerRankTutorialData.json'
type TextPart = { text: string; bold?: boolean; code?: boolean; href?: string }
type TutorialBlock = { type: string; level?: number; text?: string; parts?: TextPart[]; rows?: TextPart[][][]; header?: boolean }
type TutorialLesson = { id: string; title: string; objective: string; round: string; day: number; source: string; blocks: TutorialBlock[] }
const allLessons: TutorialLesson[] = tutorialData
const baseGuidePath = '/certification/sql/guide/hackerrank-sql'
function readLesson() { return new URLSearchParams(window.location.search).get('lesson') || '' }
function RichText({ parts }: { parts: TextPart[] }) {
  return <>{parts.map((part, index) => {
    let content: ReactNode = part.text
    if (part.code) content = <code>{content}</code>
    if (part.bold) content = <strong>{content}</strong>
    return part.href ? <a key={index} href={part.href} target={part.href.startsWith('/') ? undefined : '_blank'} rel={part.href.startsWith('/') ? undefined : 'noopener noreferrer'}>{content}</a> : <span key={index}>{content}</span>
  })}</>
}
function LessonContent({ blocks }: { blocks: TutorialBlock[] }) {
  const content: ReactNode[] = []
  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index]
    if (block.type === 'bullet' || block.type === 'number') {
      const start = index
      const items: ReactNode[] = []
      while (index < blocks.length && blocks[index].type === block.type) {
        items.push(<li key={index}><RichText parts={blocks[index].parts || []}/></li>); index++
      }
      index--
      content.push(block.type === 'number' ? <ol key={start}>{items}</ol> : <ul key={start}>{items}</ul>)
    } else if (block.type === 'heading') {
      const Heading = block.level === 2 ? 'h2' : block.level === 3 ? 'h3' : 'h4'
      content.push(<Heading key={index} id={`tutorial-section-${index}`}>{block.text}</Heading>)
    } else if (block.type === 'code') content.push(<CodeBlock key={index} code={block.text || ''}/>)
    else if (block.type === 'table' && block.rows?.length) {
      const rows = block.rows
      content.push(<div className="tutorial-table-scroll" key={index}><table>{block.header && <thead><tr>{rows[0].map((cell, col) => <th scope="col" key={col}><RichText parts={cell}/></th>)}</tr></thead>}<tbody>{rows.slice(block.header ? 1 : 0).map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, col) => <td key={col}><RichText parts={cell}/></td>)}</tr>)}</tbody></table></div>)
    } else if (block.type === 'quote') content.push(<blockquote key={index}><RichText parts={block.parts || []}/></blockquote>)
    else if (block.type === 'divider') content.push(<hr key={index}/>)
    else if (block.type === 'text') content.push(<p key={index}><RichText parts={block.parts || []}/></p>)
  }
  return <div className="tutorial-lesson-content">{content}</div>
}
export default function HackerRankSqlGuide({ backLink, onLanguage, onSection }: { backLink: ReactNode; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const advancedOnly = window.location.pathname.endsWith('hackerrank-sql-advanced')
  const course = advancedOnly ? 'certification/hackerrank-sql-advanced' : 'certification/hackerrank-sql'
  const basicOnly = !advancedOnly
  const editedLessons=useEditableLessons(course,allLessons)
  const lessons = advancedOnly ? editedLessons.filter(lesson=>lesson.round === 'intermediate') : basicOnly ? editedLessons.filter(lesson=>lesson.round === 'basic') : editedLessons
  const guidePath = advancedOnly ? baseGuidePath+'-advanced' : baseGuidePath + (basicOnly ? '?level=basic' : '')
  const lessonUrl = (id:string) => `${guidePath}${basicOnly ? '&' : '?'}lesson=${encodeURIComponent(id)}`
  const [selectedId, setSelectedId] = useState(readLesson)
  const activeIndex = lessons.findIndex(lesson => lesson.id === selectedId)
  const active = lessons[activeIndex]
  useEffect(() => {
    const onPopState = () => setSelectedId(readLesson())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
  useEffect(() => {
    const previous = document.title
    document.title = active ? `${active.title} · Tutorial SQL · DataLab` : 'Tự học SQL để chinh phục chứng chỉ HackerRank · DataLab'
    return () => { document.title = previous }
  }, [active])
  function navigate(id = '') {
    const path = id ? lessonUrl(id) : guidePath
    if (window.location.pathname + window.location.search !== path) window.history.pushState(null, '', path)
    setSelectedId(id)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function linkClick(event: React.MouseEvent<HTMLAnchorElement>, id = '') {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault(); navigate(id)
  }
  const topics = [{ id: '', title: 'Tổng quan lộ trình', category: 'Bắt đầu' }, ...lessons.map(lesson => ({ id: lesson.id, title: lesson.title, category: lesson.round === 'basic' ? 'Round 1 · Basic' : 'Round 2 · Intermediate' }))]
  const selected = topics.find(topic => topic.id === selectedId) || topics[0]
  const sections = active?.blocks.flatMap((block, index) => block.type === 'heading' && block.level !== 4 ? [{ title: block.text || '', index }] : []) || []
  return <div className="app-shell ai-shell ai-docs-shell ai-sharing-shell sql-tutorial-shell">
    <aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>TUTORIAL SQL · HACKERRANK</span><span>{active ? `${activeIndex + 1}/${lessons.length}` : `${lessons.length} bài`}</span></div><div className="tutorial-outline"><KnowledgeTopicNav topics={topics} selected={selected} onSelect={navigate} hrefForTopic={id => id ? lessonUrl(id) : guidePath}/></div></aside>
    <main className="main-area"><AppNavigation language="sql" section="certification" onLanguage={onLanguage} onSection={onSection} trail={selected.category}/>
      <div className="ai-mobile-lesson-picker"><label htmlFor="sql-tutorial-lesson">Tutorial SQL · Chọn bài</label><select id="sql-tutorial-lesson" value={active?.id || ''} onChange={event => navigate(event.target.value)}><option value="">Tổng quan lộ trình</option>{(advancedOnly ? ['intermediate'] : basicOnly ? ['basic'] : ['basic', 'intermediate']).map(round => <optgroup key={round} label={round === 'basic' ? 'Round 1 · Basic' : 'Round 2 · Intermediate'}>{lessons.filter(lesson => lesson.round === round).map(lesson => <option key={lesson.id} value={lesson.id}>{lesson.day} · {lesson.title}</option>)}</optgroup>)}</select></div>
      <div className="ai-docs-layout"><article className="hr-guide sql-tutorial ai-doc-article">

    {backLink}
    <header className="hr-guide-header ai-doc-header"><p className="eyebrow">DUA EDU × GENZ LÀM DATA · SQL TUTORIAL</p><h1>{active ? active.title : advancedOnly ? 'HackerRank SQL (Nâng cao)' : basicOnly ? 'HackerRank SQL (Cơ bản)' : 'Tự học SQL để chinh phục chứng chỉ HackerRank'}</h1><p>{active ? active.objective : advancedOnly ? 'Luyện 5 bài SQL Intermediate: JOIN, window functions và xử lý ngày tháng.' : basicOnly ? 'Luyện SQL Basic qua 11 bài: đọc lý thuyết, xem ví dụ và tự giải bài tập HackerRank.' : 'Luyện SQL Basic và Intermediate qua 16 bài: đọc lý thuyết, xem ví dụ và kết quả, rồi tự giải bài tập HackerRank.'}</p><div className="hr-guide-meta"><span><BookOpen size={15}/>{active ? `Round ${active.round === 'basic' ? '1 · Basic' : '2 · Intermediate'} · ${active.id === 'basic-11' ? 'Bài tổng kết' : `Ngày ${active.day}`}` : advancedOnly ? '5 bài Intermediate' : basicOnly ? '11 bài Basic' : '11 bài Basic · 5 bài Intermediate'}</span><span><Target size={15}/>Ví dụ theo SQL Server</span></div></header>
        {sections.length > 0 && <nav className="sheets-toc" aria-label="Mục lục bài viết">{sections.map(section => <a key={section.index} href={`#tutorial-section-${section.index}`}>{section.title}</a>)}</nav>}
      <div className="tutorial-body">{active ? <>
        <section className="tutorial-goal"><Target size={20}/><div><strong>Mục tiêu bài học</strong><p>{active.objective}</p></div></section>
        <p className="tutorial-dialect">Các ví dụ dùng cú pháp SQL Server. Khi luyện trên HackerRank, hãy chọn hệ quản trị tương ứng; TOP, IIF, ký tự [ ] trong LIKE và các hàm ngày tháng có thể khác giữa các hệ.</p>
        {active.id === 'basic-1' && <p className="tutorial-dialect">Dùng TOP cùng ORDER BY nếu cần lấy các dòng theo thứ tự xác định. Khi chưa có ORDER BY, thứ tự trả về không được bảo đảm.</p>}
        {active.id === 'intermediate-3' && <p className="tutorial-dialect">ORDER BY trong OVER xác định cách tính, còn ORDER BY ở cuối truy vấn xác định thứ tự hiển thị. Với ROW_NUMBER, LAG và LEAD, thêm khóa phụ khi có giá trị đồng hạng để kết quả ổn định.</p>}
        <LessonContent blocks={active.blocks}/>{(basicOnly || advancedOnly) && <TheoryProgress course={course} lesson={active.id} onComplete={() => { const next = lessons[activeIndex + 1]; if (next) navigate(next.id) }}/>}
        <section className="tutorial-check"><CheckCircle2 size={22}/><div><h2>Trước khi sang bài tiếp theo</h2><p>Tự viết lại một truy vấn trong bài, giải thích từng mệnh đề và thử đổi điều kiện. Hoàn thành các bài tập được liên kết trong nội dung trước khi chuyển tiếp.</p></div></section>
        <div className="tutorial-pagination"><a href={activeIndex > 0 ? lessonUrl(lessons[activeIndex - 1].id) : guidePath} onClick={event => linkClick(event, lessons[activeIndex - 1]?.id)}><ArrowLeft size={16}/>{activeIndex > 0 ? 'Bài trước' : 'Tổng quan'}</a>{activeIndex < lessons.length - 1 ? <a href={lessonUrl(lessons[activeIndex + 1].id)} onClick={event => linkClick(event, lessons[activeIndex + 1].id)}>Bài tiếp theo<ArrowRight size={16}/></a> : <a href={`https://www.hackerrank.com/skills-verification/sql_${basicOnly ? 'basic' : 'intermediate'}`} target="_blank" rel="noopener noreferrer">{basicOnly ? 'Thi SQL Basic' : 'Thi SQL Intermediate'}<ArrowUpRight size={16}/></a>}</div>
      </> : <>
        <section className="hr-guide-start"><span className="eyebrow">BẮT ĐẦU TỪ ĐÂY</span><h2>Một bài học, ba bước thực hành</h2><ol><li>Đọc phần giải thích và xác định kết quả truy vấn cần trả về.</li><li>Tự viết SQL, rồi đối chiếu với ví dụ và bảng kết quả.</li><li>Giải bài HackerRank được liên kết; kiểm tra dữ liệu trùng, NULL và điều kiện biên.</li></ol><a className="tutorial-start" href={lessonUrl(lessons[0].id)} onClick={event => linkClick(event, lessons[0].id)}>Bắt đầu bài đầu tiên<ArrowRight size={16}/></a></section>
        {(advancedOnly ? ['intermediate'] : basicOnly ? ['basic'] : ['basic', 'intermediate']).map(round => <section className="tutorial-round" key={round}><p className="eyebrow">{round === 'basic' ? 'ROUND 1 · 11 BÀI HỌC' : 'ROUND 2 · 5 BÀI HỌC'}</p><h2>{round === 'basic' ? 'Nắm vững SQL cơ bản' : 'Giải bài toán nhiều bước'}</h2><p>{round === 'basic' ? 'Bắt đầu từ SELECT và điều kiện, sau đó học tổng hợp, subquery, JOIN và CTE.' : 'Ôn nền tảng rồi mở rộng JOIN, window functions và xử lý ngày tháng.'}</p><ol>{lessons.filter(lesson => lesson.round === round).map(lesson => <li key={lesson.id}><a href={lessonUrl(lesson.id)} onClick={event => linkClick(event, lesson.id)}><span className="tutorial-day">{lesson.id === 'basic-11' ? 'Tổng kết' : `Ngày ${lesson.day}`}</span><div><h3>{lesson.title}</h3><p>{lesson.objective}</p></div><ArrowRight size={16}/></a></li>)}</ol></section>)}
        <section className="hr-guide-actions"><div><h2>Học xong, thử sức với chứng chỉ</h2><p>{advancedOnly ? 'Hoàn thành 5 bài Intermediate rồi thử sức với chứng chỉ SQL Intermediate.' : basicOnly ? 'Hoàn thành 11 bài Basic rồi thử sức với chứng chỉ SQL Basic.' : 'Chọn mức Basic, Intermediate hoặc Advanced. Lộ trình hiện tại hướng dẫn Basic và Intermediate; Advanced là bước tiếp theo để luyện thêm.'}</p></div>{(advancedOnly ? ["Intermediate"] : basicOnly ? ["Basic"] : ["Basic", "Intermediate", "Advanced"]).map(level => <a key={level} href={`https://www.hackerrank.com/skills-verification/sql_${level.toLowerCase()}`} target="_blank" rel="noopener noreferrer">SQL {level}<ArrowUpRight size={16}/></a>)}</section>
      </>}
      </div>
      </article></div>
    </main>
  </div>
}
