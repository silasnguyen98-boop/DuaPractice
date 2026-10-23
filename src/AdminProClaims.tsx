import {useEffect,useState} from 'react'
import {CheckCircle2,Gift} from 'lucide-react'
import LoadingScreen from './LoadingScreen'
import AccountTierBadge from './AccountTierBadge'
import {useAuth} from './authState'
import './ProClaim.css'
type Status='pending'|'approved'|'rejected'
type Entry={userId:string;name:string;email:string;role:string;disabled:number;className:string;status:Status;requestedAt:number;reviewedAt:number|null}
type Data={claims:Entry[];total:number;pageSize:number}
const labels={pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Đã từ chối'}
export default function AdminProClaims({reload,onChanged}:{reload:number;onChanged:()=>void}){
 const {refresh}=useAuth()
 const [data,setData]=useState<Data|null>(null),[status,setStatus]=useState<Status>('pending'),[page,setPage]=useState(1),[saving,setSaving]=useState<string|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState('')
 useEffect(()=>{
  const controller=new AbortController();setError('');setData(null)
  void fetch(`/api/admin/pro-claims?status=${status}&page=${page}`,{cache:'no-store',signal:controller.signal}).then(async response=>{
   if(response.status===401||response.status===403)void refresh()
   if(!response.ok)throw Error('Chưa tải được yêu cầu nhận Pro.')
   const result=await response.json();if(!controller.signal.aborted)setData(result)
  }).catch(e=>{if(!controller.signal.aborted)setError(e.message)})
  return()=>controller.abort()
 },[reload,status,page,refresh])
 async function review(entry:Entry,next:Status){
  if(saving)return
  setSaving(entry.userId);setError('');setNotice('')
  try{
   const response=await fetch(`/api/admin/pro-claims/${encodeURIComponent(entry.userId)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:next,requestedAt:entry.requestedAt})})
   const result=await response.json();if(response.status===401||response.status===403)void refresh()
   if(!response.ok)throw Error(result.error||'Chưa xử lý được yêu cầu.')
   setNotice(next==='approved'?`Đã duyệt Pro cho ${entry.email}.`:`Đã từ chối yêu cầu của ${entry.email}.`);onChanged()
  }catch(e){setError(e instanceof Error?e.message:'Chưa xử lý được yêu cầu.')}finally{setSaving(null)}
 }
 return <section className="admin-panel admin-pro-claims" aria-label="Yêu cầu nhận Pro"><header className="admin-panel-heading"><div><h2><Gift size={20}/>Yêu cầu nhận Pro 1 năm</h2><p>Kiểm tra email và lớp đã học trước khi duyệt. Duyệt thành công sẽ cấp Pro 12 tháng và gửi thông báo cho học viên.</p></div></header>
 <div className="pro-claim-filters" role="group" aria-label="Trạng thái yêu cầu">{(Object.keys(labels) as Status[]).map(s=><button key={s} type="button" aria-pressed={status===s} disabled={saving!==null} onClick={()=>{setStatus(s);setPage(1);setNotice('')}}>{labels[s]}</button>)}</div>
 {notice&&<p role="status" className="admin-notice">{notice}</p>}{error&&<p role="alert" className="auth-error">{error}</p>}
 {!data&&!error?<LoadingScreen compact message="Đang tải yêu cầu…"/>:data&&<>{data.claims.length?<div className="admin-users-scroll"><table className="admin-users-table"><thead><tr><th>Học viên</th><th>Lớp đã học</th><th>Ngày gửi</th><th>Thao tác</th></tr></thead><tbody>{data.claims.map(entry=><tr key={entry.userId}><td data-label="Học viên"><strong>{entry.name} <AccountTierBadge role={entry.role}/></strong><span>{entry.email}</span>{Boolean(entry.disabled)&&<small>Tài khoản đã khóa</small>}</td><td data-label="Lớp đã học">{entry.className}</td><td data-label="Ngày gửi">{new Date(entry.requestedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</td><td data-label="Thao tác">{entry.status==='pending'?<div className="admin-user-actions"><button className="pro-claim-approve" disabled={saving!==null||Boolean(entry.disabled)} onClick={()=>void review(entry,'approved')}><CheckCircle2 size={15}/>{saving===entry.userId?'Đang xử lý…':'Duyệt lên Pro'}</button><button disabled={saving!==null||Boolean(entry.disabled)} onClick={()=>void review(entry,'rejected')}>Từ chối</button></div>:<span>{labels[entry.status]}</span>}</td></tr>)}</tbody></table></div>:<p className="admin-empty">Không có yêu cầu {labels[status].toLowerCase()}.</p>}<div className="admin-pagination"><button disabled={page===1||saving!==null} onClick={()=>setPage(p=>p-1)}>Trang trước</button><span>Trang {page} / {Math.max(1,Math.ceil(data.total/data.pageSize))} · {data.total} yêu cầu</span><button disabled={page*data.pageSize>=data.total||saving!==null} onClick={()=>setPage(p=>p+1)}>Trang sau</button></div></>}
 </section>
}
