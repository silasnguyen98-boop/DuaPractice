import {battleMascot} from './teamBattleModel'
import './TeamBattle.css'
import './FeedbackEvent.css'
import {ArrowRight,Sparkles} from 'lucide-react'
import AppNavigation from './AppNavigation'
import EventHighlights from './EventHighlights'
import type useLearningRoute from './useLearningRoute'
import './EventsPage.css'
export default function EventsPage({route}:{route:ReturnType<typeof useLearningRoute>}) {
 return <div className="app-shell general-shell events-shell"><AppNavigation language={route.language} section="events" trail="Sự kiện" onLanguage={route.setLanguage} onSection={route.setSection}/><main className="events-main">
  <header className="events-header"><div><span className="events-eyebrow"><Sparkles size={15}/>HỌC VUI HƠN, QUÀ NHIỀU HƠN</span><h1>Sự kiện<span aria-hidden="true">.</span></h1></div><p>Một chút chia sẻ, thêm nhiều kết nối. <br/>Một chút nỗ lực, thêm những phần quà.</p></header>
  <section aria-labelledby="events-active-title"><div className="events-section-heading"><h2 id="events-active-title"><span className="events-live-dot"/>Đang diễn ra</h2><span>Chọn thử thách của bạn</span></div><a className="battle-event-link" href="/team-battle"><div><img src={battleMascot('a')} alt=""/><img src={battleMascot('b')} alt=""/><div><strong>Đấu đội Dưa &amp; Dừa</strong><span>Cùng kiếm XP · Cùng nhận thưởng khi đội chiến thắng</span></div></div><ArrowRight size={22}/></a><EventHighlights/></section>
  <a className="battle-event-link" href="/missions?tab=events"><div><div><strong>Nhiệm vụ sự kiện</strong><span>Chia sẻ Threads · 100 suất mới nhận Plus</span></div></div><ArrowRight size={22}/></a>
 <section className="events-archive"><h2>Sự kiện đã kết thúc</h2><a href="/community/feedback">Chia sẻ trải nghiệm · Nhận tới 30 ngày Plus</a></section>
 </main></div>
}
