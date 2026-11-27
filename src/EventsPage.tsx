import {useEffect,useState} from 'react'
import {ArrowRight,CalendarDays,Clock,Flag,Sparkles} from 'lucide-react'
import AppNavigation from './AppNavigation'
import CompanionArt from './CompanionArt'
import DesktopMenuArt from './DesktopMenuArt'
import {useCommunityMission} from './CommunityMissionCard'
import type {BattleData} from './teamBattleModel'
import {EventBooth,type WorldEvent} from './WorldEvents'
import type useLearningRoute from './useLearningRoute'
import WorldEventCard from './WorldEventCard'

export default function EventsPage({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {data:threads}=useCommunityMission()
 const [battleData,setBattleData]=useState<BattleData|null>(null)
 const [worldEvents,setWorldEvents]=useState<WorldEvent[]>([])
 const [worldTime,setWorldTime]=useState(Date.now)
 const [worldLoaded,setWorldLoaded]=useState(false)
 const [worldLoadError,setWorldLoadError]=useState(false)
 const [worldRequest,setWorldRequest]=useState(0)

 useEffect(()=>{
  const controller=new AbortController()
  void fetch('/api/team-battles',{signal:controller.signal,cache:'no-store'}).then(async response=>{
   if(!response.ok)return
   const data:BattleData=await response.json()
   if(!controller.signal.aborted)setBattleData(data)
  }).catch(()=>{})
  return ()=>controller.abort()
 },[])

 useEffect(()=>{
  const controller=new AbortController()
  let timer:number|undefined
  void fetch('/api/world/events?surface=board',{signal:controller.signal,cache:'no-store'}).then(async response=>{
   if(!response.ok)throw Error()
   const {events,serverTime}:{events:WorldEvent[];serverTime:number}=await response.json()
   if(controller.signal.aborted)return
   const offset=serverTime-Date.now()
   setWorldEvents(events)
   setWorldTime(serverTime)
   setWorldLoaded(true)
   setWorldLoadError(false)
   timer=window.setInterval(()=>setWorldTime(Date.now()+offset),30000)
  }).catch(()=>{if(!controller.signal.aborted)setWorldLoadError(true)})
  return ()=>{controller.abort();window.clearInterval(timer)}
 },[worldRequest])

 const published=worldEvents.filter(event=>event.enabled)
 const archived=published.filter(event=>event.endsAt>0&&event.endsAt<=worldTime).sort((a,b)=>b.endsAt-a.endsAt)
 const scheduled=published.filter(event=>!event.endsAt||event.endsAt>worldTime)
 const openEvents=scheduled.filter(event=>event.startsAt<=worldTime).sort((a,b)=>b.startsAt-a.startsAt)
 const upcomingEvents=scheduled.filter(event=>event.startsAt>worldTime)
 return <div className="app-shell general-shell events-shell">
  <AppNavigation language={route.language} section="events" trail="Sự kiện" onLanguage={route.setLanguage} onSection={route.setSection}/>
  <main className="events-main">
   <header className="events-hero">
    <div className="events-hero-copy">
     <span className="events-hero-tag"><Flag size={16} aria-hidden="true"/> Thế giới Dứa</span>
     <h1>Sự kiện</h1>
     <p>Chọn thử thách, nhập đội và kiếm phần thưởng cùng các bạn Dứa.</p>
     <a className="events-button" href="#events-board">Xem bảng sự kiện <ArrowRight size={17} aria-hidden="true"/></a>
    </div>
    <div className="events-hero-scene" aria-hidden="true">
     <div className="events-hero-halo"/>
     <Sparkles className="events-hero-spark" size={37}/>
     <div className="events-hero-booth"><EventBooth theme="gift"/></div>
     <div className="events-hero-mascot"><CompanionArt species="data-starter-lime" mood="happy"/></div>
     <div className="events-hero-chest"><DesktopMenuArt kind="missions"/></div>
    </div>
   </header>

   <section id="events-board" aria-labelledby="events-board-title">
    <div className="events-section-heading">
     <span className="events-section-icon"><DesktopMenuArt kind="events"/></span>
     <h2 id="events-board-title">Bảng sự kiện</h2>
    </div>
    <div className="events-card-grid">
     {openEvents.map(event=><WorldEventCard key={event.id} event={event} threads={threads} battle={battleData?.battle}/>)}
    </div>
    {worldLoadError?<p className="events-load-error">Chưa tải được lịch sự kiện. <button type="button" onClick={()=>setWorldRequest(request=>request+1)}>Thử lại</button></p>:
     !worldLoaded?<p className="events-load-error" role="status">Đang tải sự kiện…</p>:
     openEvents.length===0?<p className="events-load-error">Chưa có sự kiện đang diễn ra.</p>:null}
   </section>

   {upcomingEvents.length>0&&<section aria-labelledby="events-upcoming-title">
    <div className="events-section-heading">
     <span className="events-section-icon"><CalendarDays size={22} aria-hidden="true"/></span>
     <h2 id="events-upcoming-title">Sắp diễn ra</h2>
    </div>
    <div className="events-card-grid">{upcomingEvents.map(event=><WorldEventCard key={event.id} event={event} upcoming/>)}</div>
   </section>}

   {archived.length>0&&<section className="events-archive" aria-labelledby="events-archive-title">
    <h2 id="events-archive-title"><Clock size={17} aria-hidden="true"/> Sự kiện đã kết thúc</h2>
    <ul>{archived.map(event=><li key={event.id}><a href={event.href}>{event.title} <ArrowRight size={17} aria-hidden="true"/></a></li>)}</ul>
   </section>}
  </main>
 </div>
}
