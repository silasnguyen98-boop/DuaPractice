import AnswerReveal from './AnswerReveal'
import {da101EditableLessons} from './da101EditableLessons'
import useEditableLessons from './useEditableLessons'
import Da101Visual from './Da101Visual'
import ThinkingCharacters from './ThinkingCharacters'
import './Da101Reading.css'
import './ThinkingVisual.css'
import { useLearningProgress, initialLesson, TheoryProgress } from './LearningProgress'
import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import type { LearningRoute } from './routeModel'
import { da101Lessons, da101Case, type Da101Table } from './da101Lessons'

const topics = da101Lessons.map(({ id, title, category }) => ({ id, title, category }))
const groups = [...new Set(topics.map(topic => topic.category))]
const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })
function DataTable({ table }: { table: Da101Table }) {
  return <div className="ai-case-table"><table><caption>{table.caption}</caption><thead><tr>{table.columns.map(column => <th scope="col" key={column} className={column.endsWith('↔')?'da101-link-column':undefined}>{column}</th>)}</tr></thead><tbody>{table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className={table.columns[j].endsWith('↔')?'da101-link-column':undefined}>{cell}</td>)}</tr>)}</tbody></table></div>
}
function RevenueExplorer() {
  const [channel, setChannel] = useState<'Tất cả' | 'Web' | 'App'>('Tất cả')
  const totals = ['Kỳ trước', 'Kỳ này'].map(period => da101Case.filter(row => row.period === period && (channel === 'Tất cả' || row.channel === channel)).reduce((sum, row) => ({ sessions: sum.sessions + row.sessions, orders: sum.orders + row.paidOrders, revenue: sum.revenue + row.paidOrders * row.aov }), { sessions: 0, orders: 0, revenue: 0 }))
  const [before, after] = totals
  const difference = after.revenue - before.revenue
  return <section className="ai-doc-section da101-explorer" id="da101-visual"><h2>Thử xem doanh thu thay đổi ở đâu</h2><p>Chọn Web (website) hoặc App (ứng dụng) để so hai kỳ đều đủ 30 ngày. Đây là dữ liệu giả lập: mỗi lượt truy cập có tối đa một đơn đã thanh toán.</p>
    <div className="da101-channel-picker" role="group" aria-label="Chọn kênh phân tích">{(['Tất cả', 'Web', 'App'] as const).map(value => <button key={value} aria-pressed={channel === value} onClick={() => setChannel(value)}>{value}</button>)}</div>
    <div aria-live="polite" aria-atomic="true"><p className="da101-equation">Doanh thu = số đơn đã thanh toán × tiền trung bình mỗi đơn</p><div className="da101-periods">{totals.map((total, i) => <div className="da101-period" key={i}><strong>{i === 0 ? 'Kỳ trước' : 'Kỳ này'}</strong><div className="da101-bar-track"><div className="da101-bar" style={{ width: `${total.revenue / before.revenue * 100}%` }} /></div><p><b>{number.format(total.revenue / 1000000)} triệu đồng</b></p><dl><div><dt>Đơn đã thanh toán</dt><dd>{number.format(total.orders)}</dd></div><div><dt>Trung bình mỗi đơn</dt><dd>{number.format(total.revenue / total.orders / 1000)} nghìn</dd></div><div><dt>Lượt truy cập</dt><dd>{number.format(total.sessions)}</dd></div><div><dt>Tỷ lệ mua hàng</dt><dd>{number.format(total.orders / total.sessions * 100)}%</dd></div></dl></div>)}</div>
      <p className="da101-change">Chênh lệch: <strong>{number.format(difference / 1000000)} triệu đồng ({number.format(difference / before.revenue * 100)}%)</strong></p>
      <p>{channel === 'App' ? 'App giữ nguyên doanh thu, lượt truy cập, số đơn và tiền trung bình mỗi đơn trong hai kỳ.' : channel === 'Web' ? 'Web giảm 200 đơn, tương ứng 40 triệu đồng. Lượt truy cập và tiền trung bình mỗi đơn giữ nguyên; tỷ lệ mua hàng giảm từ 5% xuống 3%, tức 2 điểm phần trăm.' : 'Doanh thu tổng giảm 40 triệu. Web đóng góp toàn bộ chênh lệch ròng; App không đổi. Tiền trung bình mỗi đơn chung giữ 200 nghìn đồng.'}</p>
    </div><aside className="ai-doc-note"><strong>Biết giảm ở đâu chưa phải biết vì sao</strong><p>Bảng này chỉ cho thấy số đơn giảm ở website. Muốn biết vì sao, cần xem khách có gặp lỗi khi mua, hàng có còn bán và số liệu có được ghi đủ không.</p></aside>
  </section>
}
export default function Da101Lab({ onLanguage, onSection }: { onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const editedLessons = useEditableLessons('theory/da101', da101EditableLessons)
  const { entries } = useLearningProgress()
  const [activeId, setActiveId] = useState(() => initialLesson('theory/da101', editedLessons, entries))
  const index = editedLessons.findIndex(item => item.id === activeId)
  const lesson = editedLessons[index]
  const caseStudy = lesson.caseStudy
  const foundation = lesson.foundation
  function select(id: string) { setActiveId(id); const url=new URL(window.location.href);url.searchParams.set('lesson',id);window.history.replaceState(null,'',`${url.pathname}${url.search}`); window.scrollTo({ top: 0, behavior: 'auto' }) }
  return <div className="app-shell ai-shell ai-docs-shell ai-sharing-shell da101-shell thinking-course">
    <aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>DA101 - Nhập môn Data</span><span>{index + 1}/{editedLessons.length}</span></div><KnowledgeTopicNav topics={editedLessons.map(({id,title,category})=>({id,title,category}))} selected={lesson} onSelect={select} /></aside>
    <main className="main-area"><AppNavigation language="da101" section="knowledge" onLanguage={onLanguage} onSection={onSection} trail={lesson.category} />
      <div className="ai-mobile-lesson-picker"><label htmlFor="da101-lesson">DA101 · Chọn bài</label><select id="da101-lesson" value={activeId} onChange={event => select(event.target.value)}>{groups.map(group => <optgroup key={group} label={group}>{editedLessons.filter(item => item.category === group).map(item => <option key={item.id} value={item.id}>{item.id.slice(-2)} · {item.title}</option>)}</optgroup>)}</select></div>
      <div className="ai-docs-layout"><article className="ai-doc-article thinking-article" key={activeId}>
        <header className="ai-doc-header"><p className="ai-doc-breadcrumb">DA101 - Nhập môn Data <span>/</span> {lesson.category}</p><p className="thinking-lesson-meta">Bài {String(index + 1).padStart(2, '0')} / {editedLessons.length} · Nhập môn Data</p><h1>{lesson.title}</h1><p className="ai-doc-lead">{lesson.intro}</p></header>
        <section className="ai-doc-section thinking-prose da101-reading" id="da101-foundation"><h2>{foundation.title}</h2>{foundation.knowledge.map((paragraph,i)=><p key={i}>{paragraph}</p>)}</section>
        <section className="ai-doc-section thinking-prose da101-reading" id="da101-data"><h2>Cùng Dừa đọc tình huống</h2><p>{caseStudy.intro}</p><div id="da101-case"><ThinkingCharacters lessonId={activeId} story={caseStudy}/></div>{caseStudy.inputTables?.map(table=><DataTable key={table.caption} table={table}/>)}<DataTable table={caseStudy.table}/>
          <div id="da101-analysis" className="da101-case-reasoning">
            <h3 className="da101-analysis-heading">Đi từng bước để trả lời</h3><ol className="da101-reasoning-steps">{caseStudy.steps.map((step,stepIndex)=><li key={step.title}><h4>{step.title.replace(/^\d+\.\s*/, '')}</h4><p>{step.text}</p><span className="da101-step-count" aria-hidden="true">{stepIndex+1}</span></li>)}</ol>
            {lesson.explanations.map((paragraph,i)=><p key={i}>{paragraph}</p>)}
            <p className="da101-reading-limit"><strong>Điều chưa thể kết luận: </strong>{caseStudy.pitfall}</p>
            <p>{caseStudy.conclusion}</p>
          </div>
        </section>
        <section className="ai-doc-section thinking-prose da101-reading" id="da101-contrast"><h2>{foundation.contrastTitle}</h2>{foundation.contrast.map((paragraph,i)=><p key={i}>{paragraph}</p>)}
          <div id="da101-conclusion" className="da101-reading-conclusion"><p><strong>Điều cần nhớ: </strong>{foundation.scope}</p></div>
          <details className="da101-optional-visual"><summary>Xem sơ đồ tóm tắt</summary><Da101Visual key={activeId} lessonId={activeId}/></details>
        </section>
        <section className="ai-doc-section thinking-prose da101-reading da101-practice" id="da101-check"><h2>Dừng một chút, thử tự trả lời</h2><p>{lesson.exercise}</p><AnswerReveal<{answer:string}> course="theory/da101" lesson={lesson.id} label="Xem cách lập luận gợi ý">{content=><p>{content.answer}</p>}</AnswerReveal></section>
        <aside className="da101-lesson-bridge" aria-label={index===editedLessons.length-1?'Sau DA101':'Nối sang bài tiếp theo'}><p>{lesson.bridge}</p></aside>
        {activeId==='da101-16'  && <RevenueExplorer />}
        <nav className="ai-doc-pagination" aria-label="Điều hướng bài"><button disabled={index === 0} onClick={() => select(editedLessons[index - 1].id)}><ArrowLeft size={16} /><span><small>Bài trước</small>{editedLessons[index - 1]?.title ?? 'Bắt đầu DA101'}</span></button><button disabled={index === editedLessons.length - 1} onClick={() => select(editedLessons[index + 1].id)}><span><small>Bài tiếp</small>{editedLessons[index + 1]?.title ?? 'Hoàn thành DA101'}</span><ArrowRight size={16} /></button></nav>
      <TheoryProgress course="theory/da101" lesson={activeId} onComplete={() => { const next = editedLessons[index + 1]; if (next) select(next.id) }} /></article></div>
    </main>
  </div>
}
