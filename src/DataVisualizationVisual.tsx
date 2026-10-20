import { useId, useState } from 'react'
import { useAuth } from './authState'

const colors = ['#58834f', '#b4773d', '#577c9e']
export default function DataVisualizationVisual({ lesson }: { lesson: number }) {
  const { requireAccess } = useAuth()
  const [alternate, setAlternate] = useState(false)
  const [replay, setReplay] = useState(0)
  const titleId = useId()
  const labels = ['Web', 'App', 'Shop', 'Đối tác']
  const values = [40, 80, 60, 30]
  const actions = ['Đổi sang biểu đồ đường', 'Sắp xếp giảm dần', 'Thêm đỉnh khuyến mãi', 'Chia thành 8 khoảng', 'Thêm điểm bất thường', 'Giảm tổng kỳ sau', 'Cắt trục tại 80']
  const names = ['Cùng dữ liệu, khác câu hỏi', 'Doanh thu theo kênh · triệu đồng', 'Doanh thu theo tháng · triệu đồng', 'Thời gian giao hàng · 24 đơn', 'Chi quảng cáo và doanh thu · triệu đồng', 'Cơ cấu doanh thu · Web / App', 'Cùng giá trị, khác mốc trục']
  const observations = ['Đường nối các kênh có thể gợi ý một thứ tự không tồn tại. Cột phù hợp hơn cho so sánh này.', 'App 80 > Shop 60 > Web 40 > Đối tác 30 triệu.', 'Đỉnh tháng 4 nổi bật, nhưng hai tháng đầu cuối không cho thấy biến động này.', 'Số khoảng thay đổi hình dạng, tổng số đơn vẫn bằng 24.', 'Điểm mới nằm xa cụm: kiểm tra bối cảnh trước khi loại bỏ.', 'Kỳ trước: App 40 triệu. Kỳ sau: App 60% × 50 = 30 triệu.', 'Mốc 80 làm cột 100 dài gấp đôi cột 90. Mức tăng thực tế chỉ khoảng 11,1%.']
  const sorted = values.map((value, i) => ({ value, label: labels[i], i })).sort((a, b) => lesson === 1 && alternate ? b.value - a.value : a.i - b.i)
  const series = [40, 55, 50, alternate ? 110 : 65, 70, 80]
  const data = [1,1,1,2,2,2,2,3,3,3,3,3,4,4,4,4,5,5,5,6,6,7,7,8]
  const bins = Array.from({ length: alternate ? 8 : 4 }, (_, i) => data.filter(v => Math.ceil(v / (alternate ? 1 : 2)) === i + 1).length)
  return <figure className="stat-visual viz-visual"><figcaption><strong>{names[lesson]}</strong><span>Dữ liệu minh họa</span></figcaption>
    <div className="viz-controls"><button aria-pressed={alternate} onClick={async () => { if (await requireAccess('view-result')) setAlternate(!alternate) }}>{alternate ? 'Về cách nhìn ban đầu' : actions[lesson]}</button><button onClick={async () => { if (await requireAccess('view-result')) setReplay(replay + 1) }}>Phát lại chuyển động</button></div>
    <svg key={replay} className="stat-chart viz-chart" viewBox="0 0 680 330" role="img" aria-labelledby={titleId}><title id={titleId}>{names[lesson]}. {alternate ? observations[lesson] : 'Cách nhìn ban đầu.'}</title>
      {lesson !== 5 && <g className="stat-axis"><line x1="65" x2="640" y1="265" y2="265"/><line x1="65" x2="65" y1="45" y2="265"/>{[0,1,2,3,4].map(i => <g key={i}><line x1="65" x2="640" y1={265-i*50} y2={265-i*50} opacity=".2"/><text x="54" y={270-i*50} textAnchor="end">{lesson === 3 ? i*3 : lesson === 6 && alternate ? 80+i*5 : i*25}</text></g>)}</g>}
      {(lesson === 0 || lesson === 1) && <>{sorted.map((item, rank) => <g key={item.i} className="viz-moving" style={{ transform: `translateX(${rank*135}px)` }}><rect className="viz-bar" x="90" y={265-item.value*2} width="80" height={item.value*2} fill={colors[item.i%3]} opacity={lesson===0&&alternate?.2:1}/><text x="130" y={255-item.value*2} textAnchor="middle">{item.value}</text><text x="130" y="290" textAnchor="middle">{item.label}</text></g>)}{lesson===0&&alternate&&<path className="stat-curve viz-draw" d={values.map((v,i)=>`${i?'L':'M'}${130+i*135},${265-v*2}`).join(' ')}/>}</>}
      {lesson === 2 && <><path className="stat-curve viz-draw" d={series.map((v,i)=>`${i?'L':'M'}${90+i*100},${265-v*1.8}`).join(' ')}/>{series.map((v,i)=><g key={i}><circle className="viz-moving stat-fill" cx={90+i*100} cy={265-v*1.8} r="6"/><text x={90+i*100} y={250-v*1.8} textAnchor="middle">{v}</text><text x={90+i*100} y="290" textAnchor="middle">Th{i+1}</text></g>)}</>}
      {lesson === 3 && bins.map((count,i)=><g key={`${bins.length}-${i}`}><rect className="viz-bar stat-fill" x={70+i*560/bins.length} y={265-count*50/3} width={560/bins.length-2} height={count*50/3}/><text x={70+(i+.5)*560/bins.length} y={255-count*50/3} textAnchor="middle">{count}</text><text x={70+(i+.5)*560/bins.length} y="290" textAnchor="middle">{i*(alternate?1:2)}-{(i+1)*(alternate?1:2)}</text></g>)}
      {lesson === 4 && <>{[20,30,24,42,45,60,52,74,68,86].map((v,i)=><circle className="viz-dot stat-fill" key={i} cx={90+i*50} cy={265-v*2} r="7" style={{animationDelay:`${i*60}ms`}}/>)}{alternate&&<circle className="viz-dot stat-warn-fill" cx="590" cy="225" r="9"/>}<text x="350" y="315" textAnchor="middle">Chi quảng cáo (triệu đồng) →</text><text x="75" y="25">Doanh thu (triệu đồng)</text></>}
      {lesson === 5 && <>{[40,60].map((app,i)=><g key={i}><text x="65" y={65+i*135}>Kỳ {i+1} · Tổng {i===1&&alternate?50:100} triệu</text><rect x="65" y={85+i*135} width={(100-app)*5.5} height="48" fill={colors[0]} className="viz-bar"/><rect x={65+(100-app)*5.5} y={85+i*135} width={app*5.5} height="48" fill={colors[1]} className="viz-bar"/><text className="stat-inverse" x="90" y={115+i*135}>Web {100-app}%</text><text className="stat-inverse" x="500" y={115+i*135}>App {app}%</text></g>)}</>}
      {lesson === 6 && [90,100].map((v,i)=>{const h=alternate?(v-80)*10:v*2;return <g key={v}><rect className="viz-bar" x={180+i*220} y={265-h} width="100" height={h} fill={colors[i]}/><text x={230+i*220} y={255-h} textAnchor="middle">{v}</text><text x={230+i*220} y="290" textAnchor="middle">Kỳ {i+1}</text></g>})}
    </svg><p aria-live="polite">{alternate ? observations[lesson] : 'Bấm nút phía trên để đổi cách nhìn và so sánh. Quan sát cả nhãn, đơn vị và trục.'}</p>
    <details className="sheets-data-details"><summary>Xem dữ liệu dùng trong hình</summary><p>{lesson===3?`Ngày giao hàng: ${data.join(', ')}`:lesson===2?`Doanh thu tháng 1-6: ${series.join(', ')} triệu`:lesson===4?'(Chi quảng cáo; doanh thu): '+[20,30,24,42,45,60,52,74,68,86].map((v,i)=>`(${(90+i*50-65)/2}; ${v})`).join(', ')+(alternate?'; điểm thêm (262,5; 20)':''):lesson===5?`Kỳ 1: Web 60, App 40 triệu. Kỳ 2: Web ${alternate?20:40}, App ${alternate?30:60} triệu.`:lesson===6?'Kỳ 1: 90. Kỳ 2: 100.':labels.map((label,i)=>`${label}: ${values[i]} triệu`).join('; ')}</p></details>
  </figure>
}
