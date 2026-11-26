import dailyMissionRewards from './dailyMissionRewards.json'
import {formatDua} from './duaCurrency.mjs'
import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowRight,BookOpen,Check,Code2,Coins,Gift,LockKeyhole,RefreshCw,Sparkles,Sprout,Zap} from 'lucide-react'
import {useAuth} from './authState'
import './DailyMissions.css'
type Mission={id:'theory'|'practice'|'xp'|'garden';title:string;description:string;progress:number;target:number;href:string;reward:number;complete:boolean;claimed:boolean}
type Missions={day:string;serverTime:number;endsAt:number;eligible:boolean;missions:Mission[];complete:number;total:number;bundle:{reward:number;complete:boolean;claimed:boolean};awarded?:number}
const number=formatDua
const icons={theory:BookOpen,practice:Code2,xp:Zap,garden:Sprout}
export default function DailyMissions(){
 const {user,loading,requestLogin}=useAuth()
 if(loading)return null
 if(!user)return <section className="daily-shop daily-shop-guest" id="daily-missions"><div><span className="daily-shop-kicker">TIỆM DỨA · NHIỆM VỤ MỖI NGÀY</span><h2>Làm việc nhỏ, rinh quà to!</h2><p>4 nhiệm vụ, thưởng từng món. Hoàn thành hết để mở thêm gói {number(dailyMissionRewards.bundle)} DUA.</p></div><button onClick={()=>requestLogin()}>Đăng nhập nhận nhiệm vụ<ArrowRight size={17}/></button></section>
 return <MissionSession key={user.id}/>
}
function MissionSession(){
 const [data,setData]=useState<Missions|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(''),[reward,setReward]=useState(0),[now,setNow]=useState(()=>Date.now()),[offset,setOffset]=useState(0)
 const alive=useRef(true),sequence=useRef(0),inFlight=useRef(false)
 const load=useCallback(async()=>{
  if(inFlight.current)return
  const version=++sequence.current
  try{
   const response=await fetch('/api/learning/daily-missions',{cache:'no-store'})
   const body=await response.json()
   if(!response.ok)throw Error(body.error||'Chưa mở được quầy nhiệm vụ.')
   if(alive.current&&version===sequence.current){setData(body);setError('');setOffset(body.serverTime-Date.now());setNow(body.serverTime)}
  }catch(e){if(alive.current&&version===sequence.current)setError(e instanceof Error?e.message:'Chưa mở được quầy nhiệm vụ.')}
 },[])
 useEffect(()=>{
  alive.current=true;void load()
  const update=()=>{if(!document.hidden)void load()}
  window.addEventListener('focus',update);window.addEventListener('datalab-progress-saved',update);window.addEventListener('datalab-daily-missions-changed',update);document.addEventListener('visibilitychange',update)
  const timer=setInterval(update,30000)
  return()=>{alive.current=false;++sequence.current;clearInterval(timer);window.removeEventListener('focus',update);window.removeEventListener('datalab-progress-saved',update);window.removeEventListener('datalab-daily-missions-changed',update);document.removeEventListener('visibilitychange',update)}
 },[load])
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()+offset),1000);return()=>clearInterval(timer)},[offset])
 const endsAt=data?.endsAt
 useEffect(()=>{if(!endsAt)return;const timer=setTimeout(()=>void load(),Math.max(0,Math.min(2147483647,endsAt-Date.now()-offset+100)));return()=>clearTimeout(timer)},[endsAt,offset,load])
 useEffect(()=>{if(!reward)return;const timer=setTimeout(()=>setReward(0),5000);return()=>clearTimeout(timer)},[reward])
 async function claim(mission:string){
  if(!data||inFlight.current)return
  inFlight.current=true;++sequence.current;setBusy(mission);setError('');setReward(0)
  try{
   const response=await fetch('/api/learning/daily-missions/claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mission,day:data.day})}),body=await response.json()
   if(!response.ok)throw Error(body.error||'Chưa nhận được quà. Thử lại nhé!')
   if(!alive.current)return
   setData(body);setOffset(body.serverTime-Date.now());setNow(body.serverTime);setReward(body.awarded??0)
   window.dispatchEvent(new Event('datalab-garden-changed'))
  }catch(e){if(alive.current){setError(e instanceof Error?e.message:'Chưa nhận được quà.');}}
  finally{inFlight.current=false;if(alive.current)setBusy('')}
 }
 const seconds=data?Math.max(0,Math.ceil((data.endsAt-now)/1000)):0,clock=`${String(Math.floor(seconds/3600)).padStart(2,'0')}:${String(Math.floor(seconds%3600/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`
 return <section className="daily-shop" id="daily-missions" aria-labelledby="daily-shop-title">
  <div className="daily-shop-awning" aria-hidden="true"/>
  <header className="daily-shop-header"><img src="/images/profile/pineapple-simple-v2.png" alt="Dứa, chủ tiệm nhiệm vụ" width="100" height="100"/><div><span className="daily-shop-kicker">TIỆM DỨA · QUẦY NHIỆM VỤ</span><h2 id="daily-shop-title">Làm việc nhỏ, rinh quà to!</h2><p>“Khách chăm học là tiệm chiều. Xong bốn việc, Dứa gói quà liền!”</p></div><div className="daily-shop-clock"><span>LÀM MỚI SAU</span><strong>{data?clock:'—'}</strong><small>00:00 · Giờ Việt Nam</small></div></header>
  {!data&&!error&&<p className="daily-shop-message" role="status">Dứa đang bày nhiệm vụ lên quầy…</p>}
  {error&&<div className="daily-shop-message" role="alert"><p>{error}</p><button onClick={()=>void load()} disabled={Boolean(busy)}><RefreshCw size={15}/>Tải lại nhiệm vụ</button></div>}
  {data&&<><div className="daily-shop-progress"><span><Sparkles size={16}/>{data.complete}/{data.total} nhiệm vụ đã xong</span><progress value={data.complete} max={data.total} aria-label="Tiến độ nhiệm vụ hôm nay"/></div>
   {!data.eligible&&<p className="daily-shop-message">Admin chỉ xem nhiệm vụ, không nhận thưởng.</p>}
   <div className="daily-shop-quests">{data.missions.map(mission=>{const Icon=icons[mission.id];return <article key={mission.id} className={`daily-quest${mission.claimed?' is-claimed':mission.complete?' is-ready':''}`}><span className="daily-quest-icon"><Icon size={24}/></span><div className="daily-quest-copy"><h3>{mission.title}</h3><p>{mission.description}</p><div className="daily-quest-progress"><progress value={mission.progress} max={mission.target} aria-label={mission.title}/><span>{mission.progress}/{mission.target}{mission.id==='xp'?' XP':''}</span></div></div><strong className="daily-quest-reward"><Coins size={15}/>{number(mission.reward)} <small>DUA</small></strong>{mission.claimed?<span className="daily-quest-claimed"><Check size={16}/>Đã nhận</span>:mission.complete?<button className="daily-quest-claim" disabled={Boolean(busy)||!data.eligible} onClick={()=>void claim(mission.id)}>{busy===mission.id?'Đang nhận…':'Nhận quà'}</button>:<a className="daily-quest-go" href={mission.href}>Đi thôi<ArrowRight size={15}/></a>}</article>})}</div>
   <div className={`daily-bundle${data.bundle.complete?' is-ready':''}${data.bundle.claimed?' is-open':''}`}><div className="daily-chest" aria-hidden="true"><div className="daily-chest-lid"/><div className="daily-chest-box"/><span>{data.bundle.claimed?'✦':'Đ'}</span><i>✦</i><i>✧</i></div><div className="daily-bundle-copy"><span>GÓI CHỐT QUẦY · XONG CẢ 4 NHIỆM VỤ</span><h3><Gift size={23}/>{number(data.bundle.reward)} <small>DUA</small></h3><p>{data.bundle.claimed?'Quà đã vào ví. Mai ghé tiệm, Dứa lại có việc mới!':data.bundle.complete?'Đủ bốn dấu rồi! Mở gói quà của bạn thôi.':'Nhận riêng từng phần thưởng và thêm gói lớn khi xong cả bốn.'}</p></div><button disabled={!data.bundle.complete||data.bundle.claimed||Boolean(busy)||!data.eligible} onClick={()=>void claim('bundle')}>{data.bundle.claimed?<><Check size={17}/>Đã mở gói</>:busy==='bundle'?'Đang mở…':data.bundle.complete?<><Gift size={17}/>Mở gói quà</>:<><LockKeyhole size={17}/>Còn {data.total-data.complete} nhiệm vụ</>}</button></div>
   <p className="daily-shop-fine">Mỗi quà nhận một lần/ngày. Chỉ tính bài hoàn thành lần đầu; các nhiệm vụ có thể tiến triển cùng lúc. Quà chưa nhận không chuyển sang ngày sau. Thưởng DUA không cộng thêm XP.</p>
  </>}
  <div className={`daily-shop-loot${reward?' is-visible':''}`} role="status" aria-live="polite">{reward>0&&<><Coins size={20}/><strong>+{number(reward)} DUA</strong><span>Đã cất vào ví của bạn!</span></>}</div>
 </section>
}
