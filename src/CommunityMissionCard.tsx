import UserAvatar from './UserAvatar'
import {useEffect,useState} from 'react'
import {ArrowRight,Gift,CheckCircle2} from 'lucide-react'
import {useAuth} from './authState'
import './CommunityMissions.css'
export type MissionClaim={userId:string;postUrl:string;status:'pending'|'approved'|'rejected';requestedAt:number;note:string;expiresAt:number|null}
export type MissionData={remaining:number;quantity:number;previousRecipientCount?:number;previousRecipients?:{name:string;image:string|null;receivedAt:number}[];roundApprovedCount?:number;roundPendingCount?:number;previousQuantity?:number;addedQuantity?:number;approvedCount?:number;pendingCount?:number;startsAt?:number;endsAt?:number|null;feedback?:{baseClaimed:boolean;bonusClaimed:boolean};status?:'upcoming'|'active'|'ended';claim:MissionClaim|null;recipients?:{name:string;image:string|null;receivedAt:number}[];recipientCount?:number}
export function useCommunityMission(){
 const {user}=useAuth()
 const [data,setData]=useState<MissionData|null>(null),[error,setError]=useState(''),[version,setVersion]=useState(0)
 useEffect(()=>{const controller=new AbortController();setData(null);setError('');void fetch('/api/community-missions',{cache:'no-store',signal:controller.signal}).then(async r=>{if(!r.ok)throw Error('Chưa tải được nhiệm vụ. Vui lòng thử lại.');const next=await r.json();if(!controller.signal.aborted)setData(next)}).catch(e=>{if(!controller.signal.aborted)setError(e.message)});return()=>controller.abort()},[user?.id,version])
 return {data,error,reload:()=>setVersion(v=>v+1)}
}
export function ThreadsProof({data,compact=false}:{data:MissionData|null;compact?:boolean}){
 const people=data?.previousRecipients??[],count=data?.previousRecipientCount
 if(count==null||count===0)return null
 return <section className={`threads-proof${compact?' is-compact':''}`} aria-label="Bạn đã nhận Plus đợt trước"><div className="threads-proof-count"><CheckCircle2 size={22}/><div><strong>{count.toLocaleString('vi-VN')} bạn đã nhận Plus</strong><span>đã kể câu chuyện của mình và nhận 30 ngày Plus ở đợt trước</span></div></div><div className="threads-proof-faces">{people.slice(0,8).map((person,i)=><UserAvatar key={`${person.name}:${i}`} image={person.image} name={person.name}/>)}</div>{!!people.length&&<p className="threads-proof-names">{people.slice(0,3).map(p=>p.name).join(', ')}{count>3?' và những người bạn khác.':'.'}</p>}{compact?<a href="/missions?tab=events&mission=threads#threads-history">Xem những bạn đã nhận <ArrowRight size={14}/></a>:<details id="threads-history"><summary>Xem danh sách {count} bạn đã nhận</summary><ol>{people.map((person,i)=><li key={`${person.name}:${person.receivedAt}:${i}`}><UserAvatar image={person.image} name={person.name}/><div><strong>{person.name}</strong><small>Đã nhận 30 ngày Plus · {new Date(person.receivedAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</small></div><CheckCircle2 size={15}/></li>)}</ol></details>}</section>
}
export function CommunityMissionCard({featured=false}:{featured?:boolean}={}){
 const {data}=useCommunityMission()
 return <section className={featured?'mission-featured':'mission-home-card'}><div><span className="mission-featured-kicker"><Gift size={16}/> CHIA SẺ TRÊN THREADS</span><h2>Chia sẻ một chút.<br/><strong>Nhận 30 ngày Plus.</strong></h2><p>100 suất mới · Đăng trải nghiệm DUA Edu và gửi link để được duyệt.</p><ThreadsProof data={data} compact/><a className="mission-featured-cta" href="/missions?tab=events&mission=threads">Tham gia trên Threads<ArrowRight size={18}/></a></div>{featured&&<div className="mission-featured-art"><img src="/images/profile/pineapple-simple-v2.png" alt="Dứa mời bạn chia sẻ trải nghiệm trên Threads" width="1254" height="1254"/></div>}</section>
}
