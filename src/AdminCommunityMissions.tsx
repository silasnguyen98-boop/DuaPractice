import AdminFeedbackRewards from './AdminFeedbackRewards'
import {useEffect,useState} from 'react'
import type {MissionClaim} from './CommunityMissionCard'
import './CommunityMissions.css'

type Entry=MissionClaim&{id?:string;day?:string;name:string;email:string;disabled:number;reviewedAt:number|null}
type ReviewProps={reload:number;onChanged:()=>void}
const labels={pending:'Chờ duyệt',approved:'Đã duyệt',rejected:'Cần bổ sung'}
const dataPath='/api/admin/community-missions'
const localDate=(value:number)=>new Date(value).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})

function ThreadsMissionReviews({reload,onChanged,daily=false}:ReviewProps&{daily?:boolean}){
 const [status,setStatus]=useState<keyof typeof labels>('pending'),[page,setPage]=useState(1)
 const [data,setData]=useState<{claims:Entry[];total:number;pageSize:number}|null>(null)
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[notes,setNotes]=useState<Record<string,string>>({})
 const [saving,setSaving]=useState(false),[version,setVersion]=useState(0)
 const scope=daily?'scope=daily&':''
 useEffect(()=>{
  const controller=new AbortController()
  setData(null);setError('')
  void fetch(`${dataPath}?${scope}status=${status}&page=${page}`,{cache:'no-store',signal:controller.signal})
   .then(async response=>{
    const result=await response.json()
    if(!response.ok)throw Error(result.error||'Chưa tải được bài chia sẻ.')
    if(!controller.signal.aborted)setData(result)
   }).catch(error=>{if(!controller.signal.aborted)setError(error.message)})
  return()=>controller.abort()
 },[reload,status,page,version,scope])

 async function review(entry:Entry,next:'approved'|'rejected'){
  if(saving)return
  setSaving(true);setError('');setNotice('')
  const id=entry.id??entry.userId
  try{
   const response=await fetch(`${dataPath}/${encodeURIComponent(id)}${daily?'?scope=daily':''}`,{
    method:'PATCH',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({status:next,requestedAt:entry.requestedAt,note:notes[id]??''}),
   })
   const result=await response.json()
   if(!response.ok)throw Error(result.error||'Chưa duyệt được bài.')
   setNotice(next==='approved'?(daily?'Đã mở khóa rương vàng.':'Đã duyệt bài và xử lý phần thưởng.'):'Đã gửi góp ý để người dùng bổ sung.')
   setVersion(value=>value+1)
   onChanged()
  }catch(error){setError(error instanceof Error?error.message:'Chưa duyệt được bài.')}
  finally{setSaving(false)}
 }

 return <section className="admin-panel">
  <header className="admin-panel-heading"><div>
   <h2>{daily?'Duyệt Threads hằng ngày':'Threads · 100 suất mới · Lịch sử và bài chờ duyệt'}</h2>
   <p>{daily
    ?'Kiểm tra bài công khai, đúng tác giả, đăng vào ngày nhiệm vụ và kể về điều đã học cùng DUA Edu.'
    :'Kiểm tra bài công khai, tác giả, cảm nhận thật, ảnh chụp trên trang DUA Edu và tên DUA Edu trong bài. Không yêu cầu đánh giá tích cực hoặc số lượt tương tác.'}</p>
  </div></header>
  <div className="pro-claim-filters">{(Object.keys(labels) as (keyof typeof labels)[]).map(value=>
   <button key={value} disabled={saving} aria-pressed={value===status} onClick={()=>{setStatus(value);setPage(1)}}>{labels[value]}</button>,
  )}</div>
  {error&&<p role="alert" className="auth-error">{error} <button onClick={()=>setVersion(value=>value+1)}>Tải lại</button></p>}
  {notice&&<p role="status">{notice}</p>}
  {!data&&!error?<p>Đang tải bài chia sẻ…</p>:data&&<>
   {data.claims.length?<div className="admin-users-scroll"><table className="admin-users-table">
    <thead><tr><th>Người tham gia</th><th>Bài chia sẻ</th><th>{status==='approved'?(daily?'Ngày duyệt':'Ngày nhận / Thời hạn Plus'):'Kiểm tra và duyệt'}</th></tr></thead>
    <tbody>{data.claims.map(entry=>{
     const id=entry.id??entry.userId
     return <tr key={id}>
      <td><strong>{entry.name}</strong><span>{entry.email}</span><small>{localDate(entry.requestedAt)}</small>{Boolean(entry.disabled)&&<small>Tài khoản đã khóa</small>}</td>
      <td><a className="mission-admin-link" href={entry.postUrl} target="_blank" rel="noopener noreferrer">{entry.postUrl}</a></td>
      <td>{status==='pending'?<div className="mission-admin-actions">
        <textarea className="mission-admin-note" aria-label={`Góp ý cho ${entry.email}`} maxLength={500} placeholder="Lý do cần bổ sung (bắt buộc khi trả bài)" value={notes[id]??''} onChange={event=>setNotes({...notes,[id]:event.target.value})}/>
        <button disabled={saving||Boolean(entry.disabled)} onClick={()=>void review(entry,'approved')}>{daily?'Duyệt · mở khóa rương vàng':'Duyệt · cấp Plus 30 ngày'}</button>
        <button disabled={saving||Boolean(entry.disabled)||!notes[id]?.trim()} onClick={()=>void review(entry,'rejected')}>Yêu cầu bổ sung</button>
       </div>:status==='approved'?<div className="mission-admin-reward">
        <strong>{entry.reviewedAt?localDate(entry.reviewedAt):'—'}</strong>
        {!daily&&(entry.expiresAt?<><span>Hết hạn {localDate(entry.expiresAt)}</span><small>{entry.expiresAt>Date.now()?'Plus 30 ngày đã cấp':'Thời hạn thưởng đã kết thúc'}</small></>:<span>Giữ quyền Plus vĩnh viễn / Pro hiện có</span>)}
       </div>:<p>{entry.note||labels[status]}</p>}</td>
     </tr>
    })}</tbody>
   </table></div>:<p className="admin-empty">Chưa có bài {labels[status].toLowerCase()}.</p>}
   <div className="admin-pagination"><button disabled={saving||page===1} onClick={()=>setPage(page-1)}>Trang trước</button><span>Trang {page} / {Math.max(1,Math.ceil(data.total/data.pageSize))}</span><button disabled={saving||page*data.pageSize>=data.total} onClick={()=>setPage(page+1)}>Trang sau</button></div>
  </>}
 </section>
}

export default function AdminCommunityMissions(props:ReviewProps){
 const [tab,setTab]=useState<'feedback'|'threads'|'daily'>('threads')
 return <>
  <div className="pro-claim-filters">
   <button aria-pressed={tab==='feedback'} onClick={()=>setTab('feedback')}>Feedback · Đã kết thúc</button>
   <button aria-pressed={tab==='threads'} onClick={()=>setTab('threads')}>Threads · 100 suất mới</button>
   <button aria-pressed={tab==='daily'} onClick={()=>setTab('daily')}>Threads hằng ngày</button>
  </div>
  {tab==='feedback'?<AdminFeedbackRewards {...props}/>:<ThreadsMissionReviews key={tab} daily={tab==='daily'} {...props}/>}
 </>
}
