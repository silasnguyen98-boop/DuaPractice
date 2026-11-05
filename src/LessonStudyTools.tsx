import {useEffect,useState,useRef} from 'react'
import {ArrowLeft,ArrowRight,Star,NotebookPen} from 'lucide-react'
import {useAuth} from './authState'
import courses from './courseSummaries.json'
import './LessonStudyTools.css'
type Study={bookmarked:boolean;note:string;revision:number}
type Saved={course:string;lesson:string;bookmarked:boolean;hasNote:boolean}
function lessonHref(id:string){const url=new URL(window.location.href);url.searchParams.delete('intro');url.searchParams.delete('auth_error');url.searchParams.set('lesson',id);return url.pathname+url.search}
export default function LessonStudyTools({course,lesson,disabled=false}:{course:string;lesson:string;disabled?:boolean}){
 const {user,requestLogin}=useAuth(),userId=user?.id
 const lessons=courses.find(c=>c.id===course)?.lessons??[],index=lessons.findIndex(l=>l.id===lesson)
 const [study,setStudy]=useState<Study>({bookmarked:false,note:'',revision:0}),[draft,setDraft]=useState(''),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('')
 const [notes,setNotes]=useState(false),[showSaved,setShowSaved]=useState(false),[items,setItems]=useState<Saved[]>([]),[total,setTotal]=useState(0),[page,setPage]=useState(1),[refresh,setRefresh]=useState(0),[savedLoading,setSavedLoading]=useState(false)
 const saving=useRef(false)
 const key=`lesson-note-draft:${userId}:${course}:${lesson}`
 useEffect(()=>{
  if(!userId)return
  const controller=new AbortController()
  void fetch(`/api/learning/lesson-study?${new URLSearchParams({course,lesson})}`,{signal:controller.signal,cache:'no-store'}).then(async response=>{
   const data=await response.json();if(!response.ok)throw Error(data.error??'Chưa tải được ghi chú.')
   if(controller.signal.aborted)return
   const value:Study=data.study??{bookmarked:false,note:'',revision:0};setStudy(value)
   let local:string|null=null;try{local=localStorage.getItem(key)}catch{/* Draft backup is optional. */}
   setDraft(local??value.note);if(local!==null&&local!==value.note)setMessage('Có bản nháp ghi chú chưa lưu trên thiết bị này.')
  }).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Chưa tải được ghi chú.')}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
  return()=>controller.abort()
 },[course,lesson,userId,key,refresh])
 useEffect(()=>{
  if(!showSaved||!userId)return
  const controller=new AbortController()
  void fetch(`/api/learning/lesson-study?${new URLSearchParams({course,list:'1',page:String(page)})}`,{signal:controller.signal,cache:'no-store'}).then(async response=>{const value=await response.json();if(!response.ok)throw Error(value.error??'Chưa tải được bài đã lưu.');if(!controller.signal.aborted){setItems(value.items??[]);setTotal(value.total??0)}}).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Chưa tải được bài đã lưu.')}).finally(()=>{if(!controller.signal.aborted)setSavedLoading(false)})
  return()=>controller.abort()
 },[course,page,showSaved,userId,study.revision])
 async function save(change:{bookmarked?:boolean;note?:string}){
  if(!user){requestLogin();return}
  if(saving.current||busy||loading||disabled)return
  saving.current=true;setBusy(true);setError('');setMessage('')
  try{
   const response=await fetch('/api/learning/lesson-study',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({course,lesson,revision:study.revision,...change})})
   const value=await response.json();if(!response.ok)throw Error(value.error??'Chưa lưu được. Bản nháp vẫn được giữ trên thiết bị.')
   setStudy(value.study)
   if(change.note!==undefined){try{localStorage.removeItem(key)}catch{/* Optional backup. */}setMessage('Đã lưu ghi chú riêng của bạn.')}
   else setMessage(value.study.bookmarked?'Đã lưu bài để học lại.':'Đã bỏ lưu bài.')
  }catch(reason){setError(reason instanceof Error?reason.message:'Chưa lưu được. Hãy thử lại.')}
  finally{saving.current=false;setBusy(false)}
 }
 const locked=disabled||busy||(Boolean(user)&&loading)
 return <div className="course-lesson-tools">
  <nav className="lesson-top-navigation" aria-label="Điều hướng bài ở đầu trang">
   {index>0&&!disabled?<a href={lessonHref(lessons[index-1].id)} title={lessons[index-1].title}><ArrowLeft size={15}/>Bài trước</a>:<span aria-disabled="true"><ArrowLeft size={15}/>Bài trước</span>}
   <span className="lesson-top-position">Bài {index+1}/{lessons.length}</span>
   {index>=0&&index<lessons.length-1&&!disabled?<a href={lessonHref(lessons[index+1].id)} title={lessons[index+1].title}>Bài tiếp<ArrowRight size={15}/></a>:<span aria-disabled="true">Bài tiếp<ArrowRight size={15}/></span>}
  </nav>
  <div className="lesson-study-actions"><button type="button" disabled={locked} aria-pressed={study.bookmarked} onClick={()=>void save({bookmarked:!study.bookmarked})}><Star size={16} fill={study.bookmarked?'currentColor':'none'}/>{study.bookmarked?'Đã lưu bài':'Lưu bài'}</button><button type="button" disabled={disabled} aria-expanded={notes} onClick={()=>{if(!user){requestLogin();return}setNotes(v=>!v)}}><NotebookPen size={16}/>Ghi chú{draft||study.note?' •':''}</button><button type="button" disabled={disabled} aria-expanded={showSaved} onClick={()=>{if(!user){requestLogin();return}setSavedLoading(true);setShowSaved(v=>!v)}}>Bài đã lưu</button></div>
  {message&&<p className="lesson-study-message" role="status">{message}</p>}{error&&<p className="lesson-study-error" role="alert">{error} <button type="button" disabled={busy} onClick={()=>{setLoading(true);setError('');setRefresh(v=>v+1)}}>Tải lại bản đã lưu</button></p>}
  {notes&&<section className="lesson-note-panel" aria-label="Ghi chú riêng của bài học"><h3>Ghi chú của bạn · {lessons[index]?.title}</h3><p>Chỉ bạn xem được ghi chú này. Ghi chú gắn với bài và đồng bộ theo tài khoản khi lưu.</p>{loading?<p role="status">Đang tải ghi chú…</p>:<><textarea aria-label="Nội dung ghi chú" rows={4} maxLength={10000} disabled={busy} value={draft} onChange={event=>{const value=event.target.value;setDraft(value);setMessage('Bản nháp chưa lưu.');try{localStorage.setItem(key,value)}catch{/* Keep the in-memory draft. */}}}/><div><button type="button" disabled={busy||disabled||draft===study.note} onClick={()=>void save({note:draft})}>{busy?'Đang lưu…':'Lưu ghi chú'}</button><small>{draft.length}/10.000 ký tự</small></div>{error&&study.note&&<details><summary>Xem bản đã lưu để đối chiếu</summary><p className="lesson-note-copy">{study.note}</p></details>}</>}</section>}
  {showSaved&&<section className="lesson-saved-panel" aria-label="Bài đã lưu trong lớp"><h3>Bài đã lưu và có ghi chú trong lớp</h3>{savedLoading?<p role="status">Đang tải bài đã lưu…</p>:items.length?<ul>{items.map(item=><li key={item.lesson}><a href={lessonHref(item.lesson)} aria-disabled={disabled} tabIndex={disabled?-1:undefined} onClick={event=>{if(disabled)event.preventDefault()}}>{item.bookmarked&&<Star size={14} fill="currentColor"/>}{lessons.find(l=>l.id===item.lesson)?.title??item.lesson}{item.hasNote&&<small>Có ghi chú</small>}</a></li>)}</ul>:<p>Chưa có bài đã lưu hoặc ghi chú.</p>}<div><button type="button" disabled={page<=1||savedLoading} onClick={()=>{setSavedLoading(true);setPage(p=>p-1)}}>Trang trước</button><span>Trang {page}</span><button type="button" disabled={page*20>=total||savedLoading} onClick={()=>{setSavedLoading(true);setPage(p=>p+1)}}>Trang sau</button></div></section>}
 </div>
}
