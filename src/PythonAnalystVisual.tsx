import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import visuals from './pythonAnalystVisuals.json'
import { analystCheatsheets } from './pythonAnalystCheatsheets'

type Table = { columns: string[]; rows: string[][] }
type Visual = { title: string; input: Table; output: Table; code: string; reason: string; challenge: string }
function DataTable({ data, label, animate = false }: { data: Table; label: string; animate?: boolean }) {
  const [selected, setSelected] = useState<number | null>(null)
  return <div className="analyst-table-wrap"><table className={animate ? 'analyst-data-table animate' : 'analyst-data-table'}><caption>{label}</caption><thead><tr>{data.columns.map(c => <th scope="col" key={c}>{c}</th>)}</tr></thead><tbody>{data.rows.map((row, i) => <tr key={i} style={{ animationDelay: `${i * 100}ms` }} className={selected === i ? 'selected' : ''}>{row.map((value, j) => <td key={j}>{j === 0 ? <button aria-pressed={selected === i} onClick={() => setSelected(selected === i ? null : i)} aria-label={`Đánh dấu dòng ${i + 1}: ${value}`}>{value}</button> : value}</td>)}</tr>)}</tbody></table></div>
}

function AnalystSandbox() {
  const [operation, setOperation] = useState('filter')
  const [threshold, setThreshold] = useState(100)
  const [includeCancelled, setIncludeCancelled] = useState(false)
  const source = [
    { id: '001', channel: 'Online', revenue: 120, status: 'paid' },
    { id: '002', channel: 'Store', revenue: 80, status: 'paid' },
    { id: '003', channel: 'Online', revenue: 200, status: 'cancelled' },
    { id: '004', channel: 'Store', revenue: null, status: 'paid' },
  ]
  const scope = source.filter(row => includeCancelled || row.status === 'paid')
  const kept = operation === 'filter' ? scope.filter(row => row.revenue !== null && row.revenue >= threshold) : operation === 'dropna' ? scope.filter(row => row.revenue !== null) : scope
  const result: Table = operation === 'groupby' ? { columns: ['channel', 'sum(revenue)'], rows: ['Online', 'Store'].filter(channel => scope.some(row => row.channel === channel)).map(channel => [channel, String(scope.filter(row => row.channel === channel).reduce((total, row) => total + (row.revenue ?? 0), 0))]) } : { columns: ['id', 'channel', 'revenue', 'status'], rows: kept.map(row => [row.id, row.channel, row.revenue === null ? '∅' : String(row.revenue), row.status]) }
  const code = `${includeCancelled ? 'scope = df.copy()' : 'scope = df.loc[df["status"] == "paid"].copy()'}\n${operation === 'filter' ? `result = scope.loc[scope["revenue"] >= ${threshold}]` : operation === 'dropna' ? 'result = scope.dropna(subset=["revenue"])' : 'result = scope.groupby("channel", as_index=False)["revenue"].sum()'}`
  return <details className="analyst-sandbox"><summary>Bài tập thêm: lọc và tổng hợp đơn hàng</summary><p>Ví dụ bổ sung dùng chung để thử ba thao tác. ∅ nghĩa là thiếu dữ liệu; revenue là doanh thu của cả đơn.</p>
    <DataTable data={{ columns: ['id', 'channel', 'revenue', 'status'], rows: source.map(row => [row.id, row.channel, row.revenue === null ? '∅' : String(row.revenue), row.status]) }} label="4 đơn hàng gốc"/>
    <div className="analyst-sandbox-controls"><label>Thao tác<select value={operation} onChange={e => setOperation(e.target.value)}><option value="filter">Lọc theo doanh thu</option><option value="dropna">Bỏ ô thiếu doanh thu</option><option value="groupby">Tổng theo kênh</option></select></label><label><input type="checkbox" checked={includeCancelled} onChange={e => setIncludeCancelled(e.target.checked)}/> Tính cả đơn hủy</label>{operation === 'filter' && <label>Ngưỡng doanh thu: {threshold}<input type="range" min="0" max="250" step="10" value={threshold} onChange={e => setThreshold(Number(e.target.value))}/></label>}</div>
    <pre className="python-lesson-output"><code>{code}</code></pre><div key={`${operation}-${threshold}-${includeCancelled}`}><DataTable data={result} label="Kết quả khi đổi điều kiện" animate/>{!result.rows.length && <p>Không có dòng nào thỏa điều kiện.</p>}</div><p role="status">{scope.length} dòng trong phạm vi → {result.rows.length} dòng kết quả. {operation === 'groupby' ? 'sum bỏ qua ô thiếu; một dòng kết quả đại diện cho một kênh.' : 'Ô thiếu không được xem là doanh thu 0 khi lọc.'} {includeCancelled ? 'Bạn đang tính cả đơn hủy; chỉ số này khác doanh thu đã thanh toán.' : 'Chỉ xét đơn paid.'}</p>
  </details>
}

export default function PythonAnalystVisual({ topicId }: { topicId: string }) {
  const data = (visuals as Record<string, Visual>)[topicId]
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1600)
  const [guess, setGuess] = useState('')
  const [checked, setChecked] = useState(false)
  useEffect(() => {
    if (!playing || step === 2) return
    const timer = window.setTimeout(() => { setStep(step + 1); if (step === 1) setPlaying(false) }, speed)
    return () => window.clearTimeout(timer)
  }, [playing, step, speed])
  if (!data) return null
  const chapter = topicId.split('-')[3]
  const chart = chapter === '08' || topicId === 'py-da-basic-06-04'
  const chartRows = data.output.rows.filter(row => Number.isFinite(Number(row[1])))
  const max = Math.max(1, ...chartRows.map(row => Number(row[1])))
  return <section className="python-analyst-visual" aria-label="Minh họa phân tích dữ liệu từng bước">
    <p className="python-visual-eyebrow">Minh họa</p><h2>{data.title}</h2><p>Đi qua ba bước để xem câu lệnh thay đổi dữ liệu thế nào. Ký hiệu ∅ là ô thiếu.</p>
    <nav className="analyst-pipeline" aria-label="Các bước xử lý">{['Dữ liệu gốc', 'Câu lệnh xử lý', 'Kết quả'].map((title, i) => <button key={title} aria-pressed={step === i} onClick={() => { setPlaying(false); setStep(i) }}><span>{i + 1}</span>{title}</button>)}</nav>
    <DataTable data={data.input} label="Bảng đầu vào của bài học"/>
    <fieldset className="analyst-prediction"><legend>Dự đoán: bảng kết quả bên dưới có bao nhiêu dòng?</legend><p>Đếm dòng dữ liệu trong bảng minh họa, không tính tiêu đề hay các dòng print khác.</p><label>Số dòng bạn dự đoán<input type="number" min="0" step="1" value={guess} onChange={e => { setGuess(e.target.value); setChecked(false) }}/></label><button disabled={guess === ''} onClick={() => setChecked(true)}>Kiểm tra dự đoán</button>{checked && <p role="status">{Number(guess) === data.output.rows.length ? '✓ Chính xác! Chạy tiếp để xem giá trị trong từng ô.' : 'Chưa đúng. Xem câu lệnh xử lý rồi thử lại, hoặc chạy đến kết quả để đối chiếu.'}</p>}</fieldset>
    <div className="analyst-stage" aria-live="polite"><div className="analyst-step-caption">Bước {step + 1}/3 · {['Nhìn số dòng, tên cột và ô thiếu trước khi xử lý.', 'Áp dụng thao tác sau lên dữ liệu đầu vào.', 'Đối chiếu giá trị và ý nghĩa của bảng kết quả.'][step]}</div>{step >= 1 && <pre className="python-lesson-output analyst-code" key={`code-${step}`}><code>{data.code}</code></pre>}{step === 2 ? <><DataTable key={topicId} data={data.output} label="Bảng kết quả minh họa" animate/><p>{data.reason}</p>{topicId === 'py-da-basic-08-02' && <figure className="analyst-line-chart"><figcaption>Doanh thu từng ngày · triệu đồng</figcaption><svg viewBox="0 0 440 250" role="img" aria-label="Doanh thu giảm từ 200 xuống 190 rồi tăng lên 230 triệu đồng"><path d="M45 25 V210 H410" fill="none" stroke="#8aa495"/>{[0,100,200].map(v => <g key={v}><text x="35" y={214-v*.7} textAnchor="end" fontSize="12">{v}</text><path d={`M45 ${210-v*.7} H410`} stroke="#e1ebe5"/></g>)}<path className="analyst-line-path" d="M90 70 L225 77 L360 49" fill="none" stroke="#367751" strokeWidth="3"/>{[[90,70,200],[225,77,190],[360,49,230]].map(([x,y,v],i) => <g key={i}><circle cx={x} cy={y} r="5" fill="#367751"/><text x={x} y={y-12} textAnchor="middle" fontSize="13">{v}</text><text x={x} y="232" textAnchor="middle" fontSize="12">Jan 0{i+1}</text></g>)}</svg></figure>}{topicId === 'py-da-basic-08-03' && <figure className="analyst-line-chart"><figcaption>Scatter · mỗi điểm là một cặp (số lượng, doanh thu)</figcaption><svg viewBox="0 0 440 260" role="img" aria-label="Bốn cặp số lượng và doanh thu: (1,10), (2,20), (3,18), (4,35)"><path d="M45 25 V210 H410" fill="none" stroke="#8aa495"/>{[0,10,20,30,40].map(v=><text key={v} x="35" y={214-v*4} textAnchor="end" fontSize="12">{v}</text>)}{[10,20,18,35].map((v,i)=><g key={i}><circle className="analyst-scatter-dot" style={{animationDelay:`${i*100}ms`}} cx={90+i*85} cy={210-v*4} r="6" fill="#367751"/><text x={90+i*85} y="230" textAnchor="middle" fontSize="12">{i+1}</text></g>)}<text x="50" y="17" fontSize="12">Doanh thu</text><text x="215" y="251" textAnchor="middle" fontSize="12">Số lượng</text></svg></figure>}{chart && topicId !== 'py-da-basic-08-02' && chartRows.length > 0 && <figure className="analyst-bar-chart"><figcaption>{chapter === '08' && topicId.endsWith('03') ? 'Số quan sát trong từng khoảng' : 'So sánh các giá trị trong bảng kết quả'}</figcaption>{chartRows.map((row, i) => <div key={i}><span>{row[0]}</span><div><i style={{ width: `${Number(row[1]) / max * 100}%`, animationDelay: `${i * 120}ms` }}/></div><strong>{row[1]}</strong></div>)}<p>Trục bắt đầu từ 0 · đơn vị theo bảng kết quả.</p></figure>}</> : <p className="analyst-result-placeholder">Chọn “Câu lệnh xử lý” hoặc bấm “Bước tiếp” để tiếp tục.</p>}</div>
    <div className="python-visual-controls"><button onClick={() => { if (step === 2) setStep(0); setPlaying(!playing) }}>{playing ? <Pause size={16}/> : <Play size={16}/>} {playing ? 'Tạm dừng' : step === 2 ? 'Phát lại' : 'Chạy mô phỏng'}</button><button disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1) }}>Bước trước</button><button disabled={step === 2} onClick={() => { setPlaying(false); setStep(step + 1) }}>Bước tiếp</button><button onClick={() => { setPlaying(false); setStep(0); setGuess(''); setChecked(false) }}><RotateCcw size={15}/> Về đầu</button><label className="python-lab-speed">Tốc độ<select value={speed} onChange={e => setSpeed(Number(e.target.value))}><option value="2400">Chậm</option><option value="1600">Vừa</option><option value="700">Nhanh</option></select></label></div>
    <aside className="python-visual-challenge"><div><strong>Tự thử</strong><p>{data.challenge}</p><p>Thử sửa code trong phần Chạy thử bên dưới để kiểm chứng.</p></div></aside>
    <AnalystSandbox/>
    <details className="analyst-cheatsheet" id="knowledge-cheatsheet"><summary>Cheatsheet · Tra nhanh chương {Number(chapter)}</summary><div className="analyst-table-wrap"><table className="analyst-data-table"><caption>Cú pháp thường dùng và điểm dễ nhầm</caption><thead><tr><th scope="col">Muốn làm gì?</th><th scope="col">Cú pháp mẫu</th><th scope="col">Cần nhớ</th></tr></thead><tbody>{analystCheatsheets[chapter]?.map(([title, code, note]) => <tr key={title}><th scope="row">{title}</th><td><code>{code}</code></td><td>{note}</td></tr>)}</tbody></table></div><p>Các mẫu dùng tên biến minh họa; thay tên bảng, cột và đường dẫn bằng dữ liệu của bạn.</p></details>
  </section>
}
