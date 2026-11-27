import {formatDua} from './duaCurrency.mjs'
import {useCallback,useEffect,useRef,useState} from 'react'
import {
 ArrowRight,BookOpen,Check,Clock3,Code2,Coins,ExternalLink,Gem,GraduationCap,LockKeyhole,
 MessageCircle,RefreshCw,ScrollText,Send,Sparkles,Sprout,Target,X,Zap,
} from 'lucide-react'
import {useAuth} from './authState'
import CompanionArt from './CompanionArt'
import './DailyMissions.css'

const api='/api/learning/daily-missions'
const icons={teacher:GraduationCap,theory:BookOpen,practice:Code2,xp:Zap,garden:Sprout,quiz:Target,threads:MessageCircle}
const chestNames={silver:'Rương bạc',gold:'Rương vàng',diamond:'Rương kim cương'}
type Tier=keyof typeof chestNames
type Chest={tier:Tier;complete:boolean;claimed:boolean;amount?:number}
type Mission=Chest&{id:keyof typeof icons;title:string;description:string;progress:number;target:number;href?:string}
type Thread={status:'pending'|'approved'|'rejected';postUrl:string;note:string}
type Carryover={day:string;id:'threads'|'bundle';tier:Tier}
type Missions={
 day:string;serverTime:number;endsAt:number;eligible:boolean;missions:Mission[];complete:number;total:number;
 bundle:Chest;thread:Thread|null;carryover:Carryover[];awarded?:number
}

function ChestArt({tier,open=false}:{tier:Tier;open?:boolean}){
 return <span className="mission-chest-art" data-tier={tier} data-open={open||undefined} aria-hidden="true">
  <span className="mission-chest-glow"/><span className="mission-chest-base"/><span className="mission-chest-lid"/>
  <span className="mission-chest-lock">{tier==='diamond'?<Gem/>:<span/>}</span>
  <Sparkles className="mission-chest-sparkles"/>
 </span>
}

function BoardHero({clock,children}:{clock?:string;children?:React.ReactNode}){
 return <header className="mission-board-hero">
  <div className="mission-board-copy">
   <p className="mission-board-label"><ScrollText size={17}/> Nhiệm vụ hằng ngày</p>
   <h2 id="daily-board-title">Hành trình hôm nay</h2>
   <p>Mỗi nhiệm vụ mở một rương. Hoàn thành cả bảy để mở rương kim cương.</p>
   {clock&&<p className="mission-board-clock"><Clock3 size={16}/> Làm mới sau <strong>{clock}</strong></p>}
   {children}
  </div>
  <div className="mission-board-illustration" aria-hidden="true">
   <Sparkles className="mission-hero-star"/><CompanionArt species="data-starter-lime" outfit={{top:'outfit-data-field',accessory:'outfit-data-cap'}} animated={false}/>
   <ChestArt tier="gold"/>
  </div>
 </header>
}

export default function DailyMissions(){
 const {user,loading,requestLogin}=useAuth()
 if(loading)return <p role="status" className="mission-board-message">Đang tải nhiệm vụ…</p>
 if(!user)return <section className="mission-board" id="daily-missions" aria-labelledby="daily-board-title">
  <BoardHero><button className="mission-board-action" onClick={()=>requestLogin()}>Đăng nhập để bắt đầu <ArrowRight size={17}/></button></BoardHero>
 </section>
 return <MissionSession key={user.id}/>
}

function MissionSession(){
 const [data,setData]=useState<Missions|null>(null)
 const [error,setError]=useState(''),[busy,setBusy]=useState('')
 const [reward,setReward]=useState<{amount:number;tier:Tier}|null>(null)
 const [now,setNow]=useState(()=>Date.now()),[offset,setOffset]=useState(0)
 const [postUrl,setPostUrl]=useState(''),[accepted,setAccepted]=useState(false),[threadError,setThreadError]=useState('')
 const alive=useRef(true),sequence=useRef(0),inFlight=useRef(false)
 const popup=useRef<HTMLDialogElement>(null)
 const followedLink=useRef(false)
 const acceptData=useCallback((body:Missions)=>{
  setData(body);setOffset(body.serverTime-Date.now());setNow(body.serverTime)
 },[])

 const load=useCallback(async()=>{
  if(inFlight.current)return
  const version=++sequence.current
  try{
   const response=await fetch(api,{cache:'no-store'})
   const body=await response.json()
   if(!response.ok)throw Error(body.error||'Chưa tải được bảng nhiệm vụ.')
   if(alive.current&&version===sequence.current){acceptData(body);setError('')}
  }catch(reason){if(alive.current&&version===sequence.current)setError(reason instanceof Error?reason.message:'Chưa tải được bảng nhiệm vụ.')}
 },[acceptData])

 useEffect(()=>{
  alive.current=true;void load()
  const update=()=>{if(!document.hidden)void load()}
  window.addEventListener('focus',update)
  window.addEventListener('datalab-progress-saved',update)
  document.addEventListener('visibilitychange',update)
  const timer=setInterval(update,30000)
  return()=>{alive.current=false;++sequence.current;clearInterval(timer);window.removeEventListener('focus',update)
   window.removeEventListener('datalab-progress-saved',update);document.removeEventListener('visibilitychange',update)}
 },[load])
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()+offset),1000);return()=>clearInterval(timer)},[offset])
 const endsAt=data?.endsAt
 useEffect(()=>{
  if(!endsAt)return
  const timer=setTimeout(()=>void load(),Math.max(0,endsAt-Date.now()-offset+150))
  return()=>clearTimeout(timer)
 },[endsAt,offset,load])
 useEffect(()=>{if(reward&&popup.current&&!popup.current.open)popup.current.showModal()},[reward])
 useEffect(()=>{
  if(!data||followedLink.current)return
  const anchor=location.hash.slice(1)
  if(!['daily-threads','daily-threads-carryover'].includes(anchor))return
  const target=document.getElementById(anchor)
  if(target){followedLink.current=true;target.scrollIntoView({block:'start'})}
 },[data])

 async function mutate(path:'claim'|'threads', action:string, payload:Record<string,unknown>, tier?:Tier){
  if(!data||inFlight.current)return
  inFlight.current=true;++sequence.current;setBusy(action);setError('');setThreadError('')
  try{
   const response=await fetch(`${api}/${path}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
   const body=await response.json()
   if(!response.ok)throw Error(body.error||'Chưa lưu được nhiệm vụ. Thử lại nhé!')
   if(!alive.current)return
   acceptData(body)
   if(tier&&body.awarded){
    setReward({amount:body.awarded,tier})
    window.dispatchEvent(new Event('datalab-garden-changed'))
   }
   if(path==='threads'){setPostUrl('');setAccepted(false)}
  }catch(reason){
   if(alive.current)(path==='threads'?setThreadError:setError)(reason instanceof Error?reason.message:'Chưa lưu được nhiệm vụ.')
  }finally{inFlight.current=false;if(alive.current)setBusy('')}
 }
 function claim(id:string,tier:Tier,day=data?.day){
  void mutate('claim',`${day}:${id}`,{mission:id,day},tier)
 }

 const seconds=data?Math.max(0,Math.ceil((data.endsAt-now)/1000)):0
 const clock=data?[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(value=>String(value).padStart(2,'0')).join(':'):undefined
 const missing=data?data.total-data.complete:0

 return <section className="mission-board" id="daily-missions" aria-labelledby="daily-board-title">
  <BoardHero clock={clock}/>
  {!data&&!error&&<p className="mission-board-message" role="status">Đang tải nhiệm vụ…</p>}
  {error&&<div className="mission-board-message is-error" role="alert"><p>{error}</p><button type="button" className="mission-quiet" onClick={()=>void load()} disabled={!!busy}><RefreshCw size={15}/> Tải lại</button></div>}
  {data&&<>
   <section className="mission-finale" data-ready={data.bundle.complete||undefined} aria-labelledby="mission-finale-title">
    <div className="mission-finale-art"><ChestArt tier="diamond" open={data.bundle.claimed}/></div>
    <div className="mission-finale-copy">
     <h3 id="mission-finale-title">Rương kim cương</h3>
     <p><strong>{data.complete}/{data.total}</strong> nhiệm vụ hoàn thành</p>
     <div className="mission-stamps" role="progressbar" aria-label="Tiến độ nhiệm vụ hôm nay" aria-valuemin={0} aria-valuemax={data.total} aria-valuenow={data.complete}>
      {data.missions.map(mission=>{const Icon=mission.complete?Check:icons[mission.id];return <span key={mission.id} data-done={mission.complete||undefined} title={mission.title}><Icon size={17} aria-hidden="true"/></span>})}
     </div>
    </div>
    <div className="mission-finale-action">
     {data.bundle.claimed?<span className="mission-receipt"><Check size={17}/>{data.bundle.amount!==undefined?`+${formatDua(data.bundle.amount)} DUA`:'Đã mở rương'}</span>:data.bundle.complete
      ?<button type="button" className="mission-board-action" disabled={!!busy||!data.eligible} onClick={()=>claim('bundle','diamond')}><Gem size={17}/>{busy===`${data.day}:bundle`?'Đang mở…':'Mở rương kim cương'}</button>
      :<span className="mission-locked"><LockKeyhole size={16}/> Còn {missing} nhiệm vụ</span>}
    </div>
   </section>

   {!!data.carryover.length&&<section className="mission-carryover" id="daily-threads-carryover" aria-labelledby="mission-carryover-title">
    <h3 id="mission-carryover-title">Rương mở khóa sau khi duyệt Threads</h3>
    {data.carryover.map(entry=><div key={`${entry.day}:${entry.id}`}>
     <span>{entry.day.split('-').reverse().join('/')} · {chestNames[entry.tier]}</span>
     <button className="mission-board-action" type="button" disabled={!!busy||!data.eligible} onClick={()=>claim(entry.id,entry.tier,entry.day)}>Mở rương</button>
    </div>)}
   </section>}

   {!data.eligible&&<p className="mission-board-message">Tài khoản quản trị có thể xem tiến độ. Rương dành cho người học.</p>}
   <div className="mission-quest-grid">
    {data.missions.map(mission=>{
     const Icon=icons[mission.id],pending=mission.id==='threads'&&data.thread?.status==='pending'
     return <article className="mission-quest" id={`daily-${mission.id}`} key={mission.id} data-tier={mission.tier}
      data-state={mission.claimed?'opened':mission.complete?'ready':pending?'pending':'active'}>
      <div className="mission-quest-head">
       <span className="mission-quest-icon"><Icon size={21} aria-hidden="true"/></span>
       <div><h3>{mission.title}</h3><p>{mission.description}</p></div>
      </div>
      <div className="mission-quest-progress">
       <progress value={mission.progress} max={mission.target} aria-label={mission.title}/>
       <span>{mission.progress}/{mission.target}{mission.id==='xp'?' XP':''}</span>
      </div>
      <div className="mission-quest-footer">
       <span className="mission-chest-label"><ChestArt tier={mission.tier} open={mission.claimed}/>{chestNames[mission.tier]}</span>
       {mission.claimed?<span className="mission-receipt"><Check size={15}/>{mission.amount!==undefined?`+${formatDua(mission.amount)} DUA`:'Đã mở'}</span>:mission.complete
        ?<button type="button" className="mission-board-action" disabled={!!busy||!data.eligible} aria-label={`Mở ${chestNames[mission.tier].toLowerCase()} cho ${mission.title}`} onClick={()=>claim(mission.id,mission.tier)}>{busy===`${data.day}:${mission.id}`?'Đang mở…':'Mở rương'}</button>
        :mission.href?<a className="mission-quiet" href={mission.href}>Đi làm <ArrowRight size={15}/></a>
        :pending?<span className="mission-locked"><Clock3 size={16}/> Chờ duyệt</span>:null}
      </div>
      {mission.id==='threads'&&!mission.complete&&data.eligible&&<div className="mission-threads-form">
       {pending&&data.thread?<p role="status">Bài đã gửi đang chờ duyệt. <a href={data.thread.postUrl} target="_blank" rel="noopener noreferrer">Xem bài đã gửi</a></p>:
        <form onSubmit={event=>{event.preventDefault();void mutate('threads','thread-submit',{postUrl,accepted,day:data.day})}}>
         {data.thread?.status==='rejected'&&<p className="mission-inline-error">{data.thread.note}</p>}
         <label>Link bài viết trên Threads<input type="url" placeholder="Dán link bài Threads của bạn" value={postUrl} maxLength={500} required onChange={event=>setPostUrl(event.target.value)}/></label>
         <p>Đăng bài trong ngày và nhắc đến DUA Edu. <a href="https://www.threads.com/" target="_blank" rel="noopener noreferrer">Mở Threads <ExternalLink size={13}/></a></p>
         <label className="mission-threads-consent"><input type="checkbox" checked={accepted} required onChange={event=>setAccepted(event.target.checked)}/> Đây là bài viết công khai do mình đăng.</label>
         <button className="mission-board-action" type="submit" disabled={!!busy||!accepted||!postUrl.trim()}>{busy==='thread-submit'?'Đang gửi…':'Gửi duyệt'} <Send size={15}/></button>
         {threadError&&<p className="mission-inline-error" role="alert">{threadError}</p>}
        </form>}
      </div>}
     </article>
    })}
   </div>
   <p className="mission-board-fine">Bảng làm mới lúc 00:00 giờ Việt Nam. Mỗi rương mở một lần. Nếu Threads được duyệt muộn, rương vừa mở khóa vẫn chờ bạn.</p>
  </>}

  {reward&&<dialog className="mission-reveal" ref={popup} aria-labelledby="mission-reveal-title" onClose={()=>setReward(null)}>
   <button className="mission-reveal-close" type="button" aria-label="Đóng" onClick={()=>popup.current?.close()}><X size={20}/></button>
   <ChestArt tier={reward.tier} open/>
   <h3 id="mission-reveal-title">Đã mở {chestNames[reward.tier].toLowerCase()}</h3>
   <strong><Coins size={22}/> +{formatDua(reward.amount)} DUA</strong>
   <p>Phần thưởng đã vào ví.</p>
   <button className="mission-board-action" type="button" onClick={()=>popup.current?.close()}>Tiếp tục <ArrowRight size={16}/></button>
  </dialog>}
 </section>
}
