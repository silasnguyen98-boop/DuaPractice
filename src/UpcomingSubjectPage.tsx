import { ArrowRight, ArrowUpRight, ChartNoAxesCombined, Sparkles, Database, Check, Workflow } from 'lucide-react'
import AppNavigation from './AppNavigation'
import type { LearningRoute } from './routeModel'

const subjects = {
  'power-bi': { label: 'Power BI', icon: ChartNoAxesCombined },
  ai: { label: 'AI cho Data Analyst', icon: Sparkles },
} as const

const powerBiCourses = [
  {
    title: 'Power BI vỡ lòng',
    category: 'CĂN BẢN',
    description: 'Nền tảng để học cách kết nối dữ liệu, làm sạch, tạo model và dựng báo cáo đơn giản.',
    href: '/elearning/power-bi',
  },
  {
    title: 'Power BI UI/UX - Nghệ thuật kể chuyện bằng dữ liệu',
    category: 'THIẾT KẾ DASHBOARD',
    description: 'Học cách thiết kế dashboard, bố cục trực quan và truyền tải insight bằng storytelling dữ liệu.',
    href: '/elearning/power-bi-ui-ux-nghe-thuat-ke-chuyen-bang-du-lieu',
  },
  {
    title: 'Bình dân học Data',
    category: 'PHÂN TÍCH ĐA CÔNG CỤ',
    description: 'Kết hợp Power BI với các công cụ khác để xây dựng quy trình phân tích thực tế và dễ tiếp cận hơn.',
    href: 'https://duadata.net/courses/binh-dan-hoc-data',
  },
] as const

const aiTopics = [
  {
    title: 'Tổng quan về AI',
    description: 'Phân biệt AI, machine learning, deep learning và AI tạo sinh; hiểu đúng khả năng, giới hạn và cách chọn bài toán phù hợp.',
  },
  {
    title: 'Công cụ AI cho Data Analyst',
    description: 'Làm quen với trợ lý AI phổ biến và cách chọn công cụ theo tác vụ: nghiên cứu, phân tích, viết code, trực quan hóa và trình bày.',
  },
  {
    title: 'Generative AI (AI tạo sinh)',
    description: 'Dùng mô hình ngôn ngữ lớn để tóm tắt, phân loại, trích xuất thông tin, tạo nội dung và hỗ trợ khám phá dữ liệu.',
  },
  {
    title: 'Prompting và làm việc với ngữ cảnh',
    description: 'Viết yêu cầu có mục tiêu, ngữ cảnh, ràng buộc và định dạng đầu ra; tinh chỉnh prompt theo tiêu chí kiểm tra được.',
  },
  {
    title: 'AI hỗ trợ SQL, Excel và Python',
    description: 'Tạo và giải thích truy vấn, công thức, script; tìm lỗi, tối ưu và biến yêu cầu nghiệp vụ thành các bước phân tích.',
  },
  {
    title: 'AI trong làm sạch và phân tích dữ liệu',
    description: 'Hỗ trợ khám phá dữ liệu, phát hiện bất thường, gợi ý giả thuyết và diễn giải kết quả mà vẫn kiểm tra bằng dữ liệu gốc.',
  },
  {
    title: 'AI cho trực quan hóa và kể chuyện dữ liệu',
    description: 'Phát triển câu hỏi phân tích, chọn biểu đồ, viết insight và tạo bản nháp nội dung cho báo cáo hoặc dashboard.',
  },
  {
    title: 'Kiểm chứng kết quả và hạn chế hallucination',
    description: 'Đối chiếu số liệu, chạy thử code, kiểm tra nguồn và giả định; nhận biết câu trả lời nghe hợp lý nhưng sai.',
  },
  {
    title: 'Bảo mật, đạo đức và quản trị dữ liệu',
    description: 'Nhận diện dữ liệu nhạy cảm, ẩn danh trước khi dùng công cụ AI và tuân thủ quy định của tổ chức.',
  },
  {
    title: 'Tự động hóa quy trình với AI',
    description: 'Kết nối các bước thu thập, xử lý, phân tích và báo cáo; thiết kế quy trình có con người kiểm tra ở bước quan trọng.',
  },
  {
    title: 'Dự án thực hành cuối khóa',
    description: 'Giải quyết một bài toán phân tích từ yêu cầu đến báo cáo, ghi lại cách dùng AI, bước kiểm chứng và phần việc do analyst quyết định.',
  },
] as const

function DashboardPreview({ variant }: { variant: number }) {
  return <div className={`bi-dashboard bi-dashboard-${variant}`} aria-hidden="true">
    <div className="bi-dash-top"><span className="bi-dash-logo"><ChartNoAxesCombined size={14} />{variant === 2 ? 'DATA WORKSPACE' : 'DATA OVERVIEW'}</span><span className="bi-dash-period">2026 · Q3 <span>⌄</span></span></div>
    {variant === 2 ? <div className="bi-pipeline">{['DỮ LIỆU', 'XỬ LÝ', 'INSIGHT'].map((label,i)=><div key={label}><span>{i===0?<Database size={25}/>:i===1?<Workflow size={25}/>:<ChartNoAxesCombined size={25}/>}</span><strong>{label}</strong><small>{['SQL · Excel','Power Query','Power BI'][i]}</small>{i<2&&<ArrowRight className="bi-pipeline-arrow" size={18}/>}</div>)}</div> : <>
      <div className="bi-kpis">{[['BẢN GHI','12.480','Dữ liệu tổng hợp'],['NGUỒN DỮ LIỆU','06','Đã kết nối'],['BÁO CÁO','08','Sẵn sàng phân tích']].map(kpi=><div key={kpi[0]}><small>{kpi[0]}</small><strong>{kpi[1]}</strong><span>{kpi[2]}</span></div>)}</div>
      <div className="bi-dash-charts"><div className="bi-revenue"><strong>Xu hướng dữ liệu <small>6 tháng gần nhất</small></strong><svg viewBox="0 0 300 120"><path className="bi-chart-grid" d="M10 25H290 M10 60H290 M10 95H290"/>{variant===1?<><path className="bi-chart-area" d="M10 90L60 68L110 78L160 40L210 52L290 15V110H10Z"/><path className="bi-chart-line" d="M10 90L60 68L110 78L160 40L210 52L290 15"/></>: [45,65,54,85,73,105].map((h,i)=><rect key={i} className="bi-chart-bar" x={20+i*46} y={115-h} width="26" height={h} rx="3" style={{animationDelay:`${i*70}ms`}}/>)}</svg><div className="bi-months"><span>T1</span><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span></div></div><div className="bi-channel"><strong>Phân bố dữ liệu</strong><div className="bi-donut"><span>3<small>NHÓM</small></span></div><div className="bi-legend"><span>Nhóm A</span><span>Nhóm B</span><span>Nhóm C</span></div></div></div>
    </>}
    <div className="bi-dash-footer"><span>● Dữ liệu minh họa</span><span>DuaData Studio</span></div>
  </div>
}

export default function UpcomingSubjectPage({ section, language, onLanguage, onSection }: { section: LearningRoute['section']; language: keyof typeof subjects; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { label, icon: Icon } = subjects[language]

  if (language === 'power-bi') {
    return (
      <div className="app-shell certification-shell">
        <AppNavigation section={section} language={language} onLanguage={onLanguage} onSection={onSection} trail="Power BI" />
        <main className="certification-main powerbi-main bi-redesign">
          <header className="bi-hero">
            <div className="bi-hero-copy">
              <p className="bi-eyebrow"><Icon size={17} /> POWER BI LEARNING PATH</p>
              <h1>Biến dữ liệu thành<br /><em>câu chuyện có sức nặng.</em></h1>
              <p>Từ bảng dữ liệu đầu tiên đến dashboard giúp ra quyết định. Chọn điểm bắt đầu phù hợp với bạn.</p>
              <a className="bi-hero-cta" href="#bi-paths">Khám phá lộ trình <ArrowRight size={17} /></a>
              <div className="bi-hero-tags"><span><Database size={14} /> Kết nối dữ liệu</span><span><ChartNoAxesCombined size={14} /> Thiết kế báo cáo</span><span><Workflow size={14} /> Phân tích thực tế</span></div>
            </div>
            <div className="bi-hero-art"><DashboardPreview variant={0} /><span className="bi-art-caption">TỪ DỮ LIỆU → INSIGHT → QUYẾT ĐỊNH</span></div>
          </header>
          <section className="bi-paths" id="bi-paths" aria-labelledby="bi-paths-title">
            <div className="bi-section-heading"><div><p className="bi-eyebrow">CHỌN ĐIỂM BẮT ĐẦU</p><h2 id="bi-paths-title">Một mục tiêu. Một lộ trình phù hợp.</h2></div><span>03 hướng học cùng DuaData</span></div>
            <div className="powerbi-grid">
              {powerBiCourses.map((course, index) => (
                <a key={course.title} className="powerbi-card" href={course.href} target={course.href.startsWith('/elearning/') ? undefined : '_blank'} rel="noopener noreferrer">
                  <div className="bi-course-art"><span className="bi-course-index">0{index + 1} / LỘ TRÌNH</span><DashboardPreview variant={index} /></div>
                  <div className="bi-course-body">
                    <span className="powerbi-card-category">{course.category}</span>
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <ul className="bi-outcomes">{[
                      ['Kết nối & làm sạch dữ liệu', 'Data model & báo cáo đầu tiên'],
                      ['Bố cục, màu sắc & phân cấp', 'Truyền tải insight bằng hình ảnh'],
                      ['Kết hợp nhiều công cụ', 'Quy trình phân tích thực tế'],
                    ][index].map(item => <li key={item}><Check size={14} />{item}</li>)}</ul>
                    <span className="powerbi-card-link">Xem chi tiết <ArrowUpRight size={18} /></span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        </main>
      </div>
    )
  }

  if (language === 'ai') {
    return (
      <div className="app-shell certification-shell">
        <AppNavigation section={section} language={language} onLanguage={onLanguage} onSection={onSection} trail={label} />
        <main className="certification-main powerbi-main ai-main">
          <span className="certification-icon"><Icon size={30} /></span>
          <p className="eyebrow">AI CHO DATA ANALYST</p>
          <h1>AI là trợ lý phân tích. Bạn vẫn là người ra quyết định.</h1>
          <p className="powerbi-intro">Lộ trình từ nền tảng AI tạo sinh đến ứng dụng trong SQL, Python, Excel và kể chuyện bằng dữ liệu, với kiểm chứng và bảo mật xuyên suốt.</p>
          <div className="ai-topic-list">
            {aiTopics.map((topic, index) => (
              <article className="ai-topic" key={topic.title}>
                <span className="ai-topic-index">{String(index + 1).padStart(2, '0')}</span>
                <div><h2>{topic.title}</h2><p>{topic.description}</p></div>
              </article>
            ))}
          </div>
        </main>
      </div>
    )
  }

  return <div className="app-shell certification-shell"><AppNavigation section={section} language={language} onLanguage={onLanguage} onSection={onSection} trail="Đang cập nhật" /><main className="certification-main"><span className="certification-icon"><Icon size={30} /></span><p className="eyebrow">{label.toUpperCase()}</p><h1>{label} đang được cập nhật.</h1><p>Nội dung học {label} đang được chuẩn bị. Trong lúc chờ, bạn có thể khám phá các bài SQL và Python hiện có.</p><span className="certification-status">Đang cập nhật</span><div className="certification-actions"><button onClick={() => onLanguage('sql')}>Khám phá SQL<ArrowRight size={16} /></button><button onClick={() => onLanguage('python')}>Khám phá Python<ArrowRight size={16} /></button></div></main></div>
}
