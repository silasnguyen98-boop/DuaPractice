import {useAuth} from './authState'
import {useCourseEnrollment} from './courseEnrollmentState'
import {useContext,useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,Check,Download,Lightbulb,LoaderCircle,Play,RotateCcw,Square,Terminal} from 'lucide-react'
import AppNavigation from './AppNavigation'
import PythonEditor from './PythonEditor'
import ExcelFormulaEditor from './ExcelFormulaEditor'
import ExcelBeginnerGuide,{ExcelBeginnerStart,type BeginnerIntro,type LessonBeginnerGuide,type ExerciseBeginnerGuide} from './ExcelBeginnerGuide'
import {useLearningProgress} from './LearningProgress'
import {evaluateFormula,type Workbook} from '../shared/excel-labs/formulas.mjs'
import {sameResult} from '../shared/excel-labs/compare.mjs'
import type {LearningRoute} from './routeModel'
import CourseSidebarSummary from './CourseSidebarSummary'
import PracticeReadingTabs from './PracticeReadingTabs'
import PracticeCompletion from './PracticeCompletion'
import {CourseOutlineContext} from './courseOutlineState'
import './App.css'
import './PracticeWorkspace.css'
import './PracticeProblem.css'
import './AnswerReveal.css'
import './PythonPracticeLayout.css'
import './ExcelPractice.css'
type Exercise={beginnerGuide?:ExerciseBeginnerGuide;id:string;title:string;prompt:string;solution:string;starter:string;hint:string;sheet:string;expected:{value:unknown;artifact:unknown}}
type Lesson={beginnerGuide?:LessonBeginnerGuide;id:string;title:string;explanation:string;exercises:Exercise[]}
type Module={beginnerLevel?:string;id:string;title:string;description:string;lessons:Lesson[]}
type Course={beginnerIntro?:BeginnerIntro;slug:string;title:string;description:string;workbook:Workbook;modules:Module[]}
type Result={value:unknown;artifact:unknown}
type FileResult={name:string;bytes:Uint8Array}
function cell(value:unknown){return value===null||value===undefined?'':typeof value==='boolean'?String(value):String(value)}
function ResultView({value}:{value:unknown}){
 if(value&&typeof value==='object'&&!Array.isArray(value)&&'columns' in value&&'rows' in value){const v=value as {columns:string[];rows:unknown[][]};return <Grid rows={[v.columns,...v.rows]}/>}
 if(Array.isArray(value))return <Grid rows={value.map(x=>Array.isArray(x)?x:[x])} header={false}/>
 if(value&&typeof value==='object')return <Grid rows={[[ 'Chỉ số','Giá trị'],...Object.entries(value)]}/>
 return <output className="excel-lab-scalar">{cell(value)}</output>
}
function Grid({rows,header=true,worksheet=false}:{rows:unknown[][];header?:boolean;worksheet?:boolean}){return <div className="excel-lab-grid-wrap" tabIndex={0}><table className="excel-lab-grid"><tbody>{worksheet&&<tr><th className="excel-lab-row-number"/>{rows[0]?.map((_,i)=><th key={i}>{String.fromCharCode(65+i)}</th>)}</tr>}{rows.slice(0,101).map((row,i)=><tr key={i}><th className="excel-lab-row-number" scope="row">{worksheet?i+1:header&&i===0?'':i+(header?0:1)}</th>{row.map((v,j)=>header&&i===0?<th scope="col" key={j}>{cell(v)}</th>:<td key={j}>{cell(v)}</td>)}</tr>)}</tbody></table>{rows.length>101&&<p>Đang xem 100 dòng đầu.</p>}</div>}
function download(file:FileResult){const bytes=new Uint8Array(file.bytes);const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
export default function ExcelPractice({slug,onLanguage,onSection}:{slug:'excel-functions'|'python-excel';onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const python=slug==='python-excel',courseId=`practice/${slug}`
 const outline=useContext(CourseOutlineContext)
 const {user}=useAuth()
 const enrollment=useCourseEnrollment()
 const joining=useRef(false)
 useEffect(()=>{if(!python&&user&&!enrollment.loading&&!enrollment.error&&!joining.current&&!enrollment.enrollments.some(e=>e.course===courseId&&e.status==='approved')){joining.current=true;void enrollment.enroll(courseId).catch(()=>{joining.current=false})}},[python,user,courseId,enrollment])
 const {entries,update,status,retry}=useLearningProgress()
 const [course,setCourse]=useState<Course|null>(null),[loadError,setLoadError]=useState(''),[reload,setReload]=useState(0)
 const [active,setActive]=useState(()=>new URLSearchParams(location.search).get('lesson')??'')
 const [drafts,setDrafts]=useState<Record<string,string>>({}),[sheet,setSheet]=useState('Sales'),[result,setResult]=useState<Result|null>(null),[error,setError]=useState(''),[stdout,setStdout]=useState('')
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[checked,setChecked]=useState<boolean|null>(null),[file,setFile]=useState<FileResult|null>(null),[hint,setHint]=useState(false),[answer,setAnswer]=useState(false)
 const worker=useRef<Worker|null>(null),pending=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null),requestId=useRef(0)
 useEffect(()=>{const controller=new AbortController();setLoadError('');setCourse(null);fetch(`/api/learning/excel-labs/${slug}`,{credentials:'same-origin',cache:'no-store',signal:controller.signal}).then(async r=>{if(!r.ok)throw new Error(r.status===403?'Lớp học chỉ dành cho admin.':'Không tải được lớp học. Vui lòng thử lại.');return r.json()}).then(({course:c}:{course:Course})=>{setCourse(c);setActive(id=>c.modules.some(m=>m.lessons.some(l=>l.exercises.some(e=>e.id===id)))?id:c.modules[0].lessons[0].exercises[0].id)}).catch(e=>{if(!controller.signal.aborted)setLoadError(String(e.message))});return()=>controller.abort()},[slug,reload])
 useEffect(()=>()=>{worker.current?.terminate();if(timer.current)clearTimeout(timer.current)},[])
 const items=course?.modules.flatMap(m=>m.lessons.flatMap(l=>l.exercises.map(e=>({module:m,lesson:l,exercise:e}))))??[]
 const current=items.find(i=>i.exercise.id===active)??items[0],exercise=current?.exercise
 const saved=entries.find(e=>e.course===courseId&&e.lesson===exercise?.id)
 const code=exercise?(drafts[exercise.id]??saved?.code??exercise.starter):''
 const completed=new Set(entries.filter(e=>e.course===courseId&&e.completed).map(e=>e.lesson))
 const progress=items.filter(i=>completed.has(i.exercise.id)).length
 const index=items.findIndex(i=>i.exercise.id===exercise?.id)
 function clearOutput(){setResult(null);setError('');setStdout('');setChecked(null);setFile(null)}
 function choose(id:string){if(pending.current)return;setActive(id);clearOutput();setHint(false);setAnswer(false);const url=new URL(location.href);url.searchParams.set('lesson',id);history.replaceState(null,'',url);}
 function edit(value:string){if(!exercise)return;setDrafts(d=>({...d,[exercise.id]:value}));update({course:courseId,lesson:exercise.id,code:value,completed:completed.has(exercise.id)});clearOutput()}
 function stop(){requestId.current++;worker.current?.terminate();worker.current=null;if(timer.current)clearTimeout(timer.current);pending.current=false;setBusy(false);setMessage('');setError('Đã dừng chạy. Bạn có thể sửa code và chạy lại.')}
 function finish(value:Result,check:boolean){setResult(value);if(check&&exercise){const passed=sameResult(value,exercise.expected);setChecked(passed);if(passed)update({course:courseId,lesson:exercise.id,code,completed:true})}}
 function run(check=false,downloadOnly=false){
  if(!course||!exercise||pending.current)return
  clearOutput()
  if(!python&&!downloadOnly){try{finish({value:evaluateFormula(code,course.workbook,exercise.sheet),artifact:null},check)}catch(e){setError(e instanceof Error?e.message:String(e))}return}
  pending.current=true;setBusy(true);setMessage('Đang chuẩn bị môi trường…');const id=++requestId.current
  const fail=(text:string)=>{if(id!==requestId.current)return;worker.current?.terminate();worker.current=null;if(timer.current)clearTimeout(timer.current);pending.current=false;setBusy(false);setMessage('');setError(text)}
  if(!worker.current)worker.current=new Worker('/excel-labs/python-worker.js')
  timer.current=setTimeout(()=>fail('Tải Python quá lâu. Kiểm tra kết nối mạng rồi thử lại.'),120000)
  worker.current.onerror=()=>fail('Không tải được Python. Kiểm tra kết nối và chạy lại.')
  worker.current.onmessage=({data})=>{
   if(id!==requestId.current||data.id!==id)return
   if(data.status){if(data.status==='running'){if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>fail('Code chạy quá 20 giây. Kiểm tra vòng lặp rồi thử lại.'),20000);setMessage('Đang chạy code…')}else setMessage(data.status);return}
   if(data.error){fail(data.error);return}
   if(timer.current)clearTimeout(timer.current);pending.current=false;setBusy(false);setMessage('');setStdout([data.stdout,data.stderr].filter(Boolean).join('\n'))
   if(downloadOnly){if(data.file)download(data.file);return}
   if(data.file)setFile(data.file);finish(data.result,check)
  }
  worker.current.postMessage({id,code,workbook:course.workbook,downloadOnly})
 }
 const common={language:(python?'python':'excel') as LearningRoute['language'],section:'practice' as const,onLanguage,onSection,practiceTitle:course?.title??(python?'Python × Excel':'Excel Functions'),trail:python?'Python × Excel':'Excel Functions'}
 if(loadError)return <div className="app-shell general-shell"><AppNavigation {...common}/><main className="excel-lab-loading"><h1>Chưa mở được lớp học</h1><p role="alert">{loadError}</p><button onClick={()=>setReload(n=>n+1)}>Thử lại</button></main></div>
 if(!course||!current||!exercise)return <div className="app-shell general-shell"><AppNavigation {...common}/><main className="excel-lab-loading"><LoaderCircle className="excel-lab-spin"/> Đang tải lớp thực hành…</main></div>
 const moduleItems=items.filter(i=>i.module.id===current.module.id)
 const lessonLink=(item:typeof current)=> <button key={item.exercise.id} className={`lesson-link ${item.exercise.id===exercise.id?'lesson-active':''}`} aria-current={item.exercise.id===exercise.id?'step':undefined} disabled={busy} onClick={()=>choose(item.exercise.id)}><span className={`lesson-index ${completed.has(item.exercise.id)?'index-done':''}`}>{completed.has(item.exercise.id)?<Check size={13}/>:items.indexOf(item)+1}</span><span className="lesson-link-title">{item.exercise.title}</span>{item.exercise.id===exercise.id&&<span className="active-marker"/>}</button>
 return <div className="app-shell practice-workspace-shell python-practice-shell excel-practice-shell">
  <aside className="sidebar excel-lab-outline"><CourseSidebarSummary/><nav className="lesson-list" aria-label="Danh sách bài học">{course.modules.map((m,i)=>{const list=items.filter(item=>item.module.id===m.id);return <button key={m.id} className={`track-link ${current.module.id===m.id?'track-active':''}`} aria-current={current.module.id===m.id?'page':undefined} disabled={busy} onClick={()=>choose(list[0].exercise.id)}><span className="track-number">{String(i+1).padStart(2,'0')}</span><span className="track-copy"><strong>{m.title}</strong><small>{list.filter(item=>completed.has(item.exercise.id)).length}/{list.length} bài hoàn thành</small></span></button>})}<div className="track-lesson-list"><p className="unit-label">BÀI TRONG PHẦN NÀY</p>{current.module.lessons.map(l=><section key={l.id}><h3 className="excel-practice-lesson-group">{l.title}</h3>{moduleItems.filter(item=>item.lesson.id===l.id).map(lessonLink)}</section>)}</div></nav></aside>
  <main className="main-area"><AppNavigation {...common} disabled={busy}/>
   <div className="learning-overview">{outline&&<button className="python-outline-button" type="button" aria-expanded={!outline.collapsed} onClick={outline.toggle}><BookOpen size={16}/>{outline.collapsed?'Danh sách bài':'Ẩn danh sách bài'}</button>}<div><span className="eyebrow">{python?'PYTHON × EXCEL':'EXCEL CƠ BẢN'} · 8 NHÓM · {items.length} BÀI{python?' · CHỈ ADMIN':''}</span><h2>{current.module.title}</h2><p>{current.module.description}</p></div><span className="track-summary">{moduleItems.filter(item=>completed.has(item.exercise.id)).length}/{moduleItems.length} bài hoàn thành</span><nav className="track-tabs" aria-label="Chọn phần luyện tập">{course.modules.map((m,i)=><button key={m.id} disabled={busy} className={m.id===current.module.id?'tab-active':''} onClick={()=>choose(m.lessons[0].exercises[0].id)}><span>{i+1}</span>{m.title}</button>)}</nav><nav className="track-lesson-mobile" aria-label="Bài trong phần đang chọn">{moduleItems.map(lessonLink)}</nav></div>
   {status.startsWith('Chưa')&&<div className="progress-sync-status" role="alert">{status}<button onClick={retry}>Thử đồng bộ lại</button></div>}
   <div className="workspace">
    <section className="lesson-panel excel-lab-problem"><div className="lesson-meta"><span className="eyebrow">BÀI {index+1} <i/> {current.lesson.title}</span><div className="practice-lesson-corner"><span className="lesson-count">{index+1} <span>/ {items.length}</span></span><PracticeReadingTabs prefix="excel-reading" guide={hint} onChange={setHint} disabled={busy}/></div></div><h1>{exercise.title}</h1>
     <section className="practice-reading-panel" id="excel-reading-problem-panel" role="tabpanel" aria-labelledby="excel-reading-problem-tab" hidden={hint}><div className="lesson-badges"><span>{python?'Python 3':'Excel Functions'}</span><span>{python?'pandas · openpyxl':current.module.beginnerLevel??'Công thức & dữ liệu'}</span></div>{!python&&index===0&&course.beginnerIntro&&<ExcelBeginnerStart intro={course.beginnerIntro} open={index===0} onGuide={()=>setHint(true)}/>}
      <div className="challenge-block practice-problem"><div className="block-heading"><span className="challenge-icon"><Terminal size={15}/></span><h2>1. Đề bài và yêu cầu</h2></div><div className="practice-problem-task"><h3>Yêu cầu cần thực hiện</h3><p>{exercise.prompt}</p></div><p className="practice-problem-data"><strong>Dữ liệu sử dụng:</strong> workbook sales.xlsx và bảng dữ liệu bên dưới.</p></div>
      <section className="practice-expected" aria-label="Kết quả mong muốn"><h2>2. Kết quả mong muốn</h2><ResultView value={exercise.expected.value}/>{exercise.expected.artifact!==null&&<p>Xuất report.xlsx với đúng các sheet, dữ liệu và định dạng được yêu cầu trong đề bài.</p>}</section>
      <section className="dataset-block excel-lab-data-panel"><div className="dataset-heading"><strong>3. Dữ liệu</strong><span>sales.xlsx · dữ liệu mô phỏng</span></div><div role="tablist" aria-label="Sheet dữ liệu" className="excel-lab-sheet-tabs">{course.workbook.sheets.map(s=><button role="tab" aria-selected={sheet===s.name} key={s.name} onClick={()=>setSheet(s.name)}>{s.name}</button>)}</div><Grid worksheet rows={(course.workbook.sheets.find(s=>s.name===sheet)??course.workbook.sheets[0]).rows}/><p className="practice-data-note">Hàng 1 là tiêu đề. Mỗi lần chạy dùng bản dữ liệu mới.</p><p className="practice-data-note">{python?'File bổ sung: jan.xlsx (tháng 1), feb.xlsx (tháng 2). Ghi vào report.xlsx để tải báo cáo.':'Named ranges: VAT = 0,1 · RevenueTarget = 3.000.'}</p><button className="excel-lab-download" onClick={()=>run(false,true)} disabled={busy}><Download size={14}/> Workbook mẫu</button></section>
     </section>
     <section className="practice-reading-panel" id="excel-reading-guide-panel" role="tabpanel" aria-labelledby="excel-reading-guide-tab" hidden={!hint}>{!python&&current.lesson.beginnerGuide&&exercise.beginnerGuide?<ExcelBeginnerGuide title={current.lesson.title} explanation={current.lesson.explanation} lesson={current.lesson.beginnerGuide} exercise={exercise.beginnerGuide}/>:<div className="hint-content"><h3>Kiến thức cần dùng</h3><p>{current.lesson.explanation}</p><h3>Gợi ý cách làm</h3><p>{exercise.hint}</p><h3>Cách chạy bài</h3><p>{python?'Gán kết quả vào result. Có sẵn pd, np, load_workbook và xl(). Python chạy trong trình duyệt với workbook mẫu.':'Nhập công thức bắt đầu bằng =. Có thể dùng ô, vùng, Table[column], named range và mảng động.'}</p></div>}</section>
     <div className="lesson-nav"><button disabled={busy||index===0} onClick={()=>choose(items[index-1].exercise.id)}><ArrowLeft size={15}/> Bài trước</button><button disabled={busy||index===items.length-1} onClick={()=>choose(items[index+1].exercise.id)}>Bài tiếp <ArrowRight size={15}/></button></div>
    </section>
    <section className="lab-panel" aria-label={python?'Trình soạn thảo Python':'Trình soạn thảo công thức Excel'}><div className="editor-toolbar"><div className="file-tab"><span className="python-file-icon">{python?'Py':'fx'}</span><span>{python?'analysis.py':'analysis.xlsx'}</span><span className="unsaved-dot"/></div><div className="editor-actions"><button className="icon-button" title="Khôi phục code mẫu" aria-label="Khôi phục code mẫu" disabled={busy} onClick={()=>edit(exercise.starter)}><RotateCcw size={15}/></button><span className="toolbar-divider"/><span className="language-tag">{python?'Python 3':'Excel Functions'}</span></div></div>
     {python?<PythonEditor key={exercise.id} value={code} onChange={edit} onRun={()=>run()} readOnly={busy} resizable/>:<ExcelFormulaEditor key={exercise.id} value={code} workbook={course.workbook} onChange={edit} onRun={()=>run()} readOnly={busy}/>}
     <div className="editor-tips">{python?'Ctrl + Space: gợi ý · Tab / Enter: chọn gợi ý · Esc: đóng':'Gõ tên hàm để nhận gợi ý · Ctrl + Space: mở danh sách · Tab / Enter: chọn gợi ý'}</div><div className="editor-footer"><span className="runtime-status"><span className={result?'runtime-ready':''}/>{python?'Python chạy trên trình duyệt':'Công thức chạy trên trình duyệt'}</span><span className="shortcut">Ctrl ↵ để chạy</span></div>
     <div className="run-actions"><button className="run-button" aria-label={python?'Chạy Python':'Chạy công thức'} disabled={busy} onClick={()=>run()}>{busy?<LoaderCircle size={16} className="spin"/>:<Play size={16}/>} {busy?'Đang chạy…':'Chạy thử'}<span className="run-shortcut">Ctrl ↵</span></button><button className="check-button" disabled={busy} onClick={()=>run(true)}><Check size={16}/> Kiểm tra bài</button>{busy&&<button className="excel-practice-stop" onClick={stop}><Square size={12}/> Dừng</button>}<button className="excel-practice-hint" disabled={busy} onClick={()=>{setHint(true);requestAnimationFrame(()=>document.getElementById('excel-reading-guide-tab')?.focus())}}><Lightbulb size={15}/> Gợi ý bài</button><button className="answer-access-toggle" aria-expanded={answer} onClick={()=>setAnswer(!answer)} disabled={busy}><BookOpen size={15}/> Xem lời giải</button></div>
     {answer&&<section className="answer-panel excel-lab-answer"><div className="answer-heading"><BookOpen size={15}/><strong>Đáp án · {exercise.title}</strong></div><pre><code>{exercise.solution}</code></pre><button disabled={busy} onClick={()=>edit(exercise.solution)}>Đưa lời giải vào trình soạn thảo</button></section>}
     <div className={`output-panel excel-lab-result${checked!==null?' practice-check-panel':''}`} aria-live="polite"><div className="output-header"><div className="output-title"><Terminal size={15}/><span>{checked!==null?'Kết quả kiểm tra':'Kết quả chạy'}</span></div><span className="output-ready">{busy?<><LoaderCircle size={12} className="spin"/> {message}</>:'OUTPUT'}</span></div><div className="excel-practice-output">{error&&<pre role="alert" className="output-content output-error">{error}</pre>}{result&&<ResultView value={result.value}/>} {!result&&!error&&<pre className="output-content"><span className="output-placeholder">{busy?message:'Kết quả sẽ xuất hiện ở đây sau khi chạy code.'}</span></pre>}{stdout&&<details open><summary>Console</summary><pre>{stdout}</pre></details>}{file&&<button className="excel-lab-download" onClick={()=>download(file)}><Download size={14}/> Tải {file.name}</button>}{checked===true&&<div className="excel-lab-pass"><PracticeCompletion key={exercise.id} nextLesson={items[index+1]?.exercise} onNext={()=>choose(items[index+1].exercise.id)} disabled={busy}/></div>}{checked===false&&<div className="excel-lab-fail" role="status">Kết quả chưa khớp yêu cầu. Kiểm tra kiểu dữ liệu, thứ tự dòng và file xuất nếu có.</div>}</div></div>
    </section>
   </div><footer className="statusbar"><span>{progress}/{items.length} bài hoàn thành</span><span>{status}</span></footer>
  </main>
 </div>
}
