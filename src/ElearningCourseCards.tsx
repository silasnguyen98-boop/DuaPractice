import CourseNewBadge from './CourseNewBadge'
import {hasCourseTier} from './courseMembership.mjs'
import PendingEnrollmentContact from './PendingEnrollmentContact'
import {useAuth} from './authState'
import {ArrowRight, Gift, PlayCircle} from 'lucide-react'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import {useCourseEnrollment} from './courseEnrollmentState'
import catalog from './elearningCatalog.json'
import './ElearningPage.css'
export default function ElearningCourseCards({subject='all',search='',hideHeading=false,variant='full'}:{subject?:string;search?:string;hideHeading?:boolean;variant?:'full'|'library'}) {
  const {enrollments}=useCourseEnrollment()
  const {user}=useAuth()
  const pro=hasCourseTier(user?.role,'elearning/')
  const matches=catalog.filter(course=>(subject==='all'||course.subject===subject)&&`${course.title} ${course.description}`.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi')))
  if(!matches.length)return null
  const comboSlugs=['nen-tang-sql-cho-nguoi-moi-bat-dau','power-bi']
  const combo=matches.filter(course=>comboSlugs.includes(course.slug)).sort((a,b)=>comboSlugs.indexOf(a.slug)-comboSlugs.indexOf(b.slug))
  const other=matches.filter(course=>!comboSlugs.includes(course.slug))
  if(variant==='library')return <section className="theory-library-section library-elearning" aria-label="Lớp E-learning"><header><div><h2>Học qua video cùng chuyên gia</h2><p>Combo vỡ lòng SQL + Power BI và các lớp chuyên sâu.</p></div><a className="library-elearning-all" href="/elearning">Xem tất cả<ArrowRight size={14}/></a></header><div className="theory-course-grid">{[...combo,...other].map(course=>{
    const pending=pro&&enrollments.some(item=>item.course===course.id&&item.status==='pending')
    const approved=pro&&enrollments.some(item=>item.course===course.id&&item.status==='approved')
    return <article className="theory-course-item" key={course.id}><a className="theory-course-card" href={course.path}><div className="theory-course-cover library-elearning-cover"><img src={course.image} alt="" loading="lazy" width="640" height="360"/></div><div className="theory-course-copy"><CourseNewBadge course={course.id}/><h3>{course.title}</h3><p className="theory-course-description">{course.description}</p><div className="theory-course-meta"><span>{course.moduleCount} chương · {course.lessons.length} bài học</span><span className="course-pro-row"><span className="course-pro-badge">Chỉ dành cho Pro</span></span></div></div></a>{course.enrollmentRequirement&&<p className="library-elearning-condition"><strong>Điều kiện ghi danh:</strong> {course.enrollmentRequirement}</p>}<div className="theory-course-footer"><a className="library-elearning-preview" href={course.path}>Xem trước lớp học<ArrowRight size={14}/></a>{approved?<a className="theory-course-study-link" href={course.path}>Vào học<ArrowRight size={14}/></a>:<CourseEnrollmentButton course={course.id} title={course.title} showPendingContact={false}/>}</div>{pending&&<div className="library-elearning-pending"><PendingEnrollmentContact courseTitle={course.title} email={user?.email}/></div>}</article>
  })}</div></section>
  function renderCard(course:typeof catalog[number]) {
    const pending=pro&&enrollments.some(item=>item.course===course.id&&item.status==='pending')
    const approved=pro&&enrollments.some(item=>item.course===course.id&&item.status==='approved')
    return <article className="elearning-course-card" key={course.id}><a className="elearning-course-overview" href={course.path}><div className="elearning-course-media"><img className="elearning-course-cover" src={course.image} alt="" loading="lazy" width="640" height="360"/><span className="elearning-cover-label"><PlayCircle size={13}/>E-learning</span></div><div className="elearning-course-copy"><CourseNewBadge course={course.id}/><span className="elearning-combo-step">{comboSlugs.includes(course.slug)?`COMBO VỠ LÒNG · PHẦN ${comboSlugs.indexOf(course.slug)+1}/2`:'KỸ NĂNG CHUYÊN SÂU'}</span><h3>{course.title}</h3><p>{course.description}</p><small>{course.moduleCount} chương · {course.lessons.length} bài học</small><span className="elearning-pro-tag">Chỉ dành cho Pro</span>{course.enrollmentRequirement&&<p className="elearning-enrollment-requirement"><strong>Điều kiện ghi danh:</strong> {course.enrollmentRequirement}</p>}</div></a><footer><a href={course.path}>Xem trước lớp học<ArrowRight size={14}/></a>{approved?<a className="theory-course-study-link" href={course.path}>Vào học<ArrowRight size={14}/></a>:<CourseEnrollmentButton course={course.id} title={course.title} showPendingContact={false}/>}<div className="elearning-card-pending">{pending&&<PendingEnrollmentContact courseTitle={course.title} email={user?.email}/>}</div></footer></article>
  }
  return <section className="elearning-catalog" aria-label="Các khóa E-learning">
    {!hideHeading&&<header><h2 id="elearning-catalog-title">Học qua video cùng chuyên gia</h2></header>}
    <aside className="elearning-zoom-program" aria-labelledby="elearning-zoom-program-title"><span className="elearning-zoom-program-icon"><Gift size={25}/></span><div><span className="elearning-group-eyebrow">QUÀ TẶNG KHI THAM GIA LỚP HỌC ZOOM</span><h2 id="elearning-zoom-program-title">Tặng toàn bộ lớp E-learning trị giá <strong>2.500.000 VNĐ</strong></h2><p>Tham gia lớp học Zoom sắp tới cùng DUA Edu để nhận trọn bộ lớp E-learning. Học trực tiếp cùng giảng viên, xem lại video và thực hành theo nhịp của bạn.</p></div><a href="/courses">Ghi danh lớp học Zoom<ArrowRight size={17}/></a></aside>
    <div className={`elearning-course-groups${!combo.length||!other.length?' is-single-group':''}`}>
      {combo.length>0&&<section className="elearning-combo" aria-label="Combo vỡ lòng"><div className="elearning-group-heading"><span className="elearning-group-eyebrow">DÀNH CHO NGƯỜI MỚI BẮT ĐẦU</span><h3>Combo vỡ lòng <span>SQL + Power BI</span></h3><p>Từ truy vấn dữ liệu đến báo cáo trực quan. Bắt đầu với SQL, tiếp nối bằng Power BI.</p></div><div className="elearning-course-grid">{combo.map(renderCard)}</div></section>}
      {other.length>0&&<section className="elearning-other" aria-label="Lớp học chuyên sâu"><div className="elearning-group-heading"><span className="elearning-group-eyebrow">TIẾP BƯỚC NỀN TẢNG</span><h3>Lớp học chuyên sâu</h3><p>Trau dồi kỹ năng thiết kế dashboard và kể chuyện bằng dữ liệu.</p></div><div className="elearning-course-grid">{other.map(renderCard)}</div></section>}
    </div>
  </section>
}
