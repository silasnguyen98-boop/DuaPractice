import PracticeReadingTabs from './PracticeReadingTabs'
import {CourseOutlineContext} from './courseOutlineState'
import './PythonPracticeLayout.css'
import './PracticeProblem.css'
import PythonBeginnerGuide,{PythonBeginnerHints,PythonBeginnerError} from './PythonBeginnerGuide'
import {explainBasicPythonError} from './pythonBeginnerHelp'
import pythonBasicGrader from './pythonBasicGrader.py?raw'
import PracticeCompletion from './PracticeCompletion'
import CourseSidebarSummary from './CourseSidebarSummary'
import type {Lesson} from './lessons'
import {useLearningProgress,initialLesson} from './LearningProgress'
import {useContext,useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,Check,CirclePlay,ChartNoAxesCombined,Command,LoaderCircle,RotateCcw,Sparkles,Terminal,X} from 'lucide-react'
import './App.css'
import './PracticeWorkspace.css'
import PythonEditor from './PythonEditor'
import AppNavigation from './AppNavigation'
import type useLearningRoute from './useLearningRoute'
import {useAuth} from './authState'
type PyodideRuntime = {
  runPythonAsync: (code: string) => Promise<unknown>
  loadPackage: (packages: string[]) => Promise<unknown>
  loadPackagesFromImports: (code: string) => Promise<unknown>
  setStdout: (options: { batched: (message: string) => void }) => void
  setStderr: (options: { batched: (message: string) => void }) => void
}

declare global {
  interface Window {
    loadPyodide?: (options: { indexURL: string }) => Promise<PyodideRuntime>
  }
}

let pyodidePromise: Promise<PyodideRuntime> | null = null

async function getPythonRuntime() {
  if (!pyodidePromise) {
    pyodidePromise = new Promise<void>((resolve, reject) => {
      const existingScript = document.querySelector<HTMLScriptElement>('[data-pyodide]')
      if (window.loadPyodide) {
        resolve()
        return
      }
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(), { once: true })
        existingScript.addEventListener('error', () => reject(new Error('Không tải được Python. Kiểm tra kết nối mạng rồi thử lại.')), { once: true })
        return
      }
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js'
      script.dataset.pyodide = 'true'
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Không tải được Python. Kiểm tra kết nối mạng rồi thử lại.'))
      document.head.appendChild(script)
    }).then(async () => {
      if (!window.loadPyodide) throw new Error('Python chưa sẵn sàng. Hãy tải lại trang và thử lại.')
      return window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/' })
    })
  }
  return pyodidePromise
}

function comparableJson(value: unknown): string {
  return JSON.stringify(value, (_, item: unknown) => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      return Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
    }
    return item
  })
}

export type PythonPracticeData={lessons:Lesson[];tracks:{id:string;title:string;short:string;description:string}[];competencies?:{title:string;description:string}[]}
function LearningApp({ route,data }: { route: ReturnType<typeof useLearningRoute>;data:PythonPracticeData }) {
  const { language, section, setLanguage, setSection } = route
  const { user, requireAccess } = useAuth()
  const userId = user?.id || 'guest'
  const executionPending = useRef(false)
  const { entries, update: saveProgress, status: syncStatus, retry: retrySync } = useLearningProgress()
  const dataAnalyst = route.practiceCourse === 'python-data-analyst'
  const visualization = route.practiceCourse === 'python-visualization'
  const thinking = route.practiceCourse === 'python-thinking'
  const practiceTitle = visualization ? 'Trực quan hóa dữ liệu bằng Python' : thinking ? '150 bài tập luyện tư duy với Python' : dataAnalyst ? 'Python cho Data Analyst' : 'Python cơ bản'
  const lessons=data.lessons
  const tracks=data.tracks
  const course = route.practiceCourse ? `practice/${route.practiceCourse}` : 'practice/python'
  const basicPython=course==='practice/python'&&language==='python'
  const [activeId, setActiveId] = useState(() => initialLesson(course, lessons, entries))
  const [completed, setCompleted] = useState<string[]>(() => entries.filter(entry => entry.course === course && entry.completed).map(entry => entry.lesson))
  const [solutions, setSolutions] = useState<Record<string, string>>(() => Object.fromEntries(entries.filter(entry => entry.course === course && typeof entry.code === 'string').map(entry => [entry.lesson, entry.code as string])))
  const [output, setOutput] = useState('')
  const [outputError, setOutputError] = useState(false)
  const [plots, setPlots] = useState<string[]>([])
  const [runtimeMessage, setRuntimeMessage] = useState('')
  const [testResults, setTestResults] = useState<{ label: string; passed: boolean; error?: string }[] | null>(null)
  const [busy, setBusy] = useState<'run' | 'check' | null>(null)
  const [runtimeReady, setRuntimeReady] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)

  const lesson = lessons.find((item) => item.id === activeId) ?? lessons[0]
  const outputColumns=lesson.columns.map((name,index)=>({name,index})).filter(({name})=>/kết quả|đầu ra|output|expected/i.test(name))
  const inputColumns=lesson.columns.map((name,index)=>({name,index})).filter(({index})=>!outputColumns.some(column=>column.index===index))

  const code = solutions[activeId] ?? lesson.starter
  const track = tracks.find((item) => item.id === lesson.track) ?? tracks[0]
  const trackLessons = lessons.filter((item) => item.track === track.id)
  const completedCount = lessons.filter((item) => completed.includes(item.id)).length
  const progress = Math.round((completedCount / lessons.length) * 100)

  useEffect(() => {
    if (!route.practiceCourse) localStorage.setItem(`data-analyst-lab-completed-v1:${userId}`, JSON.stringify(completed))
  }, [completed, userId, route.practiceCourse])

  useEffect(() => {
    if (!route.practiceCourse) localStorage.setItem(`data-analyst-lab-solutions-v1:${userId}`, JSON.stringify(solutions))
  }, [solutions, userId, route.practiceCourse])

  useEffect(() => {
    if (section === 'practice' && language === 'python') {
      const url = new URL(window.location.href); url.searchParams.set('lesson', activeId); window.history.replaceState(null, '', url.pathname + url.search + url.hash)
      saveProgress({ course, lesson: activeId, completed: completed.includes(activeId) })
    }
  }, [activeId, section, language, saveProgress, completed, course])

  function changeLesson(id: string) {
    if (busy) return
    setPlots([])
    setActiveId(id)
    setOutput('')
    setOutputError(false)
    setTestResults(null)
    setShowHint(false)
    setShowAnswer(false)
  }

  function updateCode(value: string) {
    if (visualization) setPlots([])
    setSolutions((current) => ({ ...current, [activeId]: value }))
    saveProgress({ course, lesson: activeId, code: value, completed: completed.includes(activeId) })
    setTestResults(null)
  }

  async function executeCode(check: boolean) {
    if (busy || executionPending.current) return
    executionPending.current = true
    if (!await requireAccess(route.practiceCourse ? 'practice' : 'basic-practice')) { executionPending.current = false; return }
    setBusy(check ? 'check' : 'run')
    setPlots([])
    setRuntimeMessage('Đang chuẩn bị Python...')
    setOutput('')
    setOutputError(false)
    setTestResults(null)
    try {
      const pyodide = await getPythonRuntime()
      setRuntimeReady(true)
      setRuntimeMessage('Đang tải thư viện cần thiết...')
      if (lesson.packages?.length) {
        const builtIn = lesson.packages.filter(name => !['openpyxl', 'seaborn'].includes(name))
        if (builtIn.length) await pyodide.loadPackage(builtIn)
        if (lesson.packages.includes('seaborn')) {
          await pyodide.loadPackage(['micropip', 'numpy', 'pandas', 'scipy', 'matplotlib'])
          const wheel = new URL('/python-wheels/seaborn-0.13.2-py3-none-any.whl', window.location.origin).href
          await pyodide.runPythonAsync(`import micropip\nawait micropip.install(${JSON.stringify(wheel)}, deps=False)`)
        }
        if (lesson.packages.includes('openpyxl')) {
          await pyodide.loadPackage(['micropip'])
          const wheels = ['et_xmlfile-2.0.0-py3-none-any.whl', 'openpyxl-3.1.5-py2.py3-none-any.whl'].map(file => new URL(`/python-wheels/${file}`, window.location.origin).href)
          await pyodide.runPythonAsync(`import micropip\nawait micropip.install(${JSON.stringify(wheels)}, deps=False)`)
        }
      }
      await pyodide.loadPackagesFromImports(code)
      const hasPlots = lesson.plotting || /(?:^|\n)\s*(?:import\s+matplotlib|from\s+matplotlib)/.test(code)
      if (hasPlots) {
        await pyodide.loadPackage(['matplotlib'])
        await pyodide.runPythonAsync('import matplotlib\nmatplotlib.use("Agg")\nmatplotlib.rcdefaults()\nimport matplotlib.pyplot as __lab_plt\n__lab_plt.close("all")')
      }
      setRuntimeMessage(check ? 'Đang chạy kiểm thử...' : 'Đang chạy code...')
      const outputLines: string[] = []
      pyodide.setStdout({ batched: (message) => outputLines.push(message) })
      pyodide.setStderr({ batched: (message) => outputLines.push(message) })
      const setupBootstrap=basicPython&&lesson.inputSetup?`exec(compile(${JSON.stringify(lesson.inputSetup)}, "inputs.py", "exec"), __lab_scope)\n`:''
      const inputBootstrap=basicPython&&lesson.stdin?`__lab_stdin = iter(${JSON.stringify(lesson.stdin)})\n__lab_scope["input"] = lambda prompt="": next(__lab_stdin, "")\n`:''
      await pyodide.runPythonAsync(`__lab_scope = {"__name__": "__main__"}\n${setupBootstrap}${inputBootstrap}exec(compile(${JSON.stringify(code)}, "analysis.py", "exec"), __lab_scope)`)
      setOutput(outputLines.join('\n') || 'Chương trình chạy thành công, chưa có nội dung in ra.')
      if (hasPlots) {
        const plotJson = await pyodide.runPythonAsync(`
import io as __lab_io, base64 as __lab_base64, json as __lab_json
__lab_images = []
for __lab_number in __lab_plt.get_fignums():
    __lab_buffer = __lab_io.BytesIO()
    __lab_plt.figure(__lab_number).savefig(__lab_buffer, format="png", bbox_inches="tight", dpi=120)
    __lab_images.append(__lab_base64.b64encode(__lab_buffer.getvalue()).decode("ascii"))
__lab_json.dumps(__lab_images)
`)
        setPlots(JSON.parse(String(plotJson)) as string[])
      }
      if (check) {
        const results:{label:string;passed:boolean;error?:string}[] = []
        if(basicPython){
          await pyodide.runPythonAsync(pythonBasicGrader)
          const config={tests:lesson.tests,inputSetup:lesson.inputSetup,inputBindings:lesson.inputBindings,stdin:lesson.stdin,fixtures:lesson.fixtures,requiredSyntax:lesson.requiredSyntax}
          const checked=await pyodide.runPythonAsync(`__import__("json").dumps(__basic_grade(${JSON.stringify(code)}, __import__("json").loads(${JSON.stringify(JSON.stringify(config))})), ensure_ascii=False)`)
          results.push(...JSON.parse(String(checked)))
        }else for (const test of lesson.tests) {
          try {
            const resultJson = await pyodide.runPythonAsync(`__import__("json").dumps(eval(${JSON.stringify(test.expression)}, __lab_scope), ensure_ascii=False)`)
            const actual = JSON.parse(String(resultJson)) as unknown
            results.push({ label: test.label, passed: comparableJson(actual) === comparableJson(test.expected) })
          } catch (error) {
            results.push({ label: test.label, passed: false, error: error instanceof Error ? error.message : String(error) })
          }
        }
        setTestResults(results)
        if (results.length > 0 && results.every((result) => result.passed)) {
          saveProgress({ course, lesson: lesson.id, code, completed: true })
          setCompleted((current) => current.includes(lesson.id) ? current : [...current, lesson.id])
        }
      }
    } catch (error) {
      setOutputError(true)
      setOutput(error instanceof Error ? error.message : String(error))
      if (check) setTestResults(lesson.tests.map((test) => ({ label: test.label, passed: false })))
    } finally {
      executionPending.current = false
      setBusy(null)
      setRuntimeMessage('')
    }
  }

  function resetCode() {
    setPlots([])
    updateCode(lesson.starter)
    setOutput('')
    setOutputError(false)
    setTestResults(null)
  }

  const nextLesson = lessons[lessons.indexOf(lesson) + 1]
  const outline=useContext(CourseOutlineContext)
  const allPassed = testResults?.length && testResults.every((result) => result.passed)


  return (
    <div className="app-shell practice-workspace-shell python-practice-shell">
      <aside className="sidebar"><CourseSidebarSummary/>
        <a className="brand" href="#home" aria-label="DataLab, trang chủ">
          <span className="brand-mark"><ChartNoAxesCombined size={19} strokeWidth={2.2} /></span>
          <span className="brand-name">data<span>lab</span></span>
        </a>

        <div className="sidebar-heading"><span>LỘ TRÌNH</span><span>{completedCount}/{lessons.length}</span></div>
        <div className="course-progress" aria-label={`Đã hoàn thành ${progress}%`}><span style={{ width: `${progress}%` }} /></div>

        <nav className="lesson-list" aria-label="Danh sách bài học">
          {tracks.map((item, index) => {
            const items = lessons.filter((lessonItem) => lessonItem.track === item.id)
            const done = items.filter((lessonItem) => completed.includes(lessonItem.id)).length
            return <button key={item.id} className={`track-link ${track.id === item.id ? 'track-active' : ''}`} onClick={() => changeLesson(items[0].id)} disabled={busy !== null} aria-current={track.id === item.id ? 'page' : undefined}>
              <span className="track-number">{String(index + 1).padStart(2, '0')}</span><span className="track-copy"><strong>{item.title}</strong><small>{done}/{items.length} bài hoàn thành</small></span>
            </button>
          })}
          <div className="track-lesson-list"><p className="unit-label">BÀI TRONG PHẦN NÀY</p>{trackLessons.map((item) => <LessonLink key={item.id} lesson={item} active={item.id === activeId} completed={completed.includes(item.id)} disabled={busy !== null} onClick={() => changeLesson(item.id)} />)}</div>
        </nav>

        <div className="sidebar-bottom">
          <div className="streak-icon"><Sparkles size={17} /></div>
          <div><strong>Từ dữ liệu đến insight</strong><p>Thực hành tư duy phân tích.</p></div>
        </div>
      </aside>

      <main className="main-area">
        <AppNavigation language="python" section="practice" onLanguage={setLanguage} onSection={setSection} disabled={busy !== null} trail={track.title} practiceTitle={practiceTitle} />

        {visualization && <section className="python-da-intro" aria-label={practiceTitle}><h2>{practiceTitle}</h2><p>10 nhóm · 100 bài thực hành · Matplotlib &amp; Seaborn</p><p>Đọc yêu cầu và biểu đồ tham chiếu, viết Python rồi chạy để xem biểu đồ của bạn. Kiểm tra bài sẽ đối chiếu dữ liệu, loại biểu đồ và các thành phần được yêu cầu; không so khớp từng pixel.</p></section>}
        {thinking && <section className="python-da-intro" aria-label={practiceTitle}><h2>{practiceTitle}</h2><p>16 nhóm · 150 bài tập · Học sau Python cơ bản</p><p>Luyện cách phân tích đề, chọn thuật toán, kiểm tra trường hợp biên và giải thích hiệu quả của lời giải. Các nhóm trọng tâm: Frequency Counting &amp; Hash Map, Sliding Window, Prefix Sum, Edge Cases &amp; Testing và Algorithm Efficiency.</p></section>}
        {dataAnalyst && <section className="python-da-intro" aria-label="Python cho Data Analyst"><h2>Python cho Data Analyst</h2><p>16 nhóm · 160 bài tập · Học sau Python cơ bản</p><div>{(data.competencies??[]).map(item => <article key={item.title}><strong>{item.title}</strong><p>{item.description}</p></article>)}</div></section>}
        <div className="learning-overview">
          {outline&&<button className="python-outline-button" type="button" aria-expanded={!outline.collapsed} onClick={outline.toggle}><BookOpen size={16}/>{outline.collapsed?'Danh sách bài':'Ẩn danh sách bài'}</button>}
          <div><span className="eyebrow">{visualization ? 'TRỰC QUAN HÓA DỮ LIỆU · 10 NHÓM · 100 BÀI' : thinking ? 'LUYỆN TƯ DUY VỚI PYTHON · 16 NHÓM · 150 BÀI' : dataAnalyst ? 'PYTHON CHO DATA ANALYST · 16 NHÓM · 160 BÀI' : `PYTHON CƠ BẢN · ${tracks.length} NHÓM · ${lessons.length} BÀI`}</span><h2>{track.title}</h2><p>{track.description}</p></div>
          <span className="track-summary">{trackLessons.filter((item) => completed.includes(item.id)).length}/{trackLessons.length} bài hoàn thành</span>
          <nav className="track-tabs" aria-label="Chọn phần luyện tập">{tracks.map((item, index) => <button key={item.id} onClick={() => changeLesson(lessons.find((lessonItem) => lessonItem.track === item.id)!.id)} disabled={busy !== null} aria-current={track.id === item.id ? 'page' : undefined} className={track.id === item.id ? 'tab-active' : ''}><span>{index + 1}</span>{item.title}</button>)}</nav>
          <nav className="track-lesson-mobile" aria-label="Bài trong phần đang chọn">{trackLessons.map((item) => <LessonLink key={item.id} lesson={item} active={item.id === activeId} completed={completed.includes(item.id)} disabled={busy !== null} onClick={() => changeLesson(item.id)} />)}</nav>
        </div>

        {syncStatus.startsWith('Chưa') && <div className="progress-sync-status" role="alert">{syncStatus}<button onClick={retrySync}>Thử đồng bộ lại</button></div>}<div className={`workspace${visualization ? ' visualization-workspace' : ''}`}>
          <section className="lesson-panel">
            <div className="lesson-meta"><span className="eyebrow">BÀI {lesson.number} <i /> {lesson.duration.toUpperCase()}</span><div className="practice-lesson-corner"><span className="lesson-count">{lesson.number} <span>/ {String(lessons.length).padStart(2, '0')}</span></span><PracticeReadingTabs prefix="python-reading" guide={showHint} onChange={setShowHint} disabled={busy!==null}/></div></div>
            <h1>{lesson.title}</h1>
            

            <section className="practice-reading-panel" id="python-reading-problem-panel" role="tabpanel" aria-labelledby="python-reading-problem-tab" hidden={showHint}>
            <div className="lesson-badges"><span>{lesson.difficulty ?? 'Cơ bản'}</span>{lesson.packages?.map((item) => <span key={item}>{item === 'matplotlib' ? 'Matplotlib' : item === 'numpy' ? 'NumPy' : item === 'scikit-learn' ? 'scikit-learn' : item}</span>)}{lesson.track === 'cases' && <span>{lesson.tests.length} kiểm thử</span>}</div>

            <div className={`challenge-block practice-problem${basicPython?' python-basic-problem':''}`} aria-label="Đề bài Python">
              <div className="block-heading"><span className="challenge-icon"><Terminal size={15} /></span><h2>1. Đề bài và yêu cầu</h2></div>
              {!basicPython&&<h3>{lesson.prompt}</h3>}
              <div className="practice-problem-task"><h3>Yêu cầu cần thực hiện</h3>{lesson.instruction.split(/\n\s*\n/).filter(Boolean).map((part,index)=><p key={index}>{part}</p>)}</div>
            {lesson.constraints&&<div className="case-constraints"><h3>Ràng buộc</h3><ul>{lesson.constraints.map(item=><li key={item}>{item}</li>)}</ul></div>}
              {!basicPython&&<p className="practice-problem-data"><strong>Dữ liệu sử dụng:</strong> Xem bảng {lesson.track === 'python' || lesson.track === 'cases' || lesson.track === 'logic' ? 'ví dụ đầu vào / đầu ra' : 'dữ liệu mẫu'} bên dưới đề bài{lesson.datasetUrl ? ' và tệp dữ liệu đính kèm' : ''}.</p>}
            </div>




            <section className="practice-expected" aria-label="Kết quả mong muốn"><h2>2. Kết quả mong muốn</h2>
              {outputColumns.length>0?<><div className="dataset-scroll"><table><thead><tr>{outputColumns.map(({name,index})=><th key={index} scope="col">{name}</th>)}</tr></thead><tbody>{lesson.rows.map((row,index)=><tr key={index}>{outputColumns.map(({index:column})=><td key={column}>{row[column]}</td>)}</tr>)}</tbody></table></div>{inputColumns.length>0&&<p>Mỗi dòng kết quả ứng với dòng dữ liệu cùng thứ tự ở phần Dữ liệu.</p>}</>:!lesson.expectedChart&&<p>Trả kết quả theo đúng biến, kiểu dữ liệu và định dạng được nêu trong yêu cầu. Chạy thử để xem output và Kiểm tra bài để đối chiếu.</p>}
            </section>
            {lesson.expectedChart && <figure className="chart-reference"><figcaption><strong>Biểu đồ tham chiếu</strong><span>Kết quả từ lời giải mẫu</span></figcaption><a href={lesson.expectedChart} target="_blank" rel="noreferrer" aria-label="Mở biểu đồ tham chiếu lớn"><img src={lesson.expectedChart} alt={`Biểu đồ tham chiếu: ${lesson.title}`} /></a><p>Đối chiếu dữ liệu và thành phần trong đề; màu hoặc vị trí chữ có thể khác khi không được yêu cầu cụ thể.</p></figure>}

            <div className="dataset-block">
              <div className="dataset-heading"><strong>3. Dữ liệu</strong><span>{lesson.rows.length} dòng · dữ liệu mô phỏng</span></div>
              {basicPython&&lesson.stdin&&<div className="python-simulated-input"><strong>Dữ liệu nhập trong bài</strong>{lesson.stdin.map((value,index)=><code key={index}>{JSON.stringify(value)}</code>)}<p>Mỗi lần gọi input() đọc một dòng trên.</p></div>}
              {inputColumns.length>0?<div className="dataset-scroll"><table><thead><tr>{inputColumns.map(({name,index}) => <th key={index} scope="col">{name}</th>)}</tr></thead><tbody>{lesson.rows.map((row, index) => <tr key={index}>{inputColumns.map(({index:column}) => <td key={column}>{row[column]}</td>)}</tr>)}</tbody></table></div>:<p className="practice-data-note">{lesson.stdin?.length?'Dữ liệu nhập được liệt kê ở trên.':'Dùng dữ liệu được nêu trong đề bài và code khởi đầu.'}</p>}
              {lesson.datasetUrl && <a className="chart-data-download" href={lesson.datasetUrl} download>Tải dữ liệu mẫu JSON</a>}
            </div>




            </section>
            <section className="practice-reading-panel" id="python-reading-guide-panel" role="tabpanel" aria-labelledby="python-reading-guide-tab" hidden={!showHint}><div className="hint-content">{basicPython?<><PythonBeginnerGuide lesson={lesson}/><h3>Cách bắt đầu</h3><PythonBeginnerHints key={lesson.id} lesson={lesson}/></>:<><h3>Mục tiêu luyện tập</h3><p>{lesson.goal}</p>{lesson.explanation&&<><h3>Kiến thức cần dùng</h3><p>{lesson.explanation}</p></>}<h3>Gợi ý cách làm</h3><p>{lesson.hint}</p></>}</div></section>
            <div className="lesson-nav"><button onClick={() => changeLesson(lessons[Math.max(0, lessons.findIndex((item) => item.id === activeId) - 1)].id)} disabled={busy !== null || activeId === lessons[0].id}><ArrowLeft size={15} /> Bài trước</button><button onClick={() => changeLesson(lessons[Math.min(lessons.length - 1, lessons.findIndex((item) => item.id === activeId) + 1)].id)} disabled={busy !== null || activeId === lessons[lessons.length - 1].id}>Bài tiếp <ArrowRight size={15} /></button></div>
          </section>

          <section className="lab-panel" aria-label="Trình soạn thảo Python">
            <div className="editor-toolbar"><div className="file-tab"><span className="python-file-icon">Py</span><span>analysis.py</span><span className="unsaved-dot" /></div><div className="editor-actions"><button className="icon-button" onClick={resetCode} disabled={busy !== null} title="Khôi phục code mẫu" aria-label="Khôi phục code mẫu"><RotateCcw size={15} /></button><span className="toolbar-divider" /><span className="language-tag">Python 3</span></div></div>

            <PythonEditor key={activeId} resizable value={code} onChange={updateCode} onRun={() => { if (!busy) void executeCode(false) }} />
            <div className="editor-tips">Ctrl + Space: gợi ý · Tab / Enter: chọn gợi ý · Esc: đóng</div>

            <div className="editor-footer"><span className="runtime-status"><span className={runtimeReady ? 'runtime-ready' : ''} />{runtimeReady ? 'Python đã sẵn sàng' : 'Python chạy trên trình duyệt'}</span><span className="shortcut"><Command size={11} /> Enter để chạy</span></div>

            <div className="run-actions"><button className="run-button" onClick={() => void executeCode(false)} disabled={busy !== null}><CirclePlay size={16} />{busy === 'run' ? 'Đang chạy...' : 'Chạy thử'}<span className="run-shortcut">Ctrl ↵</span></button><button className="check-button" onClick={() => void executeCode(true)} disabled={busy !== null}>{busy === 'check' ? <LoaderCircle size={16} className="spin" /> : <Check size={16} />}{busy === 'check' ? 'Đang chấm...' : 'Kiểm tra bài'}</button><button className="check-button" onClick={async () => { if (await requireAccess('view-answer')) setShowAnswer(current => !current) }} aria-expanded={showAnswer} aria-controls="lesson-answer"><BookOpen size={16} />{showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}</button></div>


            {showAnswer && <section className="answer-panel" id="lesson-answer" aria-label={`Đáp án: ${lesson.prompt}`}><div className="answer-heading"><BookOpen size={15} /><strong>Đáp án · {lesson.prompt}</strong></div><PythonEditor key={`answer-${activeId}`} value={lesson.answer} readOnly />{lesson.complexity && <p className="answer-complexity">{lesson.complexity}</p>}</section>}

            {(visualization || plots.length > 0) && <section className="plot-panel" aria-label="Biểu đồ kết quả"><h3>{visualization ? 'Biểu đồ của bạn' : 'Biểu đồ'}</h3>{plots.length ? plots.map((plot, index) => <figure key={index}><img src={`data:image/png;base64,${plot}`} alt={`Biểu đồ ${index + 1} từ bài ${lesson.title}`} /><a href={`data:image/png;base64,${plot}`} download={`chart-${lesson.id}-${index + 1}.png`}>Tải biểu đồ PNG</a></figure>) : <p className="chart-placeholder">Viết code rồi bấm Chạy thử để hiển thị biểu đồ tại đây.</p>}</section>}
            <div className="output-panel">
              <div className="output-header"><div className="output-title"><Terminal size={15} /><span>{testResults ? 'Kết quả kiểm tra' : 'Kết quả chạy'}</span>{testResults && <span className={`test-score ${allPassed ? 'score-pass' : 'score-fail'}`}>{testResults.filter((result) => result.passed).length}/{testResults.length}</span>}</div><span className="output-ready">{busy ? <><LoaderCircle size={12} className="spin" /> {runtimeMessage}</> : 'OUTPUT'}</span></div>
              {testResults ? <div className="test-list">{allPassed && <PracticeCompletion key={lesson.id} nextLesson={nextLesson} disabled={busy!==null} onNext={()=>{if(nextLesson)changeLesson(nextLesson.id)}}/>}{testResults.map((result, index) => <div className="test-row" key={`${result.label}-${index}`} title={result.error}><span className={`test-status ${result.passed ? 'passed' : 'failed'}`}>{result.passed ? <Check size={12} /> : <X size={12} />}</span><span>Test {index + 1}</span><span className="test-label">{result.label}</span><strong className={result.passed ? 'test-pass-text' : 'test-fail-text'}>{result.passed ? 'Đúng' : 'Chưa đúng'}</strong></div>)}</div> : basicPython&&outputError?<PythonBeginnerError message={output}/>:<pre className={`output-content ${outputError ? 'output-error' : ''}`}>{output || <span className="output-placeholder">{busy ? runtimeMessage : 'Kết quả sẽ xuất hiện ở đây sau khi chạy code.'}</span>}</pre>}
            </div>
            {basicPython&&testResults?.some(r=>!r.passed)&&!outputError&&<div className="python-basic-check-help" role="alert"><strong>Bài chưa khớp yêu cầu</strong>{explainBasicPythonError(testResults.find(r=>!r.passed)?.error??'Đối chiếu kết quả, kiểu dữ liệu và các biến đầu vào rồi thử lại.')}</div>}
            {testResults?.some((result) => result.error) && <details className="test-errors"><summary>Chi tiết lỗi kiểm thử</summary>{testResults.filter((result) => result.error).map((result) => <pre key={result.label}>{result.label}: {result.error}</pre>)}</details>}

            {testResults && outputError && (basicPython?<PythonBeginnerError message={output}/>:<pre className="output-content output-error" role="alert">{output}</pre>)}
          </section>
        </div>

        <footer className="statusbar"><span><span className="status-dot" /> Tất cả hệ thống hoạt động</span><span>DataLab · Python & SQL <i /> Bản thử nghiệm</span></footer>
      </main>
    </div>
  )
}

function LessonLink({ lesson, active, completed, disabled, onClick }: { lesson: Lesson; active: boolean; completed: boolean; disabled: boolean; onClick: () => void }) {
  return <button className={`lesson-link ${active ? 'lesson-active' : ''}`} onClick={onClick} disabled={disabled}><span className={`lesson-index ${completed ? 'index-done' : ''}`}>{completed ? <Check size={13} /> : lesson.number}</span><span className="lesson-link-title">{lesson.title}</span>{active && <span className="active-marker" />}</button>
}

export default LearningApp
