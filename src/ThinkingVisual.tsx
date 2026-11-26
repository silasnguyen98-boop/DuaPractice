import { useState } from 'react'
import { thinkingCharts, type ThinkingChart } from './thinkingCharts'
import { thinkingLessonDetails } from './thinkingLessonDetails'
import './ThinkingVisual.css'
const format = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 })
const colors = ['#2f7d4b', '#76a85b']
function NumericChart({ chart, cropped, domainMax }: { chart: ThinkingChart; cropped: boolean; domainMax: number }) {
  const max = domainMax
  const min = cropped ? 150 : 0
  const limit = max * 1.12
  const y = (v: number) => 224 - (v - min) / (limit - min) * 174
  if (chart.kind === 'line') return <div className="thinking-plot-scroll"><svg className="thinking-plot" viewBox="0 0 640 280" role="img" aria-label={`${chart.title}. ${chart.series.map(s=>s.name+': '+s.values.map(format).join(', ')).join('. ')}. Đơn vị ${chart.unit}`}>
    {[0, .25, .5, .75, 1].map(t => <g key={t}><line x1="52" x2="594" y1={y(max*t)} y2={y(max*t)} className="thinking-gridline"/><text x="44" y={y(max*t)+4} textAnchor="end">{format(max*t)}</text></g>)}
    {chart.labels.map((label,i)=><text key={label} x={76+i*490/(chart.labels.length-1)} y="258" textAnchor="middle">{label}</text>)}
    {chart.series.map((s,j)=><g key={s.name}><polyline fill="none" stroke={colors[j]} strokeWidth="3" points={s.values.map((v,i)=>`${76+i*490/(s.values.length-1)},${y(v)}`).join(' ')}/>{s.values.map((v,i)=><g key={i}><circle cx={76+i*490/(s.values.length-1)} cy={y(v)} r="5" fill={colors[j]}/><text x={76+i*490/(s.values.length-1)} y={y(v)+(j?20:-12)} textAnchor="middle" fill={colors[j]}>{format(v)}</text></g>)}</g>)}
  </svg></div>
  return <div className="thinking-bar-chart"><p className="thinking-chart-unit">Đơn vị: {chart.unit} · Mốc bắt đầu: {min}</p>{chart.labels.map((label,i)=><div className="thinking-bar-group" key={label}><h3>{label}</h3>{chart.series.map((s,j)=><div className="thinking-bar-line" key={s.name}><span>{s.name}</span><div className="thinking-bar-track"><div style={{width:`${(s.values[i]-min)/(max-min)*100}%`,background:colors[j]}}/></div><strong>{format(s.values[i])}</strong></div>)}</div>)}</div>
}
function Cohort({ retentionOnly }: { retentionOnly: boolean }) {
  return <div className="thinking-cohort"><table><caption>So cùng số tháng kể từ đơn đầu và cùng hành vi quay lại</caption><thead><tr><th scope="col">Cohort</th><th scope="col">Month 0</th><th scope="col">Month 1</th><th scope="col">Month 2</th></tr></thead><tbody><tr><th scope="row">R1 · 100 người</th><td>100%</td><td className="thinking-heat-mid">40%</td><td className="thinking-heat-low">30%</td></tr>{!retentionOnly&&<tr><th scope="row">R2 · 200 người</th><td>100%</td><td className="thinking-heat-high">50%</td><td className="thinking-pending">Pending</td></tr>}</tbody></table></div>
}
function ExperimentInterval() {
  return <><div className="thinking-plot-scroll"><svg viewBox="0 0 640 200" className="thinking-plot" role="img" aria-label="Chênh lệch B trừ A là 2 percentage points. Confidence Interval xấp xỉ 95% từ âm 0,74 đến dương 4,74 percentage points, bao gồm 0."><line x1="70" x2="580" y1="142" y2="142" stroke="#b5c3bd"/>{[-1,0,1,2,3,4,5].map(n=><g key={n}><text x={70+(n+1)*85} y="168" textAnchor="middle">{n}</text>{n===0&&<line x1="155" x2="155" y1="30" y2="142" stroke="#9baba2" strokeDasharray="4 4"/>}</g>)}<line x1={70+.26*85} x2={70+5.74*85} y1="83" y2="83" stroke={colors[0]} strokeWidth="4"/><circle cx="325" cy="83" r="7" fill={colors[0]}/><text x="325" y="53" textAnchor="middle">Observed uplift: +2 percentage points</text><text x="325" y="113" textAnchor="middle">95% Confidence Interval: −0,74 đến +4,74</text></svg></div><p>Khoảng ước tính vẫn chứa 0, nên chưa đủ cơ sở để nói B tốt hơn. Phần giải thích bên dưới cho biết cách tính và những giả định đang dùng.</p></>
}
function RatioDiagram({ lessonId }: { lessonId: string }) {
 const content: Record<string, [string,string,string,string]> = {
 'data-driven-07':['500.000 đồng doanh thu thuần','2 đơn hợp lệ','250.000 đồng / đơn','Đơn hủy không thuộc mẫu số; mỗi mã đơn chỉ đếm một lần.'],
 'growth-05':['32 người thanh toán đơn đầu trong nhóm đủ 7 ngày','80 đăng ký đã đủ 7 ngày','40% Activation Rate','20 người chưa đủ 7 ngày được báo riêng, chưa đưa vào mẫu số.'],
 'growth-06':['25 triệu chi quảng cáo và nội dung','100 khách mới','250.000 đồng / khách mới','Nếu chỉ tính 20 triệu quảng cáo, CAC theo chi quảng cáo là 200.000 đồng.'],
 'growth-13':['80 người mua duy nhất','1.000 người xem duy nhất','8% Buyer Conversion Rate','Để tính tỷ lệ người mua, dùng 80 người, không dùng 120 đơn.'],
 'growth-17':['20 khách đầu kỳ rời đi','200 khách đầu kỳ','10% Customer Churn Rate','Chỉ chia cho 200 khách có từ đầu kỳ, không cộng thêm 50 khách mới.'],
 }
 const [top,bottom,result,note]=content[lessonId]
 return <><div className="thinking-ratio"><div><span>{top}</span><span>{bottom}</span></div><b>=</b><strong>{result}</strong></div><p>{note}</p></>
}
function Diagram({ lessonId }: { lessonId: string }) {
 if(lessonId==='data-driven-10')return <div className="thinking-grain"><div><small>Bảng đơn · 2 dòng</small><p>O01</p><p>O02</p></div><span aria-hidden="true">→</span><div><small>Chi tiết đơn · 3 dòng</small><p>O01 · Áo · 100.000</p><p>O01 · Quần · 200.000</p><p>O02 · Mũ · 150.000</p></div><p>Đếm dòng: 3 · Đếm mã đơn duy nhất: 2 · Tổng thành tiền: 450.000 đồng</p></div>
 if(lessonId==='growth-11')return <div className="thinking-nested"><div><b>100 người dùng</b><div><b>150 phiên truy cập</b><div><b>450 lượt xem trang</b><span>Một người có nhiều phiên; một phiên có nhiều lượt xem.</span></div></div></div><p>60 người mới đã nằm trong tổng 100 người dùng, không cộng thêm.</p></div>
 if(lessonId==='data-driven-13'||lessonId==='data-driven-09')return <div className="thinking-pair">{(lessonId==='data-driven-13'?[['Tổng doanh thu','300 → 240 triệu','Giảm 20%','Số ngày: 30 → 20'],['Bình quân/ngày','10 → 12 triệu','Tăng 20%','240 / 20 = 12']]:[['Thời gian giao','3 → 2 ngày','Nhanh hơn 1 ngày','Chỉ số kết quả'],['Đơn giao sai','10 → 40 đơn','Tăng thêm 30 đơn','Chỉ số bảo vệ']]).map(([label,value,result,note])=><div key={label}><small>{label}</small><strong>{value}</strong><b>{result}</b><p>{note}</p></div>)}</div>
 if(lessonId==='data-driven-06')return <div className="thinking-hypotheses"><div>{['Lỗi thanh toán?','Hết hàng?','Nguồn truy cập đổi?'].map(label=><span key={label}>{label}</span>)}</div><b aria-hidden="true">↓</b><strong>Đơn hàng giảm</strong><p>Ba giả thuyết cạnh tranh cho cùng một quan sát. Mỗi giả thuyết cần dấu hiệu và phép kiểm tra riêng.</p></div>
 if(lessonId==='growth-19')return <div className="thinking-form-example"><div><small>Minh họa biểu mẫu đăng ký</small><div className="thinking-field">Tên hiển thị<span>Nguyễn An</span></div><div className="thinking-field">Số điện thoại<span className="thinking-field-error">090 123 4567</span></div><p>Định dạng chưa được chấp nhận</p><span className="thinking-example-button">Hoàn tất đăng ký</span></div><p>120 người nhận lỗi điện thoại. Một số vẫn có thể sửa và hoàn tất; nhóm lỗi không phải bước bắt buộc của funnel.</p></div>
 const detail=thinkingLessonDetails[lessonId]
 // For conceptual lessons, show the actual business artifact being discussed, rather than generic icons.
 const headings:Record<string,string>={'data-driven-05':'Từ câu hỏi đến cột dữ liệu','data-driven-18':'Chọn việc làm theo phần chưa biết','growth-02':'Phân công theo kết quả cần làm','growth-07':'Một hành trình qua nhiều điểm chạm','growth-09':'Bản đồ đo lường AARRR'}
 return <div className="thinking-evidence-map"><h3>{headings[lessonId]??detail.explanation.title}</h3>{detail.table.rows.map((row,i)=><div className="thinking-evidence-row" key={i}><span>{String(i+1).padStart(2,'0')}</span><strong>{row[0]}</strong><p>{row.slice(1).join(' · ')}</p></div>)}<p className="thinking-map-note">{detail.pitfall}</p></div>
}
export default function ThinkingVisual({ lessonId }: { lessonId: string }) {
 const [cropped,setCropped]=useState(false)
 const [showComparison,setShowComparison]=useState(true)
 const chart=thinkingCharts[lessonId]
 const selected=chart&&{...chart,series:showComparison?chart.series:chart.series.slice(0,1)}
 const retention=['growth-16','growth-18'].includes(lessonId)
 const ratio=['data-driven-07','growth-05','growth-06','growth-13','growth-17'].includes(lessonId)
 const title=lessonId==='growth-20'?'Tại sao 12% chưa chắc đã tốt hơn 10%?':retention?'Đọc tỷ lệ quay lại của từng nhóm người dùng':chart?.title??'Minh họa cách đọc dữ liệu'
 return <figure aria-label={title} className={`thinking-figure ${lessonId.startsWith('growth')?'thinking-growth':''}`}>
 <figcaption><h3>{title}</h3></figcaption>
 {lessonId==='growth-20'?<ExperimentInterval/>:retention?<><Cohort retentionOnly={lessonId==='growth-16'}/><p>Ô chưa đủ thời gian không phải 0%. Mỗi cột đếm người quay lại trong khoảng 30 ngày đó, rồi chia cho số người ban đầu.</p></>:ratio?<RatioDiagram lessonId={lessonId}/>:selected?<>
 {selected.kind==='funnel'?<div className="thinking-true-funnel">{selected.labels.map((label,i)=><div key={label}><div className="thinking-funnel-heading"><span>{label}</span><strong>{format(selected.series[0].values[i])} {selected.unit}</strong></div><div className="thinking-funnel-track"><div style={{width:`${selected.series[0].values[i]/selected.series[0].values[0]*100}%`}}/></div>{i>0&&<small>{format(selected.series[0].values[i]/selected.series[0].values[i-1]*100)}% từ bước trước</small>}</div>)}</div>:<><NumericChart chart={selected} cropped={cropped} domainMax={Math.max(...chart.series.flatMap(s=>s.values))}/>{selected.kind==='line'&&<div className="thinking-legend">{selected.series.map((s,i)=><span key={s.name}><i style={{background:colors[i]}}/>{s.name}</span>)}<span>Đơn vị: {selected.unit}</span></div>}</>}
 {lessonId==='data-driven-11'&&<div className="thinking-chart-controls"><button aria-pressed={cropped} onClick={()=>setCropped(!cropped)}>{cropped?'Đưa trục về 0':'Thử cắt trục tại 150 triệu'}</button><p>{cropped?'Phần hình nhìn thấy giảm 80%, nhưng doanh thu thực chỉ giảm 20%.':'Hai cột được so trên mốc 0. Chênh lệch thực: −40 triệu, tức −20%.'}</p></div>}
 {chart.series.length>1&&<div className="thinking-chart-controls"><button aria-pressed={showComparison} onClick={()=>setShowComparison(!showComparison)}>{showComparison?'Ẩn':'Hiện'} {chart.series[1].name}</button></div>}
 <p>{chart.note}</p></>:<Diagram lessonId={lessonId}/>}
 <p className="thinking-figure-source">Minh họa biên soạn cho bài học. Các số liệu là giả lập; không phải kết quả doanh nghiệp thực tế.</p>
 </figure>
}
