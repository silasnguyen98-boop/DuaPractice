import './NavigationRefresh.css'
import {useLayoutEffect, useRef, useState} from 'react'
import PracticeLeaderboard from './PracticeLeaderboard'
import CourseStudyBar from './CourseStudyBar'
import { useCourseEnrollment } from './courseEnrollmentState'
import enrollmentCatalog from '../server/course-catalog.json'
import {courseIntroductions} from './courseIntroductions'
import './CourseIntroduction.css'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import { courseTitles } from './courseTitles'
import { ArrowLeft, ArrowRight, Menu, Crown } from 'lucide-react'
import type { LearningRoute } from './routeModel'
import { AccountButton } from './AuthContext'
import NotificationBell from './NotificationBell'
import DuaCoinBalance from './DuaCoinBalance'
import LearningSectionSwitch from './LearningSectionSwitch'
import RouteLink from './RouteLink'
import { useAuth } from './authState'
export default function AppNavigation({ language, section, onSection, disabled = false, practiceTitle, theoryTitle, hideEnrollment = false, hideIntroduction = false }: {
  language: LearningRoute['language']; section: LearningRoute['section']
  onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void
  hideIntroduction?: boolean; hideEnrollment?: boolean; disabled?: boolean; trail: string; practiceTitle?: string; theoryTitle?: string
}) {
  const { user } = useAuth()
  const hasPro = user?.role === 'admin' || (user?.role === 'student' && (user.proExpiresAt == null || user.proExpiresAt > Date.now()))
  const membershipLabel = hasPro ? 'Gói Pro của bạn' : user?.role === 'plus' ? 'Gói Plus của bạn' : 'Nâng cấp'
  const header = useRef<HTMLElement>(null)
  const [mobileMenuOpen,setMobileMenuOpen]=useState(false)
  useLayoutEffect(() => {
    const element = header.current, shell = element?.closest<HTMLElement>('.app-shell')
    if (!element || !shell) return
    const previous = shell.style.paddingTop
    const measure = () => {
      shell.style.paddingTop = getComputedStyle(element).position === 'fixed' ? `${element.getBoundingClientRect().height}px` : previous
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element); measure()
    return () => {observer.disconnect(); shell.style.paddingTop = previous}
  }, [])
  useLayoutEffect(()=>{
    const nav=header.current?.querySelector<HTMLElement>('.section-switch'),active=nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if(!nav||!active)return
    const parent=nav.getBoundingClientRect(),item=active.getBoundingClientRect()
    nav.scrollLeft+=item.left-parent.left-(parent.width-item.width)/2
  },[section])
  const { courses, enrollments } = useCourseEnrollment()
  const pathname = window.location.pathname.replace(/\/$/, '')
  const baseCourse = enrollmentCatalog.find(course => course.path === pathname || `/${course.id}` === pathname)
  const enrollmentCourse = courses.find(course=>course.id===baseCourse?.id) ?? baseCourse
  const introductionSearch=new URLSearchParams(window.location.search)
  if(baseCourse?.id==='theory/applied-math'){introductionSearch.delete('intro');introductionSearch.set('lesson','math-introduction')}
  else introductionSearch.set('intro','1')
  const introductionHref=pathname+'?'+introductionSearch.toString()
  const hasIntroduction=Boolean(baseCourse && (courseIntroductions[baseCourse.id] || baseCourse.id==='theory/applied-math'))
  const enrolled=Boolean(enrollments.some(e=>e.course===baseCourse?.id && e.status==='approved'))
  return <><header ref={header} className={`app-navigation navigation-refresh${section === 'garden' ? ' garden-navigation' : ''}${section === 'courses' ? ' class-landing-navigation' : ''}${mobileMenuOpen ? ' is-menu-open' : ''}`}><div className="navigation-primary"><a className="navigation-brand" href="/" aria-label="DUA Edu — Trang chủ"><span className="navigation-dua-logo"><img src="/duaedu-favicon.png" alt="DUA Edu — Data Upgrade Ability" width="1600" height="800"/></span></a>{section === 'courses' && <button className="class-mobile-menu-toggle" type="button" aria-expanded={mobileMenuOpen} aria-controls="class-mobile-menu" onClick={()=>setMobileMenuOpen(value=>!value)}><Menu size={18}/>Menu</button>}{section === 'garden' && <RouteLink href="/world" active={false} className="garden-map-return-link" ariaLabel="Quay về bản đồ tri thức" onNavigate={() => onSection('world')}><ArrowLeft size={16} aria-hidden="true"/><span>Bản đồ</span></RouteLink>}<LearningSectionSwitch language={language} section={section} onSwitch={onSection} disabled={disabled} /><RouteLink href="/courses" active={section === 'courses'} className="navigation-courses" disabled={disabled} onNavigate={() => onSection('courses')}>Lớp học Zoom<ArrowRight size={16} /></RouteLink><div className="navigation-account-actions"><RouteLink href={hasPro ? "/profile#profile-membership-title" : "/upgrade"} ariaLabel={membershipLabel} active={section === (hasPro ? 'profile' : 'upgrade')} className="navigation-upgrade-link" disabled={disabled} onNavigate={() => onSection(hasPro ? 'profile' : 'upgrade')}><Crown size={17}/><span>{membershipLabel}</span></RouteLink><DuaCoinBalance disabled={disabled}/><NotificationBell/><AccountButton /></div></div>{(section === 'knowledge' || section === 'practice') && <div className="theory-course-context"><a href={section === 'practice' ? '/practice' : '/theory'}>{section === 'practice' ? 'Thư viện thực hành' : 'Thư viện học tập'}</a><span aria-hidden="true">/</span><strong>{section === 'practice' ? practiceTitle ?? `Thực hành ${language === 'sql' ? 'SQL' : 'Python'}` : enrollmentCourse?.title ?? theoryTitle ?? courseTitles[language]}</strong>{section === 'practice' && enrollmentCourse?.id.startsWith('practice/') && <PracticeLeaderboard key={enrollmentCourse.id} course={enrollmentCourse.id} title={practiceTitle ?? enrollmentCourse.title}/>}</div>}</header>{enrollmentCourse && !hideEnrollment && (enrolled ? <CourseStudyBar course={enrollmentCourse.id} introductionHref={hasIntroduction && !hideIntroduction?introductionHref:undefined}/> : <div className="course-enrollment-bar"><span>Nội dung lớp học chỉ mở sau khi ghi danh và có quyền học.</span><CourseEnrollmentButton key={enrollmentCourse.id} course={enrollmentCourse.id} title={enrollmentCourse.title}/></div>)}{baseCourse && !enrolled && !hideEnrollment && !hideIntroduction && (courseIntroductions[baseCourse.id] || baseCourse.id==='theory/applied-math') && <nav className="course-introduction-shortcut" aria-label="Giới thiệu lớp"><a href={introductionHref}>Lời mở đầu</a></nav>}</>
}
