import AccountTierBadge from './AccountTierBadge'
/* oxlint-disable react/set-state-in-effect -- Clear stale remote records and synchronize selected course settings. */
import {useEffect,useState} from 'react'
import {X,GraduationCap} from 'lucide-react'
import {useAuth} from './authState'
import LoadingScreen from './LoadingScreen'
type Details={user:{name:string;email:string;role:string;disabled:number;createdAt:number;lastLoginAt:number;proGrantedAt?:number|null;proExpiresAt?:number|null};enrollments:{course:string;title:string;status:string;completedLessons:number;totalLessons:number;enrolledAt:number;lastStudiedAt:number|null}[]}
export default function AdminLearnerDetails({id,reload,onClose}:{id:string;reload:number;onClose:()=>void}){
 const {refresh}=useAuth(),[data,setData]=useState<Details|null>(null),[error,setError]=useState('')
 useEffect(()=>{
  const controller=new AbortController();setData(null);setError('')
  void fetch(`/api/admin/users/${encodeURIComponent(id)}`,{cache:'no-store',signal:controller.signal}).then(async r=>{
   if(r.status===401||r.status===403)void refresh()
   if(!r.ok)throw Error('Chưa tải được hồ sơ học viên.')
   const result=await r.json();if(!controller.signal.aborted)setData(result)
  }).catch(e=>{if(!controller.signal.aborted)setError(e.message)})
  return()=>controller.abort()
 },[id,reload,refresh])
 return <section className="admin-panel admin-learner-details" aria-label="Hồ sơ học tập"><header className="admin-panel-heading"><h2><GraduationCap size={20}/>Hồ sơ học tập</h2><button onClick={onClose} aria-label="Đóng hồ sơ"><X size={18}/></button></header>{error?<p role="alert">{error}</p>:!data?<LoadingScreen compact message="Đang tải hồ sơ…"/>:<><h3>{data.user.name} <AccountTierBadge role={data.user.role}/></h3><p>{data.user.email}</p><p>{data.user.disabled?'Tài khoản đã khóa':'Tài khoản đang hoạt động'} · Tham gia từ {new Date(data.user.createdAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</p>{data.user.proGrantedAt&&<p>Pro được cấp: {new Date(data.user.proGrantedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} · Hết hạn: {data.user.proExpiresAt?new Date(data.user.proExpiresAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'Chưa thiết lập'}</p>}<div className="admin-learner-courses">{data.enrollments.map(c=><article key={c.course}><div><strong>{c.title}</strong><span className={`enrollment-status status-${c.status}`}>{c.status==='approved'?'Được học':c.status==='pending'?'Chờ duyệt':'Đã thu hồi / từ chối'}</span></div><p>{c.completedLessons}/{c.totalLessons} bài hoàn thành · {c.lastStudiedAt?`Học gần nhất: ${new Date(c.lastStudiedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}`:'Chưa ghi nhận hoạt động học'}</p><progress max={Math.max(1,c.totalLessons)} value={c.completedLessons} aria-label={`Tiến độ ${c.title}`}/><a href={`/admin?tab=enrollments&course=${encodeURIComponent(c.course)}`}>Quản lý ghi danh →</a></article>)}{!data.enrollments.length&&<p className="admin-empty">Người dùng chưa ghi danh lớp nào.</p>}</div></>}</section>
}
