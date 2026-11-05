import {feedbackCampaign as campaign} from './feedbackCampaign'
import {useEffect,useState} from 'react'
import {ArrowRight,Gift,CheckCircle2} from 'lucide-react'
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
 if(featured)return <a className="mission-featured" href={campaign.path} aria-label="Góp ý trải nghiệm, nhận tới 30 ngày Plus"><div className="mission-featured-copy"><span className="mission-featured-kicker"><Gift size={16}/> SỰ KIỆN FEEDBACK · DUA EDU</span><h2>Góp ý trải nghiệm.<br/><strong>Nhận tới 30 ngày Plus.</strong></h2><p>Điền form feedback nhận 14 ngày Plus. Góp ý chi tiết, hữu ích, có tâm được tặng thêm 16 ngày.</p><div className="mission-featured-actions"><span className="mission-featured-cta">Gửi feedback<ArrowRight size={18}/></span><span className="mission-featured-remaining">Đang diễn ra</span></div></div><div className="mission-featured-art"><div className="mission-featured-medal"><Gift size={34}/><span>PLUS</span><strong>14 + 16 ngày</strong></div><img src="/images/profile/pineapple-simple-v2.png" alt="Dứa mời bạn góp ý trải nghiệm" width="1254" height="1254"/><span className="mission-featured-reward"><CheckCircle2 size={16}/>Góp ý thật, trải nghiệm tốt hơn</span></div></a>
 return <a className="mission-home-card" href={campaign.path}><span className="mission-card-icon"><Gift size={26}/></span><div><small>SỰ KIỆN FEEDBACK</small><h2>Góp ý trải nghiệm, nhận tới 30 ngày Plus</h2><p>Điền form nhận 14 ngày · Góp ý hữu ích thêm 16 ngày</p></div><ArrowRight size={22}/></a>
}
