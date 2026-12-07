import CourseLearningPaths from './CourseLearningPaths'
import CommunityGroupLink from './CommunityGroupLink'
import LearningActivityToast from './LearningActivityToast'
import './CourseCards.css'
import CourseNewBadge from './CourseNewBadge'
import {sqlCaseGraphics} from './courseCoverGraphics'
import {hasCourseTier,memberCourseLabel} from './courseAccess'
import elearningCatalog from './elearningCatalog.json'
import ElearningCourseCards from './ElearningCourseCards'
import {isAdminOnlyCourse,isUpcomingDomainCourse,isProOnlyCourse,isLoginOnlyCourse} from './courseAccess'
import CertificationCourses from './CertificationCourses'
import {matchingCertificates} from './certificationCoursesModel'
import {courseCardDescription} from './courseCardCopy'
import CourseCoverGraphic from './CourseCoverGraphic'
import CoursePrice from './CoursePrice'
import CourseParticipants from './CourseParticipants'
import { useCourseEnrollment } from './courseEnrollmentState'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import libraryCards from './libraryCards.json'
const practiceCatalog=libraryCards.practice as CatalogCard[]
const theoryCatalog=libraryCards.theory as CatalogCard[]
import { useEffect, useId, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Search, Flame, Database, Code2, Sheet, BrainCircuit, Bot, ChartNoAxesCombined, BookOpen } from 'lucide-react'
import AppNavigation from './AppNavigation'
import DesktopMenuArt from './DesktopMenuArt'
import { useAuth } from './authState'
import { useLearningProgress } from './LearningProgress'
import type { CatalogCard, CatalogGroup, CatalogSubject } from './theoryCatalog'
import type { LearningRoute } from './routeModel'
const subjects: { id: CatalogSubject | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả' }, { id: 'growth-analytics', label: 'Growth Analytics' }, { id: 'data-driven', label: 'Data Mindset & Data-Driven' }, { id: 'da101', label: 'DA101' }, { id: 'sql', label: 'SQL' }, { id: 'python', label: 'Python' }, { id: 'power-bi', label: 'Power BI' }, { id: 'statistics', label: 'Xác suất & thống kê' }, { id: 'excel', label: 'Excel' }, { id: 'google-sheets', label: 'Google Sheets' }, { id: 'machine-learning', label: 'Machine Learning' }, { id: 'ai', label: 'AI' },
]
const theoryGroups = [
  { id: 'mindset', title: 'Học tư duy', description: 'Xây nền tảng và tư duy đúng về dữ liệu', recommendation: 'Hiểu đúng nền tảng' },
  { id: 'tools', title: 'Học công cụ', description: 'Làm chủ các công cụ phổ biến trong phân tích dữ liệu', recommendation: 'Thành thạo công cụ' },
  { id: 'data-literacy', title: 'Tư duy dữ liệu theo nghề nghiệp', description: 'Dùng dữ liệu trong công việc Marketing, HR, Kế toán và các phòng ban' },
  { id: 'domain', title: 'Domain Knowledge cho Data Analyst', description: 'Hiểu nghiệp vụ, dữ liệu và bài toán phân tích của từng ngành' },
  { id: 'cases', title: 'Giải case', description: 'Áp dụng kiến thức vào các bài toán thực tế', recommendation: 'Áp dụng thực tế' },
  { id: 'interview', title: 'Luyện phỏng vấn', description: 'Chuẩn bị CV, kể dự án và tự tin trao đổi cho cơ hội Data Analyst đầu tiên' },
  { id: 'certification', title: 'Luyện thi chứng chỉ', description: 'Ôn luyện theo từng chứng chỉ' },
  { id: 'advanced', title: 'Học AI & Machine Learning', description: 'Làm quen với AI và các mô hình học máy' },
] as const
const recommendedSteps = theoryGroups.filter(group => 'recommendation' in group)
const covers = {
  foundation: { label: 'DA101' },
  mindset: { label: 'Tư duy' },
  statistics: { label: 'Statistics' },
  sheets: { label: 'Sheets' },
  sql: { label: 'SQL' },
  python: { label: 'Python' },
  powerbi: { label: 'Power BI' },
  ml: { label: 'ML' },
  ai: { label: 'AI' },
} as const
const courseGraphics = { 'database-foundations':'sql', 'data-storytelling':'visualization', 'business-thinking':'dashboard', 'kpi-metrics':'statistics', 'cv-portfolio-da':'interview', 'da-interview-intern':'interview', 'product-analytics':'dashboard', 'operations-analytics':'dashboard', 'ecommerce-analytics':'dashboard', 'banking-analytics':'dashboard', 'financial-analytics':'dashboard', 'data-driven-marketing':'mindset', 'domain-knowledge':'dashboard', 'data-driven':'mindset', 'growth-analytics':'visualization', 'applied-math':'math', da101:'foundation', mindset:'mindset', statistics:'statistics',
 excel:'sheets', sheets:'sheets', sql:'sql', 'sql-advanced-theory':'workflow', python:'python',
 'python-intermediate':'python', 'python-analyst-basic':'python-data', 'python-analyst-intermediate':'python-data', 'python-analyst-advanced':'workflow',
 'sheets-case':'case', 'python-cases':'case', 'powerbi-case':'dashboard', ml:'ml', ai:'ai',
 'python-basic':'python', 'python-data-analyst':'python-data', 'python-thinking':'workflow', 'python-visualization':'visualization', 'sql-basic':'sql', 'sql-advanced':'workflow',
} as const
const coverIcons = {sql:Database,python:Code2,sheets:Sheet,ml:BrainCircuit,ai:Bot,statistics:ChartNoAxesCombined,foundation:BookOpen,mindset:BookOpen,powerbi:ChartNoAxesCombined}
function describeCourse(card:CatalogCard) {
 return courseCardDescription(card.description)
}
const practiceGroups = [
  { id: 'mindset', title: 'Nền tảng', description: 'Làm quen với Python, SQL và Excel qua các bài tập cơ bản.' },
  { id: 'advanced', title: 'Nâng cao', description: 'Rèn tư duy, phân tích, trực quan hóa dữ liệu và tối ưu truy vấn.' },
  { id: 'cases', title: 'Thực chiến', description: 'Giải các bài toán nghiệp vụ trên bộ dữ liệu theo ngành.' },
] as const

function practiceGroup(card: CatalogCard) {
  if (['python-basic', 'sql-basic', 'excel-functions'].includes(card.id)) return 'mindset'
  if (['python-thinking', 'python-data-analyst', 'python-visualization', 'python-excel', 'sql-advanced'].includes(card.id)) return 'advanced'
  return 'cases'
}
function readFilters(practice = false, initialGroup?: CatalogGroup) {
  const groups = practice ? practiceGroups : theoryGroups
  const params = new URLSearchParams(window.location.search)
  const requested = params.get('subject')==='data-mindset'?'data-driven':params.get('subject')
  const subject = subjects.some(item => item.id === requested && (!practice || item.id === 'all' || item.id === 'sql' || item.id === 'python' || item.id === 'excel')) ? requested as CatalogSubject | 'all' : 'all'
  const group = groups.some(item => item.id === (params.get('group') ?? initialGroup)) ? (params.get('group') ?? initialGroup) as CatalogGroup : null
  const selected = params.get('view')
  const view = selected === 'learning' ? 'learning' as const
    : practice && selected === 'sql-projects' ? 'sql-projects' as const
    : !practice && selected === 'roadmap' ? 'roadmap' as const
    : 'explore' as const
  return { subject, group, view, search: params.get('q') ?? '' }
}
const libraryViews=[['explore','Khám phá'],['roadmap','Theo lộ trình'],['learning','Đang học']] as const
const practiceViews=[['explore','Khám phá'],['sql-projects','Thực chiến SQL'],['learning','Đang học']] as const
const sqlProjectGroups: {title:string; courses:readonly string[]}[] = [
  {title:'Banking - Ngân hàng',courses:['sql-credit','sql-retail-banking','sql-banking-debt-collection','sql-banking-fraud','sql-digital-banking']},
  {title:'Marketing - Tiếp thị',courses:['sql-marketing']},
  {title:'E-commerce - Thương mại điện tử',courses:[]},
  {title:'Finance - Tài chính',courses:[]},
  {title:'Retail - Bán lẻ',courses:[]},
  {title:'Product Analytics - Phân tích sản phẩm',courses:['sql-product']},
  {title:'Human Resources - Nhân sự',courses:[]},
  {title:'Logistics & Supply Chain - Logistics và chuỗi cung ứng',courses:[]},
  {title:'Fintech - Công nghệ tài chính',courses:[]},
  {title:'Accounting - Kế toán',courses:[]},
]


export default function TheoryLibrary({ language, onLanguage, onSection, practice = false, initialGroup }: { initialGroup?: CatalogGroup; practice?: boolean; language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { user } = useAuth()
  const groups = practice ? practiceGroups : theoryGroups.filter(group=>group.id!=='data-literacy' || user?.role==='admin')
  const { theoryCards, practiceCards, loading: catalogLoading, error: catalogError, reload: reloadCatalog } = useCourseEnrollment()
  const catalog = catalogLoading || catalogError ? [] : (practice?practiceCatalog:theoryCatalog).map(card=>({...card,...(practice?practiceCards:theoryCards)?.find(item=>item.id===card.id)})).filter(card=>card.visible!==false && (!isAdminOnlyCourse(card.course) || isUpcomingDomainCourse(card.course) || user?.role==='admin')).sort((a,b)=>(a.sortOrder ?? 0)-(b.sortOrder ?? 0))
  const basePath = practice ? '/practice' : '/theory'
  const [filters, setFilters] = useState(() => readFilters(practice, initialGroup))
  const [groupLevels, setGroupLevels] = useState<Partial<Record<CatalogGroup, string>>>({})
  const caseDialog = useRef<HTMLDialogElement>(null)
  const caseHeadingId = useId()
  const [caseTitle, setCaseTitle] = useState('')
  const { entries } = useLearningProgress()
  const { courses: enrollmentCourses, enrollments } = useCourseEnrollment()
  useEffect(() => {
    const previous = document.title
    document.title = practice ? 'Thư viện thực hành · DataLab' : 'Tự học · DUA Edu'
    return () => { document.title = previous }
  }, [practice, initialGroup])
  useEffect(() => {
    const read = () => setFilters(readFilters(practice, initialGroup))
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [practice, initialGroup])
  function change(next: typeof filters, replace = false) {
    const params = new URLSearchParams()
    if (next.view !== 'explore') params.set('view', next.view)
    if (next.subject !== 'all') params.set('subject', next.subject)
    if (next.group) params.set('group', next.group)
    if (next.search.trim()) params.set('q', next.search)
    const path = basePath + (params.size ? '?' + params.toString() : '')
    if (path !== window.location.pathname + window.location.search) {
      if (replace) window.history.replaceState(null, '', path)
      else window.history.pushState(null, '', path)
    }
    setFilters(next)
  }
  const projectGroups = filters.view === 'sql-projects' ? sqlProjectGroups.map(({title,courses})=>({
    title, projects: catalog.filter(card=>card.subject==='sql'&&courses.includes(card.id)),
  })).sort((a,b)=>b.projects.length-a.projects.length) : []
  const sqlProjectCount = projectGroups.reduce((total,group)=>total+group.projects.length,0)
  const learning = filters.view === 'learning'
  const exploringTheory = !practice && filters.view === 'explore'
  const searchField = <label className="theory-library-search">
    <Search size={16} aria-hidden="true"/>
    <input aria-label="Tìm lớp học" type="search" placeholder="Tìm lớp học" value={filters.search}
      onChange={event => change({ ...filters, search: event.target.value }, true)}/>
  </label>
  const enrolledCourses = new Set(enrollments.filter(entry=>entry.status==='approved').map(entry=>entry.course))
  const visible = catalog.filter(card => (!learning || enrolledCourses.has(card.course)) && card.group !== 'practice' && (filters.subject === 'all' || card.subject === filters.subject) && (!filters.group || (practice ? practiceGroup(card) : card.group) === filters.group) && (!filters.search.trim() || `${card.title} ${describeCourse(card)} ${card.description} ${card.tag}`.toLocaleLowerCase('vi').includes(filters.search.trim().toLocaleLowerCase('vi'))))
  const hasElearningMatches = !practice && !learning && !filters.group && elearningCatalog.some(course => (filters.subject === 'all' || course.subject === filters.subject) && `${course.title} ${course.description}`.toLocaleLowerCase('vi').includes(filters.search.trim().toLocaleLowerCase('vi')))
  visible.sort((a, b) => Number(enrollmentCourses.find(item => item.id === a.course)?.mode === 'approval') - Number(enrollmentCourses.find(item => item.id === b.course)?.mode === 'approval'))
  function renderCourseCard(card: CatalogCard) {
    const isCase = !practice && card.group === 'cases'
    const updating = isUpcomingDomainCourse(card.course) && user?.role!=='admin'
    const unavailable = isCase || updating
    const CardTag = unavailable ? 'button' : 'a'
    const progress = entries.filter(entry => entry.course === card.course && card.lessons.some(lesson => lesson.id === entry.lesson))
    const completed = progress.filter(entry => entry.completed).length
    const latest = [...progress].sort((a,b) => b.updatedAt - a.updatedAt)[0]
    const next = latest && !latest.completed ? card.lessons.find(lesson => lesson.id === latest.lesson)! : card.lessons.find(lesson => !progress.some(entry => entry.lesson === lesson.id && entry.completed)) ?? card.lessons[0]
    const href = isAdminOnlyCourse(card.course) && !progress.length ? card.path : `${card.path}?lesson=${encodeURIComponent(next.id)}`
    const policy = enrollmentCourses.find(item=>item.id===card.course)
    const locked = !isAdminOnlyCourse(card.course) && policy?.mode === 'approval'
    const cover = covers[card.cover as keyof typeof covers]
    const graphic = card.graphic ?? sqlCaseGraphics[card.id] ?? courseGraphics[card.id as keyof typeof courseGraphics]
    const CoverIcon = coverIcons[card.cover as keyof typeof coverIcons] ?? BookOpen
    const started = progress.length > 0
    const actionLabel = completed===card.lessons.length?'Ôn lại bài học':started?'Tiếp tục học':'Bắt đầu học'
    const enrolled = Boolean(user&&isLoginOnlyCourse(card.course)) || (enrollments.some(item=>item.course===card.course&&item.giftAccess) || !isProOnlyCourse(card.course) || hasCourseTier(user?.role, card.course)) && (isAdminOnlyCourse(card.course) && user?.role==='admin' || !isCase && enrollments.some(item => item.course === card.course && item.status === 'approved'))
    return <div className={`theory-course-item${enrolled ? ' is-enrolled' : ''}`} key={card.id}><CardTag type={unavailable ? 'button' : undefined} onClick={unavailable ? () => { setCaseTitle(card.title); caseDialog.current?.showModal() } : undefined} className={`theory-course-card ${progress.length ? 'has-progress' : ''}`} href={unavailable ? undefined : href} aria-label={`${card.title} · ${updating?'Đang cập nhật':`${card.lessons.length} bài học`}`}>
      <div className="theory-course-labels">{!unavailable&&<CourseNewBadge course={card.course}/>}{!isCase&&policy?.isPopular&&<span className="course-popular-badge" title="Top 3 lớp có nhiều người học nhất toàn nền tảng, tối thiểu 50 người được duyệt"><Flame size={12} aria-hidden="true"/>Phổ biến</span>}{updating&&<span className="theory-course-status">Đang cập nhật</span>}{!updating&&!isCase&&(isAdminOnlyCourse(card.course)?<span className="theory-course-access">Chỉ admin</span>:<CoursePrice course={card.course}/>)}</div>
      <div className={`theory-course-cover course-cover-${card.cover}`} aria-hidden="true">{graphic?<CourseCoverGraphic kind={graphic}/>:<><CoverIcon size={32} strokeWidth={1.5}/><span>{card.id === 'visualization' ? 'Biểu đồ' : card.id === 'python-cases' ? 'Case' : cover.label}</span></>}</div>
      <div className="theory-course-copy"><div className="theory-course-heading"><h3 title={card.title}>{card.title}</h3></div><p className="theory-course-description" title={describeCourse(card)}>{describeCourse(card)}</p><div className="theory-course-meta"><span>{`${card.lessons.length} bài học`}</span>{card.level !== 'Cơ bản đến ứng dụng' && <span>{card.level}</span>}{isCase ? <span>Đang cập nhật</span> : locked && <span className="course-pro-row"><span className="course-pro-badge">{memberCourseLabel(card.course)}</span></span>}</div>{user && !unavailable && completed>0 && <div className="theory-card-progress"><progress max={card.lessons.length} value={completed} aria-label={`${card.title}: ${completed}/${card.lessons.length} bài hoàn thành`}/><span>{completed}/{card.lessons.length} hoàn thành</span></div>}</div><ChevronRight size={15} className="theory-card-arrow" aria-hidden="true"/>
    </CardTag>{!unavailable && <div className="theory-course-footer"><CourseParticipants policy={policy}/> {enrolled?<a className="theory-course-study-link" href={href} aria-label={`${actionLabel}: ${card.title}`}>{actionLabel}<ArrowRight size={15} aria-hidden="true"/></a>:<CourseEnrollmentButton course={card.course} title={card.title}/>}</div>}</div>
  }
  return <div className={`app-shell general-shell theory-library-shell learning-library-shell${practice ? '' : ' self-study-shell'}`}><LearningActivityToast/><AppNavigation language={language} section={practice ? 'practice-library' : 'library'} onLanguage={onLanguage} onSection={onSection} trail="Thư viện học tập"/><main className="theory-library-main">
    <div className="theory-library-topbar">
      <header className="learning-library-title">
        <span className="learning-library-icon" aria-hidden="true"><DesktopMenuArt kind={practice ? "practice" : "library"}/></span>
        <h1>{practice ? "Thực hành" : "Tự học"}</h1>
      </header>
      <nav className="theory-library-view-switch" aria-label={practice?'Chế độ thực hành':'Chế độ tự học'}>
        {(practice?practiceViews:libraryViews).map(([view,label])=><button key={view} type="button" aria-pressed={filters.view===view}
          onClick={()=>change({view,subject:'all',group:null,search:''})}>{label}</button>)}
      </nav>
    </div>
    {filters.view==='roadmap'?<CourseLearningPaths embedded language={language} onLanguage={onLanguage} onSection={onSection}/>:filters.view==='sql-projects'?<section className="practice-sql-projects" aria-labelledby={caseHeadingId+'-sql'}>
      {catalogError?<p role="alert">{catalogError} <button onClick={reloadCatalog}>Thử lại</button></p>
        :catalogLoading?<p role="status">Đang tải dự án SQL…</p>
        :<>
          <header className="practice-sql-hero">
            <div className="practice-sql-hero-copy">
              <h2 id={caseHeadingId+'-sql'}>97 dự án thực chiến SQL</h2>
              <p>Luyện truy vấn SQL trên các bộ dữ liệu nghiệp vụ. Các dự án mới sẽ được bổ sung theo từng lĩnh vực.</p>
              <a className="practice-sql-hero-action" href="#practice-sql-project-list">Xem danh sách dự án <ArrowRight size={16} aria-hidden="true"/></a>
            </div>
            <div className="practice-sql-hero-art" aria-hidden="true"><CourseCoverGraphic kind="sql"/></div>
            <dl className="practice-sql-overview">
              <div><dt>Dự án đã có</dt><dd>{sqlProjectCount}</dd></div>
              <div><dt>Lĩnh vực</dt><dd>{projectGroups.length}</dd></div>
              <div><dt>Lĩnh vực đã có dự án</dt><dd>{projectGroups.filter(group=>group.projects.length).length}</dd></div>
            </dl>
          </header>
          <div id="practice-sql-project-list" className="practice-sql-project-list">
            <h2>Danh sách dự án theo lĩnh vực</h2>
            {projectGroups.map(({title,projects},index)=><details key={title}>
              <summary>
                <span className="practice-sql-project-number" aria-hidden="true">{index+1}</span>
                <strong>{title}</strong>
                <span className="practice-sql-project-count">{projects.length? `${projects.length} dự án` : 'Đang cập nhật'}</span>
                <ChevronDown size={17} aria-hidden="true"/>
              </summary>
              <div className="practice-sql-project-content">
                {projects.length?<div className="theory-course-grid">{projects.map(renderCourseCard)}</div>
                  :<p>Đang cập nhật dự án SQL cho lĩnh vực này.</p>}
              </div>
            </details>)}
          </div>
        </>}
    </section>:<>
    {(!practice || learning) && catalogError && <p role="alert">{catalogError} <button onClick={reloadCatalog}>Thử lại</button></p>}
    {practice || exploringTheory ? <div className="theory-library-controls">
      <nav className="theory-library-filters" aria-label="Lọc môn học">
        {subjects.filter(({id}) => !practice || ['all', 'sql', 'python', 'excel'].includes(id)).map(subject =>
          <button key={subject.id} type="button" className={filters.subject === subject.id ? 'filter-active' : ''} aria-pressed={filters.subject === subject.id}
            onClick={() => change({ ...filters, subject: subject.id, group: null })}>{subject.label}</button>)}
      </nav>
      <div className="theory-library-tools">
        {searchField}
        <CommunityGroupLink/>
      </div>
    </div> : <div className="self-study-controls">
      {searchField}
      <select className="self-study-subject" aria-label="Lọc môn học" value={filters.subject}
        onChange={event => change({ ...filters, subject: event.target.value as typeof filters.subject, group: null })}>
        {subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.id === 'all' ? 'Tất cả môn học' : subject.label}</option>)}
      </select>
      <CommunityGroupLink compact/>
    </div>}
    {practice && <header className="theory-library-heading self-study-explore-heading"><div>
      <h2>{learning ? 'Lớp bạn đang học' : 'Chọn bài thực hành Data'}</h2>
      <p>{learning ? 'Xem và tiếp tục các lớp thực hành bạn đã ghi danh.' : 'Luyện Python, SQL và Excel từ bài tập nền tảng đến tình huống nghiệp vụ.'}</p>
    </div></header>}
    {exploringTheory && <section className="theory-library-heading self-study-explore-heading" aria-label="Khám phá lộ trình học Data">
      <div>
        <h2>Khám phá lộ trình học Data</h2>
        <p>Chọn môn để đọc bài, luyện tập và tiếp tục phần đang học.</p>
      </div>
      <aside className="theory-recommended" aria-label="Lộ trình đề xuất cho người mới">
        <div className="theory-recommended-title">
          <div>
            <strong>Lộ trình đề xuất cho người mới</strong>
            <p>Bắt đầu với tư duy dữ liệu, sau đó học công cụ và luyện bài.</p>
          </div>
        </div>
        <div className="theory-recommended-steps">
          {recommendedSteps.map((group,index) => <div className="theory-recommended-step" key={group.id}>
            <button type="button" onClick={() => {
              change({ ...filters, subject: 'all', group: group.id, search: '' })
              window.requestAnimationFrame(() => document.getElementById(`library-${group.id}`)?.scrollIntoView({ block: 'start' }))
            }}>
              <span className="theory-step-number" aria-hidden="true">{index + 1}</span>
              <strong>{group.title}</strong>
              <small>{group.recommendation}</small>
            </button>
            {index < recommendedSteps.length - 1 && <ChevronRight size={15} aria-hidden="true"/>}
          </div>)}
        </div>
      </aside>
    </section>}
    {filters.group && <button className="theory-library-back" onClick={() => change({ ...filters, group: null })}><ArrowLeft size={15}/>Tất cả nhóm học</button>}
    <div className="theory-library-sections">{groups.map(group => { if (group.id === 'certification') return !practice && !learning && (!filters.group || filters.group === 'certification') ? <CertificationCourses key={group.id} subject={filters.subject} search={filters.search} focused={filters.group === 'certification'} onExpand={() => change({...filters,group:'certification'})}/> : null; const cards = visible.filter(card => (practice ? practiceGroup(card) : card.group) === group.id); if (!cards.length) return null; const level = groupLevels[group.id] ?? 'Tất cả'; const levelCards = cards.filter(card => level === 'Tất cả' || card.level === level); return <section id={`library-${group.id}`} className={`theory-library-section library-${group.id}`} key={group.id}><header><div><h2>{group.title}</h2><p>{group.description}</p></div>{!filters.group && <button aria-label={`Xem tất cả: ${group.title}`} onClick={() => change({ ...filters, group: group.id })}>Xem tất cả<ArrowRight size={14}/></button>}</header>{!practice && <nav className="theory-level-filters" aria-label={`Mức độ: ${group.title}`}>{['Tất cả', 'Cơ bản', 'Trung cấp', 'Nâng cao'].map(value => <button key={value} aria-pressed={level === value} onClick={() => setGroupLevels(current => ({ ...current, [group.id]: value }))}>{value}</button>)}</nav>}<div className="theory-course-grid">{(practice ? cards : levelCards).map(renderCourseCard)}</div>{!practice && !levelCards.length && <p className="theory-level-empty" role="status">Chưa có lớp học ở mức {level.toLocaleLowerCase('vi')}.</p>}</section> })}</div>
    {(!learning || !catalogLoading && !catalogError) && !visible.length && !hasElearningMatches && !(!practice && !learning && (!filters.group || filters.group === 'certification') && matchingCertificates(filters.subject,filters.search).length) && <div className="theory-library-empty"><Search size={28}/><h2>{learning&&!filters.search&&filters.subject==='all'?(practice?'Bạn chưa ghi danh lớp thực hành nào':'Bạn chưa ghi danh lớp tự học nào'):'Chưa tìm thấy lớp học phù hợp'}</h2><p>{learning?'Khám phá thư viện để bắt đầu một lớp mới.':'Thử từ khóa khác hoặc xem tất cả môn học.'}</p><button onClick={() => change({ subject: 'all', group: null, search: '', view: 'explore' })}>Xem tất cả lớp học</button></div>}
    {!practice && !learning && !filters.group && <ElearningCourseCards variant="library" subject={filters.subject} search={filters.search}/>}
    <footer className="theory-library-footer"><span>Xem tiến độ học trong menu tài khoản.</span><a href="/roadmap">Xem lộ trình đầy đủ<ArrowRight size={14}/></a></footer>
    </>}
  </main><dialog ref={caseDialog} className="domain-dialog theory-case-dialog" aria-labelledby={caseHeadingId} onClick={event => { if (event.target === event.currentTarget) caseDialog.current?.close() }}><button className="domain-dialog-close" aria-label="Đóng thông báo" onClick={() => caseDialog.current?.close()}>×</button><h2 id={caseHeadingId}>Chương trình học đang cập nhật</h2><p>{caseTitle}</p><button className="theory-case-dismiss" onClick={() => caseDialog.current?.close()}>Đã hiểu</button></dialog></div>
}
