import SqlMarketingSchema from './SqlMarketingSchema'
import SqlMarketingBrief from './SqlMarketingBrief'
import {sqlMarketingLessons,sqlMarketingTracks,sqlMarketingTitle} from './sqlMarketingLessons'
import CourseSidebarSummary from './CourseSidebarSummary'
import { sqlAdvancedLessons, sqlAdvancedTracks } from './sqlAdvancedLessons'
import SqlExecutionPlan from './SqlExecutionPlan'
import SqlBeginnerGuide from './SqlBeginnerGuide'
import {sqlTableHelp,sqlColumnHelp,explainBasicSqlError} from './sqlBeginnerHelp'
import './SqlBeginnerGuide.css'
import { useLearningProgress, initialLesson } from './LearningProgress'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, CirclePlay, Database, Lightbulb, LoaderCircle, RotateCcw, X } from 'lucide-react'
import PythonEditor from './PythonEditor'
import type { LearningRoute } from './routeModel'
import { useAuth } from './authState'
import AppNavigation from './AppNavigation'
import SqlCourseButton from './SqlCourseButton'
import { sqlLessons as basicLessons, sqlTracks as basicTracks, type SqlLesson } from './sqlLessons'
import { getSqlDataset, getSqlFixtures, getSqlSchema } from './sqlDatasets'
import { executeSql, type SqlResult } from './sqlRuntime'

function ResultTable({ result, explainColumns = false }: { result: SqlResult; explainColumns?:boolean }) {
  return <div className="dataset-scroll"><table><thead><tr>{result.columns.map((column, index) => <th key={index} scope="col">{column}{explainColumns && sqlColumnHelp[column] && <small className="sql-column-meaning">{sqlColumnHelp[column]}</small>}</th>)}</tr></thead><tbody>{result.values.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell === null ? <em>NULL</em> : String(cell)}</td>)}</tr>)}</tbody></table>{result.values.length === 0 && <p className="sql-empty">Không có dòng phù hợp (0 dòng).</p>}</div>
}
export default function SqlLab({ onLanguage, onSection, advanced: advancedCourse = false,marketing=false }: { marketing?:boolean; advanced?: boolean; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const advanced=advancedCourse||marketing
  const [formatError,setFormatError]=useState(''),[formatting,setFormatting]=useState(false)
  const { user, requireAccess } = useAuth()
  const userId = user?.id || 'guest'
  const executionPending = useRef(false)
  const { entries, update: saveProgress, status: syncStatus, retry: retrySync } = useLearningProgress()
  const course = marketing?'practice/sql-marketing':advanced ? 'practice/sql-advanced' : 'practice/sql'
  const sqlLessons = marketing?sqlMarketingLessons:advanced ? sqlAdvancedLessons : basicLessons
  const sqlTracks = marketing?sqlMarketingTracks:advanced ? sqlAdvancedTracks : basicTracks
  const title = marketing?sqlMarketingTitle:advanced ? 'SQL nâng cao' : 'SQL Cơ bản'
  const engine = advanced ? 'SQL Server' : 'SQLite'
  const [activeId, setActiveId] = useState(() => initialLesson(course, sqlLessons, entries))
  const [solutions, setSolutions] = useState<Record<string, string>>(() => Object.fromEntries(entries.filter(entry => entry.course === course && typeof entry.code === 'string').map(entry => [entry.lesson, entry.code as string])))
  const [completed, setCompleted] = useState<string[]>(() => entries.filter(entry => entry.course === course && entry.completed).map(entry => entry.lesson))
  const [result, setResult] = useState<SqlResult | null>(null)
  const [tests, setTests] = useState<{ label: string; passed: boolean; error?: string }[] | null>(null)
  const [plans, setPlans] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'run' | 'check' | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const lesson = sqlLessons.find((item) => item.id === activeId) ?? sqlLessons[0]
  const track = sqlTracks.find((item) => item.id === lesson.track) ?? sqlTracks[0]
  const dataset = getSqlDataset(lesson)
  const sqlFixtures = getSqlFixtures(lesson)
  const trackLessons = sqlLessons.filter((item) => item.track === track.id && (!lesson.datasetId || item.datasetId === lesson.datasetId))
  const schema = getSqlSchema(lesson)
  const code = solutions[activeId] ?? lesson.starter
  const latestSql=useRef({activeId,code})
  useEffect(()=>{latestSql.current={activeId,code}},[activeId,code])
  const done = sqlLessons.filter((item) => completed.includes(item.id)).length
  const allPassed = Boolean(tests?.length && tests.every((test) => test.passed))
  useEffect(() => { if (!advanced) localStorage.setItem(`datalab-sql-active-v1:${userId}`, JSON.stringify(activeId)) }, [activeId, userId, advanced])
  useEffect(() => { if (!advanced) localStorage.setItem(`datalab-sql-solutions-v1:${userId}`, JSON.stringify(solutions)) }, [solutions, userId, advanced])
  useEffect(() => { if (!advanced) localStorage.setItem(`datalab-sql-completed-v1:${userId}`, JSON.stringify(completed)) }, [completed, userId, advanced])
  useEffect(() => { const url = new URL(window.location.href); url.searchParams.set('lesson', activeId); window.history.replaceState(null, '', url.pathname + url.search + url.hash); saveProgress({ course, lesson: activeId, completed: completed.includes(activeId) }) }, [activeId, saveProgress, completed, course])
  function clearResult() { setPlans([]); setResult(null); setTests(null); setError('') }
  function changeLesson(id: string) {
    if (busy) return
    setActiveId(id); clearResult(); setShowHint(false); setShowAnswer(false)
  }
  function updateCode(value: string) { saveProgress({ course, lesson: activeId, code: value, completed: completed.includes(activeId) }); setSolutions((current) => ({ ...current, [activeId]: value })); clearResult() }
  async function run(check: boolean) {
    if (busy || executionPending.current) return
    executionPending.current = true
    if (!await requireAccess(advanced ? 'practice' : 'basic-practice')) { executionPending.current = false; return }
    setBusy(check ? 'check' : 'run'); clearResult()
    try {
      const response = await executeSql(code, lesson, check)
      setResult(response.result); setTests(response.tests); setPlans(response.plans ?? [])
      if (check && response.tests?.length && response.tests.every((test) => test.passed)) { setCompleted((current) => current.includes(lesson.id) ? current : [...current, lesson.id]); saveProgress({ course, lesson: lesson.id, code, completed: true }) }
    } catch (caught) { setError(caught instanceof Error ? caught.message : String(caught)) } finally { executionPending.current = false; setBusy(null) }
  }
  function LessonButton({ item }: { item: SqlLesson }) {
    return <button className={`lesson-link ${item.id === activeId ? 'lesson-active' : ''}`} disabled={busy !== null} onClick={() => changeLesson(item.id)}><span className={`lesson-index ${completed.includes(item.id) ? 'index-done' : ''}`}>{completed.includes(item.id) ? <Check size={13} /> : item.number}</span><span className="lesson-link-title">{item.title}</span></button>
  }
  return <div className="app-shell practice-workspace-shell">
    <aside className="sidebar"><CourseSidebarSummary/>
      <a className="brand" href="#home" aria-label="DataLab, trang chủ"><span className="brand-mark"><Database size={19} /></span><span className="brand-name">data<span>lab</span></span></a>
      <div className="sidebar-heading"><span>LỘ TRÌNH SQL</span><span>{done}/{sqlLessons.length}</span></div><div className="course-progress" aria-label={`Đã hoàn thành ${Math.round(done / sqlLessons.length * 100)}%`}><span style={{ width: `${done / sqlLessons.length * 100}%` }} /></div>
      <nav className="lesson-list" aria-label="Danh sách bài SQL">{sqlTracks.map((item, index) => <button key={item.id} className={`track-link ${item.id === track.id ? 'track-active' : ''}`} disabled={busy !== null} onClick={() => changeLesson(sqlLessons.find((entry) => entry.track === item.id)!.id)}><span className="track-number">{String(index + 1).padStart(2, '0')}</span><span className="track-copy"><strong>{item.title}</strong><small>{sqlLessons.filter((entry) => entry.track === item.id && completed.includes(entry.id)).length}/{sqlLessons.filter((entry) => entry.track === item.id).length} bài hoàn thành</small></span></button>)}<div className="track-lesson-list"><p className="unit-label">BÀI TRONG PHẦN NÀY</p>{trackLessons.map((item) => <LessonButton key={item.id} item={item} />)}</div></nav>
      <div className="sidebar-bottom sql-course-sidebar"><SqlCourseButton compact /></div>
    </aside>
    <main className="main-area">
      <AppNavigation language="sql" section="practice" onLanguage={onLanguage} onSection={onSection} disabled={busy !== null} trail={track.title} practiceTitle={title} />
      <div className="learning-overview"><div><span className="eyebrow">{marketing?'SQL MARKETING · 4 CẤP ĐỘ · 40 BÀI':advanced ? 'SQL NÂNG CAO · 12 NHÓM · 120 BÀI' : 'SQL CƠ BẢN · 12 NHÓM · 120 BÀI'}</span><h2>{track.title}</h2><p>{track.description}</p></div><span className="track-summary">{done}/{sqlLessons.length} bài hoàn thành</span><nav className="track-tabs" aria-label="Chọn phần SQL">{sqlTracks.map((item, index) => <button key={item.id} className={item.id === track.id ? 'tab-active' : ''} disabled={busy !== null} onClick={() => changeLesson(sqlLessons.find((entry) => entry.track === item.id)!.id)} aria-current={item.id === track.id ? 'page' : undefined}><span>{index + 1}</span>{item.title}</button>)}</nav><nav className="track-lesson-mobile" aria-label="Bài SQL trong phần đang chọn">{trackLessons.map((item) => <LessonButton key={item.id} item={item} />)}</nav></div>
      <div className="workspace">
        <section className="lesson-panel"><div className="lesson-meta"><span className="eyebrow">BÀI {lesson.number} · SQL</span><span className="lesson-count">{lesson.number} / {String(sqlLessons.length).padStart(2, '0')}</span></div><h1>{lesson.title}</h1><p className="lesson-intro">{advanced?'Viết truy vấn trên bảng dữ liệu mẫu, kiểm tra kết quả và luyện với dữ liệu khác.':'Đọc yêu cầu → xem dữ liệu → viết SQL → chạy thử → kiểm tra bài.'}</p>{!advanced && <a className="sql-editor-jump" href="#sql-practice-editor" onClick={event=>{event.preventDefault();document.getElementById('sql-practice-editor')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.querySelector<HTMLElement>('#sql-practice-editor .cm-content')?.focus({preventScroll:true})}}>Đến ô viết SQL<ArrowRight size={14}/></a>}<div className="lesson-badges"><span>{engine}</span><span>{dataset.tables.length} bảng</span>{lesson.datasetId && <span>{dataset.title}</span>}{advanced && <span>{sqlFixtures.length} bộ dữ liệu</span>}</div>{advanced && <p className="sql-schema-note">{lesson.concept}</p>}<details className="sql-dialect-note"><summary>{advanced?'Cú pháp dùng trong khóa':'Cách đọc một câu lệnh SQL'}</summary>{advanced?<p>{marketing?'Viết truy vấn T-SQL trên SQL Server với bộ dữ liệu Marketing mô phỏng. Tự xác định bảng và khóa nối. Mỗi lần chạy khôi phục dữ liệu; Kiểm tra bài đối chiếu kết quả trên ba bộ dữ liệu, còn gợi ý và lời giải chỉ mở khi bạn chọn.':'Chạy T-SQL native trên SQL Server Express. Hỗ trợ APPLY, PIVOT, ROLLUP/CUBE, biến, procedure, function và transaction. GO tách batch trong cùng phiên. Mỗi lượt chạy có database riêng; tối đa 1000 dòng mỗi batch, 6 giây mỗi batch và 45 giây tổng thời gian thực thi. Dùng SELECT cuối để trả bảng kết quả. Bộ chấm còn kiểm tra đối tượng và trạng thái được nêu trong đề.'}</p>:<><p>Ví dụ, để xem tên khách hàng trong bảng Customers:</p><pre className="sql-reading-example"><code>SELECT CustomerName FROM Customers;</code></pre><p><code>SELECT CustomerName</code>: chọn cột tên khách hàng.<br/><code>FROM Customers</code>: lấy dữ liệu từ bảng khách hàng.</p><p>Mỗi bài sẽ hướng dẫn thêm phần cần dùng. Bạn chưa cần nhớ hết các câu lệnh ngay từ đầu.</p></>}</details>{marketing?<SqlMarketingBrief instruction={lesson.instruction}/>:advanced?<div className="challenge-block"><h3>Yêu cầu truy vấn</h3><p className={marketing?"sql-marketing-requirement":undefined}>{lesson.instruction}</p></div>:<SqlBeginnerGuide key={lesson.id} lesson={lesson}/>}
          {marketing&&<SqlMarketingSchema/>}
          <div className={advanced?"dataset-heading":"sql-data-section-heading"}><strong>{advanced?dataset.title:'3. Dữ liệu để làm bài'}</strong><span>{dataset.tables.length} bảng · dữ liệu mô phỏng</span></div>
          {dataset.relations.length > 0 && <details className="dataset-relations" open={!marketing}><summary>Quan hệ giữa các bảng</summary>{dataset.relations.map(relation => <p key={relation}>{relation}</p>)}</details>}
          {dataset.tables.map((table) => <details className={`dataset-block sql-data-table${advanced?'':' sql-beginner-data-table'}`} key={table.name} open={dataset.tables.length === 1}><summary className="dataset-heading"><strong>{table.name}{!advanced && sqlTableHelp[table.name]?` · ${sqlTableHelp[table.name].label}`:''}</strong><span>{table.rows.length} dòng · xem bảng</span></summary>{!advanced && <p className="sql-table-explanation">{sqlTableHelp[table.name]?.row}</p>}<ResultTable result={{ columns: table.columns, values: table.rows }} explainColumns={!advanced}/></details>)}{advanced?<p className="sql-schema-note">{dataset.units}</p>:<details className="sql-data-conventions"><summary>Quy ước dữ liệu và đơn vị</summary><p className="sql-schema-note">{dataset.units}</p>{!advanced && <p>NULL nghĩa là chưa có dữ liệu. Paid = đã thanh toán, Pending = đang chờ, Cancelled = đã hủy. Hãy giữ nguyên các giá trị tiếng Anh khi viết điều kiện SQL.</p>}</details>}
          <button className="hint-button" onClick={() => setShowHint(!showHint)}><Lightbulb size={16} />{showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</button>{showHint && <div className="hint-content">{advanced?lesson.hint:<><strong>Gợi ý cho bài này</strong><p>{lesson.hint}</p></>}</div>}
          <div className="lesson-nav"><button disabled={busy !== null || activeId === sqlLessons[0].id} onClick={() => changeLesson(sqlLessons[sqlLessons.indexOf(lesson) - 1].id)}><ArrowLeft size={15} />Bài trước</button><button disabled={busy !== null || activeId === sqlLessons.at(-1)!.id} onClick={() => changeLesson(sqlLessons[sqlLessons.indexOf(lesson) + 1].id)}>Bài tiếp<ArrowRight size={15} /></button></div>
        </section>
        <section className="lab-panel" id="sql-practice-editor" aria-label="Trình soạn thảo SQL">{!advanced && <div className="sql-editor-start"><strong>4. Viết SQL của bạn</strong><p>“Chạy truy vấn” để xem dữ liệu trả về. “Kiểm tra bài” để biết bài làm đã đúng yêu cầu chưa.</p></div>}<div className="editor-toolbar"><div className="file-tab"><span className="python-file-icon">SQL</span><span>query.sql</span></div><div className="editor-actions">{marketing&&<button className="sql-format-button" disabled={busy!==null||formatting} onClick={async()=>{setFormatError('');setFormatting(true);try{const {format}=await import('sql-formatter');if(latestSql.current.activeId!==activeId||latestSql.current.code!==code)return;updateCode(format(code,{language:'transactsql',tabWidth:4}));}catch{setFormatError('Chưa định dạng được SQL. Hãy kiểm tra dấu ngoặc, chuỗi và cú pháp rồi thử lại.')}finally{setFormatting(false)}}}>{formatting?'Đang định dạng…':'Định dạng SQL'}</button>}<button className="icon-button" title="Khôi phục SQL mẫu" aria-label="Khôi phục SQL mẫu" disabled={busy !== null} onClick={() => updateCode(lesson.starter)}><RotateCcw size={15} /></button><span className="language-tag">{engine}</span></div></div><PythonEditor key={activeId} language="sql" schema={schema} value={code} onChange={updateCode} onRun={() => void run(false)} />{marketing&&formatError&&<p className="sql-format-error" role="status">{formatError}</p>}<div className="editor-tips">Ctrl + Space: gợi ý bảng, cột và từ khóa · Ctrl/Cmd + Enter: chạy</div><div className="editor-footer"><span className="runtime-status"><span className="runtime-ready" />Dữ liệu được khôi phục mỗi lần chạy</span><span>{engine}</span></div>
          <div className="run-actions"><button className="run-button" disabled={busy !== null} onClick={() => void run(false)}><CirclePlay size={16} />{busy === 'run' ? 'Đang chạy...' : 'Chạy truy vấn'}</button><button className="check-button" disabled={busy !== null} onClick={() => void run(true)}>{busy === 'check' ? <LoaderCircle size={16} className="spin" /> : <Check size={16} />}{busy === 'check' ? 'Đang chấm...' : 'Kiểm tra bài'}</button><button className="check-button" aria-expanded={showAnswer} aria-controls="sql-answer" onClick={async () => { if (await requireAccess('view-answer')) setShowAnswer(!showAnswer) }}><BookOpen size={16} />{showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}</button></div>
          {showAnswer && <section className="answer-panel" id="sql-answer" aria-label="Đáp án SQL"><div className="answer-heading"><BookOpen size={15} /><strong>Đáp án · {lesson.title}</strong></div><PythonEditor key={`answer-${activeId}`} language="sql" schema={schema} value={lesson.answer} readOnly /></section>}
          <section className="output-panel"><div className="output-header"><div className="output-title"><Database size={15} /><span>Kết quả truy vấn</span>{result && <span>{result.values.length} dòng</span>}</div><span className="output-ready">{busy ? 'Đang xử lý...' : 'RESULT'}</span></div>{error ? <pre className="output-content output-error" role="alert">{advanced?error:explainBasicSqlError(error)}</pre> : result ? <div className="dataset-block sql-result"><ResultTable result={result} /></div> : <p className="output-content output-placeholder">Chạy truy vấn để xem bảng kết quả.</p>}</section>
          {plans.map((plan,index) => <SqlExecutionPlan key={index} xml={plan} />)}
          {tests && <section className="output-panel">{!advanced && !allPassed && <p className="sql-check-explanation">Bài chưa khớp yêu cầu. Đối chiếu bảng kết quả của bạn với “Kết quả mong muốn”, rồi sửa và kiểm tra lại.{tests.find(test=>!test.passed)?.error && <strong>{tests.find(test=>!test.passed)?.error}</strong>}</p>}<div className="output-header"><div className="output-title">Kết quả kiểm tra<span className={`test-score ${allPassed ? 'score-pass' : 'score-fail'}`}>{tests.filter((test) => test.passed).length}/{tests.length}</span></div></div><div className="test-list">{tests.map((test, index) => <div className="test-row" key={test.label} title={test.error}><span className={`test-status ${test.passed ? 'passed' : 'failed'}`}>{test.passed ? <Check size={12} /> : <X size={12} />}</span><span>Test {index + 1}</span><span className="test-label">{test.label}</span><strong className={test.passed ? 'test-pass-text' : 'test-fail-text'}>{test.passed ? 'Đúng' : 'Chưa đúng'}</strong></div>)}{allPassed && <div className="success-banner"><CheckCircle2 size={16} />Bạn đã hoàn thành bài SQL này.</div>}</div></section>}
          <div className="lab-footnote">{syncStatus}{syncStatus.startsWith('Chưa') && <button onClick={retrySync}>Thử đồng bộ lại</button>}</div>
        </section>
      </div><footer className="statusbar"><span><span className="status-dot" />DataLab · Python & SQL</span><span>{advanced ? 'SQL Server · dữ liệu tạm riêng từng lượt chạy' : 'SQLite trên trình duyệt'}</span></footer>
    </main>
  </div>
}
