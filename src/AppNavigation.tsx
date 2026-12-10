import FeedbackAnnouncement from './FeedbackAnnouncement'
import CommunityGroupLink from './CommunityGroupLink'
import {isLoginOnlyCourse,isAdminOnlyCourse} from './courseAccess'
import LearningCompanion from './LearningCompanion'
import ThemeToggle from './ThemeToggle'
import {applyTheme} from './themeState'
import './NavigationRefresh.css'
import './NavigationForest.css'
import './NavigationMobile.css'
import './DesktopNavigation.css'
import DesktopNavigation from './DesktopNavigation'
import {useLayoutEffect, useRef, useState, type ReactNode} from 'react'
import PracticeLeaderboard from './PracticeLeaderboard'
import CourseStudyBar from './CourseStudyBar'
import { useCourseEnrollment } from './courseEnrollmentState'
import enrollmentCatalog from '../server/course-catalog.json'
import courseIntroductionKeys from './courseIntroductionKeys.json'
import './CourseIntroduction.css'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import { courseTitles } from './courseTitles'
import { ArrowLeft, ArrowRight, Menu, X, Trophy, Sprout, ScrollText, Store, CalendarDays } from 'lucide-react'
import type { LearningRoute } from './routeModel'
import { AccountButton } from './AuthContext'
import NotificationBell from './NotificationBell'
import DuaCoinBalance from './DuaCoinBalance'
import LearningSectionSwitch from './LearningSectionSwitch'
import RouteLink from './RouteLink'
import { useAuth } from './authState'
import {AccountTierIcon,accountTierForUser} from './AccountTierBadge'
export default function AppNavigation({ language, section, onSection, disabled = false, practiceTitle, theoryTitle, hideEnrollment = false, hideIntroduction = false, searchControl }: {
  language: LearningRoute['language']; section: LearningRoute['section']
  onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void
  hideIntroduction?: boolean; hideEnrollment?: boolean; disabled?: boolean; trail: string; practiceTitle?: string; theoryTitle?: string; searchControl?: ReactNode
}) {
  const { user } = useAuth()
  const desktopSidebar=!['garden','pet-room','world'].includes(section)
  const workspace=section==='practice'||(section==='knowledge'&&language==='excel')
  const mode=workspace?'workspace':'browse'
  const [sidebarPreferences,setSidebarPreferences]=useState<Partial<Record<'workspace'|'browse',boolean>>>(() => {
    try{return JSON.parse(sessionStorage.getItem('dua-desktop-menu')??'{}')??{}}catch{return {}}
  })
  const compact=sidebarPreferences[mode]??workspace
  function toggleSidebar(){
    const next={...sidebarPreferences,[mode]:!compact}
    setSidebarPreferences(next)
    try{sessionStorage.setItem('dua-desktop-menu',JSON.stringify(next))}catch{/* The current page still keeps the preference. */}
  }
  const themeEnabled=['home','library','practice-library','knowledge','practice','events','data-challenges'].includes(section)||(section==='roadmap'&&new URLSearchParams(window.location.search).get('track')!=='data-analyst')
  useLayoutEffect(()=>{
    const root=document.documentElement
    root.dataset.darkContent=String(themeEnabled)
    applyTheme()
    return()=>{const loadingDark=/^\/(theory|practice)(\/|$)/.test(window.location.pathname);root.dataset.darkContent=String(loadingDark);applyTheme()}
  },[themeEnabled])
  const tier = accountTierForUser(user)
  const membershipLabel = {free:'Nâng cấp',plus:'Gói Plus của bạn',pro:'Gói Pro của bạn',admin:'Gói quản trị của bạn'}[tier]
  const membershipText = {free:'Nâng cấp',plus:'Plus',pro:'Pro',admin:'Admin'}[tier]
  const membershipLink = <a href={disabled ? undefined : "/upgrade"}
    className="navigation-upgrade-link navigation-membership-link" data-tier={tier}
    aria-label={membershipLabel} title={membershipLabel} aria-disabled={disabled || undefined}
    aria-current={section === 'upgrade' ? 'page' : undefined}>
    <AccountTierIcon tier={tier}/><span>{membershipText}</span>
  </a>
  const header = useRef<HTMLElement>(null)
  const [mobileMenuOpen,setMobileMenuOpen]=useState(false)
  useLayoutEffect(() => { setMobileMenuOpen(false) }, [section])
  useLayoutEffect(() => {
    if (!mobileMenuOpen) return
    const outside=(event:PointerEvent)=>{if(!header.current?.contains(event.target as Node)&&!(event.target as Element).closest?.('.navigation-explore-panel'))setMobileMenuOpen(false)}
    document.addEventListener('pointerdown',outside)
    return()=>document.removeEventListener('pointerdown',outside)
  },[mobileMenuOpen])
  useLayoutEffect(() => {
    if (!mobileMenuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        header.current?.querySelector<HTMLButtonElement>('.class-mobile-menu-toggle')?.focus()
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileMenuOpen])
  useLayoutEffect(() => {
    const element = header.current, shell = element?.closest<HTMLElement>('.app-shell')
    if (!element || !shell) return
    if(desktopSidebar)shell.dataset.desktopMenu=compact?'compact':'expanded'
    const previous = shell.style.paddingTop
    const previousHeight = shell.style.getPropertyValue('--app-navigation-height')
    const measure = () => {
      const fixed = getComputedStyle(element).position === 'fixed'
      const height = fixed ? `${element.getBoundingClientRect().height}px` : '0px'
      shell.style.paddingTop = fixed ? height : previous
      shell.style.setProperty('--app-navigation-height', height)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element); measure()
    return () => {
      observer.disconnect()
      shell.style.paddingTop = previous
      if(previousHeight) shell.style.setProperty('--app-navigation-height', previousHeight)
      else shell.style.removeProperty('--app-navigation-height')
      if(desktopSidebar)delete shell.dataset.desktopMenu
    }
  }, [desktopSidebar,compact])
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
  const hasIntroduction=Boolean(baseCourse && (courseIntroductionKeys.includes(baseCourse.id) || baseCourse.id==='theory/applied-math'))
  const enrolled=Boolean((user&&isLoginOnlyCourse(baseCourse?.id))||(user?.role==='admin'&&isAdminOnlyCourse(baseCourse?.id??''))||enrollments.some(e=>e.course===baseCourse?.id && e.status==='approved'))
  return <>{desktopSidebar&&<DesktopNavigation section={section} onSection={onSection} disabled={disabled} compact={compact} onToggle={toggleSidebar}/>}<header ref={header} className={`app-navigation navigation-refresh${desktopSidebar?' has-desktop-sidebar':''}${section === 'garden' ? ' garden-navigation' : ''}${section === 'courses' ? ' class-landing-navigation' : ''}${mobileMenuOpen ? ' is-menu-open' : ''}`}><div className="navigation-primary"><a className="navigation-brand" href="/" aria-label="DUA Edu — Trang chủ"><span className="navigation-wordmark"><strong>DUA <span>Edu</span></strong><small>Data Upgrade Ability</small></span></a>{searchControl}<button className="class-mobile-menu-toggle" type="button" aria-expanded={mobileMenuOpen} aria-controls="class-mobile-menu navigation-mobile-tools" onClick={()=>setMobileMenuOpen(value=>!value)}>{mobileMenuOpen?<X size={20}/>:<Menu size={20}/>}<span>{mobileMenuOpen?'Đóng':'Menu'}</span></button>{section === 'garden' && <RouteLink href="/world" active={false} className="garden-map-return-link" ariaLabel="Quay về bản đồ tri thức" onNavigate={() => onSection('world')}><ArrowLeft size={16} aria-hidden="true"/><span>Bản đồ</span></RouteLink>}<LearningSectionSwitch language={language} section={section} onSwitch={onSection} disabled={disabled} /><div className="navigation-account-actions"><div id="navigation-mobile-tools" className="navigation-mobile-tools"><nav className="navigation-play-shortcuts" aria-label="Thế giới Dứa"><RouteLink href="/leaderboard" ariaLabel="Bảng xếp hạng" className="navigation-play-icon" active={section==='leaderboard'} disabled={disabled} onNavigate={()=>onSection('leaderboard')}><Trophy size={20}/><span className="navigation-shortcut-label">BXH</span></RouteLink><RouteLink href="/garden" ariaLabel="Vườn Dứa" className="navigation-play-icon" active={section==='garden'} disabled={disabled} onNavigate={()=>onSection('garden')}><Sprout size={21}/><span className="navigation-shortcut-label">Vườn Dứa</span></RouteLink><RouteLink href="/missions" ariaLabel="Nhiệm vụ" className="navigation-play-icon" active={section==='missions'||section==='feedback'} disabled={disabled} onNavigate={()=>onSection('missions')}><ScrollText size={20}/><span className="navigation-shortcut-label">Nhiệm vụ</span></RouteLink><RouteLink href="/events" ariaLabel="Sự kiện" className="navigation-play-icon" active={section==='events'} disabled={disabled} onNavigate={()=>onSection('events')}><CalendarDays size={20}/><span className="navigation-shortcut-label">Sự kiện</span></RouteLink><RouteLink href="/shop" ariaLabel="Tiệm Dứa" className="navigation-play-icon" active={section==='shop'} disabled={disabled} onNavigate={()=>onSection('shop')}><Store size={20}/><span className="navigation-shortcut-label">Tiệm Dứa</span></RouteLink></nav><DuaCoinBalance disabled={disabled} showLearningStats={desktopSidebar}/><LearningCompanion roomShortcut/><ThemeToggle/></div>{membershipLink}<NotificationBell/><AccountButton /></div><RouteLink href="/courses" active={section === 'courses'} className="navigation-courses" disabled={disabled} onNavigate={() => onSection('courses')}>Lớp học Zoom<ArrowRight size={16} /></RouteLink></div>{(section === 'knowledge' || section === 'practice') && <div className="theory-course-context"><a href={section === 'practice' ? '/practice' : '/theory'}>{section === 'practice' ? 'Thư viện thực hành' : 'Thư viện học tập'}</a><span aria-hidden="true">/</span><strong>{section === 'practice' ? practiceTitle ?? `Thực hành ${language === 'sql' ? 'SQL' : 'Python'}` : enrollmentCourse?.title ?? theoryTitle ?? courseTitles[language]}</strong><div className="theory-course-context-actions">{section === 'practice' && enrollmentCourse?.id.startsWith('practice/') && <PracticeLeaderboard key={enrollmentCourse.id} course={enrollmentCourse.id} title={practiceTitle ?? enrollmentCourse.title}/>}<CommunityGroupLink compact/></div></div>}</header>{['home','roadmap','practice-library','library'].includes(section) && <FeedbackAnnouncement/>}{enrollmentCourse && !hideEnrollment && (enrolled ? <CourseStudyBar disabled={disabled} course={enrollmentCourse.id} introductionHref={hasIntroduction && !hideIntroduction?introductionHref:undefined}/> : <div className="course-enrollment-bar"><span>Nội dung lớp học chỉ mở sau khi ghi danh và có quyền học.</span><CourseEnrollmentButton key={enrollmentCourse.id} course={enrollmentCourse.id} title={enrollmentCourse.title}/></div>)}{baseCourse && !enrolled && !hideEnrollment && !hideIntroduction && (courseIntroductionKeys.includes(baseCourse.id) || baseCourse.id==='theory/applied-math') && <nav className="course-introduction-shortcut" aria-label="Giới thiệu lớp"><a href={introductionHref}>Lời mở đầu</a></nav>}</>
}
