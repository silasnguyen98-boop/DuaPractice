import { useRef, useState } from 'react'
import classCurriculum from './classCurriculum.json'
import { Crown, Compass, MessagesSquare, Video, FolderKanban, Users, X, ChevronDown, BookOpen, ArrowRight, CalendarDays, Clock3, GraduationCap, Monitor } from 'lucide-react'
import { classInstructors } from './classInstructors'
import CourseCoverGraphic from './CourseCoverGraphic'
import StudentProjectAlbum from './StudentProjectAlbum'
import AppNavigation from './AppNavigation'
import {courseIntroductions} from './courseIntroductions'
import './CourseIntroduction.css'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import CourseParticipants from './CourseParticipants'
import CoursePrice from './CoursePrice'
import { useCourseEnrollment } from './courseEnrollmentState'
import classCatalog from '../server/class-catalog.json'
import type { LearningRoute } from './routeModel'
import './ClassLearningPage.css'
import './ClassLearningRefresh.css'

const classBenefits = [
  {icon:Compass, title:'Định hướng lộ trình', description:'Tư vấn cách học và lựa chọn lộ trình phù hợp với mục tiêu.'},
  {icon:MessagesSquare, title:'Giảng viên đồng hành', description:'Hỗ trợ giải đáp thắc mắc trong quá trình học.'},
  {icon:Video, title:'Video học lại', description:'Xem lại bài giảng để ôn tập và củng cố kiến thức.'},
  {icon:FolderKanban, title:'Thực hành dự án', description:'Ứng dụng kiến thức vào bài toán dữ liệu thực tế.'},
  {icon:BookOpen, title:'Tài nguyên học tập', description:'Truy cập tài liệu, bài tập và nội dung bổ trợ.'},
  {icon:Users, title:'Cộng đồng DUA Edu', description:'Kết nối học viên, cập nhật workshop và tài nguyên mới.'},
]

export default function ClassLearningPage({ language, onLanguage, onSection }: { language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { courses } = useCourseEnrollment()
  const roadmap = useRef<HTMLDialogElement>(null)
  const cohortFooter = useRef<HTMLElement>(null)
  const [selectedCourse, setSelectedCourse] = useState<string>(() => classCatalog.find(course => window.location.hash && course.path.endsWith(window.location.hash))?.id ?? classCatalog[0].id)
  const [roadmapTitle, setRoadmapTitle] = useState('Bình Dân học Data')
  function selectMonth(id: string) { setSelectedCourse(id); window.history.replaceState(null,'',window.location.pathname+window.location.search+'#'+id.split('/')[1]) }
  return <div className="app-shell general-shell class-learning-shell"><AppNavigation section="courses" language={language} onLanguage={onLanguage} onSection={onSection} trail="Học theo lớp"/><main className="class-learning-main">
      <header className="class-learning-heading"><div><p className="eyebrow">HỌC THEO LỚP</p><h1>Bình Dân học Data</h1></div></header>
      <div className="class-course-overview">
        <div className="class-course-community"><p><strong>250+</strong><span>học viên đã đồng hành</span></p><ul aria-label="Các nhóm học viên"><li>Sinh viên</li><li>Nhân sự</li><li>Kế toán</li><li>Nhiều lĩnh vực khác</li></ul></div>
        <div className="class-course-intro-column"><p className="class-course-tagline">Bắt đầu với dữ liệu, từ những điều gần gũi nhất.</p><p className="class-course-introduction">Lớp nhập môn dành cho người mới bắt đầu với tư duy phân tích dữ liệu, Excel, SQL và Power BI. Học qua bài toán thực tế để biết cách xử lý dữ liệu, xây báo cáo và ứng dụng vào công việc hằng ngày.</p><p className="class-mobile-introduction">Bắt đầu với Excel, SQL, Power BI và tư duy phân tích dữ liệu. 15 buổi học trực tuyến, có chuyên gia đồng hành.</p><a className="class-intro-enroll" href="#class-cohorts" onClick={event=>{event.preventDefault();document.getElementById('class-cohorts')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.querySelector<HTMLButtonElement>('.cohort-timeline button[aria-selected="true"]')?.focus({preventScroll:true})}}>Chọn lớp và ghi danh<ArrowRight size={18}/></a></div>
      </div>
      <details className="class-opening-letter"><summary>Lời mở đầu - Bình Dân học Data</summary><h2>{courseIntroductions['classes/data-analyst'].title}</h2>{courseIntroductions['classes/data-analyst'].paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}<p>DUA Edu</p></details>
      <section className="class-cohort-selection" id="class-cohorts" aria-label="Đợt khai giảng và thông tin lớp">
      <div className="cohort-timeline" role="tablist" aria-label="Chọn đợt khai giảng">{classCatalog.map((course,index)=><button key={course.id} id={`tab-${course.id.split('/')[1]}`} type="button" role="tab" aria-selected={selectedCourse===course.id} tabIndex={selectedCourse===course.id?0:-1} aria-controls={course.id.split('/')[1]} onClick={()=>selectMonth(course.id)} onKeyDown={event=>{const next=event.key==='ArrowRight'?(index+1)%classCatalog.length:event.key==='ArrowLeft'?(index+classCatalog.length-1)%classCatalog.length:event.key==='Home'?0:event.key==='End'?classCatalog.length-1:-1;if(next<0)return;event.preventDefault();selectMonth(classCatalog[next].id);document.getElementById('tab-'+classCatalog[next].id.split('/')[1])?.focus()}}><span className="cohort-timeline-dot" aria-hidden="true"/><strong>{course.scheduleLabel}</strong><small>{index===0?'Đợt gần nhất':'Ghi danh sớm'}</small></button>)}</div>
      <div className="class-learning-grid">{classCatalog.filter(course=>course.id===selectedCourse).map(course => { const policy = courses.find(item => item.id === course.id); const saving = policy?.offerActive ? (policy.originalPriceVnd ?? 0) - (policy.earlyPriceVnd ?? 0) : 0; const discount = policy?.originalPriceVnd ? Math.round(saving/policy.originalPriceVnd*100) : 0; return <article role="tabpanel" aria-labelledby={`tab-${course.id.split('/')[1]}`} className="cohort-card" key={course.id} id={course.id.split('/')[1]}><div className="cohort-card-top"><div className="cohort-art" aria-hidden="true"><CourseCoverGraphic kind="foundation"/><span className="cohort-art-cap"><GraduationCap size={40}/></span><div className="cohort-art-keywords"><span>Excel</span><span>SQL</span><span>Power BI</span><span>Data Mindset</span></div></div><div className="cohort-copy"><div className="cohort-title-row"><h2>{course.title}</h2><span className="cohort-open">Đang mở</span></div><p>15 buổi học trực tuyến · Dành cho người mới bắt đầu.</p><div className="cohort-pricing">{policy?.offerActive && policy.originalPriceVnd && <del>{policy.originalPriceVnd.toLocaleString('vi-VN')}đ</del>}<CoursePrice course={course.id}/></div><div className="cohort-tags"><span>Excel</span><span>SQL</span><span>Power BI</span><span>Data Mindset</span><span>Đồ án thực tế</span></div></div></div>
        <div className="cohort-meta"><span><CalendarDays size={16}/>Khai giảng {course.startDate.split('-').reverse().slice(0,2).join('/')} (Dự kiến)</span><span><Monitor size={16}/>Trực tuyến</span><span><Clock3 size={16}/>{course.timeLabel}</span></div>
        {course.discountBefore && <div className="cohort-offer"><div><strong>{policy?.offerActive ? `Giảm ${discount}% học phí (Tiết kiệm ${saving.toLocaleString('vi-VN')} VNĐ)` : policy ? 'Học phí niêm yết' : 'Đang tải ưu đãi…'}</strong><span>{policy?.offerActive ? `Đăng ký trước ${course.discountBefore.split('-').reverse().join('/')}` : policy ? 'Ưu đãi đăng ký sớm đã kết thúc.' : `Hạn ưu đãi: trước ${course.discountBefore.split('-').reverse().join('/')}`}</span></div></div>}
        {<><p className="cohort-benefits-title">Quà tặng trị giá 4.500.000 VNĐ khi đăng kí học</p><ul className="cohort-included-benefits" aria-label={`Quyền lợi kèm theo ${course.title}`}>
          <li><div><h3>Combo lớp Elearning vỡ lòng (SQL + PowerBI)</h3><p>Giúp ôn luyện trước, trị giá <strong>1.500.000đ</strong>.</p></div></li>
          <li><div><h3>Tài khoản Power BI Public 6 tháng</h3><p>Trị giá <strong>1.000.000đ</strong>.</p></div></li>
          <li><div><h3>Tài khoản hội viên VIP Edulab · 1 năm</h3><p>Truy cập toàn bộ các khóa trên hệ thống Edulab, trị giá <strong>2.000.000đ</strong>.</p></div></li>
        </ul></>}
        <footer ref={cohortFooter} className="cohort-footer"><CourseParticipants policy={policy}/><div className="cohort-enrollment-actions"><button className="cohort-roadmap-button" type="button" aria-label={`Xem lộ trình: ${course.title}`} aria-haspopup="dialog" onClick={()=>{setRoadmapTitle(course.title);roadmap.current?.showModal()}}>Xem lộ trình<ArrowRight size={17}/></button><CourseEnrollmentButton course={course.id} title={course.title} ctaLabel={course.id===classCatalog[0].id?'Ghi danh ngay':'Ghi danh sớm'}/></div></footer>
        <a className="cohort-membership" style={{marginTop:18}} href="#class-benefits-title" onClick={event=>{event.preventDefault();document.getElementById('class-benefits-title')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.getElementById('class-benefits-title')?.focus({preventScroll:true})}}><Crown size={31}/><span><strong>Trở thành hội viên DUA Edu</strong><small>Nhận đặc quyền học tập và đồng hành dài hạn.</small></span><span className="cohort-membership-action">Xem đặc quyền<ArrowRight size={18}/></span></a>
      </article>})}</div>
      </section>
      <dialog ref={roadmap} className="class-roadmap-dialog" aria-labelledby="class-roadmap-title" onClick={event => {if(event.target === event.currentTarget) roadmap.current?.close()}}>
        <header className="class-roadmap-header"><div><span className="eyebrow">LỘ TRÌNH LỚP HỌC</span><h2 id="class-roadmap-title">{roadmapTitle}</h2><p><BookOpen size={15}/>{classCurriculum.length} buổi · Power BI, SQL & đồ án cuối khóa</p></div><form method="dialog"><button aria-label="Đóng lộ trình" autoFocus><X size={21}/></button></form></header>
        <div className="class-roadmap-content"><p className="class-roadmap-intro">Từ làm quen công cụ, thực hành xử lý dữ liệu đến hoàn thiện đồ án. Chọn từng buổi để xem nội dung chi tiết.</p><div className="class-roadmap-sessions">{classCurriculum.map((session,index) => <details key={session.phase} open={index === 0}><summary><span className="class-roadmap-number">{String(index+1).padStart(2,'0')}</span><span className="class-roadmap-session-title"><small>{session.phase}</small><strong>{session.title}</strong></span><ChevronDown size={17}/></summary><ul>{session.topics.map(topic=><li key={topic}>{topic}</li>)}</ul></details>)}</div></div>
        <footer className="class-roadmap-footer"><span>{classCurriculum.length} buổi đồng hành cùng giảng viên</span><form method="dialog"><button>Đóng</button></form></footer>
      </dialog>
      <section className="class-benefits" aria-labelledby="class-benefits-title">
        <header><h2 id="class-benefits-title" tabIndex={-1}>Đặc quyền học viên lớp Bình dân học Data</h2><p>Tham gia Lớp Bình Dân học Data, bạn tự động trở thành Hội viên DUA Edu và nhận những đặc quyền học tập dành riêng cho mình.</p></header>
        <div className="class-benefits-grid">{classBenefits.map(benefit=><article key={benefit.title}><benefit.icon size={23} strokeWidth={1.7} aria-hidden="true"/><h3>{benefit.title}</h3><p>{benefit.description}</p></article>)}</div>
      </section>
      <StudentProjectAlbum/>
      <section className="class-instructors" aria-labelledby="class-instructors-title">
        <header className="class-instructors-heading"><h2 id="class-instructors-title">Đội ngũ giảng viên & chuyên gia</h2><p>Gặp gỡ đội ngũ DUA Edu và tìm hiểu nền tảng chuyên môn, kinh nghiệm trong lĩnh vực dữ liệu.</p></header>
        <div className="class-instructors-grid">{classInstructors.map(instructor => <article className="class-instructor-card" key={instructor.name}>
          <img className="class-instructor-photo" src={instructor.image} alt={instructor.name} width={104} height={104} loading="lazy"/>
          <h3>{instructor.name}</h3><p className="class-instructor-position">{instructor.position}</p>
          {instructor.background && <p className="class-instructor-background">{instructor.background}</p>}
        </article>)}</div>
      </section>
  </main><aside className="class-mobile-enrollment" aria-label="Học phí và ghi danh lớp đang chọn"><div><span>{classCatalog.find(course=>course.id===selectedCourse)?.title.replace('Lớp ','')}</span><CoursePrice course={selectedCourse}/></div><button type="button" onClick={()=>{cohortFooter.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});cohortFooter.current?.querySelector<HTMLButtonElement>('.course-enrollment-button')?.focus({preventScroll:true})}}>Xem & ghi danh<ArrowRight size={17}/></button></aside></div>
}
