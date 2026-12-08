import sqlAdvancedData from './sqlAdvancedData.json'
import SqlExecutionPlan from './SqlExecutionPlan'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Database, Play, RotateCcw, Square, LoaderCircle } from 'lucide-react'
import { useAuth } from './authState'
import PythonEditor from './PythonEditor'
import type { KnowledgeTopic } from './knowledgeTopics'
import SqlEnginePicker,{type SqlEngine} from './SqlEnginePicker'
import dialectLessons from './sqlDialectLessons.json'
import { sqlTheoryPractice } from './sqlTheoryPractice'
import { theoryTables } from './theoryDatasets'
import type {SqlTable} from './sqlLessons'
import type {SqlResult} from './sqlRuntime'

const sharedLessons = dialectLessons as Partial<Record<string,{examples:Record<SqlEngine,string>;table:SqlTable}>>

type PlaygroundTopic = Pick<KnowledgeTopic, 'id' | 'language' | 'example' | 'sqlServerLessonId' | 'sqlServerTables'>

export default function TheoryPlayground({ topic, pythonSetup }: { topic: PlaygroundTopic; pythonSetup?: string }) {
  const shared = topic.language === 'sql' && !topic.sqlServerLessonId ? sharedLessons[topic.id] : undefined
  const [engine,setEngine] = useState<SqlEngine>('sqlite')
  const draftByEngine = useRef<Partial<Record<SqlEngine,string>>>({})
  const exercise = topic.language === 'sql' && !topic.sqlServerLessonId && engine === 'sqlite' ? sqlTheoryPractice[topic.id] : undefined
  const baseCode=engine==='sqlite'?topic.example:shared?.examples[engine]??topic.example
  const { requireAccess } = useAuth()
  const [code, setCode] = useState(topic.example)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [output, setOutput] = useState<string | null>(null)
  const [results, setResults] = useState<SqlResult[] | null>(null)
  const [interactivePlots, setInteractivePlots] = useState<string[]>([])
  const [plans, setPlans] = useState<string[]>([])
  const [messages, setMessages] = useState<string[]>([])
  const [plots, setPlots] = useState<string[]>([])
  const worker = useRef<Worker | null>(null)
  const running = useRef(false)
  const mounted = useRef(true)
  const tables = useMemo(() => topic.sqlServerLessonId ? sqlAdvancedData[0].tables.filter(table => topic.sqlServerTables?.includes(table.name)) : shared ? [shared.table] : theoryTables(topic.id), [topic.id, topic.sqlServerLessonId, topic.sqlServerTables, shared])
  const schema = useMemo(() => Object.fromEntries(tables.map(table => [table.name, table.columns])), [tables])
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; worker.current?.terminate(); worker.current = null } }, [])
  const clear = () => { setError(''); setOutput(null); setResults(null); setPlots([]); setInteractivePlots([]); setPlans([]); setMessages([]) }
  function chooseEngine(next:SqlEngine) {
    if(!shared||busy||running.current||next===engine)return
    draftByEngine.current[engine]=code
    setEngine(next)
    setCode(draftByEngine.current[next]??(next==='sqlite'?topic.example:shared.examples[next]))
    clear()
  }
  const stop = () => { worker.current?.terminate(); worker.current = null; running.current = false; setBusy(false); setStatus(''); setOutput('Đã dừng chạy.') }
  async function run() {
    if (running.current) return
    if (!await requireAccess(topic.sqlServerLessonId ? 'practice' : 'run-example')) return
    if (running.current) return
    running.current = true
    setBusy(true); clear(); setStatus('Đang chạy...')
    if (topic.language === 'python') {
      try {
        worker.current ??= new Worker(new URL('./pythonExample.worker.ts', import.meta.url))
        worker.current.onmessage = event => {
          if (!mounted.current) return
          const response = event.data as { status?: string; output?: string; error?: string; plots?: string[]; interactivePlots?: string[] }
          if (response.status) { setStatus(response.status); return }
          setError(response.error ?? ''); setOutput(response.output ?? null); setPlots(response.plots ?? []); setInteractivePlots(response.interactivePlots ?? [])
          running.current = false; setBusy(false); setStatus('')
        }
        worker.current.onerror = () => { if (!mounted.current) return; setError('Không tải được Python. Kiểm tra kết nối mạng rồi chạy lại.'); worker.current?.terminate(); worker.current = null; running.current = false; setBusy(false); setStatus('') }
        worker.current.postMessage(pythonSetup ? `${pythonSetup}\n\n${code}` : code)
      } catch (caught) { running.current = false; setBusy(false); setStatus(''); setError(caught instanceof Error ? caught.message : String(caught)) }
      return
    }
    try {
      if(shared&&engine!=='sqlite'){
        const response=await fetch('/api/learning/sql-dialect/execute',{
          method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({engine,lessonId:topic.id,code}),
        })
        const value=await response.json()
        if(!response.ok)throw new Error(value.error??'Không chạy được truy vấn.')
        if(mounted.current)setResults([value.result])
      } else if (topic.sqlServerLessonId) {
        const {executeSqlServerExample}=await import('./sqlRuntime')
        const response = await executeSqlServerExample(code, topic.sqlServerLessonId)
        if (mounted.current) { setResults([response.result]); setPlans(response.plans ?? []); setMessages(response.messages ?? []) }
      } else {
        const {executeSqlExample}=await import('./sqlRuntime')
        const response = await executeSqlExample(code, tables)
        if (mounted.current) setResults(response)
      }
    }
    catch (caught) { if (mounted.current) setError(caught instanceof Error ? caught.message : String(caught)) }
    finally { running.current = false; if (mounted.current) { setBusy(false); setStatus('') } }
  }
  return <section className="theory-playground" id="knowledge-example" aria-label={`Chạy thử ${topic.language === 'sql' ? 'SQL' : 'Python'}`}><h2>Chạy thử ví dụ</h2><p>{topic.sqlServerLessonId ? 'Ví dụ chạy trên SQL Server. Sửa code rồi bấm Chạy thử; dữ liệu được tạo lại cho mỗi lượt.' : pythonSetup ? 'Dữ liệu mẫu được nạp sẵn mỗi lần chạy. Sửa code rồi bấm Chạy thử để xem kết quả thay đổi thế nào.' : 'Code mẫu đã điền sẵn. Bạn có thể sửa code rồi bấm Chạy thử để xem kết quả thực tế.'}</p>
    {shared&&<SqlEnginePicker engine={engine} onChange={chooseEngine} disabled={busy}/>}
    {topic.language === 'sql' && tables.length > 0 && <details className="theory-data"><summary>Dữ liệu mẫu · {tables.map(table => table.name).join(', ')}</summary>{tables.map(table => <div className="knowledge-table" key={table.name}><h3 className="data-table-title"><Database size={15} aria-hidden="true" /><span className="data-table-kind">Bảng</span><code>{table.name}</code><span className="data-table-count">{table.rows.length} dòng</span></h3><table><thead><tr>{table.columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead><tbody>{table.rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column}>{cell === null ? <em>NULL</em> : cell}</td>)}</tr>)}</tbody></table></div>)}</details>}
    {exercise && <aside className="sql-theory-micro-practice">
      <h3>Bài thử 1 phút</h3><p>{exercise.task}</p>
      <button type="button" className="sql-load-exercise" disabled={busy} onClick={() => {setCode(exercise.starter);clear()}}>Nạp bài thử</button>
      <details><summary>Kết quả để đối chiếu</summary><p>{exercise.expected}</p></details>
    </aside>}
    <div className="theory-editor"><PythonEditor value={code} language={topic.language} sqlDialect={topic.sqlServerLessonId?'sqlserver':engine} schema={schema} readOnly={busy} onChange={value => { setCode(value); clear() }} onRun={() => { void run() }} /><div className="theory-run-controls"><button className="theory-run" disabled={busy} onClick={() => { void run() }}>{busy ? <LoaderCircle size={16} className="spin" /> : <Play size={16} />}{busy ? 'Đang chạy' : 'Chạy thử'}</button>{busy && topic.language === 'python' && <button onClick={stop}><Square size={14} />Dừng</button>}<button disabled={busy} onClick={() => { setCode(baseCode); clear() }}><RotateCcw size={15} />Khôi phục code mẫu</button><span>Ctrl / ⌘ + Enter</span></div></div>
    <div className="theory-run-status" role="status">{status}</div>
    {error && <pre className="theory-run-error" role="alert">{error}</pre>}
    {output !== null && <div className="theory-output"><h3>Kết quả chạy</h3><pre>{output}</pre></div>}
    {results?.map((result, index) => <div className="knowledge-table theory-result" key={index}><h3>Kết quả {results.length > 1 ? index + 1 : ''} · {result.values.length} dòng</h3><table><thead><tr>{result.columns.map((column, i) => <th key={i}>{column}</th>)}</tr></thead><tbody>{result.values.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell === null ? <em>NULL</em> : cell}</td>)}</tr>)}</tbody></table>{!result.values.length && <p className="sql-empty">Không có dòng phù hợp.</p>}</div>)}
    {plans.map((xml, index) => <SqlExecutionPlan key={index} xml={xml} />)}
    {messages.length > 0 && <details className="theory-data"><summary>Thông tin thực thi</summary><pre>{messages.join('\n')}</pre></details>}
    {plots.map((plot, index) => <figure className="theory-plot" key={index}><img src={`data:image/png;base64,${plot}`} alt={`Biểu đồ kết quả ${index + 1}`} /></figure>)}
    {interactivePlots.map((html, index) => <iframe key={index} className="theory-interactive-plot" title={`Biểu đồ tương tác ${index + 1}`} sandbox="allow-scripts" srcDoc={html} />)}
    {topic.language === 'python' && <p className="knowledge-caption">Lần chạy đầu cần tải Python và thư viện qua mạng. Kết quả xuất hiện ở print() hoặc biểu đồ do code tạo.</p>}
  </section>
}
