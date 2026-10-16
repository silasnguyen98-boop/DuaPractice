import {useEffect,useState} from 'react'
import type {TheoryCourseInfo} from './courseEnrollmentState'
import {useAuth} from './authState'
import LoadingScreen from './LoadingScreen'
export default function AdminTheoryCourses({reload}:{reload:number}) {
 const {refresh}=useAuth()
 const [courses,setCourses]=useState<TheoryCourseInfo[]>([])
 const [draft,setDraft]=useState<TheoryCourseInfo|null>(null)
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false)
 const [error,setError]=useState(''),[notice,setNotice]=useState('')
 useEffect(()=>{
  const controller=new AbortController();setLoading(true);setError('');setNotice('');setDraft(null)
  void fetch('/api/admin/theory-courses',{cache:'no-store',signal:controller.signal}).then(async r=>{
   if(r.status===401 || r.status===403)void refresh()
   if(!r.ok)throw Error('Chưa tải được danh sách lớp. Hãy bấm Làm mới để thử lại.')
   const data=await r.json();if(!controller.signal.aborted){setCourses(data.courses);setDraft(data.courses[0]??null)}
  }).catch(e=>{if(!controller.signal.aborted)setError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
  return ()=>controller.abort()
 },[reload,refresh])
 async function save(){
  if(!draft)return;setSaving(true);setError('');setNotice('')
  try{
   const response=await fetch('/api/admin/theory-courses',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)})
   if(response.status===401 || response.status===403)void refresh()
   if(!response.ok)throw Error((await response.json()).error || 'Chưa lưu được thông tin lớp.')
   setCourses(items=>items.map(item=>item.id===draft.id?draft:item));setNotice('Đã lưu thông tin lớp học.')
   window.dispatchEvent(new Event('datalab-enrollment-changed'))
  }catch(e){setError(e instanceof Error?e.message:'Chưa lưu được thông tin lớp.')}
  finally{setSaving(false)}
 }
 return <section aria-label="Quản lý lớp lý thuyết">{error && <p role="alert" className="auth-error">{error}</p>}{notice && <p role="status" className="admin-notice">{notice}</p>}{loading?<LoadingScreen compact message="Đang tải lớp lý thuyết…"/>:<div className="admin-enrollment-layout"><nav className="admin-enrollment-courses" aria-label="Lớp lý thuyết">{courses.map(course=><button key={course.id} disabled={saving} aria-pressed={draft?.id===course.id} onClick={()=>{setDraft({...course});setNotice('');setError('')}}><span><strong>{course.title}</strong><small>{course.visible?'Đang hiển thị':'Đã ẩn'}</small></span></button>)}</nav>{draft && <form className="admin-theory-form" onSubmit={event=>{event.preventDefault();void save()}}><h2>{draft.title}</h2><label>Tên lớp<input required maxLength={160} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>Mô tả<textarea aria-label="Mô tả" required maxLength={2000} rows={4} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label><div className="admin-theory-fields"><label>Nhãn môn học<input required maxLength={160} value={draft.tag} onChange={e=>setDraft({...draft,tag:e.target.value})}/></label><label>Cấp độ<select value={draft.level} onChange={e=>setDraft({...draft,level:e.target.value})}>{['Cơ bản','Trung cấp','Nâng cao','Ứng dụng'].map(value=><option key={value}>{value}</option>)}</select></label><label>Thứ tự hiển thị<input type="number" required min={0} max={10000} step={1} value={draft.sortOrder} onChange={e=>setDraft({...draft,sortOrder:Number(e.target.value)})}/></label></div><label className="admin-theory-visible"><input type="checkbox" checked={draft.visible} onChange={e=>setDraft({...draft,visible:e.target.checked})}/>Hiển thị trong thư viện</label><p>Ẩn lớp khỏi thư viện sẽ giữ nguyên ghi danh và tiến độ của học viên.</p><button className="check-button" disabled={saving}>{saving?'Đang lưu…':'Lưu thông tin'}</button><a href={`/admin?tab=enrollments`}>Chỉnh học phí và chế độ ghi danh</a></form>}</div>}</section>
}
