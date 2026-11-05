import {feedbackCampaign as campaign} from './feedbackCampaign'
import './FeedbackEvent.css'
import {ArrowRight,CheckCircle2,Sparkles} from 'lucide-react'
import AppNavigation from './AppNavigation'
import EventHighlights from './EventHighlights'
import {useCommunityMission} from './CommunityMissionCard'
import type useLearningRoute from './useLearningRoute'
import './EventsPage.css'
const dateLabel=(at:number)=>new Date(at).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})
export default function EventsPage({route}:{route:ReturnType<typeof useLearningRoute>}) {
 const {data,error,reload}=useCommunityMission()
 return <div className="app-shell general-shell events-shell"><AppNavigation language={route.language} section="events" trail="Sự kiện" onLanguage={route.setLanguage} onSection={route.setSection}/><main className="events-main">
  <header className="events-header"><div><span className="events-eyebrow"><Sparkles size={15}/>HỌC VUI HƠN, QUÀ NHIỀU HƠN</span><h1>Sự kiện<span aria-hidden="true">.</span></h1></div><p>Một chút chia sẻ, thêm nhiều kết nối. <br/>Một chút nỗ lực, thêm những phần quà.</p></header>
  <section aria-labelledby="events-active-title"><div className="events-section-heading"><h2 id="events-active-title"><span className="events-live-dot"/>Đang diễn ra</h2><span>Chọn thử thách của bạn</span></div><EventHighlights/></section>
  <section className="feedback-ended-card" aria-label="Sự kiện đã kết thúc"><span>Đã kết thúc</span><h3>Chia sẻ trải nghiệm trên Threads · Plus 30 ngày</h3><p>Sự kiện đăng bài Threads đã khép lại. Bài đã gửi và kết quả duyệt vẫn được lưu.</p>{data?.endsAt&&<p>Kết thúc ngày {dateLabel(data.endsAt)}.</p>}{error&&<p role="alert">{error} <button onClick={reload}>Tải lại lịch sử</button></p>}<a href="/community/missions">Xem sự kiện cũ<ArrowRight size={15}/></a></section>
  <aside className="events-note"><CheckCircle2 size={18}/><p>Feedback được đối chiếu trước khi nhận Plus; phần thưởng thêm 16 ngày dành cho góp ý chi tiết và hữu ích. Quà đua top được gửi qua chuông thông báo sau khi chốt tuần. <a href={campaign.path}>Xem thể lệ nhận Plus<ArrowRight size={13}/></a></p></aside>
 </main></div>
}
