import AiArticleImage from './AiArticleImage'
import { pl300Images, type Pl300Image } from './pl300Images'
import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Download, Target } from 'lucide-react'
import AppNavigation from './AppNavigation'
import KnowledgeTopicNav from './KnowledgeTopicNav'
import { TheoryProgress, useLearningProgress } from './LearningProgress'
import type { LearningRoute } from './routeModel'
import lessonData from './pl300Lessons.json'

type Lesson = { id: string; title: string; category: string; objective: string; concepts: string[]; steps: string[]; expected: string; mistakes: string[]; checks: string[]; sources: { title: string; url: string }[]; code: { language: string; text: string } | null; table: { columns: string[]; rows: string[][] } | null }
const lessons: Lesson[] = lessonData
const guidePath = '/certification/power-bi/guide/power-bi'
const course = 'certification/power-bi'
const groups = [...new Set(lessons.map(lesson => lesson.category))]
const certification = 'https://learn.microsoft.com/en-us/credentials/certifications/data-analyst-associate/'
function lessonUrl(id = '') { return guidePath + (id ? `?lesson=${encodeURIComponent(id)}` : '') }
function readLesson() { return new URLSearchParams(window.location.search).get('lesson') ?? '' }
function SourceLink({ href, children }: { href: string; children: ReactNode }) { return <a href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={13} aria-hidden="true"/></a> }
function LessonImages({ images }: { images: Pl300Image[] }) {
  return <>{images.map(image => <div className="pl300-visual" key={image.src}><AiArticleImage image={image} reference={Boolean(image.sourceUrl)}/></div>)}</>
}
function DatasetDownloads() {
  return <section className="pl300-datasets" aria-labelledby="pl300-dataset-title"><h2 id="pl300-dataset-title">Dữ liệu thực hành</h2><p>Bộ dữ liệu bán hàng thực hành · 6 dòng bán hàng · Đơn giá, chi phí và mục tiêu tính bằng nghìn đồng. Thực hành trong Power BI Desktop; DAX và M trên trang là ví dụ để bạn tự chạy.</p><div>{['Sales', 'Products', 'Regions', 'Inventory', 'TargetsWide'].map(name => <a key={name} href={`/datasets/pl300/${name}.csv`} download><Download size={15}/>{name}.csv</a>)}<a href="/datasets/pl300/RegionsNested.json" download><Download size={15}/>RegionsNested.json</a></div><p><small>Sales/Products/Regions: dùng từ bài thiết lập. TargetsWide: bài Power Query. Inventory: bài semi-additive. Thời gian mẫu: quý I/2025.</small></p></section>
}
export default function Pl300Guide({ backLink, onLanguage, onSection }: { backLink: ReactNode; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const [selectedId, setSelectedId] = useState(readLesson)
  const { entries } = useLearningProgress()
  const activeIndex = lessons.findIndex(lesson => lesson.id === selectedId)
  const active = lessons[activeIndex]
  const visuals = active ? pl300Images[active.id] ?? [] : []
  const completed = entries.filter(entry => entry.course === course && entry.completed && lessons.some(lesson => lesson.id === entry.lesson)).length
  useEffect(() => {
    const onPopState = () => setSelectedId(readLesson())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
  useEffect(() => {
    const previous = document.title
    document.title = `${active ? active.title : 'Hướng dẫn thi PL-300'} · DataLab`
    return () => { document.title = previous }
  }, [active])
  function navigate(id = '') {
    const path = lessonUrl(id)
    if (window.location.pathname + window.location.search !== path) window.history.pushState(null, '', path)
    setSelectedId(id)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function linkClick(event: React.MouseEvent<HTMLAnchorElement>, id = '') {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault(); navigate(id)
  }
  const topics = [{ id: '', title: 'Tổng quan hướng dẫn', category: 'Bắt đầu' }, ...lessons.map(({ id, title, category }) => ({ id, title, category }))]
  const selected = topics.find(topic => topic.id === selectedId) ?? topics[0]
  return <div className="app-shell ai-shell ai-docs-shell ai-sharing-shell sql-tutorial-shell pl300-guide-shell">
    <aside className="sidebar ai-sidebar"><div className="sidebar-heading"><span>HƯỚNG DẪN PL-300</span><span>{completed}/{lessons.length} hoàn thành</span></div><div className="course-progress" aria-label={`PL-300: hoàn thành ${completed} trên ${lessons.length} bài`}><span style={{ width: `${completed / lessons.length * 100}%` }}/></div><div className="tutorial-outline"><KnowledgeTopicNav topics={topics} selected={selected} onSelect={navigate} hrefForTopic={lessonUrl}/></div></aside>
    <main className="main-area"><AppNavigation language="power-bi" section="certification" onLanguage={onLanguage} onSection={onSection} trail={selected.category}/>
      <div className="ai-mobile-lesson-picker"><label htmlFor="pl300-lesson">PL-300 · Chọn bài</label><select id="pl300-lesson" value={active?.id ?? ''} onChange={event => navigate(event.target.value)}><option value="">Tổng quan hướng dẫn</option>{groups.map(group => <optgroup key={group} label={group}>{lessons.filter(lesson => lesson.category === group).map(lesson => <option key={lesson.id} value={lesson.id}>{lessons.indexOf(lesson) + 1}. {lesson.title}</option>)}</optgroup>)}</select></div>
      <div className="ai-docs-layout"><article className="hr-guide sql-tutorial ai-doc-article pl300-article">{backLink}
        <header className="hr-guide-header ai-doc-header"><p className="eyebrow">DUA DATALAB · HƯỚNG DẪN THI PL-300</p><h1>{active ? active.title : 'Microsoft Certified: Power BI Data Analyst Associate'}</h1><p>{active ? active.objective : '20 bài hướng dẫn: học khái niệm, thực hành trong Power BI, đối chiếu kết quả trước khi đăng ký thi PL-300.'}</p><div className="hr-guide-meta"><span><BookOpen size={15}/>{active ? `Bài ${activeIndex + 1}/${lessons.length} · ${active.category}` : '4 nhóm kỹ năng · Power Query · DAX · Power BI service'}</span></div></header>
        {active && <nav className="sheets-toc" aria-label="Mục lục bài PL-300"><a href="#pl300-concepts">Giải thích</a><a href="#pl300-steps">Thực hành từng bước</a><a href="#pl300-expected">Kết quả đối chiếu</a><a href="#pl300-mistakes">Lỗi thường gặp</a><a href="#pl300-sources">Nguồn Microsoft</a></nav>}
        <div className="tutorial-body">{active ? <div key={active.id}>
          <section className="tutorial-goal"><Target size={20}/><div><strong>Mục tiêu bài học</strong><p>{active.objective}</p></div></section>
          <section className="tutorial-lesson-content" id="pl300-concepts"><h2>Hiểu trước khi thực hành</h2>{active.concepts.map(text => <p key={text}>{text}</p>)}<LessonImages images={visuals.filter(image => image.placement === 'concept')}/></section>
          <section className="tutorial-lesson-content" id="pl300-steps"><h2>Thực hành từng bước</h2><ol>{active.steps.map((step, index) => <li key={step}>{step}<LessonImages images={visuals.filter(image => image.placement === 'step' && image.afterStep === index)}/></li>)}</ol>{active.code && <><p className="pl300-code-label">{active.code.language}</p><pre className="knowledge-code pl300-code"><code>{active.code.text}</code></pre><p className="pl300-code-note">Ví dụ dùng tên bảng/cột và dấu phân cách như hiển thị. Nếu bạn đổi tên hoặc cấu hình dấu phân cách DAX, cần điều chỉnh tương ứng.</p></>}</section>
          {['lab-setup', 'power-query-transforms', 'advanced-model', 'case-study'].includes(active.id) && <DatasetDownloads/>}
          <section className="tutorial-lesson-content pl300-expected" id="pl300-expected"><h2>Kết quả để đối chiếu</h2><p>{active.expected}</p><LessonImages images={visuals.filter(image => image.placement === 'result')}/>{active.table && <div className="tutorial-table-scroll"><table><thead><tr>{active.table.columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{active.table.rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>)}</tbody></table></div>}</section>
          <section className="tutorial-lesson-content" id="pl300-mistakes"><h2>Lỗi thường gặp</h2><ul>{active.mistakes.map(text => <li key={text}>{text}</li>)}</ul></section>
          <section className="tutorial-check"><CheckCircle2 size={22}/><div><h2>Trước khi sang bài tiếp theo</h2><ul>{active.checks.map(text => <li key={text}>{text}</li>)}</ul></div></section>
          <section className="pl300-sources" id="pl300-sources"><h2>Tài liệu Microsoft cho bài này</h2><ul>{active.sources.map(source => <li key={source.url}><SourceLink href={source.url}>{source.title}</SourceLink></li>)}</ul></section>
          <TheoryProgress course={course} lesson={active.id}/>
          <div className="tutorial-pagination"><a href={lessonUrl(lessons[activeIndex - 1]?.id)} onClick={event => linkClick(event, lessons[activeIndex - 1]?.id)}><ArrowLeft size={16}/>{activeIndex ? 'Bài trước' : 'Tổng quan'}</a>{activeIndex < lessons.length - 1 ? <a href={lessonUrl(lessons[activeIndex + 1].id)} onClick={event => linkClick(event, lessons[activeIndex + 1].id)}>Bài tiếp theo<ArrowRight size={16}/></a> : <SourceLink href={certification}>Mở trang đăng ký PL-300</SourceLink>}</div>
        </div> : <>
          <section className="hr-guide-start"><span className="eyebrow">BẮT ĐẦU TỪ ĐÂY</span><h2>Học có thực hành, kiểm tra có căn cứ</h2><ol><li>Đọc khái niệm và yêu cầu của từng bài.</li><li>Làm trên Power BI Desktop hoặc service nếu có quyền phù hợp.</li><li>Đối chiếu số liệu và giải thích cách thực hiện.</li></ol><a className="tutorial-start" href={lessonUrl(lessons[0].id)} onClick={event => linkClick(event, lessons[0].id)}>Bắt đầu bài đầu tiên<ArrowRight size={16}/></a></section>
          <section className="pl300-exam-facts"><h2>Thông tin thi cần biết</h2><dl><div><dt>Thời gian làm bài</dt><dd>100 phút theo trang PL-300</dd></div><div><dt>Ngưỡng đạt</dt><dd>700 điểm chuẩn hóa · không quy đổi trực tiếp thành 70% câu đúng</dd></div><div><dt>Phí và ngôn ngữ</dt><dd>Xác nhận trên trang đặt lịch theo quốc gia/khu vực và ngôn ngữ</dd></div><div><dt>Gia hạn</dt><dd>Chu kỳ 12 tháng · renewal assessment miễn phí khi đủ điều kiện</dd></div></dl><p><SourceLink href={certification}>Trang chứng chỉ</SourceLink> · <SourceLink href="https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports">Cách tính điểm</SourceLink></p></section>
          <LessonImages images={pl300Images['exam-overview'] ?? []}/><DatasetDownloads/>
          {groups.map(group => <section className="tutorial-round" key={group}><p className="eyebrow">{group}</p><h2>{group === 'Bắt đầu' ? 'Nắm thông tin thi và chuẩn bị công cụ' : group === 'Tổng ôn & đi thi' ? 'Tự làm case và chuẩn bị ngày thi' : group.slice(4)}</h2><ol>{lessons.filter(lesson => lesson.category === group).map(lesson => <li key={lesson.id}><a href={lessonUrl(lesson.id)} onClick={event => linkClick(event, lesson.id)}><span className="tutorial-day">Bài {lessons.indexOf(lesson) + 1}</span><div><h3>{lesson.title}</h3><p>{lesson.objective}</p></div><ArrowRight size={16}/></a></li>)}</ol></section>)}
          <section className="hr-guide-actions"><div><h2>Luyện với tài nguyên chính thức</h2><p>Làm Practice Assessment để xác định nhóm kỹ năng cần củng cố và dùng exam sandbox để làm quen giao diện thi trên Microsoft Learn.</p></div><SourceLink href={certification}>Microsoft Learn</SourceLink></section>
        </>}
        <p className="hr-guide-source">Nội dung và bài tập do DUA DataLab biên soạn dựa trên phạm vi kỹ năng PL-300 và tài liệu Microsoft Learn.</p></div>
      </article></div>
    </main>
  </div>
}
