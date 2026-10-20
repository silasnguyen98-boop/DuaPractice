import { Flower2, Award, BookOpen, Check, Flame, LockKeyhole, Target, Trophy, ArrowUpRight } from 'lucide-react'
import AppNavigation from './AppNavigation'
import AccountTierBadge from './AccountTierBadge'
import { useAuth } from './authState'
import { useLearningProgress } from './LearningProgress'
import { learningCourses } from './learningCourses'
import type { LearningRoute } from './routeModel'
import './ProfilePage.css'
import ProfileDisplayName from './ProfileDisplayName'
import ProfileMembership from './ProfileMembership'

export default function ProfilePage({ language, onLanguage, onSection }: { language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { user, requestLogin, refresh } = useAuth()
  const { entries, status, retry } = useLearningProgress()
  const completed = entries.filter(entry => entry.completed && learningCourses.some(course => course.id === entry.course && course.lessons.some(lesson => lesson.id === entry.lesson))).length
  const finished = learningCourses.filter(course => course.lessons.length > 0 && course.lessons.every(lesson => entries.some(entry => entry.course === course.id && entry.lesson === lesson.id && entry.completed))).length
  const attendance = user?.attendance
  const badges = [
    { name: 'Khởi đầu mới', detail: 'Điểm danh ngày đầu tiên', value: attendance?.total ?? 0, goal: 1, icon: Target, color: 'green' },
    { name: 'Giữ lửa', detail: 'Điểm danh 3 ngày liên tiếp', value: attendance?.longest ?? 0, goal: 3, icon: Flame, color: 'orange' },
    { name: 'Một tuần bền bỉ', detail: 'Điểm danh 7 ngày liên tiếp', value: attendance?.longest ?? 0, goal: 7, icon: Flame, color: 'pink' },
    { name: 'Thói quen vàng', detail: 'Điểm danh 30 ngày liên tiếp', value: attendance?.longest ?? 0, goal: 30, icon: Trophy, color: 'gold' },
    { name: 'Bước tiến đầu tiên', detail: 'Hoàn thành 1 bài học', value: completed, goal: 1, icon: BookOpen, color: 'blue' },
    { name: 'Ham học hỏi', detail: 'Hoàn thành 10 bài học', value: completed, goal: 10, icon: Award, color: 'purple' },
    { name: 'Chinh phục tri thức', detail: 'Hoàn thành 50 bài học', value: completed, goal: 50, icon: Trophy, color: 'green' },
    { name: 'Về đích', detail: 'Hoàn thành một lớp học', value: finished, goal: 1, icon: Award, color: 'gold' },
  ]
  const unlocked = badges.filter(badge => badge.value >= badge.goal).length
  const today = attendance?.today
  const week = today ? Array.from({ length: 7 }, (_, i) => {
    const date = new Date(`${today}T00:00:00Z`)
    const weekday = (date.getUTCDay() + 6) % 7
    date.setUTCDate(date.getUTCDate() - weekday + i)
    const day = date.toISOString().slice(0, 10)
    return { day, label: ['T2','T3','T4','T5','T6','T7','CN'][i], date: date.getUTCDate(), checked: attendance.days.includes(day) }
  }) : []
  return <div className="app-shell general-shell"><AppNavigation section="profile" language={language} onLanguage={onLanguage} onSection={onSection} trail="Hồ sơ của tôi"/><main className="profile-main">
    <header className="profile-heading"><div><p className="eyebrow">MỖI NGÀY MỘT BƯỚC TIẾN</p><h1>Hồ sơ của tôi</h1><p>Ghi dấu nỗ lực, nuôi dưỡng thói quen học tập.</p></div><a href="/my-learning">Tiếp tục học<ArrowUpRight size={17}/></a></header>
    {!user ? <section className="profile-panel profile-guest"><Award size={40}/><h2>Hành trình của bạn bắt đầu từ đây</h2><p>Đăng nhập để điểm danh mỗi ngày, lưu thành tích và sưu tập huy hiệu.</p><button className="check-button" onClick={() => requestLogin()}>Đăng nhập với Google</button></section> : <>
    <section className="profile-identity profile-panel"><span className="profile-avatar">{user.name.slice(0,1).toUpperCase()}</span><div><h2>{user.name}</h2><AccountTierBadge role={user.role}/><ProfileDisplayName/><p>Học một chút hôm nay, tiến xa hơn ngày mai.</p></div><div className="profile-identity-awards"><Award size={22}/><strong>{unlocked}/{badges.length}</strong><span>huy hiệu đã mở</span></div></section>
    <ProfileMembership user={user}/><a className="profile-garden-link" href="/garden"><span aria-hidden="true"><Flower2 size={32}/></span><span><strong>Khu vườn của bạn</strong><small>Biến mỗi bài học thành một bông hoa.</small></span><ArrowUpRight size={20}/></a>
    <div className="profile-streak-grid"><section className="profile-fire-card" aria-label="Chuỗi điểm danh"><span className="profile-fire-label"><Flame size={15}/> CHUỖI NGÀY ĐIỂM DANH</span><div className="profile-fire-number"><div><strong>{attendance?.current ?? '—'}</strong><h2>ngày liên tiếp!</h2></div><Flame className="profile-big-flame" aria-hidden="true"/></div><div className="profile-checkin"><span className="profile-checkin-icon"><Check size={20}/></span><div><strong>{attendance ? 'Hôm nay đã điểm danh' : 'Chưa tải được điểm danh'}</strong><p>{attendance ? 'Bạn đã giữ ngọn lửa học tập hôm nay. Hẹn gặp lại ngày mai!' : 'Thử tải lại để xem chuỗi ngày của bạn.'}</p>{!attendance && <button onClick={() => void refresh()}>Thử lại</button>}</div></div></section>
    <section className="profile-panel profile-calendar"><div className="profile-section-title"><h2>Nhịp học tuần này</h2><span><Flame size={16}/> Giữ lửa nhé!</span></div><div className="profile-streak-stats"><div><strong>{attendance?.current ?? '—'}</strong><span>Chuỗi hiện tại</span></div><div><strong>{attendance?.longest ?? '—'} <Trophy size={20}/></strong><span>Kỷ lục của bạn</span></div></div><div className="profile-week">{week.map(day => <div key={day.day} className={day.day === today ? 'is-today' : ''}><span>{day.label}</span><div className={`profile-day ${day.checked ? 'is-checked' : ''}`} aria-label={`${day.day}${day.checked ? ': đã điểm danh' : ': chưa điểm danh'}`}>{day.checked ? <Flame size={22}/> : day.date}</div><small>{day.day === today ? 'Hôm nay' : '\u00a0'}</small></div>)}</div><p className="profile-total">Đã ghé thăm <strong>{attendance?.total ?? '—'} ngày</strong></p><p className="profile-rule">Tự động điểm danh khi truy cập với tài khoản đã đăng nhập. Mỗi ngày tính một lần theo giờ Việt Nam (UTC+7). Bỏ lỡ một ngày, chuỗi bắt đầu lại từ 1.</p></section></div>
    <section className="profile-achievements"><div className="profile-section-title"><div><p className="eyebrow">NHỮNG CỘT MỐC ĐÁNG NHỚ</p><h2>Thành tích của bạn</h2></div></div><div className="profile-stat-grid">{[{icon:BookOpen,value:completed,label:'Bài học hoàn thành'},{icon:Trophy,value:finished,label:'Lớp học hoàn thành'},{icon:Award,value:unlocked,label:'Huy hiệu đã mở'},{icon:Flame,value:attendance?.longest ?? '—',label:'Chuỗi ngày dài nhất'}].map(item=><article className="profile-panel profile-stat" key={item.label}><item.icon size={22}/><strong>{item.value}</strong><span>{item.label}</span></article>)}</div><p className="profile-sync" role="status">{status}{status.startsWith('Chưa') && <button onClick={retry}>Thử đồng bộ lại</button>}</p></section>
    <section className="profile-badges" id="badges"><div className="profile-section-title"><div><p className="eyebrow">BỘ SƯU TẬP CỦA BẠN</p><h2>Mỗi huy hiệu, một nỗ lực</h2></div><span className="profile-collection-count"><Award size={16}/>{unlocked}/{badges.length} đã mở khóa</span></div><div className="profile-badge-grid">{badges.map(badge => {const earned=badge.value>=badge.goal; return <article className={`profile-panel profile-badge ${earned ? 'is-earned' : 'is-locked'}`} key={badge.name}><span className={`profile-medal ${badge.color}`}><badge.icon size={32}/></span><span className="profile-badge-state">{earned ? <><Check size={12}/>Đã đạt</> : <><LockKeyhole size={12}/>Chưa mở</>}</span><h3>{badge.name}</h3><p>{badge.detail}</p><progress max={badge.goal} value={Math.min(badge.goal,badge.value)} aria-label={`${badge.name}: ${Math.min(badge.goal,badge.value)}/${badge.goal}`}/><small>{earned ? 'Đã hoàn thành' : `Còn ${badge.goal-Math.min(badge.goal,badge.value)} ${badge.detail.startsWith('Điểm danh') ? 'ngày' : badge.goal===1 && badge.name==='Về đích' ? 'lớp học' : 'bài học'}`}<span>{Math.min(badge.goal,badge.value)}/{badge.goal}</span></small></article>})}</div></section>
    </>}
  </main></div>
}
