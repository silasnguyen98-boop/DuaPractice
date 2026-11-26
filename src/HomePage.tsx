import DailyMissions from './DailyMissions'
import TeamBattleHomeCard from './TeamBattleHomeCard'
import SiteFooter from './SiteFooter'
import CourseCoverGraphic,{type GraphicKind} from './CourseCoverGraphic'
import {ArrowRight,BookOpen,Code2,Award,Flower2,HelpCircle,Trophy} from 'lucide-react'
import AppNavigation from './AppNavigation'
import type useLearningRoute from './useLearningRoute'
import './HomePage.css'
import './HomeEvents.css'
const starterCourses:{href:string;title:string;text:string;kind:GraphicKind;theme:string}[]=[
 {href:'/theory/da101',title:'Nhập môn Data',text:'Phân tích dữ liệu là gì? Data Analyst làm những công việc nào?',kind:'foundation',theme:'sand'},
 {href:'/theory/sql',title:'SQL cơ bản',text:'Từ câu SELECT đầu tiên đến lọc, tổng hợp và nối bảng.',kind:'sql',theme:'mint'},
 {href:'/theory/python',title:'Python cơ bản',text:'Làm quen với Python qua ví dụ và bài học có thể chạy thử.',kind:'python',theme:'blue'},
]
const destinations=[
 {href:'/theory',icon:BookOpen,title:'Tự học',text:'Bài học SQL, Python, thống kê và tư duy phân tích bằng tiếng Việt.',label:'Xem các lớp tự học'},
 {href:'/practice',icon:Code2,title:'Thực hành',text:'Bài tập có dữ liệu mẫu. Viết code, chạy thử và kiểm tra kết quả trên web.',label:'Chọn bài tập'},
 {href:'/certification/sql',icon:Award,title:'Chứng chỉ',text:'Hướng dẫn ôn HackerRank SQL và PL-300 Power BI.',label:'Xem hướng dẫn'},
]
export default function HomePage({route}:{route:ReturnType<typeof useLearningRoute>}){
 return <div className="app-shell general-shell home-shell"><AppNavigation language={route.language} section="home" onLanguage={route.setLanguage} onSection={route.setSection} trail="Trang chủ"/>
 <main className="home-main">
 <section className="home-hero" aria-labelledby="home-title"><div className="home-hero-copy"><p className="home-eyebrow">DUA Edu</p><h1 id="home-title">Học SQL, Python<br/>và phân tích dữ liệu.</h1><p className="home-intro">Đọc bài học, làm bài tập và trao đổi với những người cùng học Data. Bạn có thể bắt đầu từ kiến thức cơ bản hoặc chọn đúng phần mình cần.</p><div className="home-actions"><a className="home-primary" href="/theory">Xem lớp tự học<ArrowRight size={17}/></a><a className="home-secondary" href="/practice">Làm bài tập<ArrowRight size={17}/></a></div><p className="home-returning">Đang học dở? <a href="/my-learning">Tiếp tục việc học của bạn →</a></p></div><a className="home-featured-class" href="/roadmap"><div className="home-featured-art"><CourseCoverGraphic kind="workflow"/></div><div className="home-featured-copy"><span>SQL · Python · Phân tích dữ liệu</span><h2>Lộ trình học Data</h2><p>Xem các kỹ năng cần học và chọn lớp phù hợp với mục tiêu của bạn.</p><strong>Chọn lộ trình<ArrowRight size={17}/></strong></div></a></section>
 <DailyMissions/>
 <TeamBattleHomeCard/>
 <section className="home-explore" aria-labelledby="home-explore-title"><div className="home-section-heading"><h2 id="home-explore-title">Nội dung học tập</h2><a href="/roadmap">Xem lộ trình<ArrowRight size={16}/></a></div><div className="home-cards">{destinations.map(({href,icon:Icon,title,text,label})=><a className="home-card" href={href} key={href}><Icon size={24} strokeWidth={1.6}/><h3>{title}</h3><p>{text}</p><span className="home-card-link">{label}<ArrowRight size={17}/></span></a>)}</div></section><section className="home-starters" aria-labelledby="home-starters-title"><div className="home-section-heading"><div><h2 id="home-starters-title">Bắt đầu với những lớp này</h2><p>Các lớp nền tảng để tự học theo thứ tự của bạn.</p></div><a href="/theory">Tất cả lớp học<ArrowRight size={16}/></a></div><div className="home-starter-grid">{starterCourses.map(item=><a className={`home-starter-course home-starter-${item.theme}`} href={item.href} key={item.href}><div className="home-starter-cover"><CourseCoverGraphic kind={item.kind}/></div><div className="home-starter-body"><h3>{item.title}</h3><p>{item.text}</p><span>Xem bài học<ArrowRight size={16}/></span></div></a>)}</div></section>
 <section className="home-community" aria-labelledby="home-community-title"><div className="home-section-heading"><h2 id="home-community-title">Bản đồ & cộng đồng</h2></div><div className="home-community-grid"><a className="home-world-invite" href="/world"><img src="/images/world/map-home-preview.png" alt="Bản đồ DUA: các khu tự học, thực hành, Vườn DUA và đấu trường" loading="lazy" width="1560" height="1060"/><span className="home-world-invite-copy"><strong>Bản đồ DUA</strong><span>Mở bản đồ<ArrowRight size={17}/></span></span></a><div className="home-community-links"><p>Ghé các khu trên bản đồ hoặc mở trực tiếp bên dưới.</p><a href="/garden"><Flower2 size={21}/><div><h3>Vườn DUA</h3><p>Chăm vườn, nuôi thú và ghé thăm bạn bè.</p></div><ArrowRight size={17}/></a><a href="/arena"><HelpCircle size={21}/><div><h3>Đấu trường tri thức</h3><p>Trả lời câu hỏi, thi đấu cùng người học khác.</p></div><ArrowRight size={17}/></a><a href="/leaderboard"><Trophy size={21}/><div><h3>Bảng xếp hạng</h3><p>Xem tiến độ và thứ hạng học tập.</p></div><ArrowRight size={17}/></a><a className="home-community-discussion" href="https://www.facebook.com/groups/duaeducommunity" target="_blank" rel="noopener noreferrer">Tham gia nhóm Facebook học tập ↗</a></div></div></section>
 <div className="home-resources"><div><h2>Tài nguyên học tập</h2><p>Dataset, tài liệu và công cụ dùng khi học.</p></div><a href="/resources">Mở kho tài nguyên<ArrowRight size={17}/></a></div>
 <SiteFooter/></main></div>
}
