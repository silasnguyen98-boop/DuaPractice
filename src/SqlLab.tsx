import PracticeTestDetails from './PracticeTestDetails'
import AnswerReveal from './AnswerReveal'
import PracticeReadingTabs from './PracticeReadingTabs'
import {getBankingCourse} from './sqlBankingCourses'
import './PracticeProblem.css'
import './PracticeWorkspace.css'
import './SqlDatasetReading.css'
import {sqlCreditLessons,sqlCreditTracks,sqlCreditTitle} from './sqlCreditLessons'
import creditSchema from './sqlCreditSchema.json' with {type:'json'}
import SqlBeginnerProblem from './SqlBeginnerProblem'
import {sqlRetailBankingLessons,sqlRetailBankingTracks,sqlRetailBankingTitle} from './sqlRetailBankingLessons'
import retailBankingSchema from './sqlRetailBankingSchema.json' with {type:'json'}
import {sqlProductLessons,sqlProductTracks,sqlProductTitle} from './sqlProductLessons'
import productSchema from './sqlProductSchema.json' with {type:'json'}
import marketingSchema from './sqlMarketingSchema.json' with {type:'json'}
import './SqlSidebarToggle.css'
import PracticeCompletion from './PracticeCompletion'
import SqlMarketingSchema from './SqlMarketingSchema'
import SqlMarketingBrief from './SqlMarketingBrief'
import {sqlMarketingLessons,sqlMarketingTracks,sqlMarketingTitle} from './sqlMarketingLessons'
import CourseSidebarSummary from './CourseSidebarSummary'
import { sqlAdvancedLessons, sqlAdvancedTracks } from './sqlAdvancedLessons'
import SqlExecutionPlan from './SqlExecutionPlan'
import SqlBeginnerGuide,{SqlBeginnerHints} from './SqlBeginnerGuide'
import {sqlTableHelp,sqlColumnHelp,explainBasicSqlError} from './sqlBeginnerHelp'
import './SqlBeginnerGuide.css'
import { useLearningProgress, initialLesson } from './LearningProgress'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, CirclePlay, ChevronDown, Database, LoaderCircle, RotateCcw } from 'lucide-react'
import SqlEnginePicker,{sqlEngineNames,type SqlEngine} from './SqlEnginePicker'
import {practiceSupportsDialects,practiceDialectAnswer} from './sqlPracticeDialect'
import PythonEditor from './PythonEditor'
import type { LearningRoute } from './routeModel'
import { useAuth } from './authState'
import AppNavigation from './AppNavigation'
import SqlCourseButton from './SqlCourseButton'
import { sqlLessons as basicLessons, sqlTracks as basicTracks, sqlBasicPracticeTitle, type SqlLesson } from './sqlLessons'
import { getSqlDataset, getSqlFixtures, getSqlSchema } from './sqlDatasets'
import type {SqlResult} from './sqlRuntime'

const creditPositions:Record<string,[number,number,string]>={customers:[20,40,'#a6d2f8'],credit_profiles:[20,460,'#a6d2f8'],loans:[410,40,'#a5dfbd'],loan_disbursements:[410,470,'#a5dfbd'],loan_payment_schedule:[800,40,'#f6b4c5'],loan_payments:[1190,40,'#f6b4c5'],collaterals:[20,820,'#f7d985'],loan_balance_daily:[520,800,'#d5bbef'],loan_risk_history:[1050,800,'#a4dce5']}
const retailBankingPositions:Record<string,[number,number,string]>={branches:[20,40,'#a6d2f8'],customers:[520,40,'#a6d2f8'],accounts:[520,420,'#a6d2f8'],term_deposits:[1080,40,'#f7d985'],account_transactions:[20,800,'#a5dfbd'],account_balance_daily:[430,800,'#a4dce5'],cards:[840,800,'#a5dfbd'],card_transactions:[1210,800,'#a4dce5']}
const productPositions:Record<string,[number,number,string]>={users:[20,40,'#a6d2f8'],sessions:[540,40,'#a4dce5'],events:[1060,40,'#f6b4c5'],features:[20,410,'#f7d985'],plans:[540,410,'#d5bbef'],subscriptions:[1060,410,'#f7c794'],payments:[20,780,'#a6d2f8'],experiments:[540,780,'#f4bad0'],experiment_assignments:[1060,780,'#a5dfbd']}
function ResultTable({ result, explainColumns = false, label='Bảng kết quả SQL' }: { result: SqlResult; explainColumns?:boolean; label?:string }) {
  return <div className="dataset-scroll" role="region" aria-label={label} tabIndex={0}><table><thead><tr>{result.columns.map((column, index) => <th key={index} scope="col">{column}{explainColumns && sqlColumnHelp[column] && <small className="sql-column-meaning">{sqlColumnHelp[column]}</small>}</th>)}</tr></thead><tbody>{result.values.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell === null ? <em>NULL</em> : String(cell)}</td>)}</tr>)}</tbody></table>{result.values.length === 0 && <p className="sql-empty">Không có dòng phù hợp (0 dòng).</p>}</div>
}
export default function SqlLab({ onLanguage, onSection, bankingCourse,advanced: advancedCourse = false,marketing=false,product=false,retailBanking=false,credit=false }: { bankingCourse?:string; credit?:boolean; retailBanking?:boolean; product?:boolean; marketing?:boolean; advanced?: boolean; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const banking=getBankingCourse(bankingCourse)
  const bankingPositions:Record<string,[number,number,string]>=Object.fromEntries((banking?.schema.tables??[]).map((t,i)=>[t.name,[20+(i%3)*510,30+Math.floor(i/3)*370,['#b3454b','#117772','#4b5db6'][Math.floor(i/3)]]]))
  const advanced=Boolean(banking)||advancedCourse||marketing||product||retailBanking||credit
  const caseStudy=Boolean(banking)||marketing||product||retailBanking||credit
  const [formatError,setFormatError]=useState(''),[formatting,setFormatting]=useState(false)
  const { user, requireAccess } = useAuth()
  const userId = user?.id || 'guest'
  const executionPending = useRef(false)
  const { entries, update: saveProgress, status: syncStatus, retry: retrySync } = useLearningProgress()
  const course = banking?'practice/'+banking.id:credit?'practice/sql-credit':retailBanking?'practice/sql-retail-banking':product?'practice/sql-product':marketing?'practice/sql-marketing':advanced ? 'practice/sql-advanced' : 'practice/sql'
  const sqlLessons = banking?banking.lessons:credit?sqlCreditLessons:retailBanking?sqlRetailBankingLessons:product?sqlProductLessons:marketing?sqlMarketingLessons:advanced ? sqlAdvancedLessons : basicLessons
  const sqlTracks = banking?banking.tracks:credit?sqlCreditTracks:retailBanking?sqlRetailBankingTracks:product?sqlProductTracks:marketing?sqlMarketingTracks:advanced ? sqlAdvancedTracks : basicTracks
  const title = banking?banking.title:credit?sqlCreditTitle:retailBanking?sqlRetailBankingTitle:product?sqlProductTitle:marketing?sqlMarketingTitle:advanced ? 'Thực chiến SQL nâng cao' : sqlBasicPracticeTitle
  const [activeId, setActiveId] = useState(() => initialLesson(course, sqlLessons, entries))
  const [dialectChoices,setDialectChoices]=useState<Partial<Record<string,SqlEngine>>>({})
  const [dialectDrafts,setDialectDrafts]=useState<Record<string,string>>({})
  const [solutions, setSolutions] = useState<Record<string, string>>(() => Object.fromEntries(entries.filter(entry => entry.course === course && typeof entry.code === 'string').map(entry => [entry.lesson, entry.code as string])))
  const [completed, setCompleted] = useState<string[]>(() => entries.filter(entry => entry.course === course && entry.completed).map(entry => entry.lesson))
  const [result, setResult] = useState<SqlResult | null>(null)
  const [tests, setTests] = useState<{ label: string; passed: boolean; error?: string }[] | null>(null)
  const [plans, setPlans] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'run' | 'check' | null>(null)
  const [showHint, setShowHint] = useState(false)
  const lesson = sqlLessons.find((item) => item.id === activeId) ?? sqlLessons[0]
  const track = sqlTracks.find((item) => item.id === lesson.track) ?? sqlTracks[0]
  const dataset = getSqlDataset(lesson)
  const sqlFixtures = getSqlFixtures(lesson)
  const trackLessons = sqlLessons.filter((item) => item.track === track.id && (!lesson.datasetId || item.datasetId === lesson.datasetId))
  const schema = getSqlSchema(lesson)
  const tableDictionary=(banking?banking.schema:credit?creditSchema:retailBanking?retailBankingSchema:product?productSchema:marketing?marketingSchema:null)?.tables
  const dataConventions=dataset.units.split(/(?<=[.!?])\s+(?=[\p{L}_])/u).filter(Boolean)
  const canChooseEngine=!advanced&&practiceSupportsDialects(lesson.id)
  const selectedEngine:SqlEngine=advanced?'sqlserver':canChooseEngine?dialectChoices[activeId]??'sqlite':'sqlite'
  const remoteDialect=canChooseEngine&&selectedEngine!=='sqlite'
  const engine=sqlEngineNames[selectedEngine]
  const draftKey=activeId+':'+selectedEngine
  const starter=remoteDialect?lesson.starter.split('\n').filter(line=>!line.trim().startsWith('--')).join('\n'):lesson.starter
  const code=remoteDialect?dialectDrafts[draftKey]??starter:solutions[activeId]??starter
  const latestSql=useRef({activeId,code})
  useEffect(()=>{latestSql.current={activeId,code}},[activeId,code])
  const done = sqlLessons.filter((item) => completed.includes(item.id)).length
  const nextLesson = sqlLessons[sqlLessons.indexOf(lesson) + 1]
  const allPassed = Boolean(tests?.length && tests.every((test) => test.passed))
  useEffect(() => { if (!advanced) localStorage.setItem(`datalab-sql-active-v1:${userId}`, JSON.stringify(activeId)) }, [activeId, userId, advanced])
  useEffect(() => { if (!advanced) localStorage.setItem(`datalab-sql-solutions-v1:${userId}`, JSON.stringify(solutions)) }, [solutions, userId, advanced])
  useEffect(() => { if (!advanced) localStorage.setItem(`datalab-sql-completed-v1:${userId}`, JSON.stringify(completed)) }, [completed, userId, advanced])
  useEffect(() => { const url = new URL(window.location.href); url.searchParams.set('lesson', activeId); window.history.replaceState(null, '', url.pathname + url.search + url.hash); saveProgress({ course, lesson: activeId, completed: completed.includes(activeId) }) }, [activeId, saveProgress, completed, course])
  function clearResult() { setPlans([]); setResult(null); setTests(null); setError('') }
  function changeLesson(id: string) {
    if (busy) return
    setActiveId(id); clearResult(); setShowHint(false)
  }
  function chooseEngine(next:SqlEngine) {
    if(!canChooseEngine||busy||executionPending.current)return
    setDialectChoices(current=>({...current,[activeId]:next}))
    clearResult()
  }
  function updateCode(value: string) {
    if(remoteDialect)setDialectDrafts(current=>({...current,[draftKey]:value}))
    else {
      saveProgress({ course, lesson: activeId, code: value, completed: completed.includes(activeId) })
      setSolutions(current=>({...current,[activeId]:value}))
    }
    clearResult()
  }
  async function run(check: boolean) {
    if (busy || executionPending.current) return
    executionPending.current = true
    if (!await requireAccess(advanced ? 'practice' : 'basic-practice')) { executionPending.current = false; return }
    setBusy(check ? 'check' : 'run'); clearResult()
    try {
      const {executeSql}=await import('./sqlRuntime')
      const response=remoteDialect?await (async()=>{
        const r=await fetch('/api/practice/sql-dialect/execute',{
          method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({engine:selectedEngine,lessonId:lesson.id,code,check}),
        })
        const response=await r.json()
        if(!r.ok)throw new Error(response.error??'Không chạy được truy vấn.')
        return response as Awaited<ReturnType<typeof executeSql>>
      })():await executeSql(code,lesson,check)
      setResult(response.result); setTests(response.tests); setPlans(response.plans ?? [])
      if (check && response.tests?.length && response.tests.every((test) => test.passed)) { setCompleted((current) => current.includes(lesson.id) ? current : [...current, lesson.id]); saveProgress({ course, lesson: lesson.id, ...(!remoteDialect&&{code}), completed: true }) }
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
      <div className="learning-overview"><div className="sql-overview-heading"><span className="eyebrow">{banking?`${banking.subject.toUpperCase()} · 4 CẤP ĐỘ · 40 BÀI`:credit?'THỰC CHIẾN SQL CREDIT ANALYTICS · 4 CẤP ĐỘ · 40 BÀI':retailBanking?'THỰC CHIẾN SQL RETAIL BANKING · 4 CẤP ĐỘ · 40 BÀI':product?'SQL PRODUCT ANALYTICS · 8 NHÓM · 40 BÀI':marketing?'SQL MARKETING · 4 CẤP ĐỘ · 40 BÀI':advanced ? 'SQL NÂNG CAO · 12 NHÓM · 120 BÀI' : `SQL CƠ BẢN · ${sqlTracks.length} NHÓM · ${sqlLessons.length} BÀI`}</span><h2>{track.title}</h2><p>{track.description}</p></div><span className="track-summary">{done}/{sqlLessons.length} bài hoàn thành</span><nav className="track-tabs" aria-label="Chọn phần SQL">{sqlTracks.map((item, index) => <button key={item.id} className={item.id === track.id ? 'tab-active' : ''} disabled={busy !== null} onClick={() => changeLesson(sqlLessons.find((entry) => entry.track === item.id)!.id)} aria-current={item.id === track.id ? 'page' : undefined}><span>{index + 1}</span>{item.title}</button>)}</nav><nav className="track-lesson-mobile" aria-label="Bài SQL trong phần đang chọn">{trackLessons.map((item) => <LessonButton key={item.id} item={item} />)}</nav></div>
      <div className="workspace">
        <section className="lesson-panel"><div className="lesson-meta"><span className="eyebrow">BÀI {lesson.number} · SQL</span><div className="practice-lesson-corner"><PracticeReadingTabs prefix="sql-reading" guide={showHint} onChange={setShowHint} disabled={busy!==null}/></div></div><h1>{lesson.title}</h1><section className="practice-reading-panel" id="sql-reading-problem-panel" role="tabpanel" aria-labelledby="sql-reading-problem-tab" hidden={showHint}>{!advanced?<SqlBeginnerProblem lesson={lesson}/>:<section className="practice-problem" aria-label="Đề bài SQL"><h2>1. Đề bài và yêu cầu</h2>{caseStudy?<SqlMarketingBrief mode="task" instruction={lesson.instruction} brief={lesson.brief}/>:<div className="practice-problem-task"><h3>Yêu cầu truy vấn</h3>{lesson.instruction.split(/\n\s*\n/).filter(Boolean).map((part,index)=><p key={index}>{part}</p>)}</div>}{!lesson.brief&&<p className="practice-problem-data"><strong>Dữ liệu sử dụng:</strong> {(lesson.tables??[]).map((name,index)=><span key={name}>{index>0?', ':''}<code>{name}</code></span>)}. Xem cấu trúc bảng và dữ liệu mẫu bên dưới.</p>}<p className="practice-problem-note">Viết SQL trong ô soạn thảo → Chạy truy vấn → đối chiếu kết quả → Kiểm tra bài.</p></section>}{!advanced && <a className="sql-editor-jump" href="#sql-practice-editor" onClick={event=>{event.preventDefault();document.getElementById('sql-practice-editor')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.querySelector<HTMLElement>('#sql-practice-editor .cm-content')?.focus({preventScroll:true})}}>Đến ô viết SQL<ArrowRight size={14}/></a>}<div className="lesson-badges"><span>{engine}</span><span>{dataset.tables.length} bảng</span>{lesson.datasetId && <span>{dataset.title}</span>}{advanced && <span>{sqlFixtures.length} bộ dữ liệu</span>}</div>
          {!advanced?<SqlBeginnerGuide key={lesson.id} lesson={lesson}/>:<section className="practice-expected" aria-label="Kết quả mong muốn"><h2>2. Kết quả mong muốn</h2>{caseStudy?<SqlMarketingBrief mode="output" instruction={lesson.instruction} brief={lesson.brief}/>:<p>Trả về các cột và phép tính nêu trong yêu cầu. {lesson.ordered?'Sắp xếp các dòng đúng thứ tự đề bài.':'Không bắt buộc thứ tự các dòng.'}</p>}</section>}
          <div className="sql-data-section-heading"><strong>{advanced?`3. Dữ liệu: ${dataset.title}`:'3. Dữ liệu'}</strong><span>{dataset.tables.length} bảng · dữ liệu mô phỏng</span></div>
          {banking&&<SqlMarketingSchema schema={banking.schema} subject={banking.subject} positions={bankingPositions} note={banking.schema.conventions}/>} {credit&&<SqlMarketingSchema schema={creditSchema} subject="Credit Analytics" positions={creditPositions} note="9 bảng theo ERD. Mỗi khách có tối đa một hồ sơ tín dụng; một khoản vay có nhiều đợt giải ngân, kỳ trả nợ, thanh toán và snapshot. Rủi ro lịch sử nối về loans.loan_id. branch_id là mã phân nhóm vì mô hình không có bảng branches."/>}{retailBanking&&<SqlMarketingSchema schema={retailBankingSchema} subject="Retail Banking" positions={retailBankingPositions} note="8 bảng theo sơ đồ: chi nhánh và khách hàng nối qua tài khoản; tiết kiệm có cùng chủ với tài khoản nguồn. account_balance_daily dùng khóa ghép account_id + balance_date. Giao dịch thẻ và bút toán tài khoản là hai nguồn riêng, không cộng trùng."/>}{marketing&&<SqlMarketingSchema/>}{product&&<SqlMarketingSchema schema={productSchema} subject="Product Analytics" positions={productPositions} note="Phân nhóm thử nghiệm nối về người dùng qua user_id. Event thuộc một session và một user; feature_id có thể NULL. JSON lưu bằng NVARCHAR(MAX) và được kiểm tra ISJSON trên SQL Server."/>}

          {dataset.relations.length > 0 && <details className="dataset-relations" open={!caseStudy}><summary>Quan hệ giữa các bảng</summary>{dataset.relations.map(relation => <p key={relation}>{relation}</p>)}</details>}
          {dataset.tables.map((table) => {
            const meaning=tableDictionary?.find(entry=>entry.name===table.name)?.meaning??sqlTableHelp[table.name]?.label
            return <details className={`dataset-block sql-data-table${advanced?'':' sql-beginner-data-table'}`} key={table.name} open={dataset.tables.length === 1}>
              <summary className="dataset-heading"><span className="sql-table-identity"><strong>{table.name}</strong>{meaning&&<small>{meaning}</small>}</span><span className="sql-table-size">{table.rows.length.toLocaleString('vi-VN')} dòng · {table.columns.length} cột</span><ChevronDown size={18} className="sql-table-chevron" aria-hidden="true"/></summary>
              {!advanced&&<p className="sql-table-explanation">{sqlTableHelp[table.name]?.row}</p>}
              <ResultTable result={{columns:table.columns,values:table.rows}} explainColumns={!advanced} label={`Dữ liệu bảng ${table.name}`}/>
              <p className="sql-table-scroll-help">Cuộn trong bảng để xem thêm dữ liệu; kéo ngang để xem các cột còn lại.</p>
            </details>
          })}
          <details className="sql-dataset-notes"><summary>Quy ước dữ liệu và đơn vị</summary><ul>{dataConventions.map((note,index)=><li key={index}>{note}</li>)}</ul>{!advanced&&<p>NULL nghĩa là chưa có dữ liệu. Paid = đã thanh toán, Pending = đang chờ, Cancelled = đã hủy. Hãy giữ nguyên các giá trị tiếng Anh khi viết điều kiện SQL.</p>}</details>


        </section>
        <section className="practice-reading-panel" id="sql-reading-guide-panel" role="tabpanel" aria-labelledby="sql-reading-guide-tab" hidden={!showHint}><div className="hint-content">{!advanced&&(remoteDialect?<p className="sql-dialect-note">{selectedEngine==='sqlserver'?'SQL Server: đặt TOP (n) ngay sau SELECT, rồi dùng ORDER BY để chọn đúng các dòng đầu.':'MySQL: dùng ORDER BY để xếp dòng, rồi đặt LIMIT n ở cuối truy vấn.'}</p>:<SqlBeginnerHints lesson={lesson}/>)}{advanced&&!caseStudy&&<details className="sql-dialect-note"><summary>Cú pháp dùng trong khóa</summary><p>{marketing?'Viết truy vấn T-SQL trên SQL Server với bộ dữ liệu Marketing mô phỏng. Tự xác định bảng và khóa nối. Mỗi lần chạy khôi phục dữ liệu; Kiểm tra bài đối chiếu kết quả trên ba bộ dữ liệu, còn gợi ý và lời giải chỉ mở khi bạn chọn.':'Chạy T-SQL native trên SQL Server Express. Hỗ trợ APPLY, PIVOT, ROLLUP/CUBE, biến, procedure, function và transaction. GO tách batch trong cùng phiên. Mỗi lượt chạy có database riêng; tối đa 1000 dòng mỗi batch, 6 giây mỗi batch và 45 giây tổng thời gian thực thi. Dùng SELECT cuối để trả bảng kết quả. Bộ chấm còn kiểm tra đối tượng và trạng thái được nêu trong đề.'}</p></details>}{advanced&&<><h3>Kiến thức dùng trong bài</h3><p>{lesson.concept}</p></>}{advanced&&<><h3>Gợi ý cho bài này</h3><p>{lesson.hint}</p></>}</div></section>
          <div className="lesson-nav"><button disabled={busy !== null || activeId === sqlLessons[0].id} onClick={() => changeLesson(sqlLessons[sqlLessons.indexOf(lesson) - 1].id)}><ArrowLeft size={15} />Bài trước</button><button disabled={busy !== null || activeId === sqlLessons.at(-1)!.id} onClick={() => changeLesson(sqlLessons[sqlLessons.indexOf(lesson) + 1].id)}>Bài tiếp<ArrowRight size={15} /></button></div>
        </section>
        <section className="lab-panel" id="sql-practice-editor" aria-label="Trình soạn thảo SQL">{!advanced && <div className="sql-editor-start"><strong>Viết SQL của bạn</strong><p>“Chạy truy vấn” để xem dữ liệu trả về. “Kiểm tra bài” để biết bài làm đã đúng yêu cầu chưa.</p></div>}<div className="editor-toolbar"><div className="file-tab"><span className="python-file-icon">SQL</span><span>query.sql</span></div><div className="editor-actions">{caseStudy&&<button className="sql-format-button" disabled={busy!==null||formatting} onClick={async()=>{setFormatError('');setFormatting(true);try{const {format}=await import('sql-formatter');if(latestSql.current.activeId!==activeId||latestSql.current.code!==code)return;updateCode(format(code,{language:'transactsql',tabWidth:4}));}catch{setFormatError('Chưa định dạng được SQL. Hãy kiểm tra dấu ngoặc, chuỗi và cú pháp rồi thử lại.')}finally{setFormatting(false)}}}>{formatting?'Đang định dạng…':'Định dạng SQL'}</button>}<button className="icon-button" title="Khôi phục SQL mẫu" aria-label="Khôi phục SQL mẫu" disabled={busy !== null} onClick={() => updateCode(starter)}><RotateCcw size={15} /></button>{canChooseEngine ? <SqlEnginePicker engine={selectedEngine} onChange={chooseEngine} disabled={busy!==null}/> : <span className="language-tag">{engine}</span>}</div></div><PythonEditor key={draftKey} resizable language="sql" sqlDialect={selectedEngine} schema={schema} value={code} onChange={updateCode} onRun={() => void run(false)} />{caseStudy&&formatError&&<p className="sql-format-error" role="status">{formatError}</p>}<div className="editor-tips">Ctrl + Space: gợi ý bảng, cột và từ khóa · Ctrl/Cmd + Enter: chạy</div><div className="editor-footer"><span className="runtime-status"><span className="runtime-ready" />Dữ liệu được khôi phục mỗi lần chạy</span><span>{engine}</span></div>
          <div className="run-actions"><button className="run-button" disabled={busy !== null} onClick={() => void run(false)}><CirclePlay size={16} />{busy === 'run' ? 'Đang chạy...' : 'Chạy truy vấn'}</button><button className="check-button" disabled={busy !== null} onClick={() => void run(true)}>{busy === 'check' ? <LoaderCircle size={16} className="spin" /> : <Check size={16} />}{busy === 'check' ? 'Đang chấm...' : 'Kiểm tra bài'}</button>

          <AnswerReveal<SqlLesson> course={course} lesson={activeId}>{answer=><section className="answer-panel" id="sql-answer" aria-label="Đáp án SQL"><div className="answer-heading"><BookOpen size={15}/><strong>Đáp án · {lesson.title}</strong></div><PythonEditor key={`answer-${draftKey}`} language="sql" sqlDialect={selectedEngine} schema={schema} value={remoteDialect?practiceDialectAnswer(answer.answer,selectedEngine):answer.answer} readOnly/></section>}</AnswerReveal></div>
          <section className="output-panel"><div className="output-header"><div className="output-title"><Database size={15} /><span>Kết quả truy vấn</span>{result && <span>{result.values.length} dòng</span>}</div><span className="output-ready">{busy ? 'Đang xử lý...' : 'RESULT'}</span></div>{error ? <pre className="output-content output-error" role="alert">{advanced && /syntax/i.test(error) && code.includes(String.fromCharCode(96)) ? 'SQL Server không dùng dấu backtick (`) để bao tên cột. Hãy đổi sang dấu ngoặc vuông, ví dụ e.[EmployeeID], rồi chạy lại. Chi tiết: '+error : advanced||remoteDialect?error:explainBasicSqlError(error)}</pre> : result ? <div className="dataset-block sql-result"><ResultTable result={result} /></div> : <p className="output-content output-placeholder">Chạy truy vấn để xem bảng kết quả.</p>}</section>
          {plans.map((plan,index) => <SqlExecutionPlan key={index} xml={plan} />)}
          {tests&&<section className={`output-panel practice-check-panel ${allPassed?'is-passed':'needs-review'}`} aria-label="Kết quả kiểm tra"><div className="output-header"><div className="output-title"><span>Kết quả kiểm tra</span><span className={`test-score ${allPassed?'score-pass':'score-fail'}`} aria-label={`${tests.filter(test=>test.passed).length} trên ${tests.length} kiểm tra đạt`}>{tests.filter(test=>test.passed).length}/{tests.length}</span></div></div>{allPassed?<PracticeCompletion key={lesson.id} nextLesson={nextLesson} disabled={busy!==null} onNext={()=>{if(nextLesson)changeLesson(nextLesson.id)}}/>:<p className="sql-check-explanation">Bài chưa khớp yêu cầu. Đối chiếu bảng kết quả của bạn với “Kết quả mong muốn”, rồi sửa và kiểm tra lại.{tests.find(test=>!test.passed)?.error&&<strong>{tests.find(test=>!test.passed)?.error}</strong>}</p>}<PracticeTestDetails key={lesson.id} tests={tests}/></section>}
          <div className="lab-footnote">{syncStatus}{syncStatus.startsWith('Chưa') && <button onClick={retrySync}>Thử đồng bộ lại</button>}</div>
        </section>
      </div><footer className="statusbar"><span><span className="status-dot" />DataLab · Python & SQL</span><span>{advanced ? 'SQL Server · dữ liệu tạm riêng từng lượt chạy' : remoteDialect ? `${engine} · dữ liệu mẫu` : 'SQLite trên trình duyệt'}</span></footer>
    </main>
  </div>
}
