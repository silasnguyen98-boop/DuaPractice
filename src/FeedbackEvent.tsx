import {ArrowRight,Gift,MessageSquare} from 'lucide-react'
import AppNavigation from './AppNavigation'
import type useLearningRoute from './useLearningRoute'
import './CommunityMissions.css'
import './CommunityMissionGame.css'
import './FeedbackEvent.css'
export default function FeedbackEvent({route}:{route:ReturnType<typeof useLearningRoute>}){
 return <div className="app-shell general-shell"><AppNavigation language={route.language} section="missions" trail="Feedback · Đã kết thúc" onLanguage={route.setLanguage} onSection={route.setSection}/><main className="missions-main mission-game feedback-event"><a className="mission-back" href="/events">← Sự kiện</a><div className="mission-ended-banner"><strong>Sự kiện chia sẻ trải nghiệm đã kết thúc.</strong> Không nhận feedback mới để tham gia chương trình Plus.</div><header className="mission-hero"><div><p className="mission-eyebrow"><MessageSquare size={18}/> SỰ KIỆN ĐÃ KẾT THÚC</p><h1>Cảm ơn bạn<br/><em>đã góp ý cùng Dứa!</em></h1><p>Các phần thưởng Plus đã cấp được giữ nguyên. Phản hồi gửi trước khi kết thúc vẫn được DUA Edu đối chiếu.</p><a className="mission-primary" href="/missions?tab=events&mission=threads">Chia sẻ Threads · 100 suất mới<ArrowRight size={17}/></a></div><div className="mission-pineapple"><img src="/images/profile/pineapple-simple-v2.png" alt="Dứa cảm ơn những người đã góp ý" width="1254" height="1254"/><div className="mission-game-prize"><Gift size={21}/><strong>CẢM ƠN BẠN!</strong></div></div></header><p>Phần thưởng sự kiện cũ: 14 ngày Plus sau đối chiếu form, thêm 16 ngày cho góp ý hữu ích. Xem phần thưởng đã nhận trong hồ sơ và chuông thông báo.</p><a href="/profile#profile-membership-title">Xem gói tài khoản<ArrowRight size={15}/></a></main></div>
}
