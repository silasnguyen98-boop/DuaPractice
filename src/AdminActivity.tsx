/* oxlint-disable react/set-state-in-effect -- Clear stale remote records and synchronize selected course settings. */
import {useEffect,useState} from 'react'
import {ShieldCheck,History,ArrowUpRight} from 'lucide-react'
import {useAuth} from './authState'
import LoadingScreen from './LoadingScreen'
import {adminActionLabels,type AdminEvent} from './adminActivityModel'
export default function AdminActivity({reload}:{reload:number}){
 const {user,refresh}=useAuth()
 const [data,setData]=useState<{events:AdminEvent[];total:number;pageSize:number}|null>(null),[page,setPage]=useState(1),[error,setError]=useState('')
 useEffect(()=>{
  const controller=new AbortController();setError('');setData(null)
  void fetch(`/api/admin/activity?page=${page}`,{cache:'no-store',signal:controller.signal}).then(async r=>{
   if(r.status===401||r.status===403)void refresh()
   if(!r.ok)throw Error('Chưa tải được nhật ký. Hãy bấm Làm mới để thử lại.')
   const result=await r.json();if(!controller.signal.aborted)setData(result)
  }).catch(e=>{if(!controller.signal.aborted)setError(e.message)})
  return()=>controller.abort()
 },[reload,page,refresh])
 return <section className="admin-activity"><section className="admin-session"><ShieldCheck size={28}/><div><h2>{user?.name}</h2><p>{user?.email}</p><span className="admin-chip">Quản trị viên</span></div><a href="/admin?tab=users">Quản lý quyền tài khoản<ArrowUpRight size={15}/></a></section>
 <div className="admin-panel"><header className="admin-panel-heading"><div><h2><History size={19}/>Nhật ký thao tác</h2><p>Theo dõi thay đổi thông tin lớp, học phí, ghi danh và quyền tài khoản.</p></div>{data&&<span>{data.total.toLocaleString('vi-VN')} thao tác</span>}</header>
 {error?<p role="alert" className="auth-error">{error}</p>:!data?<LoadingScreen compact message="Đang tải nhật ký…"/>:data.events.length?<><div className="admin-users-scroll"><table className="admin-users-table"><thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th><th>Đối tượng / thay đổi</th></tr></thead><tbody>{data.events.map(e=><tr key={e.id}><td>{new Date(e.createdAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</td><td><strong>{e.actor}</strong><span>{e.actorEmail}</span></td><td>{adminActionLabels[e.action]??e.action}</td><td><strong>{String(e.detail.title??e.target)}</strong><span>{typeof e.detail.disabled==='boolean'?e.detail.disabled?'Đã khóa tài khoản':'Đã mở tài khoản':e.detail.status?`Quyền học: ${e.detail.status==='approved'?'Được học':'Từ chối / thu hồi'}`:e.detail.role?`Quyền tài khoản: ${{guest:'Khách',plus:'Plus',student:'Học viên',admin:'Quản trị viên'}[String(e.detail.role) as 'guest'|'plus'|'student'|'admin']??e.detail.role}`:e.detail.pricing?`Học phí: ${e.detail.pricing==='free'?'Miễn phí':e.detail.pricing==='members'?'Hội viên':`${Number(e.detail.priceVnd).toLocaleString('vi-VN')} VNĐ`}`:e.detail.mode?`Ghi danh: ${e.detail.mode==='open'?'Tự do':'Cần duyệt'}`:typeof e.detail.visible==='boolean'?e.detail.visible?'Đang hiển thị':'Đã ẩn':''}</span></td></tr>)}</tbody></table></div><div className="admin-pagination"><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>Trang trước</button><span>Trang {page} / {Math.max(1,Math.ceil(data.total/data.pageSize))}</span><button disabled={page*data.pageSize>=data.total} onClick={()=>setPage(p=>p+1)}>Trang sau</button></div></>:<div className="admin-empty"><History size={28}/><h3>Chưa có thao tác được ghi nhận</h3><p>Các thay đổi quản trị từ khi tính năng này hoạt động sẽ xuất hiện tại đây.</p></div>}
 </div></section>
}
