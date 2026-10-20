import {useState} from 'react'
import {ArrowRight, Database, Search, Lightbulb, Target, CheckCircle2} from 'lucide-react'
import {da101Visuals} from './da101VisualContent'
import './Da101Visual.css'
const icons=[Database,Search,Lightbulb,Target]
export default function Da101Visual({lessonId}:{lessonId:string}) {
 const visual=da101Visuals[lessonId]
 const [active,setActive]=useState(0)
 if(!visual)return null
 return <figure className={`da101-concept da101-concept-${visual.layout}`} aria-label={visual.title}>
  <figcaption><span className="da101-visual-kicker">NHÌN ĐỂ HIỂU</span><h2>{visual.title}</h2><p>{visual.caption}</p></figcaption>
  <div className="da101-concept-steps" role="group" aria-label="Khám phá sơ đồ">{visual.steps.map((step,index)=>{const Icon=icons[index%icons.length];return <div className="da101-concept-step" key={`${step.title}-${index}`}><button aria-pressed={active===index} onClick={()=>setActive(index)}><span className="da101-step-icon"><Icon size={22}/></span><span className="da101-step-name">{step.title}</span><strong>{step.value}</strong></button>{index<visual.steps.length-1&&visual.layout!=='compare'&&<ArrowRight className="da101-step-arrow" size={18} aria-hidden="true"/>}</div>})}</div>
  <div className="da101-concept-detail" aria-live="polite" aria-atomic="true"><CheckCircle2 size={18} aria-hidden="true"/><p><strong>{visual.steps[active].title}: </strong>{visual.steps[active].detail}</p></div>
  {lessonId==='da101-03'&&active===0&&<div className="da101-engineer-example" aria-label="Ví dụ công việc kỹ sư dữ liệu"><strong>Ví dụ: để báo cáo có dữ liệu mới mỗi sáng</strong><ol><li><b>1. Lấy dữ liệu tự động</b><span>Đơn trên website + đơn từ phần mềm bán hàng</span></li><li><b>2. Đưa về bảng chung</b><span>Thống nhất ngày, đơn vị tiền; kiểm tra thiếu hoặc trùng đơn</span></li><li><b>3. Cập nhật đúng giờ</b><span>Đặt lịch chạy mỗi ngày, báo lỗi nếu dữ liệu chưa về đủ</span></li></ol><p>Người phân tích dùng bảng này để tìm doanh thu tăng hay giảm ở đâu.</p></div>}
 </figure>
}
