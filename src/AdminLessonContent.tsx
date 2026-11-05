import LessonDocumentEditor from './LessonDocumentEditor'
import {useEffect,useState} from 'react'
import {Save,ArrowUpRight} from 'lucide-react'
import './AdminLessonContent.css'
type Field={path:string[];label:string;value:string}
type Lesson={id:string;title:string;revision:number;fields:Field[]}
type Course={id:string;title:string;path?:string;lessonCount:number}
export default function AdminLessonContent(){
 const [courses,setCourses]=useState<Course[]>([]),[course,setCourse]=useState('')
 const [lessons,setLessons]=useState<Lesson[]>([]),[selected,setSelected]=useState(''),[draft,setDraft]=useState<Lesson|null>(null)
 const [loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
 const [baseline,setBaseline]=useState(''),[version,setVersion]=useState(0)
 const dirty=Boolean(draft&&JSON.stringify(draft.fields)!==baseline)
 useEffect(()=>{const c=new AbortController();void fetch('/api/admin/lesson-content',{signal:c.signal,cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Chưa tải được danh sách lớp.');const data=await r.json();if(!c.signal.aborted){setCourses(data.courses);setCourse(data.courses.find((c:Course)=>c.id===new URLSearchParams(location.search).get('course'))?.id??data.courses[0]?.id??'')}}).catch(e=>{if(!c.signal.aborted)setError(e.message)});return()=>c.abort()},[])
 useEffect(()=>{
  if(!course)return
  const c=new AbortController();setLoading(true);setDraft(null);setLessons([]);setError('');setNotice('')
  void fetch(`/api/admin/lesson-content?course=${encodeURIComponent(course)}`,{signal:c.signal,cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Chưa tải được nội dung lớp học.');const data=await r.json();if(!c.signal.aborted){setLessons(data.lessons);setSelected(data.lessons[0]?.id??'');setDraft(data.lessons[0]??null);setBaseline(JSON.stringify(data.lessons[0]?.fields??[]))}}).catch(e=>{if(!c.signal.aborted)setError(e.message)}).finally(()=>{if(!c.signal.aborted)setLoading(false)})
  return()=>c.abort()
 },[course,version])
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault()};const leave=(e:MouseEvent)=>{const link=e.target instanceof Element?e.target.closest('a'):null;if(link&&link.target!=='_blank'&&!e.ctrlKey&&!e.metaKey&&!window.confirm('Bạn có thay đổi chưa lưu. Rời trang và bỏ thay đổi?')){e.preventDefault();e.stopPropagation()}};window.addEventListener('beforeunload',warn);document.addEventListener('click',leave,true);return()=>{window.removeEventListener('beforeunload',warn);document.removeEventListener('click',leave,true)}},[dirty])
 function canLeave(){return !dirty||window.confirm('Bạn có thay đổi chưa lưu. Bỏ thay đổi để chuyển bài hoặc lớp?')}
 function select(id:string){if(!canLeave())return;const next=lessons.find(l=>l.id===id)!;setSelected(id);setDraft(structuredClone(next));setBaseline(JSON.stringify(next.fields));setNotice('');setError('')}
 async function save(){
  if(!draft)return
  setSaving(true);setError('');setNotice('')
  try{
   const r=await fetch(`/api/admin/lesson-content?course=${encodeURIComponent(course)}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({lesson:draft.id,revision:draft.revision,fields:draft.fields})})
   const data=await r.json();if(!r.ok)throw Error(data.error??'Chưa lưu được bài học.')
   const next={...draft,revision:data.revision,title:draft.fields.find(f=>f.path.length===1&&f.path[0]==='title')?.value??draft.title}
   setDraft(next);setLessons(list=>list.map(l=>l.id===next.id?next:l));setBaseline(JSON.stringify(next.fields));setNotice('Đã lưu nội dung. Học viên sẽ thấy bản mới khi mở lại bài học.')
  }catch(e){setError(e instanceof Error?e.message:'Chưa lưu được bài học.')}finally{setSaving(false)}
 }
 const current=courses.find(c=>c.id===course)
 return <section className="admin-lesson-content"><div className="admin-panel-heading"><div><h2>Chỉnh sửa bài học</h2><p>Sửa nội dung hiện có, giữ nguyên thứ tự và tiến độ học viên. Nhấn lưu để áp dụng cho học viên.</p></div></div><button type="button" className="admin-refresh" disabled={saving||loading} onClick={()=>{if(canLeave())setVersion(v=>v+1)}}>Tải lại nội dung</button><label className="admin-lesson-course">Lớp tự học<select value={course} disabled={saving} onChange={e=>{if(canLeave())setCourse(e.target.value)}}>{courses.map(c=><option key={c.id} value={c.id}>{c.title} · {c.lessonCount} bài</option>)}</select></label>{error&&<p role="alert" className="auth-error">{error}</p>}{notice&&<p role="status" className="admin-notice">{notice}</p>}{loading?<p role="status">Đang tải nội dung bài học…</p>:<div className="admin-lesson-layout"><nav aria-label="Bài học để chỉnh sửa">{lessons.map((lesson,i)=><button type="button" disabled={saving} key={lesson.id} aria-current={selected===lesson.id?'page':undefined} onClick={()=>select(lesson.id)}><small>Bài {i+1}</small><span>{lesson.title}</span></button>)}</nav>{draft&&<form onSubmit={e=>{e.preventDefault();void save()}}><header><div><h3>{draft.title}</h3><small>{dirty?'Có thay đổi chưa lưu':'Chỉnh sửa nội dung bài học'}</small></div><a href={`${current?.path??'/'+course}?lesson=${encodeURIComponent(draft.id)}`} target="_blank" rel="noopener noreferrer">Xem bài học<ArrowUpRight size={15}/></a></header><LessonDocumentEditor key={draft.id} fields={draft.fields} disabled={saving} onChange={(index,value)=>setDraft(current=>current?{...current,fields:current.fields.map((field,i)=>i===index?{...field,value}:field)}:current)}/><div className="admin-lesson-save"><span>{dirty?'Thay đổi chưa được áp dụng':'Nội dung đã lưu'}</span><button type="submit" disabled={saving||!dirty}><Save size={16}/>{saving?'Đang lưu…':'Lưu nội dung bài học'}</button></div></form>}</div>}</section>
}
