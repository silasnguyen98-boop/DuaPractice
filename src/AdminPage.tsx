import AdminSiteAnnouncement from './AdminSiteAnnouncement'
import AdminLearningPaths from './AdminLearningPaths'
import AdminDataChallenges from './AdminDataChallenges'
import AdminTeamBattles from './AdminTeamBattles'
import AdminRegistrations from './AdminRegistrations'
import AdminLessonFeedback from './AdminLessonFeedback'
import AdminPromoCodes from './AdminPromoCodes'
import AdminLessonContent from './AdminLessonContent'
import AdminWorldEvents from './AdminWorldEvents'
import AdminCommunityMissions from './AdminCommunityMissions'
import AdminGiftCampaigns from './AdminGiftCampaigns'
import AdminUserGrowth, {type UserGrowth} from './AdminUserGrowth'
import './AdminWorkspace.css'
import AdminNotifications from './AdminNotifications'
import AdminResources from './AdminResources'
import AdminCourses from './AdminCourses'
import AdminClassCohorts from './AdminClassCohorts'
import AdminActivity from './AdminActivity'
import {adminActionLabels,type AdminEvent} from './adminActivityModel'
import AdminEnrollments from './AdminEnrollments'
import AdminPendingEnrollments from './AdminPendingEnrollments'
import LoadingScreen from './LoadingScreen'
import { useEffect, useState, type MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, RefreshCw, ShieldCheck, LayoutDashboard, Users, GraduationCap, BookOpen, Bell } from 'lucide-react'
import { useAuth } from './authState'
import AdminUsers from './AdminUsers'
const features = [
  { id:'learning-paths', title:'Lộ trình học', description:'Gom lớp tự học, thực hành và chứng chỉ thành các level; sắp xếp, bật/tắt lộ trình.', icon:BookOpen },
  { id:'data-challenges', title:'Data Challenge', description:'Tạo đề, theo dõi bài nộp, chấm điểm và công bố kết quả.', icon:GraduationCap },
  { id:'team-battles', title:'Đấu đội Dưa & Dừa', description:'Mở trận đấu XP theo đội và quản lý quỹ thưởng từng trận.', icon:Users },
  { id: 'lesson-feedback', title: 'Phản hồi bài học', description: 'Xem đánh giá sao và xử lý góp ý của từng bài tự học.', icon: BookOpen },
  { id: 'lesson-content', title: 'Nội dung tự học', description: 'Chỉnh sửa nội dung từng bài học của các lớp tự học.', icon: BookOpen },
  { id: 'world-events', title: 'Sự kiện', description: 'Tạo sự kiện, chọn mẫu thẻ và hẹn lịch hiển thị trên Thế giới Dứa.', icon: Bell },
  { id: 'overview', title: 'Tổng quan', description: 'Theo dõi lớp học, học viên và các yêu cầu cần xử lý.', icon: LayoutDashboard },
  { id: 'courses', title: 'Lớp học', description: 'Quản lý thông tin, minh họa, học phí và quyền vào học của tất cả lớp.', icon: BookOpen },
  { id: 'class-cohorts', title: 'Lớp học Zoom', description: 'Quản lý đợt khai giảng, học phí và hiển thị lớp trên trang đăng ký.', icon: GraduationCap },
  { id: 'pending', title: 'Chờ duyệt', description: 'Xử lý yêu cầu ghi danh đang chờ từ tất cả lớp học.', icon: GraduationCap },
  { id: 'promo-codes', title: 'Mã quà tặng', description: 'Tạo mã quà tặng theo thời hạn và giới hạn số lượt nhận.', icon: ShieldCheck },
  { id: 'pro-claims', title: 'Link nhận quà', description: 'Tạo, xuất bản link nhận gói tài khoản và duyệt các yêu cầu claim.', icon: ShieldCheck },
  { id: 'community-missions', title: 'Nhiệm vụ cộng đồng', description: 'Cấp Plus 14 + 16 ngày cho feedback và xem lịch sử sự kiện Threads.', icon: ShieldCheck },
  { id: 'enrollments', title: 'Đăng ký', description: 'Theo dõi đăng ký, trao đổi với học viên và quản lý quyền vào học.', icon: GraduationCap },
  { id: 'resources', title: 'Tài nguyên', description: 'Quản lý dataset, cheatsheet, sách, hướng dẫn và các liên kết xem hoặc tải.', icon: BookOpen },
  { id: 'site-announcement', title: 'Banner dưới navbar', description: 'Chỉnh nội dung, đường dẫn và trạng thái hiển thị banner.', icon: Bell },
  { id: 'notifications', title: 'Thông báo', description: 'Soạn và gửi thông báo trên chuông cho mọi người.', icon: Bell },
  { id: 'users', title: 'Người dùng', description: 'Tìm tài khoản và quản lý quyền truy cập.', icon: Users },
  { id: 'administration', title: 'Quản trị & nhật ký', description: 'Tài khoản quản trị và lịch sử các thay đổi trên DataLab.', icon: ShieldCheck },
] as const
type Feature = typeof features[number]['id']
const featureGroups:{title:string;ids:Feature[]}[]=[
 {title:'Điều hành',ids:['overview','enrollments','users']},
 {title:'Học tập',ids:['learning-paths','courses','class-cohorts','lesson-content','resources','lesson-feedback','data-challenges']},
 {title:'Cộng đồng & thông báo',ids:['notifications','site-announcement','world-events','team-battles']},
 {title:'Ưu đãi & quà tặng',ids:['promo-codes','pro-claims','community-missions']},
 {title:'Hệ thống',ids:['administration']},
]
const featurePath = (id: Feature) => id === 'overview' ? '/admin' : `/admin?tab=${id}`
function readFeature(): Feature {
  const tab = new URLSearchParams(window.location.search).get('tab')
  const requested = tab==='theory-courses'?'courses':tab==='account'?'administration':tab
  return features.find(feature => feature.id === requested)?.id ?? 'overview'
}
type Overview = {userGrowth?:UserGrowth;counts:Counts; summary?:{proClaimsPending?:number;courses:number;practiceCourses:number;pending:number;approved:number;enrollments:number;newUsers:number;activeLearners:number};popular?:{course:string;title:string;approved:number;pending:number}[];recent?:AdminEvent[]}
type Counts = { guest?: number; plus?: number; student?: number; admin?: number }
export default function AdminPage() {
  const { user, refresh } = useAuth()
  const [active, setActive] = useState<Feature>(readFeature)
  const [enrollmentView,setEnrollmentView]=useState(()=>new URLSearchParams(location.search).get('view')==='access'?'access':'registrations')
  const selected = features.find(feature => feature.id === active)!
  useEffect(() => {
    const read = () => {setActive(readFeature());setEnrollmentView(new URLSearchParams(location.search).get('view')==='access'?'access':'registrations')}
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [])
  useEffect(() => {
    const previous = document.title
    document.title = `${selected.title} · Quản trị DUA Edu`
    return () => { document.title = previous }
  }, [selected.title])
  function navigate(event: MouseEvent<HTMLAnchorElement>, id: Feature) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (location.pathname+location.search !== featurePath(id)) window.history.pushState(null, '', featurePath(id))
    setActive(id);setEnrollmentView('registrations')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const [overview,setOverview]=useState<Overview|null>(null)
  const counts=overview?.counts
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setOverview(null); setError('')
      try {
        const response = await fetch('/api/admin/overview', { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
        if (response.status === 401 || response.status === 403) {
          setError('Phiên đăng nhập hoặc quyền quản trị đã thay đổi.'); await refresh(); return
        }
        if (!response.ok) throw new Error('OVERVIEW_UNAVAILABLE')
        const result = await response.json() as Overview
        if (!controller.signal.aborted) setOverview(result)
      } catch { if (!controller.signal.aborted) setError('Chưa tải được tổng quan. Vui lòng thử lại.') }
    }
    void load()
    return () => controller.abort()
  }, [version, refresh, user])
  return <div className="admin-workspace"><aside className="admin-feature-sidebar"><p className="admin-sidebar-label">DUA EDU · DATALAB</p><div className="admin-sidebar-heading">Không gian quản trị</div><nav aria-label="Chức năng quản trị">{featureGroups.map(group=><div className="admin-nav-group" key={group.title}><p>{group.title}</p>{group.ids.map(id=>{const {title,icon:Icon}=features.find(f=>f.id===id)!;return <a key={id} href={featurePath(id)} aria-current={active===id||(id==='enrollments'&&active==='pending')?'page':undefined} onClick={event=>navigate(event,id)}><Icon size={18} aria-hidden="true"/><span>{title}</span>{id==='pro-claims'&&Boolean(overview?.summary?.proClaimsPending)&&<small className="admin-pending-count">{overview?.summary?.proClaimsPending}</small>}{id==='enrollments'&&Boolean(overview?.summary?.pending)&&<small className="admin-pending-count">{overview?.summary?.pending}</small>}</a>})}</div>)}</nav><a className="admin-sidebar-back" href="/theory"><ArrowLeft size={16}/>Về trang học</a></aside>
    <main className="admin-main" id="admin-content"><div className="admin-title"><div><h1>{selected.title}</h1><p>{selected.description}</p></div><button className="admin-refresh" onClick={() => setVersion(value => value + 1)}><RefreshCw size={16}/>Làm mới</button></div>
    {active === 'overview' && <>{error ? <p className="auth-error" role="alert">{error}</p> : counts ? <section className="admin-stats" aria-label="Tổng quan người dùng">{[['Tổng người dùng', (counts.guest || 0) + (counts.plus || 0) + (counts.student || 0) + (counts.admin || 0)], ['Lớp học', overview?.summary?.courses ?? 0], ['Chờ duyệt', overview?.summary?.pending ?? 0], ['Người học hoạt động · 7 ngày', overview?.summary?.activeLearners ?? 0]].map(([label, count]) => <article className="admin-stat" key={label}><span>{label}</span><strong>{label === 'Chờ duyệt' ? <a href="/admin?tab=pending" aria-label={`${count} yêu cầu chờ duyệt`}>{count}</a> : count}</strong></article>)}</section> : <LoadingScreen compact message="Đang tải tổng quan…"/>}
      {overview?.userGrowth && <AdminUserGrowth data={overview.userGrowth}/>}
      <div className="admin-overview-grid"><section className="admin-panel"><header className="admin-panel-heading"><div><h2>Lớp học đang được quan tâm</h2><p>Sắp xếp theo số người đã được cấp quyền học.</p></div></header>{overview?.popular?.length?<ol className="admin-popular-list">{overview.popular.map((c,i)=><li key={c.course}><span className="admin-rank">{i+1}</span><div><a href={`/admin?tab=enrollments&course=${encodeURIComponent(c.course)}`}>{c.title}</a><small>{c.approved.toLocaleString('vi-VN')} người tham gia{c.pending?` · ${c.pending} chờ duyệt`:''}</small></div><ArrowRight size={16}/></li>)}</ol>:<p className="admin-empty">Chưa có dữ liệu ghi danh.</p>}</section><section className="admin-panel"><header className="admin-panel-heading"><div><h2>Hoạt động quản trị gần đây</h2><p>Những thay đổi mới nhất trên hệ thống.</p></div></header>{overview?.recent?.length?<ul className="admin-recent-list">{overview.recent.map(e=><li key={e.id}><strong>{adminActionLabels[e.action]??e.action}</strong><span>{e.actor} · {new Date(e.createdAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</span></li>)}</ul>:<p className="admin-empty">Chưa ghi nhận thao tác quản trị.</p>}<a className="admin-text-link" href="/admin?tab=administration" onClick={event=>navigate(event,'administration')}>Xem nhật ký<ArrowRight size={15}/></a></section></div></>}
    {active === 'lesson-feedback' && <AdminLessonFeedback/>}
    {active === 'lesson-content' && <AdminLessonContent/>}
    {active === 'site-announcement' && <AdminSiteAnnouncement/>}
    {active === 'learning-paths' && <AdminLearningPaths reload={version} onChanged={()=>setVersion(value=>value+1)}/>}
    {active === 'class-cohorts' && <AdminClassCohorts reload={version} onChanged={()=>setVersion(value=>value+1)}/>}
    {active === 'courses' && <AdminCourses reload={version} onChanged={()=>setVersion(value=>value+1)}/>}
    {(active==='enrollments'||active==='pending')&&<><nav className="admin-registration-tabs" aria-label="Quản lý đăng ký">{[{label:'Đăng ký',id:'enrollments',view:'registrations',path:'/admin?tab=enrollments'},{label:'Chờ duyệt quyền học',id:'pending',view:'registrations',path:'/admin?tab=pending'},{label:'Quyền học theo lớp',id:'enrollments',view:'access',path:'/admin?tab=enrollments&view=access'}].map(item=><a key={item.label} href={item.path} aria-current={active===item.id&&enrollmentView===item.view?'page':undefined} onClick={event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();window.history.pushState(null,'',item.path);setActive(item.id as Feature);setEnrollmentView(item.view)}}>{item.label}</a>)}</nav>{active==='pending'?<AdminPendingEnrollments reload={version} onChanged={()=>setVersion(v=>v+1)}/>:enrollmentView==='access'?<AdminEnrollments key={new URLSearchParams(location.search).get('course')||'all'} reload={version} onChanged={()=>setVersion(v=>v+1)}/>:<AdminRegistrations reload={version} onChanged={()=>setVersion(v=>v+1)}/>}</>}
    {active === 'resources' && <AdminResources reload={version}/>}
    {active === 'notifications' && <AdminNotifications reload={version}/>}
    {active === 'promo-codes' && <AdminPromoCodes reload={version} onChanged={()=>setVersion(value=>value+1)}/>}
    {active === 'pro-claims' && <AdminGiftCampaigns reload={version} onChanged={()=>setVersion(value=>value+1)}/>}
    {active === 'data-challenges' && <AdminDataChallenges reload={version}/>}
    {active === 'team-battles' && <AdminTeamBattles reload={version} onChanged={()=>setVersion(value=>value+1)}/>}
    {active === 'world-events' && <AdminWorldEvents reload={version} onChanged={()=>setVersion(value=>value+1)}/>}
    {active === 'community-missions' && <AdminCommunityMissions reload={version} onChanged={()=>setVersion(value=>value+1)}/>}
    {active === 'users' && <AdminUsers reload={version} onChanged={() => setVersion(value => value + 1)}/>}
    {active === 'administration' && <AdminActivity reload={version}/>}
    </main></div>
}
