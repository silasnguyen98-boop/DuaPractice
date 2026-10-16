import { ArrowLeft, ArrowUpRight, BookOpen, LockKeyhole, X } from 'lucide-react'
import { useAuth } from './authState'
import AppNavigation from './AppNavigation'
import { lazy, Suspense, useId, useRef, useState } from 'react'
import LoadingScreen from './LoadingScreen'
const Pl300Guide = lazy(() => import('./Pl300Guide'))
const HackerRankSqlGuide = lazy(() => import('./HackerRankSqlGuide'))
import RouteLink from './RouteLink'
import { routePath, type LearningRoute } from './routeModel'

const hasGuide = (id: string) => id === 'hackerrank-sql' || id === 'power-bi'
const certificates = [
  { provider: 'HackerRank', image: 'hackerrank', guide: 'hackerrank-sql', title: 'HackerRank SQL Skill Certification', code: 'Basic · Intermediate · Advanced', type: 'Chứng chỉ kỹ năng', description: 'Chứng chỉ SQL từ cơ bản đến nâng cao: Basic, Intermediate và Advanced. Hướng dẫn hiện có gồm 11 bài Basic và 5 bài Intermediate.', href: 'https://www.hackerrank.com/skills-verification/sql_basic', levels: ['Basic', 'Intermediate', 'Advanced'] },
  { provider: 'Microsoft', image: 'power-bi', guide: 'power-bi', title: 'Microsoft Certified: Power BI Data Analyst Associate', code: 'PL-300', type: 'Chứng chỉ thi đánh giá', description: 'Chuẩn bị dữ liệu, xây dựng mô hình, phân tích và trực quan hóa với Power BI, Power Query và DAX.', href: 'https://learn.microsoft.com/en-us/credentials/certifications/data-analyst-associate/' },
  { provider: 'Salesforce · Tableau', image: 'tableau', guide: 'tableau', title: 'Salesforce Certified Tableau Data Analyst', code: 'Tableau', type: 'Chứng chỉ thi đánh giá', description: 'Dành cho hướng phân tích và trực quan hóa dữ liệu bằng Tableau.', href: 'https://trailheadacademy.salesforce.com/certificate/exam-tableau-data-analyst---Analytics-DA-201' },
  { provider: 'DataCamp', image: 'datacamp', guide: 'datacamp', title: 'DataCamp Data Analyst Certification', code: 'Data Analyst', type: 'Chứng chỉ thi đánh giá', description: 'Đánh giá kỹ năng phân tích dữ liệu; có lựa chọn Associate và Data Analyst theo kinh nghiệm.', href: 'https://www.datacamp.com/certification/data-analyst' },
  { provider: 'Google · Coursera', image: 'google-data', guide: 'google-data', title: 'Google Data Analytics Professional Certificate', code: 'Nền tảng DA', type: 'Chứng nhận chương trình học', description: 'Làm quen quy trình phân tích, làm sạch dữ liệu, SQL, bảng tính và trực quan hóa.', href: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
  { provider: 'IBM · Coursera', image: 'ibm', guide: 'ibm', title: 'IBM Data Analyst Professional Certificate', code: 'Phân tích thực hành', type: 'Chứng nhận chương trình học', description: 'Phát triển kỹ năng phân tích với Excel, SQL, Python và các dự án thực hành.', href: 'https://www.coursera.org/professional-certificates/ibm-data-analyst' },
  { provider: 'Google · Coursera', image: 'google-advanced', guide: 'google-advanced', title: 'Google Advanced Data Analytics Professional Certificate', code: 'Phân tích nâng cao', type: 'Chứng nhận chương trình học', description: 'Đào sâu Python, thống kê, hồi quy và machine learning cho các bài toán dữ liệu.', href: 'https://www.coursera.org/professional-certificates/google-advanced-data-analytics' },
]

export default function CertificationPage({ language, guide, onGuide, onLanguage, onSection }: { guide?: string; onGuide: (guide?: string) => void; language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { user, requestLogin } = useAuth()
  const lockDialog = useRef<HTMLDialogElement>(null)
  const [lockedTitle, setLockedTitle] = useState('')
  const lockTitleId = useId()
  function openLocked(title: string) { setLockedTitle(title); lockDialog.current?.showModal() }
  const member = user?.role === 'student' || user?.role === 'admin'
  const lockedHackerRank = lockedTitle === certificates[0].title
  const isLocked = (id: string) => id === 'power-bi' ? false : id === 'hackerrank-sql' ? user?.hackerRankAccess !== true : !member
  const selected = certificates.find(certificate => certificate.guide === guide)
  const backLink = <RouteLink href={routePath({ section: 'certification', language })} onNavigate={() => onGuide()} className="hr-guide-back" active={false}><ArrowLeft size={16}/>Quay lại danh sách chứng chỉ</RouteLink>
  if (guide === 'power-bi') return <Suspense fallback={<LoadingScreen message="Đang mở hướng dẫn PL-300…"/>}><Pl300Guide backLink={backLink} onLanguage={onLanguage} onSection={onSection}/></Suspense>
  if (guide === 'hackerrank-sql') return <Suspense fallback={<LoadingScreen message="Đang mở tutorial SQL…"/>}><HackerRankSqlGuide backLink={backLink} onLanguage={onLanguage} onSection={onSection}/></Suspense>
  return <div className="app-shell certification-shell">
    <AppNavigation language={language} section="certification" onLanguage={onLanguage} onSection={onSection} trail="Luyện thi chứng chỉ" />
    <main className="certification-main cert-directory">
      {selected ? <article className="hr-guide">{backLink}<header className="hr-guide-header"><p className="eyebrow">HƯỚNG DẪN LUYỆN THI</p><h1>{selected.title}</h1><p>Hướng dẫn đang được cập nhật.</p></header><section className="hr-guide-start"><p>{selected.description}</p><a className="auth-courses-link" href={selected.href} target="_blank" rel="noopener noreferrer">Xem thông tin chính thức<ArrowUpRight size={16}/></a></section></article> : <>
      <header className="cert-directory-header"><h1>Chứng chỉ Data Analyst</h1><p>Các chứng chỉ và chương trình học về phân tích dữ liệu, kèm liên kết chính thức và hướng dẫn.</p></header>
      {[true, false].map(ready => <section key={String(ready)} className={ready ? 'cert-ready-section' : 'cert-upcoming-section'} aria-label={ready ? 'Đã có hướng dẫn' : 'Hướng dẫn đang cập nhật'}>
        {!ready && <header className="cert-other-heading"><h2>Chứng chỉ khác</h2><p>Hướng dẫn sẽ được bổ sung sau.</p></header>}
        <ul className="cert-list">{certificates.filter(certificate => hasGuide(certificate.guide) === ready).map((certificate)=><li className={ready ? 'cert-row cert-ready' : 'cert-row cert-upcoming'} key={certificate.title}>
          {ready && <div className="cert-card-cover"><img src={`/images/certificates/${certificate.image}.svg`} alt={`Minh họa ${certificate.title}`} width="640" height="300" loading="lazy" /></div>}
          <div className="cert-row-content"><div className="cert-row-meta"><span>{certificate.provider}</span><span>{certificate.code}</span></div><h3><a href={certificate.href} target="_blank" rel="noopener noreferrer">{certificate.title}<ArrowUpRight size={15} aria-hidden="true" /></a></h3><p>{certificate.description}</p><span className="cert-type">{certificate.type}</span>{ready && <span className="cert-member-label">{isLocked(certificate.guide) && <LockKeyhole size={13}/>} {certificate.guide === 'hackerrank-sql' ? 'Dành cho học viên lớp HackerRank' : 'Dành cho học viên DUA Edu'}</span>}</div>
          <div className="cert-row-actions">{certificate.levels ? certificate.levels.map(level => <a key={level} href={`https://www.hackerrank.com/skills-verification/sql_${level.toLowerCase()}`} target="_blank" rel="noopener noreferrer" aria-label={`Trang chính thức: ${certificate.title} · ${level}`}>{level}<ArrowUpRight size={14}/></a>) : <a href={certificate.href} target="_blank" rel="noopener noreferrer" aria-label={`Trang chính thức: ${certificate.title}`}>Trang chính thức<ArrowUpRight size={14}/></a>}{!ready ? <span className="cert-upcoming-status">Đang cập nhật</span> : isLocked(certificate.guide) ? <button className="cert-guide-link cert-guide-locked" aria-label={`Hướng dẫn: ${certificate.title}`} onClick={() => openLocked(certificate.title)}><LockKeyhole size={15}/>Hướng dẫn</button> : <RouteLink href={routePath({ section: 'certification', language: certificate.guide === 'hackerrank-sql' ? 'sql' : certificate.guide === 'power-bi' ? 'power-bi' : language, guide: certificate.guide })} className={isLocked(certificate.guide) ? 'cert-guide-link cert-guide-locked' : 'cert-guide-link'} ariaLabel={`Hướng dẫn: ${certificate.title}`} active={false} onNavigate={() => onGuide(certificate.guide)}>{isLocked(certificate.guide) ? <LockKeyhole size={15}/> : <BookOpen size={15}/>}Hướng dẫn</RouteLink>}</div>
        </li>)}</ul>
      </section>)}
      {!member && <section className="cert-membership"><LockKeyhole size={24}/><div><h2>Học cùng cộng đồng DUA Edu</h2><p>Hướng dẫn HackerRank SQL dành cho học viên đã đăng ký lớp tương ứng. Các hướng dẫn chứng chỉ khác dành riêng cho cộng đồng học viên DUA Edu.</p></div><a className="cert-member-cta" href="https://duadata.net/courses">Trở thành học viên DUA Edu<ArrowUpRight size={17}/></a></section>}
      </>}
    </main>
    <dialog ref={lockDialog} className="domain-dialog cert-guide-dialog" aria-labelledby={lockTitleId} onClick={event => { if (event.target === event.currentTarget) lockDialog.current?.close() }}>
      <button className="domain-dialog-close" aria-label="Đóng thông báo" onClick={() => lockDialog.current?.close()}><X size={20}/></button>
      <span className="cert-member-icon"><LockKeyhole size={26}/></span><p className="eyebrow">CỘNG ĐỒNG HỌC VIÊN DUA EDU</p><h2 id={lockTitleId}>{lockedHackerRank ? 'Hướng dẫn dành cho học viên lớp HackerRank' : 'Hướng dẫn dành riêng cho học viên DUA Edu'}</h2><p>{lockedTitle}</p><p>{lockedHackerRank ? 'Đăng nhập bằng email đã đăng ký lớp Tự học SQL qua chứng chỉ quốc tế trên HackerRank. Email phải có trong danh sách học viên của lớp.' : 'Tham gia lớp học để truy cập hướng dẫn luyện thi và đồng hành cùng cộng đồng học viên DUA Edu.'}</p><a className="cert-member-cta" href="https://duadata.net/courses">Trở thành học viên DUA Edu<ArrowUpRight size={17}/></a>{!user && <button className="cert-popup-login" onClick={() => { lockDialog.current?.close(); requestLogin() }}>Đã là học viên? Đăng nhập</button>}
    </dialog>
  </div>
}
