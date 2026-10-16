import { useCourseEnrollment } from './courseEnrollmentState'
import enrollmentCatalog from '../server/course-catalog.json'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import { courseTitles } from './courseTitles'
import { ArrowUpRight, BookOpen } from 'lucide-react'
import type { LearningRoute } from './routeModel'
import { AccountButton } from './AuthContext'
import LearningSectionSwitch from './LearningSectionSwitch'
export default function AppNavigation({ language, section, onSection, disabled = false, practiceTitle, theoryTitle, hideEnrollment = false }: {
  language: LearningRoute['language']; section: LearningRoute['section']
  onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void
  hideEnrollment?: boolean; disabled?: boolean; trail: string; practiceTitle?: string; theoryTitle?: string
}) {
  const { courses } = useCourseEnrollment()
  const pathname = window.location.pathname.replace(/\/$/, '')
  const baseCourse = enrollmentCatalog.find(course => course.path === pathname || `/${course.id}` === pathname)
  const enrollmentCourse = courses.find(course=>course.id===baseCourse?.id) ?? baseCourse
  return <><header className="app-navigation"><div className="navigation-primary"><a className="navigation-brand" href="/" aria-label="DataLab — Một sản phẩm của DUA Edu, trang chủ"><span className="navigation-brand-icon"><BookOpen size={20} /></span><span className="navigation-brand-copy"><span className="navigation-product-name">data<span>lab</span></span><span className="navigation-brand-owner">Một sản phẩm của <strong>DUA <span>Edu</span></strong></span></span></a><LearningSectionSwitch language={language} section={section} onSwitch={onSection} disabled={disabled} /><a href="https://duadata.net/s/HLwdoCNCMr" className="navigation-courses">Học với mentor<ArrowUpRight size={16} /></a><AccountButton /></div>{(section === 'knowledge' || section === 'practice') && <div className="theory-course-context"><a href={section === 'practice' ? '/practice' : '/theory'}>{section === 'practice' ? 'Thư viện thực hành' : 'Thư viện học tập'}</a><span aria-hidden="true">/</span><strong>{section === 'practice' ? practiceTitle ?? `Thực hành ${language === 'sql' ? 'SQL' : 'Python'}` : enrollmentCourse?.title ?? theoryTitle ?? courseTitles[language]}</strong></div>}</header>{enrollmentCourse && !hideEnrollment && <div className="course-enrollment-bar"><span>Nội dung lớp học chỉ mở sau khi ghi danh và có quyền học.</span><CourseEnrollmentButton key={enrollmentCourse.id} course={enrollmentCourse.id} title={enrollmentCourse.title}/></div>}</>
}
