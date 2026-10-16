import { ArrowRight, BookOpen, Code2, Award, Map, Layers, Compass, Sparkles } from 'lucide-react'
import AppNavigation from './AppNavigation'
import type useLearningRoute from './useLearningRoute'
import './HomePage.css'

const destinations = [
  { href: '/theory', icon: BookOpen, number: '01', title: 'Hiểu từ nền tảng', text: 'Khám phá SQL, Python, thống kê và tư duy phân tích qua bài học tiếng Việt, ví dụ và hình minh họa.', label: 'Thư viện học tập' },
  { href: '/practice', icon: Code2, number: '02', title: 'Học bằng cách làm', text: 'Viết code ngay trong trình duyệt, chạy trên dữ liệu mẫu và kiểm tra kết quả để hiểu từng bước.', label: 'Thư viện thực hành' },
  { href: '/certification/sql', icon: Award, number: '03', title: 'Tiến tới chứng chỉ', text: 'Ôn luyện có định hướng với hướng dẫn HackerRank SQL, PL-300 và các chương trình chứng chỉ.', label: 'Luyện thi chứng chỉ' },
]
export default function HomePage({ route }: { route: ReturnType<typeof useLearningRoute> }) {
  return <div className="app-shell general-shell home-shell">
    <AppNavigation language={route.language} section="home" onLanguage={route.setLanguage} onSection={route.setSection} trail="Trang chủ" />
    <main className="home-main">
      <section className="home-hero">
        <div className="home-hero-copy"><p className="home-kicker"><span /> KHÔNG GIAN HỌC TẬP VỀ DỮ LIỆU</p><h1>Khám phá kiến thức.<br /><em>Mở rộng khả năng.</em></h1><p className="home-intro">DataLab là nơi bạn học hỏi, thực hành và khám phá thế giới dữ liệu. Kết nối kiến thức với trải nghiệm, theo nhịp học và mục tiêu của riêng bạn.</p><div className="home-actions"><a className="home-primary" href="/theory">Bắt đầu học<ArrowRight size={18} /></a><a className="home-secondary" href="/practice">Khám phá bài thực hành<Code2 size={18} /></a></div><p className="home-note">Một sản phẩm của DUA Edu · Nội dung bằng tiếng Việt</p></div>
        <div className="home-illustration" role="img" aria-label="Kiến thức, công cụ và thực hành kết nối trong không gian học tập DataLab">
          <div className="home-orbit home-orbit-outer" /><div className="home-orbit home-orbit-inner" />
          <div className="home-visual-center"><Layers size={35} strokeWidth={1.5} /><strong>data<span>lab</span></strong><span>Không gian học tập của bạn</span></div>
          <div className="home-visual-node home-node-knowledge"><BookOpen size={22} /><span>Kiến thức</span><i /></div>
          <div className="home-visual-node home-node-tools"><Compass size={22} /><span>Khám phá</span><i /></div>
          <div className="home-visual-node home-node-practice"><Code2 size={22} /><span>Thực hành</span><i /></div>
          <div className="home-visual-node home-node-growth"><Sparkles size={22} /><span>Phát triển</span><i /></div>
          <span className="home-visual-dot home-dot-one" /><span className="home-visual-dot home-dot-two" /><span className="home-visual-dot home-dot-three" />
        </div>
      </section>
      <section className="home-explore"><div className="home-section-heading"><p className="home-kicker">HỌC THEO CÁCH CỦA BẠN</p><h2>Một nơi để hiểu, làm và tiến bộ.</h2><p>Chọn điểm bắt đầu phù hợp với mục tiêu của bạn.</p></div><div className="home-cards">{destinations.map(({href, icon: Icon, number, title, text, label}) => <a className="home-card" href={href} key={href}><div className="home-card-top"><Icon size={24} /><span>{number}</span></div><h3>{title}</h3><p>{text}</p><span className="home-card-link">{label}<ArrowRight size={17} /></span></a>)}</div></section>
      <section className="home-roadmap"><div className="home-roadmap-icon"><Map size={30} /></div><div><p className="home-kicker">ĐI TỪNG BƯỚC, ĐI XA HƠN</p><h2>Chưa biết bắt đầu từ đâu?</h2><p>Khám phá lộ trình học để kết nối kiến thức với mục tiêu của bạn.</p></div><a href="/roadmap">Xem lộ trình<ArrowRight size={18} /></a></section>
      <footer className="home-footer"><span><strong>data<span>lab</span></strong> · Một sản phẩm của DUA Edu</span><a href="/my-learning">Việc học của tôi<ArrowRight size={14} /></a></footer>
    </main>
  </div>
}
