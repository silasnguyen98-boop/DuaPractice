import {useEffect,useState} from 'react'
import {CheckCircle2,Clock,Gift} from 'lucide-react'
import {useAuth} from './authState'
import './ProClaim.css'
type Claim={status:'pending'|'approved'|'rejected';className:string;requestedAt:number}
export default function ProClaim(){
 const {user,loading:authLoading,requestLogin,refresh}=useAuth()
 const [claim,setClaim]=useState<Claim|null>(null),[className,setClassName]=useState(''),[loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(''),[version,setVersion]=useState(0)
 useEffect(()=>{
  const controller=new AbortController()
  if(!user){setClaim(null);setLoading(false);return()=>controller.abort()}
  setLoading(true);setError('')
  void fetch('/api/pro-program/claim',{cache:'no-store',signal:controller.signal}).then(async response=>{
   if(!response.ok)throw Error('Chưa tải được yêu cầu nhận Pro. Vui lòng thử lại.')
   const data=await response.json();if(!controller.signal.aborted){setClaim(data.claim);setClassName(current=>data.claim?.className??current)}
  }).catch(e=>{if(!controller.signal.aborted)setError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
  return()=>controller.abort()
 },[user?.id,version])
 async function submit(event:React.FormEvent){
  event.preventDefault();if(saving)return
  setSaving(true);setError('')
  try{
   const response=await fetch('/api/pro-program/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({className})})
   if(response.status===401){void refresh();requestLogin();throw Error('Vui lòng đăng nhập lại để gửi yêu cầu.')}
   const data=await response.json();if(!response.ok)throw Error(data.error||'Chưa gửi được yêu cầu.')
   setClaim(data.claim)
  }catch(e){setError(e instanceof Error?e.message:'Chưa gửi được yêu cầu.')}finally{setSaving(false)}
 }
 return <section className="pro-claim" aria-label="Nhận quà Pro"><h3><Gift size={18}/>Nhận quà dành cho học viên</h3>
 {authLoading?<p>Đang kiểm tra tài khoản…</p>:!user?<><p>Đăng nhập để gửi yêu cầu nhận Pro 1 năm từ lớp Bình Dân học Data.</p><button type="button" className="upgrade-cta" onClick={()=>requestLogin()}>Đăng nhập để nhận Pro</button></>:user.role==='student'||user.role==='admin'?<p className="pro-claim-status"><CheckCircle2 size={18}/>Tài khoản của bạn đã có quyền Pro.</p>:loading?<p>Đang kiểm tra yêu cầu…</p>:claim?.status==='pending'?<div className="pro-claim-status" role="status"><Clock size={18}/><div><strong>Đã gửi yêu cầu · Chờ admin duyệt</strong><p>Lớp {claim.className}. Pro sẽ được kích hoạt sau khi admin kiểm tra và duyệt.</p><button type="button" onClick={()=>{void refresh();setVersion(v=>v+1)}}>Kiểm tra trạng thái</button></div></div>:claim?.status==='approved'?<p className="pro-claim-status"><CheckCircle2 size={18}/>Yêu cầu đã được duyệt. Xem thời hạn Pro trong hồ sơ của bạn.</p>:<form onSubmit={event=>void submit(event)}>{claim?.status==='rejected'&&<p>Yêu cầu trước chưa được duyệt. Bạn có thể kiểm tra lại thông tin lớp và gửi lại.</p>}<label htmlFor="pro-claim-class">Tên hoặc mã lớp đã học</label><input id="pro-claim-class" required maxLength={120} placeholder="Ví dụ: Bình Dân học Data DA07" value={className} disabled={saving||Boolean(error)} onChange={e=>setClassName(e.target.value)}/><p className="pro-claim-email">Email nhận Pro: <strong>{user.email}</strong></p><button className="upgrade-cta" disabled={saving||Boolean(error)} type="submit">{saving?'Đang gửi yêu cầu…':'Nhận Pro 1 năm'}</button><small>Admin sẽ xác minh thông tin lớp trước khi cấp Pro. Thời hạn 1 năm tính từ ngày được duyệt.</small></form>}
 {error&&<div role="alert"><p>{error}</p><button type="button" onClick={()=>setVersion(v=>v+1)}>Thử lại</button></div>}
 </section>
}
