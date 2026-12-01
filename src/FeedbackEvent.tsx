import {useEffect, useState} from 'react'
import {ArrowRight, Gift, MessageSquare} from 'lucide-react'
import survey from '../server/feedback-survey.json'
import AppNavigation from './AppNavigation'
import CompanionArt from './CompanionArt'
import type {WorldEvent} from './WorldEvents'
import type useLearningRoute from './useLearningRoute'
import './CommunityMissions.css'
import './CommunityMissionGame.css'
import './FeedbackEvent.css'

export default function FeedbackEvent({route}:{route:ReturnType<typeof useLearningRoute>}){
 const [status, setStatus] = useState<'loading'|'open'|'closed'|'error'>('loading')
 const [request, setRequest] = useState(0)

 useEffect(()=>{
  const controller = new AbortController()
  void fetch('/api/world/events?surface=board',{cache:'no-store',signal:controller.signal}).then(async response=>{
   if(!response.ok) throw Error()
   const {events, serverTime}:{events:WorldEvent[];serverTime:number} = await response.json()
   if(controller.signal.aborted) return
   const event = events.find(item=>item.id===survey.id)
   const isOpen = event?.enabled && event.startsAt<=serverTime && (!event.endsAt || event.endsAt>serverTime)
   setStatus(isOpen?'open':'closed')
  }).catch(()=>{if(!controller.signal.aborted) setStatus('error')})
  return ()=>controller.abort()
 },[request])

 return <div className="app-shell general-shell">
  <AppNavigation language={route.language} section="events" trail="Góp ý trải nghiệm" onLanguage={route.setLanguage} onSection={route.setSection}/>
  <main className="missions-main mission-game feedback-event">
   <a className="mission-back" href="/events">← Sự kiện</a>
   <header className="mission-hero">
    <div>
     <p className="mission-eyebrow"><MessageSquare size={18} aria-hidden="true"/> Khảo sát DUA Edu</p>
     <h1>Góp ý trải nghiệm,<br/><em>nhận quà</em></h1>
     <div className="feedback-invitation">
      <p>Chào bạn,</p>
      <p>Nhằm thấu hiểu người dùng và không ngừng cải thiện sản phẩm, team Dứa rất mong nhận được những chia sẻ và góp ý của bạn thông qua form khảo sát này. Mỗi ý kiến đóng góp đều rất quý giá, giúp chúng mình mang đến những trải nghiệm học tập ngày càng tốt hơn.</p>
      {status==='open'&&<p>🎁 <strong>Thay lời cảm ơn</strong>, team Dứa xin gửi tặng bạn <strong>một món quà bí mật</strong> sau khi hoàn thành form feedback và <strong>một món quà to bự</strong> cho những bạn feedback có tâm!</p>}
      <p>Cảm ơn bạn đã dành thời gian đồng hành và góp ý để Dứa ngày càng hoàn thiện hơn mỗi ngày! 💚</p>
     </div>
     {status==='open'&&<a className="mission-primary" href={survey.formUrl} target="_blank" rel="noopener noreferrer">Mở form góp ý<ArrowRight size={17} aria-hidden="true"/></a>}
     {status==='closed'&&<p role="status">Sự kiện hiện chưa nhận phản hồi.</p>}
     {status==='loading'&&<p role="status">Đang tải thông tin sự kiện…</p>}
     {status==='error'&&<p role="alert">Chưa tải được thông tin sự kiện. <button type="button" onClick={()=>{setStatus('loading');setRequest(value=>value+1)}}>Thử lại</button></p>}
    </div>
    <div className="mission-pineapple" aria-hidden="true">
     <CompanionArt species="data-starter-lime" mood="happy"/>
     <div className="mission-game-prize"><Gift size={21}/><strong>QUÀ BÍ MẬT</strong></div>
    </div>
   </header>
  </main>
 </div>
}
