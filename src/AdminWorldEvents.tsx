import {useEffect,useRef,useState,type FormEvent} from 'react'
import {worldEventTemplates,type WorldEvent} from './WorldEvents'
import WorldEventCard from './WorldEventCard'
import './AdminWorldEvents.css'

const localDate=(n:number)=>new Date(n+7*3600000).toISOString().slice(0,16)
const dateInVietnam=(value:string)=>Date.parse(value+':00+07:00')
type EventForm=Pick<WorldEvent,'title'|'description'|'href'|'theme'|'enabled'|'template'|'actionLabel'|'showOnMap'>&{start:string;end:string}
const blank=():EventForm=>({
 title:'',description:'',href:'',theme:'gift',enabled:true,template:'booth',actionLabel:'',
 showOnMap:false,start:localDate(Date.now()),end:'',
})

export default function AdminWorldEvents({reload,onChanged}:{reload:number;onChanged:()=>void}){
 const [events,setEvents]=useState<WorldEvent[]>([])
 const [form,setForm]=useState(blank)
 const [id,setId]=useState<string|null>(null)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [saving,setSaving]=useState(false)
 const [loaded,setLoaded]=useState(false)
 const titleInput=useRef<HTMLInputElement>(null)

 useEffect(()=>{
  const controller=new AbortController()
  void fetch('/api/admin/world-events',{signal:controller.signal,cache:'no-store'}).then(async response=>{
   const data=await response.json()
   if(!response.ok)throw Error(data.error||'Chưa tải được sự kiện.')
   if(controller.signal.aborted)return
   setEvents(data.events)
   setLoaded(true)
  }).catch(error=>{if(!controller.signal.aborted){setLoaded(true);setError(error.message)}})
  return ()=>controller.abort()
 },[reload])

 function update<K extends keyof EventForm>(key:K,value:EventForm[K]){
  setForm(current=>({...current,[key]:value}))
 }
 function edit(event:WorldEvent){
  setId(event.id)
  setForm({...event,start:localDate(event.startsAt),end:event.endsAt?localDate(event.endsAt):''})
  setNotice('')
  setError('')
  titleInput.current?.scrollIntoView({block:'center'})
  titleInput.current?.focus({preventScroll:true})
 }
 function reset(){
  setId(null)
  setForm(blank())
 }
 const {start,end,...fields}=form
 const startsAt=dateInVietnam(start),endsAt=end?dateInVietnam(end):0
 const preview:WorldEvent={
  ...fields,id:id??'',title:fields.title||'Tên sự kiện',
  startsAt:Number.isFinite(startsAt)?startsAt:0,endsAt:Number.isFinite(endsAt)?endsAt:0,
 }

 async function save(event:FormEvent){
  event.preventDefault()
  if(saving)return
  setSaving(true)
  setError('')
  setNotice('')
  try{
   const response=await fetch(`/api/admin/world-events${id?`/${id}`:''}`,{
    method:id?'PATCH':'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({...fields,startsAt,endsAt}),
   })
   const data=await response.json()
   if(!response.ok)throw Error(data.error||'Chưa lưu được sự kiện.')
   setEvents(data.events)
   setNotice('Đã lưu sự kiện.')
   reset()
   onChanged()
  }catch(error){
   setError(error instanceof Error?error.message:'Chưa lưu được sự kiện.')
  }finally{setSaving(false)}
 }

 return <section className="admin-panel">
  <header className="admin-panel-heading">
   <div><h2>Quản lý bảng sự kiện</h2><p>Mẫu thẻ, lịch và trạng thái áp dụng trên trang Sự kiện. Thời gian theo giờ Việt Nam (UTC+7).</p></div>
   <a href="/events">Mở trang Sự kiện</a>
  </header>
  {error&&<p role="alert" className="auth-error">{error}</p>}
  <div className="admin-world-grid">
   <form onSubmit={save} className="admin-world-form">
    <h3>{id?'Chỉnh sửa sự kiện':'Thêm sự kiện'}</h3>
    <label>Tên sự kiện<input ref={titleInput} required maxLength={70} value={form.title} onChange={event=>update('title',event.target.value)}/></label>
    <label>Mô tả<textarea maxLength={180} value={form.description} onChange={event=>update('description',event.target.value)}/></label>
    <label>Mẫu thẻ<select value={form.template} onChange={event=>update('template',event.target.value as WorldEvent['template'])}>
     {Object.entries(worldEventTemplates).map(([key,title])=><option key={key} value={key}>{title}</option>)}
    </select></label>
    {form.template!=='booth'&&<small>Mẫu này dùng trạng thái hoặc phần thưởng của tính năng tương ứng. Chọn Quầy sự kiện cho hoạt động riêng.</small>}
    <label>Đường dẫn tham gia<input required maxLength={1000} value={form.href} onChange={event=>update('href',event.target.value)} placeholder="/arena hoặc https://…"/></label>
    <label>Tên nút<input maxLength={35} value={form.actionLabel} onChange={event=>update('actionLabel',event.target.value)} placeholder="Để trống để dùng tên mặc định"/></label>
    <label>Chủ đề trang trí<select value={form.theme} onChange={event=>update('theme',event.target.value as WorldEvent['theme'])}>
     <option value="gift">Quà tặng</option><option value="festival">Lễ hội</option><option value="study">Học tập</option>
    </select></label>
    <label>Bắt đầu<input required type="datetime-local" value={form.start} onChange={event=>update('start',event.target.value)}/></label>
    <label>Kết thúc (không bắt buộc)<input type="datetime-local" value={form.end} onChange={event=>update('end',event.target.value)}/></label>
    <label><input type="checkbox" checked={form.enabled} onChange={event=>update('enabled',event.target.checked)}/> Hiển thị trên trang Sự kiện</label>
    <label><input type="checkbox" checked={form.showOnMap} onChange={event=>update('showOnMap',event.target.checked)}/> Hiện thêm trên bản đồ Dứa</label>
    <div className="admin-world-actions">
     <button disabled={saving} type="submit">{saving?'Đang lưu…':'Lưu sự kiện'}</button>
     {id&&<button type="button" disabled={saving} onClick={reset}>Hủy chỉnh sửa</button>}
    </div>
    {notice&&<p role="status">{notice}</p>}
   </form>
   <div>
    <section className="admin-world-preview" aria-labelledby="event-preview-heading">
     <h3 id="event-preview-heading">Xem trước mẫu thẻ</h3>
     <div className="events-shell"><WorldEventCard event={preview} upcoming={preview.startsAt>Date.now()} preview/></div>
    </section>
    <h3>Sự kiện đã lưu</h3>
    {!loaded?<p>Đang tải sự kiện…</p>:events.map(event=><article key={event.id} className="admin-world-entry">
     <h4>{event.title}</h4>
     <p>{event.description}</p>
     <p>{worldEventTemplates[event.template]} · {!event.enabled?'Đã ẩn':event.endsAt>0&&event.endsAt<=Date.now()?'Đã kết thúc':event.startsAt>Date.now()?'Sắp diễn ra':'Đang hiển thị'}</p>
     <button type="button" disabled={saving} aria-label={`Chỉnh sửa ${event.title}`} onClick={()=>edit(event)}>Chỉnh sửa</button>
    </article>)}
   </div>
  </div>
 </section>
}
