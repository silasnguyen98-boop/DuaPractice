import {useEffect,useRef,useState} from 'react'
import {Check,ChevronRight,FileText,Mail,Phone,Search,Users,X} from 'lucide-react'
import {useAuth} from './authState'
import LoadingScreen from './LoadingScreen'
import './AdminRegistrations.css'
const statuses=[['new','Mới'],['responded','Đã phản hồi'],['contacted','Đã liên hệ'],['paid','Đã đóng tiền'],['gifted','Đã tặng'],['onboarded','Đã onboard'],['cancelled','Hủy']] as const
const accessLabels={pending:'Chờ duyệt',approved:'Được học',rejected:'Đã từ chối'}
type Registration={userId:string;course:string;courseTitle:string;name:string;email:string;phone:string|null;availability:string|null;enrolledAt:number;accessStatus:keyof typeof accessLabels;referral:string|null;status:string;note:string;paidVnd:number|null;version:number;kind:string}
type Data={items:Registration[];total:number;pageSize:number;summary:{total:number;online:number};courses:{id:string;title:string}[]}
function day(value:number){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(value)}
const money=(value:number)=>new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND',maximumFractionDigits:0}).format(value)
export default function AdminRegistrations({reload,onChanged}:{reload:number;onChanged:()=>void}){
 const {refresh}=useAuth()
 const [course,setCourse]=useState(()=>new URLSearchParams(location.search).get('course')||'')
 const [status,setStatus]=useState(''),[period,setPeriod]=useState('all'),[category,setCategory]=useState('all'),[from,setFrom]=useState(''),[to,setTo]=useState('')
 const [query,setQuery]=useState(''),[search,setSearch]=useState(''),[page,setPage]=useState(1),[retry,setRetry]=useState(0)
 const [data,setData]=useState<Data|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState(''),[saving,setSaving]=useState(false)
 const [editing,setEditing]=useState<Registration|null>(null),[draftNote,setDraftNote]=useState(''),[draftStatus,setDraftStatus]=useState('new'),[draftPaid,setDraftPaid]=useState(''),[saveError,setSaveError]=useState('')
 const dialog=useRef<HTMLDialogElement>(null),lock=useRef(false)
 useEffect(()=>{
  const controller=new AbortController()
  void(async()=>{
   setLoading(true);setError('')
   try{
    const params=new URLSearchParams({page:String(page),course,status,category,search})
    const today=day(Date.now())
    if(period==='today'){params.set('from',today);params.set('to',today)}
    if(period==='week'){const now=new Date(today+'T12:00:00+07:00');const offset=(now.getUTCDay()+6)%7;params.set('from',day(now.getTime()-offset*86400000));params.set('to',today)}
    if(period==='custom'){if(from)params.set('from',from);if(to)params.set('to',to)}
    const response=await fetch('/api/admin/registrations?'+params,{signal:controller.signal,credentials:'same-origin',cache:'no-store'})
    if(response.status===401||response.status===403){void refresh();throw new Error('Phiên đăng nhập hoặc quyền quản trị đã thay đổi.')}
    const result=await response.json();if(!response.ok)throw new Error(result.error||'Chưa tải được đăng ký.')
    if(!controller.signal.aborted){if(page>1&&result.items.length===0)setPage(Math.max(1,Math.ceil(result.total/result.pageSize)));else setData(result)}
   }catch(failure){if(!controller.signal.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được đăng ký.')}
   finally{if(!controller.signal.aborted)setLoading(false)}
  })()
  return()=>controller.abort()
 },[course,status,category,search,page,period,from,to,reload,retry,refresh])
 function open(item:Registration){setEditing(item);setDraftNote(item.note);setDraftStatus(item.status);setDraftPaid(item.paidVnd===null?'':String(item.paidVnd));setSaveError('');dialog.current?.showModal()}
 async function save(item:Registration,nextStatus:string,note=item.note,paidVnd=item.paidVnd,close=false){
  if(lock.current)return;lock.current=true;setSaving(true);setSaveError('');setError('');setNotice('')
  try{
   const response=await fetch('/api/admin/registrations',{method:'PATCH',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:item.userId,course:item.course,version:item.version,status:nextStatus,note,paidVnd})})
   if(response.status===401||response.status===403)void refresh()
   const result=await response.json();if(!response.ok)throw new Error(result.error||'Chưa lưu được thay đổi.')
   if(close){dialog.current?.close();setEditing(null)}
   setNotice('Đã cập nhật đăng ký của '+item.name+'.');setRetry(value=>value+1);onChanged()
  }catch(failure){const message=failure instanceof Error?failure.message:'Chưa lưu được thay đổi.';if(close)setSaveError(message);else setError(message)}
  finally{lock.current=false;setSaving(false)}
 }
 const resetPage=()=>{setPage(1);setNotice('')}
 return <section className="admin-registrations" aria-label="Danh sách đăng ký">
  <div className="registration-filters">
   <div className="registration-filter-grid">
    <fieldset className="registration-period"><legend>Thời gian đăng ký</legend><div>{[['all','Tất cả'],['today','Hôm nay'],['week','Tuần này'],['custom','Tùy chọn']].map(([value,label])=><button key={value} disabled={saving} aria-pressed={period===value} onClick={()=>{setPeriod(value);resetPage()}}>{label}</button>)}</div></fieldset>
    <label>Khóa học<select aria-label="Lọc khóa học" value={course} disabled={saving} onChange={event=>{setCourse(event.target.value);resetPage()}}><option value="">Tất cả khóa học</option>{data?.courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
    <label>Trạng thái xử lý<select aria-label="Lọc trạng thái xử lý" disabled={saving} value={status} onChange={event=>{setStatus(event.target.value);resetPage()}}><option value="">Tất cả trạng thái</option>{statuses.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   </div>
   {period==='custom'&&<div className="registration-custom-dates"><label>Từ ngày<input type="date" value={from} max={to||undefined} onChange={e=>{setFrom(e.target.value);resetPage()}}/></label><label>Đến ngày<input type="date" value={to} min={from||undefined} onChange={e=>{setTo(e.target.value);resetPage()}}/></label><small>Theo giờ Việt Nam</small></div>}
   <div className="registration-filter-bottom"><div className="registration-categories" aria-label="Loại đăng ký">{[['all','Tất cả',data?.summary.total],['online','Online có phí',data?.summary.online]].map(([value,label,count])=><button key={value} disabled={saving} aria-pressed={category===value} onClick={()=>{setCategory(String(value));resetPage()}}>{label}<span>{loading?'…':count??0}</span></button>)}</div>
   <form className="registration-search" onSubmit={e=>{e.preventDefault();setSearch(query.trim());resetPage()}}><Search size={17}/><input aria-label="Tìm đăng ký" placeholder="Tên, email hoặc số điện thoại…" value={query} disabled={saving} onChange={e=>setQuery(e.target.value)}/><button disabled={saving} type="submit">Tìm</button></form></div>
  </div>
  {notice&&<p className="registration-notice" role="status"><Check size={16}/>{notice}</p>}
  {error&&<div className="registration-error" role="alert">{error}<button onClick={()=>setRetry(v=>v+1)}>Tải lại</button></div>}
  <div className="registration-results" aria-busy={loading}>{loading?<LoadingScreen compact message="Đang tải đăng ký…"/>:!error&&data&&<>
   {data.items.length?<div className="registration-table-scroll"><table className="registration-table"><thead><tr>{['Học viên','Khóa học','Mã REF','Ngày đăng ký','Đã thanh toán','Trạng thái xử lý','Ghi chú'].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{data.items.map(item=><tr key={item.userId+':'+item.course}>
    <td data-label="Học viên"><strong className="registration-name">{item.name}</strong><a className="registration-contact" href={'mailto:'+item.email}><Mail size={13}/>{item.email}</a>{item.phone&&<a className="registration-contact" href={'tel:'+item.phone}><Phone size={13}/>{item.phone}</a>}</td>
    <td data-label="Khóa học"><strong>{item.courseTitle}</strong><span className="registration-kind">{item.course.startsWith('classes/')?'Online':item.kind}</span><small className="registration-access">{accessLabels[item.accessStatus]}</small></td>
    <td data-label="Mã REF"><code className="registration-ref" title={item.referral||'Chưa có mã giới thiệu'}>{item.referral?(item.referral.length>8?item.referral.slice(0,8)+'…':item.referral):'-'}</code></td>
    <td data-label="Ngày đăng ký"><time dateTime={new Date(item.enrolledAt).toISOString()}>{new Date(item.enrolledAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}<small>{new Date(item.enrolledAt).toLocaleTimeString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit'})}</small></time></td>
    <td data-label="Đã thanh toán"><span className={item.paidVnd===null?'registration-unrecorded':'registration-amount'}>{item.paidVnd===null?'Chưa ghi nhận':money(item.paidVnd)}</span></td>
    <td data-label="Trạng thái xử lý"><select className={'registration-status status-'+item.status} aria-label={'Trạng thái của '+item.name+' - '+item.courseTitle} value={item.status} disabled={saving} onChange={e=>void save(item,e.target.value)}>{statuses.map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></td>
    <td data-label="Ghi chú"><button className="registration-note-button" onClick={()=>open(item)} disabled={saving} aria-label={'Xem chi tiết đăng ký của '+item.name+' - '+item.courseTitle}><span>{item.note||'Thêm ghi chú'}</span><FileText size={16}/></button></td>
   </tr>)}</tbody></table></div>:<div className="registration-empty"><Users size={30}/><h2>Chưa có đăng ký phù hợp</h2><p>Thử đổi khoảng thời gian, khóa học hoặc trạng thái.</p></div>}
   <footer className="registration-pagination"><span>{data.total.toLocaleString('vi-VN')} đăng ký · Trang {page}/{Math.max(1,Math.ceil(data.total/data.pageSize))}</span><div><button disabled={page===1||saving} onClick={()=>setPage(p=>p-1)}>Trang trước</button><button disabled={page*data.pageSize>=data.total||saving} onClick={()=>setPage(p=>p+1)}>Trang sau<ChevronRight size={14}/></button></div></footer>
  </>}</div>
  <dialog aria-labelledby="registration-dialog-title" className="registration-dialog" ref={dialog} onCancel={e=>{if(saving)e.preventDefault()}} onClose={()=>setEditing(null)}><header><div><p>Chi tiết đăng ký</p><h2 id="registration-dialog-title">{editing?.name}</h2></div><button aria-label="Đóng chi tiết đăng ký" disabled={saving} onClick={()=>dialog.current?.close()}><X size={20}/></button></header>{editing&&<form onSubmit={e=>{e.preventDefault();void save(editing,draftStatus,draftNote,draftPaid===''?null:Number(draftPaid),true)}}>
   <div className="registration-detail"><strong>{editing.courseTitle}</strong><span>{editing.email}{editing.phone?' · '+editing.phone:''}</span>{editing.referral&&<span>Mã giới thiệu: <code>{editing.referral}</code></span>}{editing.availability&&<p><b>Thông tin người học cung cấp:</b> {editing.availability}</p>}</div>
   <div className="registration-detail-fields"><label>Trạng thái xử lý<select aria-label="Trạng thái xử lý" value={draftStatus} disabled={saving} onChange={e=>setDraftStatus(e.target.value)}>{statuses.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label>Số tiền đã thanh toán (VNĐ)<input aria-label="Số tiền đã thanh toán (VNĐ)" type="number" min="0" max="1000000000" step="1" placeholder="Chưa ghi nhận" value={draftPaid} disabled={saving} onChange={e=>setDraftPaid(e.target.value)}/></label></div>
   <small className="registration-payment-help">Nhập số tiền thực tế đã nhận. Học phí niêm yết không được tính là đã thanh toán.</small>
   <label>Ghi chú nội bộ<textarea aria-label="Ghi chú nội bộ" rows={5} maxLength={4000} value={draftNote} disabled={saving} placeholder="Nhu cầu học, nội dung đã trao đổi và bước tiếp theo…" onChange={e=>setDraftNote(e.target.value)}/></label><small>Ghi chú chỉ dành cho admin · {draftNote.length}/4.000</small>
   <p className="registration-access-note">Quyền học: <strong>{accessLabels[editing.accessStatus]}</strong>. Đổi trạng thái xử lý không tự cấp hoặc thu hồi quyền học. <a href={'/admin?tab=enrollments&view=access&course='+encodeURIComponent(editing.course)}>Quản lý quyền học</a></p>
   {saveError&&<p role="alert" className="registration-error">{saveError}</p>}<footer><button type="button" disabled={saving} onClick={()=>dialog.current?.close()}>Đóng</button><button className="registration-save" type="submit" disabled={saving}>{saving?'Đang lưu…':'Lưu thay đổi'}</button></footer>
  </form>}</dialog>
 </section>
}
