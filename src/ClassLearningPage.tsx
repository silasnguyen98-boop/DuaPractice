import { useEffect, useRef, useState } from 'react'
import classCurriculum from './classCurriculum.json'
import { Crown, X, ChevronDown, BookOpen, ArrowRight, CalendarDays, Clock3, Monitor } from 'lucide-react'
import { classInstructors } from './classInstructors'
import StudentProjectAlbum from './StudentProjectAlbum'
import { studentProjectImages } from './studentProjects'
import AppNavigation from './AppNavigation'
import {courseIntroductions} from './courseIntroductions'
import './CourseIntroduction.css'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import CourseParticipants from './CourseParticipants'
import CoursePrice from './CoursePrice'
import { isClassCohort, useCourseEnrollment } from './courseEnrollmentState'
import type { LearningRoute } from './routeModel'
import './ClassLearningPage.css'
import './ClassLearningRefresh.css'
import './ClassLearningLanding.css'
import './ClassLearningModern.css'

export default function ClassLearningPage({ language, onLanguage, onSection }: { language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { courses, loading, error, reload } = useCourseEnrollment()
  const classCatalog = courses.filter(isClassCohort).filter(course => course.visible !== false)
  const roadmap = useRef<HTMLDialogElement>(null)
 const photoViewer = useRef<HTMLDialogElement>(null)
 const [heroPhoto,setHeroPhoto] = useState(0)
 const heroPhotos = [studentProjectImages[0],studentProjectImages[3],studentProjectImages[5],...studentProjectImages.filter((_,index)=>![0,3,5].includes(index))]
 const heroThumbnails = useRef<HTMLDivElement>(null)
 useEffect(()=>{const strip=heroThumbnails.current;const active=strip?.children[heroPhoto] as HTMLElement|undefined;if(strip&&active)strip.scrollTo({left:active.offsetLeft-(strip.clientWidth-active.clientWidth)/2,behavior:'instant'})},[heroPhoto])
 const photo = heroPhotos[heroPhoto]
  const cohortFooter = useRef<HTMLElement>(null)
  const [selectedHash, setSelectedHash] = useState(() => window.location.hash)
  const selectedCourse = (classCatalog.find(course => selectedHash && course.path.endsWith(selectedHash)) ?? classCatalog[0])?.id
  const [roadmapTitle, setRoadmapTitle] = useState('Bình Dân học Data')
  function selectMonth(id: string) {
    const hash = '#' + id.split('/')[1]
    setSelectedHash(hash)
    window.history.replaceState(null, '', window.location.pathname + window.location.search + hash)
  }
  return <div className="app-shell general-shell class-learning-shell"><AppNavigation section="courses" language={language} onLanguage={onLanguage} onSection={onSection} trail="Học theo lớp"/><main className="class-learning-main">
      <section className="class-hero" aria-labelledby="class-hero-title">
        <div className="class-hero-copy">
          <span className="class-hero-eyebrow">Lớp học Zoom · DUA Edu</span>
          <h1 id="class-hero-title">Bình Dân<br/>học <span>Data</span></h1>
          <p className="class-hero-headline">Excel, SQL và Power BI cho người mới.</p>
          <p className="class-hero-description">Học Excel, SQL và Power BI cùng giảng viên. Thực hành dữ liệu và hoàn thiện một báo cáo của bạn.</p>
          <p className="class-hero-facts">{classCurriculum.length} buổi học trực tuyến <span>·</span> Không yêu cầu kinh nghiệm</p>
          <div className="class-hero-actions"><a className="class-intro-enroll" href="#class-cohorts" onClick={event=>{event.preventDefault();document.getElementById('class-cohorts')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.querySelector<HTMLButtonElement>('.cohort-timeline button[aria-selected="true"]')?.focus({preventScroll:true})}}>Chọn lớp và ghi danh<ArrowRight size={18}/></a><button type="button" className="class-hero-outline" onClick={()=>{setRoadmapTitle('Bình Dân học Data');roadmap.current?.showModal()}}>Khám phá lộ trình<ArrowRight size={16}/></button></div>
          <a className="class-hero-teachers" href="#class-instructors-title"><span aria-hidden="true">{classInstructors.slice(0,3).map(person=><img key={person.name} src={person.image} alt="" width={33} height={33}/>)}</span><span>Học cùng đội ngũ DUA Edu<small>Gặp gỡ giảng viên <ArrowRight size={12}/></small></span></a>
        </div>
        <div className="class-photo-gallery">
          <div className="class-gallery-heading"><span>Một góc lớp học</span><small>Ảnh lớp & bài làm học viên</small></div>
          <figure className="class-hero-photo">
            <button type="button" aria-label={`Xem ảnh: ${photo.title}`} aria-haspopup="dialog" onClick={()=>photoViewer.current?.showModal()}><img key={photo.src} src={photo.src} alt={photo.title} width={2560} height={1920} fetchPriority="high"/><span className="class-photo-expand">Xem ảnh <ArrowRight size={14}/></span></button>
            <figcaption><strong>{photo.title}</strong><span>{photo.description}</span></figcaption>
          </figure>
          <div ref={heroThumbnails} className="class-photo-choices" role="group" aria-label="Khám phá ảnh lớp học">{heroPhotos.map((item,index)=><button type="button" key={item.src} aria-pressed={heroPhoto===index} aria-label={`Xem mẫu ${index+1}: ${item.title}`} onClick={()=>setHeroPhoto(index)}><img src={item.src} alt="" width={160} height={90} loading="lazy"/><span>{index===0?'Trong buổi học':item.title}</span></button>)}</div>
          <div className="class-photo-controls"><button type="button" aria-label="Ảnh lớp học trước" onClick={()=>setHeroPhoto(index=>(index-1+heroPhotos.length)%heroPhotos.length)}>←</button><span aria-live="polite">{heroPhoto+1} / {heroPhotos.length} ảnh <small>Vuốt để xem thêm</small></span><button type="button" aria-label="Ảnh lớp học tiếp theo" onClick={()=>setHeroPhoto(index=>(index+1)%heroPhotos.length)}>→</button></div>
        </div>
      </section>
      <dialog ref={photoViewer} className="class-photo-viewer" aria-labelledby="class-photo-viewer-title" onClick={event=>{if(event.target===event.currentTarget)photoViewer.current?.close()}}><header><div><h2 id="class-photo-viewer-title">{photo.title}</h2><p>{photo.description}</p></div><form method="dialog"><button aria-label="Đóng ảnh lớp học" autoFocus><X size={21}/></button></form></header><img src={photo.src} alt={photo.title}/></dialog>
      <div className="class-study-facts" aria-label="Thông tin lớp học"><p><strong>250<span>+</span></strong><span>học viên đã đồng hành</span></p><p><strong>{classCurriculum.length}</strong><span>buổi học trực tiếp cùng giảng viên</span></p><p><strong>01</strong><span>đồ án thực hành cuối khóa</span></p></div>
      <section className="class-registration-block" aria-label="Chọn lớp và học phí">
      <div className="class-cohort-heading"><h2>Lịch khai giảng</h2>{classCatalog.length > 1 && <p>Chọn tháng học phù hợp với bạn.</p>}</div>
      <section className="class-cohort-selection" id="class-cohorts" aria-label="Đợt khai giảng và thông tin lớp">
      {!classCatalog.length && (error ? <p role="alert">{error} <button type="button" onClick={reload}>Thử lại</button></p> : <p role="status">{loading ? 'Đang tải lịch khai giảng…' : 'Chưa có đợt khai giảng đang mở.'}</p>)}
      {!!classCatalog.length && <div className="cohort-timeline" role="tablist" aria-label="Chọn đợt khai giảng">{classCatalog.map((course,index)=><button key={course.id} id={`tab-${course.id.split('/')[1]}`} type="button" role="tab" aria-selected={selectedCourse===course.id} tabIndex={selectedCourse===course.id?0:-1} aria-controls={course.id.split('/')[1]} onClick={()=>selectMonth(course.id)} onKeyDown={event=>{const next=event.key==='ArrowRight'?(index+1)%classCatalog.length:event.key==='ArrowLeft'?(index+classCatalog.length-1)%classCatalog.length:event.key==='Home'?0:event.key==='End'?classCatalog.length-1:-1;if(next<0)return;event.preventDefault();selectMonth(classCatalog[next].id);document.getElementById('tab-'+classCatalog[next].id.split('/')[1])?.focus()}}><span className="cohort-timeline-dot" aria-hidden="true"/><strong>{course.scheduleLabel}</strong><small>{index===0?'Đợt gần nhất':'Ghi danh sớm'}</small></button>)}</div>}
      <div className="class-learning-grid">{classCatalog.filter(course=>course.id===selectedCourse).map(course => { const policy = course; const saving = policy?.offerActive ? (policy.originalPriceVnd ?? 0) - (policy.earlyPriceVnd ?? 0) : 0; const discount = policy?.originalPriceVnd ? Math.round(saving/policy.originalPriceVnd*100) : 0; return <article role="tabpanel" aria-labelledby={`tab-${course.id.split('/')[1]}`} className="cohort-card" key={course.id} id={course.id.split('/')[1]}><div className="cohort-card-top"><div className="cohort-copy"><div className="cohort-title-row"><h2>{course.title}</h2><span className="cohort-open">Đang mở</span></div><p>15 buổi học trực tuyến · Dành cho người mới bắt đầu.</p><div className="cohort-pricing">{policy?.offerActive && policy.originalPriceVnd && <del>{policy.originalPriceVnd.toLocaleString('vi-VN')}đ</del>}<CoursePrice course={course.id}/></div><div className="cohort-tags"><span>Excel</span><span>SQL</span><span>Power BI</span><span>Data Mindset</span><span>Đồ án thực tế</span></div></div></div>
        <div className="cohort-meta"><span><CalendarDays size={16}/>Khai giảng {course.startDate.split('-').reverse().slice(0,2).join('/')} (Dự kiến)</span><span><Monitor size={16}/>Học trực tiếp qua Zoom</span><span><Clock3 size={16}/>{course.timeLabel}</span></div>
        {course.discountBefore && <div className="cohort-offer"><div><strong>{policy?.offerActive ? `Giảm ${discount}% học phí (Tiết kiệm ${saving.toLocaleString('vi-VN')} VNĐ)` : 'Học phí niêm yết'}</strong><span>{policy?.offerActive ? `Đăng ký trước ${course.discountBefore.split('-').reverse().join('/')}` : 'Ưu đãi đăng ký sớm đã kết thúc.'}</span></div></div>}
        <footer ref={cohortFooter} className="cohort-footer"><CourseParticipants policy={policy}/><div className="cohort-enrollment-actions"><button className="cohort-roadmap-button" type="button" aria-label={`Xem lộ trình: ${course.title}`} aria-haspopup="dialog" onClick={()=>{setRoadmapTitle(course.title);roadmap.current?.showModal()}}>Xem lộ trình<ArrowRight size={17}/></button><CourseEnrollmentButton course={course.id} title={course.title} ctaLabel={course.id===classCatalog[0].id?'Ghi danh ngay':'Ghi danh sớm'}/></div></footer>
        <details className="cohort-bonus"><summary><span className="cohort-bonus-icon" aria-hidden="true"><Crown size={21}/></span><span className="cohort-bonus-copy"><strong>Quà tặng kèm khóa học</strong><small>Tổng trị giá 4.500.000 VNĐ</small></span><span className="cohort-bonus-action">Xem thêm chi tiết<ChevronDown size={17}/></span></summary><div className="cohort-bonus-content"><ul className="cohort-included-benefits" aria-label={`Quyền lợi kèm theo ${course.title}`}>
          <li><div><h3>Combo lớp Elearning vỡ lòng (SQL + PowerBI)</h3><p>Giúp ôn luyện trước, trị giá <strong>1.500.000đ</strong>.</p></div></li>
          <li><div><h3>Tài khoản Power BI Public 6 tháng</h3><p>Trị giá <strong>1.000.000đ</strong>.</p></div></li>
          <li><div><h3>Tài khoản hội viên VIP Edulab · 1 năm</h3><p>Truy cập toàn bộ các khóa trên hệ thống Edulab, trị giá <strong>2.000.000đ</strong>.</p></div></li>
        </ul>

        <a className="cohort-membership" href="#class-benefits-title" onClick={event=>{event.preventDefault();document.getElementById('class-benefits-title')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});document.getElementById('class-benefits-title')?.focus({preventScroll:true})}}><Crown size={31}/><span><strong>Trở thành hội viên DUA Edu</strong><small>Nhận đặc quyền học tập và đồng hành dài hạn.</small></span><span className="cohort-membership-action">Xem đặc quyền<ArrowRight size={18}/></span></a>
        </div></details>
      </article>})}</div>
      </section>
      </section>
      <section className="class-learning-journey class-journey-editorial" aria-labelledby="class-journey-title">
        <header>
          <div><p>NỘI DUNG LỚP HỌC</p><h2 id="class-journey-title">Bạn sẽ học những gì?</h2></div>
          <div className="class-journey-intro"><button type="button" onClick={()=>{setRoadmapTitle('Bình Dân học Data');roadmap.current?.showModal()}}>Xem nội dung {classCurriculum.length} buổi <ArrowRight size={16}/></button></div>
        </header>
        <ol>
          <li><small>Chặng 01</small><h3>Power BI &amp; xử lý dữ liệu</h3><p>Làm sạch dữ liệu và xây dashboard Coffee shop.</p><span className="class-phase-duration">8 buổi thực hành</span></li>
          <li><small>Chặng 02</small><h3>Làm quen với SQL</h3><p>Viết truy vấn để lọc, nhóm và tổng hợp dữ liệu.</p><span className="class-phase-duration">4 buổi thực hành</span></li>
          <li><small>Chặng 03</small><h3>Hoàn thiện đồ án</h3><p>Trình bày báo cáo và nhận góp ý từ giảng viên.</p><span className="class-phase-duration">3 buổi hoàn thiện đồ án</span></li>
        </ol>
      </section>
      <dialog ref={roadmap} className="class-roadmap-dialog" aria-labelledby="class-roadmap-title" onClick={event => {if(event.target === event.currentTarget) roadmap.current?.close()}}>
        <header className="class-roadmap-header"><div><span className="eyebrow">LỘ TRÌNH LỚP HỌC</span><h2 id="class-roadmap-title">{roadmapTitle}</h2><p><BookOpen size={15}/>{classCurriculum.length} buổi · Power BI, SQL & đồ án cuối khóa</p></div><form method="dialog"><button aria-label="Đóng lộ trình" autoFocus><X size={21}/></button></form></header>
        <div className="class-roadmap-content"><p className="class-roadmap-intro">Từ làm quen công cụ, thực hành xử lý dữ liệu đến hoàn thiện đồ án. Chọn từng buổi để xem nội dung chi tiết.</p><div className="class-roadmap-sessions">{classCurriculum.map((session,index) => <details key={session.phase} open={index === 0}><summary><span className="class-roadmap-number">{String(index+1).padStart(2,'0')}</span><span className="class-roadmap-session-title"><small>{session.phase}</small><strong>{session.title}</strong></span><ChevronDown size={17}/></summary><ul>{session.topics.map(topic=><li key={topic}>{topic}</li>)}</ul></details>)}</div></div>
        <details className="class-opening-letter"><summary>Lời mở đầu - Bình Dân học Data</summary><h2>{courseIntroductions['classes/data-analyst'].title}</h2>{courseIntroductions['classes/data-analyst'].paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}<p>DUA Edu</p></details>
        <footer className="class-roadmap-footer"><span>{classCurriculum.length} buổi đồng hành cùng giảng viên</span><form method="dialog"><button>Đóng</button></form></footer>
      </dialog>
      <section className="class-instructors" aria-labelledby="class-instructors-title">
        <header className="class-instructors-heading"><h2 id="class-instructors-title">Đội ngũ giảng viên & chuyên gia</h2><p></p></header>
        <div className="class-instructors-grid">{classInstructors.map(instructor => <article className="class-instructor-card" key={instructor.name}>
          <img className="class-instructor-photo" src={instructor.image} alt={instructor.name} width={104} height={104} loading="lazy"/>
          <h3>{instructor.name}</h3><p className="class-instructor-position">{instructor.name==='Mạnh Tuấn'?'Head of Education · DUA Edu':instructor.position}</p>
        </article>)}</div>
      </section>
      <p className="class-support-line" id="class-benefits-title" tabIndex={-1}>Có video học lại <span>·</span> Giảng viên hỗ trợ <span>·</span> Tài liệu thực hành</p>
      <StudentProjectAlbum compact/>

  </main>{selectedCourse && <aside className="class-mobile-enrollment" aria-label="Học phí và ghi danh lớp đang chọn"><div><span>{classCatalog.find(course=>course.id===selectedCourse)?.title.replace('Lớp ','')}</span><CoursePrice course={selectedCourse}/></div><button type="button" onClick={()=>{cohortFooter.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});cohortFooter.current?.querySelector<HTMLButtonElement>('.course-enrollment-button')?.focus({preventScroll:true})}}>Xem & ghi danh<ArrowRight size={17}/></button></aside>}</div>
}
