import {useEffect,useState} from 'react'
import {ArrowRight,Gift,CalendarDays,Users,CheckCircle2} from 'lucide-react'
import {useAuth} from './authState'
import './CommunityMissions.css'
export type MissionClaim={userId:string;postUrl:string;status:'pending'|'approved'|'rejected';requestedAt:number;note:string;expiresAt:number|null}
type MissionData={remaining:number;quantity:number;startsAt?:number;endsAt?:number;status?:'upcoming'|'active'|'ended';claim:MissionClaim|null;recipients?:{name:string;image:string|null;receivedAt:number}[];recipientCount?:number}
export function useCommunityMission(){
 const {user}=useAuth()
 const [data,setData]=useState<MissionData|null>(null),[error,setError]=useState(''),[version,setVersion]=useState(0)
 useEffect(()=>{const controller=new AbortController();setData(null);setError('');void fetch('/api/community-missions',{cache:'no-store',signal:controller.signal}).then(async r=>{if(!r.ok)throw Error('Chưa tải được nhiệm vụ. Vui lòng thử lại.');const next=await r.json();if(!controller.signal.aborted)setData(next)}).catch(e=>{if(!controller.signal.aborted)setError(e.message)});return()=>controller.abort()},[user?.id,version])
 return {data,error,reload:()=>setVersion(v=>v+1)}
}
export function CommunityMissionCard({featured=false}:{featured?:boolean}={}){
 const {data}=useCommunityMission()
 const {user}=useAuth()
 if(!data)return null
 if(featured){
 const label=data.claim?.status==='approved'?'Xem phần thưởng':data.claim?'Xem bài đã gửi':data.status==='ended'?'Xem kết quả sự kiện':data.status==='upcoming'?'Khám phá sự kiện':'Tham gia nhận Plus'
 return <a className="mission-featured" href="/community/missions" aria-label="Chia sẻ trên Threads, nhận 1 tháng Plus"><div className="mission-featured-copy"><span className="mission-featured-kicker"><Gift size={16}/> SỰ KIỆN ĐẶC BIỆT · DUA EDU</span><h2>Chia sẻ trải nghiệm.<br/><strong>Nhận miễn phí 30 ngày Plus.</strong></h2><p>Chụp màn hình nội dung bạn thích trên DUA Edu, chia sẻ cảm nhận lên Threads và gửi bài để nhận quà.</p><div className="mission-featured-meta"><span><CalendarDays size={16}/>22/10–23/11/2026</span><span><Users size={16}/>Giới hạn {data.quantity} bạn</span></div><div className="mission-featured-actions"><span className="mission-featured-cta">{label}<ArrowRight size={18}/></span><span className="mission-featured-remaining">{data.status==='ended'?'Đã kết thúc':data.status==='upcoming'?'Mở từ ngày 22/10':!data.remaining?'Đã hết suất':`Còn ${data.remaining}/${data.quantity} suất`}</span></div></div><div className="mission-featured-art"><div className="mission-featured-medal"><Gift size={34}/><span>PLUS</span><strong>30 ngày</strong></div><img src="/images/profile/pineapple-simple-v2.png" alt="Dứa mời bạn nhận quà Plus" width="1254" height="1254"/><span className="mission-featured-reward"><CheckCircle2 size={16}/>Tự học & thực hành Plus</span></div></a>
 }
 if(data.claim?.status==='approved'||['student','admin'].includes(user?.role??'')||(!data.remaining&&!data.claim))return null
 return <a className="mission-home-card" href="/community/missions"><span className="mission-card-icon"><Gift size={26}/></span><div><small>NHIỆM VỤ CỘNG ĐỒNG</small><h2>{data.claim?'Xem trạng thái nhận Plus':'Chia sẻ trên Threads, nhận 1 tháng Plus'}</h2><p>{data.claim?.status==='pending'?'Bài chia sẻ của bạn đang chờ duyệt.':data.claim?.status==='rejected'?'Xem góp ý và bổ sung bài chia sẻ của bạn.':`22/10–23/11/2026 · Còn ${data.remaining}/${data.quantity} suất`}</p></div><ArrowRight size={22}/></a>
}
