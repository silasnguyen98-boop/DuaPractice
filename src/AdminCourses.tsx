/* oxlint-disable react/set-state-in-effect -- Clear stale remote records and synchronize selected course settings. */
import {useEffect,useState} from 'react'
import {Search,BookOpen,Code2,Eye,EyeOff,ArrowUpRight} from 'lucide-react'
import type {TheoryCourseInfo} from './courseEnrollmentState'
import {useCourseEnrollment} from './courseEnrollmentState'
import {useAuth} from './authState'
import CourseCoverGraphic,{type GraphicKind} from './CourseCoverGraphic'
import LoadingScreen from './LoadingScreen'
const groups={interview:'Luyện phỏng vấn','data-literacy':'Tư duy dữ liệu theo nghề nghiệp',domain:'Domain Knowledge cho Data Analyst',mindset:'Học tư duy',tools:'Học công cụ',cases:'Giải case',advanced:'AI & Machine Learning'}
const graphics:Record<GraphicKind,string>={'bank-credit':'Tín dụng ngân hàng','bank-retail':'Ngân hàng bán lẻ','bank-fraud':'Chống gian lận','bank-collection':'Thu hồi nợ','bank-digital':'Ngân hàng số','product-case':'Phễu sản phẩm','marketing-case':'Marketing',interview:'Phỏng vấn',math:'Máy tính',foundation:'Nhập môn Data',mindset:'Kính lúp',statistics:'Thống kê',sheets:'Bảng tính',sql:'Cơ sở dữ liệu',python:'Lập trình', 'python-data':'Phân tích Python',workflow:'Luồng dữ liệu',case:'Hồ sơ phân tích',dashboard:'Dashboard',ml:'Mạng mô hình',ai:'Trợ lý AI',visualization:'Biểu đồ'}
export default function AdminCourses({reload,onChanged}:{reload:number;onChanged?:()=>void}) {
 const {refresh}=useAuth()
 const enrollment=useCourseEnrollment()
 const [courses,setCourses]=useState<TheoryCourseInfo[]>([]),[draft,setDraft]=useState<TheoryCourseInfo|null>(null)
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false)
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[search,setSearch]=useState(''),[section,setSection]=useState('all')
 const [policy,setPolicy]=useState({mode:'open',pricing:'',priceVnd:''})
 const selectedPolicy=enrollment.courses.find(c=>c.id===draft?.course)
 const mode=selectedPolicy?.mode??'open',pricing=selectedPolicy?.pricing??'',priceVnd=String(selectedPolicy?.priceVnd??'')
 useEffect(()=>{
  const controller=new AbortController();setLoading(true);setError('')
  void fetch('/api/admin/courses',{cache:'no-store',signal:controller.signal}).then(async r=>{
   if(r.status===401||r.status===403)void refresh()
   if(!r.ok)throw Error('Chưa tải được lớp học. Hãy làm mới để thử lại.')
   const data=await r.json();if(!controller.signal.aborted){setCourses(data.courses);setDraft(current=>data.courses.find((c:TheoryCourseInfo)=>c.id===current?.id)??data.courses.find((c:TheoryCourseInfo)=>c.course===new URLSearchParams(location.search).get('course'))??data.courses[0]??null)}
  }).catch(e=>{if(!controller.signal.aborted)setError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
  return ()=>controller.abort()
 },[reload,refresh])
 useEffect(()=>{setPolicy({mode,pricing,priceVnd})},[draft?.course,mode,pricing,priceVnd])
 async function save(path:string,body:object,message:string){
  setSaving(true);setError('');setNotice('')
  try {
   const response=await fetch(path,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
   if(response.status===401||response.status===403)void refresh()
   if(!response.ok)throw Error((await response.json()).error||'Chưa lưu được thay đổi.')
   if(path==='/api/admin/courses'&&draft){setCourses(items=>items.map(c=>c.id===draft.id?{...draft}:c));if(!draft.title.toLocaleLowerCase('vi').includes(search.toLocaleLowerCase('vi')))setSearch('')}
   setNotice(message);onChanged?.();enrollment.reload();window.dispatchEvent(new Event('datalab-enrollment-changed'))
  }catch(e){setError(e instanceof Error?e.message:'Chưa lưu được thay đổi.')}
  finally{setSaving(false)}
 }
 const visible=courses.filter(c=>(section==='all'||c.section===section)&&`${c.title} ${c.tag}`.toLocaleLowerCase('vi').includes(search.toLocaleLowerCase('vi')))
 return <section className="admin-course-manager" aria-label="Quản lý lớp học">
  <div className="admin-toolbar"><label className="admin-search-field"><Search size={17}/><input aria-label="Tìm lớp quản lý" placeholder="Tìm tên lớp hoặc môn học…" value={search} onChange={e=>setSearch(e.target.value)}/></label><select aria-label="Loại lớp học" value={section} onChange={e=>setSection(e.target.value)}><option value="all">Tất cả lớp học</option><option value="theory">Học tập</option><option value="practice">Thực hành</option></select><span>{visible.length} lớp</span></div>
  {error&&<p role="alert" className="auth-error">{error}</p>}{notice&&<p role="status" className="admin-notice">{notice}</p>}
  {loading?<LoadingScreen compact message="Đang tải lớp học…"/>:<div className="admin-course-grid"><nav className="admin-course-list" aria-label="Danh sách lớp học">{visible.map(course=><button key={course.id} disabled={saving} aria-pressed={draft?.id===course.id} onClick={()=>{setDraft({...course});setNotice('');setError('')}}>{course.section==='practice'?<Code2 size={18}/>:<BookOpen size={18}/>}<span><strong>{course.title}</strong><small>{course.section==='practice'?'Thực hành':'Học tập'} · {course.level}</small></span>{course.visible?<Eye size={14}/>:<EyeOff size={14}/>}</button>)}{!visible.length&&<p className="admin-empty">Không tìm thấy lớp phù hợp.</p>}</nav>
  {draft&&<div className="admin-course-editor"><div className="admin-editor-heading"><div><span className="admin-chip">{draft.section==='practice'?'Thực hành':'Học tập'}</span><h2>{draft.title}</h2></div><a href={`/${draft.course}`} target="_blank" rel="noreferrer">Xem lớp<ArrowUpRight size={15}/></a></div>
   {draft.section!=='practice'&&<a className="admin-text-link" href={`/admin?tab=lesson-content&course=${encodeURIComponent(draft.course)}`}>Chỉnh sửa nội dung bài học<ArrowUpRight size={15}/></a>}
   <form className="admin-theory-form" onSubmit={e=>{e.preventDefault();void save('/api/admin/courses',draft,'Đã lưu thông tin lớp học.')}}><h3>Thông tin hiển thị</h3><label>Tên lớp<input required maxLength={160} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>Mô tả ngắn<textarea aria-label="Mô tả ngắn" required maxLength={2000} rows={3} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/><small>Nêu rõ người học làm được gì sau lớp học. Nên viết gọn trong một câu.</small></label><div className="admin-theory-fields"><label>Nhãn môn học<input required maxLength={160} value={draft.tag} onChange={e=>setDraft({...draft,tag:e.target.value})}/></label><label>Cấp độ<select aria-label="Cấp độ" value={draft.level} onChange={e=>setDraft({...draft,level:e.target.value})}>{['Cơ bản','Trung cấp','Nâng cao','Ứng dụng','Cơ bản đến ứng dụng'].map(l=><option key={l}>{l}</option>)}</select></label><label>Thứ tự<input required type="number" min={0} max={10000} value={draft.sortOrder} onChange={e=>setDraft({...draft,sortOrder:Number(e.target.value)})}/></label></div>
   {draft.section!=='practice'&&<label>Nhóm lớp<select aria-label="Nhóm lớp" value={draft.group??'mindset'} onChange={e=>setDraft({...draft,group:e.target.value as TheoryCourseInfo['group']})}>{Object.entries(groups).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>}
   <div className="admin-artwork-field"><label>Hình minh họa<select aria-label="Hình minh họa" value={draft.graphic??''} onChange={e=>setDraft({...draft,graphic:e.target.value?e.target.value as GraphicKind:null})}><option value="">Mặc định theo lớp</option>{Object.entries(graphics).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>{draft.graphic&&<CourseCoverGraphic kind={draft.graphic}/>}</div>
   <label className="admin-theory-visible"><input type="checkbox" checked={draft.visible} onChange={e=>setDraft({...draft,visible:e.target.checked})}/>Hiển thị trong thư viện</label><p>Ẩn lớp không thu hồi quyền học và không xóa tiến độ đã lưu.</p><button disabled={saving}>{saving?'Đang lưu…':'Lưu thông tin'}</button></form>
   {selectedPolicy&&<form className="admin-theory-form" onSubmit={e=>{e.preventDefault();void save('/api/admin/course-policy',{course:draft.course,mode:policy.mode},'Đã cập nhật chế độ ghi danh.')}}><h3>Quyền vào học</h3><label>Chế độ ghi danh<select aria-label="Chế độ ghi danh" value={policy.mode} onChange={e=>setPolicy({...policy,mode:e.target.value})}><option value="open">Ghi danh là học được</option><option value="approval">Cần quản trị viên duyệt</option></select></label><p>Chuyển sang ghi danh tự do sẽ duyệt cả các yêu cầu đang chờ. Người đã được duyệt giữ nguyên quyền học.</p><button disabled={saving}>Lưu chế độ</button></form>}
   {selectedPolicy&&<form className="admin-theory-form" onSubmit={e=>{e.preventDefault();void save('/api/admin/course-policy',{course:draft.course,pricing:policy.pricing,priceVnd:Number(policy.priceVnd)},'Đã cập nhật học phí.')}}><h3>Học phí</h3><label>Loại học phí<select aria-label="Loại học phí" required value={policy.pricing} onChange={e=>setPolicy({...policy,pricing:e.target.value})}><option value="" disabled>Chọn loại học phí</option><option value="free">Miễn phí</option><option value="members">Dành cho hội viên</option><option value="paid">Có phí</option></select></label>{policy.pricing==='paid'&&<label>Giá lớp (VNĐ)<input required type="number" min={1} max={1000000000} step={1} value={policy.priceVnd} onChange={e=>setPolicy({...policy,priceVnd:e.target.value})}/></label>}<p>Thông tin học phí hiển thị trên thẻ lớp; quyền học được xét theo chế độ ghi danh.</p><button disabled={saving}>Lưu học phí</button></form>}
   <a className="admin-editor-roster" href={`/admin?tab=enrollments&course=${encodeURIComponent(draft.course)}`}>Xem danh sách ghi danh<ArrowUpRight size={15}/></a>
  </div>}
  </div>}
 </section>
}
