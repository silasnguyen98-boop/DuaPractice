import {useEffect,useState} from 'react'
import {Star,MessageSquareText,CheckCheck,ArrowUpRight,RefreshCw,ChartNoAxesColumn,Inbox,CheckCircle2} from 'lucide-react'
import './AdminLessonFeedback.css'
type Feedback={id:string;course:string;lesson:string;courseTitle:string;lessonTitle:string;userName:string;stars:number;comment:string;tags:string[];status:'new'|'resolved';updatedAt:number}
type LessonSummary={course:string;lesson:string;courseTitle:string;lessonTitle:string;count:number;average:number;lowCount:number;confusingCount:number;ratingsOnly:number;ratingsOnlyAverage:number|null}
type Summary={total:number;average:number|null;ratingsOnly:number;ratingsOnlyAverage:number|null;pending:number;lowCount:number;distribution:{stars:number;count:number}[]}
type Feed={items:Feedback[];total:number;average:number|null;pageSize:number;summary?:Summary;lessonSummaries?:LessonSummary[];lessonTotal?:number;courses:{id:string;title:string}[]}
const score=(value:number|null|undefined)=>value==null?'—':value.toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1})
const date=(value:number)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
export default function AdminLessonFeedback(){
 const [view,setView]=useState<'feedback'|'summary'>('feedback'),[status,setStatus]=useState('new'),[low,setLow]=useState(false),[course,setCourse]=useState(''),[from,setFrom]=useState(''),[page,setPage]=useState(1),[version,setVersion]=useState(0)
 const [courseOptions,setCourseOptions]=useState<Feed['courses']>([])
 const [data,setData]=useState<Feed|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false)
 function refresh(){setLoading(true);setError('');setData(null)}
 useEffect(()=>{
  const controller=new AbortController()
  void fetch(`/api/admin/lesson-feedback?${new URLSearchParams({view,status,course,from,low:String(low),page:String(page)})}`,{signal:controller.signal,cache:'no-store'}).then(async response=>{const value=await response.json();if(!response.ok)throw Error(value.error??'Chưa tải được phản hồi.');if(!controller.signal.aborted){setData(value);setCourseOptions(value.courses??[])}}).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Chưa tải được phản hồi.')}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
  return()=>controller.abort()
 },[view,status,low,course,from,page,version])
 async function review(item:Feedback){
  setBusy(true);setError('')
  try{const response=await fetch('/api/admin/lesson-feedback',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item.id,status:item.status==='new'?'resolved':'new'})});const value=await response.json();if(!response.ok)throw Error(value.error??'Chưa lưu được trạng thái.');refresh();setVersion(v=>v+1)}catch(reason){setError(reason instanceof Error?reason.message:'Chưa lưu được trạng thái.')}finally{setBusy(false)}
 }
 const summary=data?.summary,total=view==='summary'?(data?.lessonTotal??0):(data?.total??0)
 function changeView(next:'feedback'|'summary'){if(view===next)return;refresh();setView(next);setPage(1)}
 return <section className="feedback-dashboard" aria-label="Quản lý phản hồi bài học">
  <header className="feedback-dashboard-header"><div><span className="feedback-eyebrow">CHẤT LƯỢNG BÀI HỌC</span><h2>Lắng nghe người học</h2><p>Góp ý cần xem ở một nơi. Những lượt chỉ chấm sao được tổng hợp, không gửi thông báo riêng.</p></div><button className="feedback-refresh" type="button" disabled={loading} onClick={()=>{refresh();setVersion(v=>v+1)}}><RefreshCw size={16}/>Tải lại</button></header>
  <div className="feedback-metrics" aria-label="Tổng quan đánh giá">
   <article><span><MessageSquareText size={16}/>Tổng lượt đánh giá</span><strong>{summary?.total??'—'}</strong><small>Tất cả đánh giá trong lớp đã chọn</small></article>
   <article><span><Star size={16}/>Điểm dễ hiểu</span><strong>{score(summary?.average)}<em>/5</em></strong><small>Tính trên toàn bộ lượt đánh giá</small></article>
   <article className="feedback-metric-pending"><span><Inbox size={16}/>Góp ý chờ xử lý</span><strong>{summary?.pending??'—'}</strong><small>Có nội dung, lý do hoặc điểm thấp</small></article>
   <article><span><ChartNoAxesColumn size={16}/>Chỉ chấm sao</span><strong>{summary?.ratingsOnly??'—'}</strong><small>Trung bình {score(summary?.ratingsOnlyAverage)}/5 · không thông báo riêng</small></article>
  </div>
  <div className="feedback-dashboard-body">
   <div className="feedback-toolbar"><div className="feedback-view-switch" role="group" aria-label="Chế độ xem phản hồi"><button type="button" aria-pressed={view==='feedback'} onClick={()=>changeView('feedback')}><MessageSquareText size={15}/>Góp ý cần xem</button><button type="button" aria-pressed={view==='summary'} onClick={()=>changeView('summary')}><ChartNoAxesColumn size={15}/>Điểm theo bài học</button></div><label className="feedback-course-filter">Lớp học<select value={course} onChange={e=>{refresh();setCourse(e.target.value);setPage(1)}}><option value="">Tất cả lớp tự học</option>{courseOptions.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label></div>
   <label className="feedback-date-filter">Từ ngày gửi <input type="date" value={from} onChange={event=>{refresh();setFrom(event.target.value);setPage(1)}}/></label>
   {view==='feedback'?<div className="feedback-queue-filters"><label>Trạng thái<select value={status} onChange={e=>{refresh();setStatus(e.target.value);setPage(1)}}><option value="new">Chưa xử lý</option><option value="resolved">Đã xử lý</option><option value="">Tất cả trạng thái</option></select></label><label className="feedback-low-toggle"><input type="checkbox" checked={low} onChange={e=>{refresh();setLow(e.target.checked);setPage(1)}}/>Đánh giá thấp (1-3 sao)</label><span>{data?.total??0} góp ý theo bộ lọc</span></div>:<div className="feedback-distribution" aria-label="Phân bố số sao">{[5,4,3,2,1].map(stars=>{const count=summary?.distribution.find(row=>row.stars===stars)?.count??0;return <div key={stars}><span>{stars}<Star size={12}/></span><progress aria-label={`${stars} sao: ${count} lượt`} value={count} max={Math.max(1,summary?.total??0)}/><strong>{count}</strong></div>})}</div>}
   {error&&<p className="feedback-dashboard-error" role="alert">{error}</p>}
   {loading?<div className="feedback-dashboard-empty" role="status">Đang tải phản hồi…</div>:data&&<>
    {view==='feedback'?<div className="feedback-review-list">{data.items.length?data.items.map(item=><article className={`feedback-review-card${item.tags.includes('Lỗi kỹ thuật')?' is-technical':''}`} key={item.id}>
     <header><div><span className="feedback-course-name">{item.courseTitle}</span><a className="feedback-lesson-link" href={`/${item.course}?lesson=${encodeURIComponent(item.lesson)}`}>{item.lessonTitle}<ArrowUpRight size={15}/></a></div><div className="feedback-review-badges"><span className={`feedback-rating${item.stars<=3?' is-low':''}`}><Star size={13} fill="currentColor"/>{item.stars}/5</span><span className={`feedback-status is-${item.status}`}>{item.status==='new'?'Chưa xử lý':'Đã xử lý'}</span></div></header>
     {item.tags.length>0&&<div className="feedback-issue-tags">{item.tags.map(tag=><span className={tag==='Lỗi kỹ thuật'?'is-technical':''} key={tag}>{tag}</span>)}</div>}
     <p className={`feedback-comment${item.comment?'':' is-empty'}`}>{item.comment||'Đánh giá thấp hoặc lý do đã chọn; người học chưa viết thêm góp ý.'}</p>
     <footer><div className="feedback-author"><span aria-hidden="true">{item.userName.trim().slice(0,1).toUpperCase()}</span><div><strong>{item.userName}</strong><time dateTime={new Date(item.updatedAt).toISOString()}>{date(item.updatedAt)}</time></div></div><button type="button" disabled={busy} onClick={()=>void review(item)}>{item.status==='new'?<><CheckCheck size={15}/>Đánh dấu đã xử lý</>:'Mở lại'}</button></footer>
    </article>):<div className="feedback-dashboard-empty"><CheckCircle2 size={32}/><h3>Không có góp ý cần xử lý trong bộ lọc này</h3><p>Các lượt chỉ chấm 4-5 sao vẫn được tính trong thống kê.</p></div>}</div>:<div className="feedback-summary-scroll"><table className="feedback-summary-table"><thead><tr><th>Bài học</th><th>Lượt đánh giá</th><th>Điểm TB</th><th>1–3 sao</th><th>Diễn đạt khó hiểu</th><th>Chỉ chấm sao</th></tr></thead><tbody>{data.lessonSummaries?.map(item=><tr key={`${item.course}:${item.lesson}`}><td><small>{item.courseTitle}</small><a href={`/${item.course}?lesson=${encodeURIComponent(item.lesson)}`}>{item.lessonTitle}</a></td><td>{item.count}</td><td><span className={`feedback-rating${item.average<=3?' is-low':''}`}><Star size={13} fill="currentColor"/>{score(item.average)}/5</span></td><td>{item.lowCount}<small>{(item.lowCount/item.count).toLocaleString('vi-VN',{style:'percent',maximumFractionDigits:1})}</small></td><td>{item.confusingCount}</td><td><strong>{item.ratingsOnly} lượt</strong><small>TB {score(item.ratingsOnlyAverage)}/5</small></td></tr>)}</tbody></table>{!data.lessonSummaries?.length&&<div className="feedback-dashboard-empty"><ChartNoAxesColumn size={28}/><h3>Chưa có đánh giá cho lớp đã chọn</h3></div>}</div>}
    {total>data.pageSize&&<div className="feedback-pagination"><button disabled={page<=1||busy} onClick={()=>{refresh();setPage(p=>p-1)}}>Trang trước</button><span>Trang {page}/{Math.max(1,Math.ceil(total/data.pageSize))}</span><button disabled={page*data.pageSize>=total||busy} onClick={()=>{refresh();setPage(p=>p+1)}}>Trang sau</button></div>}
   </>}
  </div>
 </section>
}
