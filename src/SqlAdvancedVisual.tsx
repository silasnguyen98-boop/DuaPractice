import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'
import data from './sqlAdvancedVisuals.json'
import SqlLessonText from './SqlLessonText'

type Cell = string | number | null
type Board = { name: string; columns: string[]; rows: Cell[][]; styles?: string[] }
type Step = { title: string; description: string; tables: Board[]; code: string; operators?: string[] }
export type Visual = { title: string; steps: Step[] }
const visuals = data as Record<string, Visual>
const number = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 6 })
function rowKey(board: Board, row: Cell[], index: number) {
  const keys = ['id', 'OrderID', 'CustomerID', 'MonthStart', 'ProductID', 'AccountID', 'EmployeeID', 'UserID', 'Stage', 'EventTime', 'Quarter', 'QuarterName']
    .filter(key => board.columns.includes(key))
  return keys.length ? JSON.stringify(keys.map(key => row[board.columns.indexOf(key)])) : String(index)
}
function DataBoard({ board, previous, step }: { board: Board; previous?: Board; step: number }) {
  const previousRows = new Map(previous?.rows.map((row, index) => [rowKey(previous, row, index), row]))
  return <div className="sql-visual-table-wrap"><table className="sql-visual-table"><caption>{board.name} <span>{board.rows.length} dòng</span></caption><thead><tr>{board.columns.map((column, columnIndex) => <th key={`${column}-${columnIndex}`} scope="col">{column}</th>)}</tr></thead><tbody>{board.rows.map((row, index) => {
    const key = rowKey(board, row, index)
    const oldRow = previousRows.get(key)
    const state = board.styles?.[index] ?? 'default'
    const label = state === 'active' ? 'Đang xét' : state === 'included' ? 'Trong phạm vi' : state === 'excluded' ? 'Bị loại' : ''
    return <tr key={key} className={`sql-visual-row sql-visual-${state}`}>
      {row.map((cell, column) => {
        const oldColumn = previous?.columns.indexOf(board.columns[column]) ?? -1
        const changed = previous && (oldColumn < 0 || !oldRow || oldRow[oldColumn] !== cell)
        return <td key={`${board.columns[column]}-${column}`}><span key={changed ? `${step}-${column}` : column} className={changed ? 'sql-visual-changed' : undefined}>{cell === null ? <code className="sql-visual-null">NULL</code> : typeof cell === 'number' ? number.format(cell) : cell}</span>{column === 0 && label && <small className="sql-visual-row-label">{label}</small>}</td>
      })}
    </tr>
  })}</tbody></table>{board.rows.length === 0 && <p className="sql-visual-empty">Chưa có dòng nào.</p>}</div>
}
export default function SqlAdvancedVisual({ topicId }: { topicId: string }) {
  return <SqlDataVisual visual={visuals[topicId]} label="Minh họa SQL nâng cao trên dữ liệu" note="Bảng kết quả cuối đã được đối chiếu trên SQL Server; sửa code ở phần Chạy thử để kiểm chứng cách khác." />
}
export function SqlDataVisual({ visual, label, note }: { visual?: Visual; label: string; note: string }) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1800)
  const last = (visual?.steps.length ?? 1) - 1
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (step >= last) { setPlaying(false); return }
      setStep(value => value + 1)
      if (step + 1 === last) setPlaying(false)
    }, speed)
    return () => window.clearTimeout(timer)
  }, [playing, step, speed, last])
  if (!visual) return null
  const current = visual.steps[step]
  const previous = visual.steps[step - 1]
  const move = (value: number) => { setPlaying(false); setStep(value) }
  return <section className="sql-advanced-visual" id="knowledge-demo" aria-label={label}>
    <h2>Minh họa trên dữ liệu</h2>
    <p className="sql-visual-intro">Theo dõi logic của câu lệnh qua từng bước. {note}</p>
    <div className="sql-visual-controls" aria-label="Điều khiển minh họa">
      <button className="sql-visual-play" onClick={() => { if (step === last) setStep(0); setPlaying(!playing) }}>{playing ? <Pause size={16}/> : <Play size={16}/>} {playing ? 'Tạm dừng' : step === last ? 'Phát lại' : 'Chạy minh họa'}</button>
      <button aria-label="Bước trước" disabled={step === 0} onClick={() => move(step - 1)}><ChevronLeft size={16}/></button>
      <button aria-label="Bước tiếp" disabled={step === last} onClick={() => move(step + 1)}><ChevronRight size={16}/></button>
      <button aria-label="Về đầu minh họa" onClick={() => move(0)}><RotateCcw size={15}/></button>
      <label>Tốc độ<select value={speed} onChange={event => setSpeed(Number(event.target.value))}><option value="2800">Chậm</option><option value="1800">Vừa</option><option value="700">Nhanh</option></select></label>
    </div>
    <div className="sql-visual-position"><progress max={last} value={step} aria-label="Tiến trình minh họa"/><span>Bước {step + 1}/{last + 1}</span></div>
    <div className="sql-visual-caption" aria-live="polite" aria-atomic="true"><strong>{current.title}</strong><p><SqlLessonText text={current.description}/></p></div>
    {current.code && <pre className="sql-visual-code"><SqlLessonText text={`\`${current.code}\``}/></pre>}
    {current.operators && <div className="sql-visual-operators" aria-label="Toán tử trong actual plan">{current.operators.map(operator => <span key={operator}>{operator}</span>)}</div>}
    <div className={`sql-visual-boards${current.tables.length === 1 ? ' sql-visual-single' : ''}`}>{current.tables.map(board => <DataBoard key={board.name} board={board} previous={previous?.tables.find(old => old.name === board.name)} step={step}/>)}</div>
  </section>
}
