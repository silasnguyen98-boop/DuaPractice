import {useEffect,useState} from 'react'
import {Award,BookOpen,Check,Flame,LockKeyhole,Target,Trophy,ArrowRight,GraduationCap,CalendarDays,Crown,Sprout,ChartNoAxesColumnIncreasing} from 'lucide-react'
import AppNavigation from './AppNavigation'
import AccountTierBadge from './AccountTierBadge'
import UserAvatar from './UserAvatar'
import {useAuth} from './authState'
import {useLearningProgress} from './LearningProgress'
import {learningCourses} from './learningCourses'
import {levelProgress} from './experienceCurve.mjs'
import rules from './experienceRules.json'
import type {LearningRoute} from './routeModel'
import type {GardenState} from './gardenModel'
import ProfileDisplayName from './ProfileDisplayName'
import ProfileMembership from './ProfileMembership'
import ProfileBadgeArt from './ProfileBadgeArt'
import './ProfilePage.css'
import './ProfileScenic.css'
import './ProfileSimple.css'
import './ProfileBadges.css'
export default function ProfilePage({language,onLanguage,onSection}:{language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const {user,requestLogin,refresh}=useAuth()
 const {entries,status,retry}=useLearningProgress()
 const completedEntries=entries.filter(entry=>entry.completed&&learningCourses.some(course=>course.id===entry.course&&course.lessons.some(lesson=>lesson.id===entry.lesson)))
 const completed=completedEntries.length
 const finished=learningCourses.filter(course=>course.lessons.length>0&&course.lessons.every(lesson=>entries.some(entry=>entry.course===course.id&&entry.lesson===lesson.id&&entry.completed))).length
 const [remoteXP,setRemoteXP]=useState<number|null>(null)
 useEffect(()=>{
  const controller=new AbortController();setRemoteXP(null)
  if(!user)return()=>controller.abort()
  const update=(garden:GardenState)=>{if(Number.isSafeInteger(garden?.xp)&&garden.xp!>=0)setRemoteXP(garden.xp!)}
  void fetch('/api/learning/garden',{cache:'no-store',signal:controller.signal}).then(async r=>{if(r.ok){const data=await r.json();if(!controller.signal.aborted)update(data.garden)}}).catch(()=>{})
  const changed=(e:Event)=>{const garden=(e as CustomEvent<GardenState>).detail;if(garden)update(garden)}
  window.addEventListener('datalab-garden-changed',changed)
  return()=>{controller.abort();window.removeEventListener('datalab-garden-changed',changed)}
 },[user?.id])
 const xp=remoteXP??completedEntries.reduce((sum,e)=>sum+(e.course.startsWith('practice/')?rules.practice:rules.knowledge),0)
 const level=levelProgress(xp),attendance=user?.attendance
 const badges=[
  {name:'Khởi đầu mới',detail:'Điểm danh ngày đầu tiên',value:attendance?.total??0,goal:1,icon:Sprout,color:'green'},
  {name:'Giữ lửa',detail:'Điểm danh 3 ngày liên tiếp',value:attendance?.longest??0,goal:3,icon:Flame,color:'orange'},
  {name:'Một tuần bền bỉ',detail:'Điểm danh 7 ngày liên tiếp',value:attendance?.longest??0,goal:7,icon:CalendarDays,color:'pink'},
  {name:'Thói quen vàng',detail:'Điểm danh 30 ngày liên tiếp',value:attendance?.longest??0,goal:30,icon:Trophy,color:'gold'},
  {name:'Bước tiến đầu tiên',detail:'Hoàn thành 1 bài học',value:completed,goal:1,icon:BookOpen,color:'blue'},
  {name:'Ham học hỏi',detail:'Hoàn thành 10 bài học',value:completed,goal:10,icon:Target,color:'purple'},
  {name:'Chinh phục tri thức',detail:'Hoàn thành 50 bài học',value:completed,goal:50,icon:GraduationCap,color:'green'},
  {name:'Về đích',detail:'Hoàn thành một lớp học',value:finished,goal:1,icon:Award,color:'gold'},
 ]
 const unlocked=badges.filter(b=>b.value>=b.goal).length,today=attendance?.today
 const week=today?Array.from({length:7},(_,i)=>{const date=new Date(`${today}T00:00:00Z`);const weekday=(date.getUTCDay()+6)%7;date.setUTCDate(date.getUTCDate()-weekday+i);const day=date.toISOString().slice(0,10);return{day,label:['T2','T3','T4','T5','T6','T7','CN'][i],date:date.getUTCDate(),checked:attendance.days.includes(day)}}):[]
 return <div className="app-shell general-shell profile-scenic-shell"><AppNavigation section="profile" language={language} onLanguage={onLanguage} onSection={onSection} trail="Hồ sơ của tôi"/><main className="profile-main profile-scenic"><h1 className="profile-page-title">Hồ sơ của tôi</h1>
 {!user?<section className="profile-panel profile-guest"><Award size={40}/><h2>Hành trình của bạn bắt đầu từ đây</h2><p>Đăng nhập để điểm danh mỗi ngày, lưu thành tích và sưu tập huy hiệu.</p><button className="check-button" onClick={()=>requestLogin()}>Đăng nhập với Google</button></section>:<>
 <section className="profile-identity profile-panel" aria-label="Thông tin hồ sơ"><div className="profile-avatar-frame"><UserAvatar frame={user.avatarFrame} image={user.image} name={user.name} fallbackImage="/images/profile/pineapple-simple-v2.png" className="profile-avatar"/>{['student','admin'].includes(user.role)&&<span className="profile-avatar-crown" aria-hidden="true"><Crown size={22}/></span>}<span className="profile-level-tag"><Award size={23}/>Lv {level.level}</span></div><div className="profile-bio"><h2>{user.name}</h2><AccountTierBadge role={user.role}/><ProfileDisplayName/><p>Học một chút hôm nay, tiến xa hơn ngày mai. <Sprout size={18}/></p></div><div className="profile-identity-awards"><Award size={36}/><strong>{unlocked}/{badges.length}</strong><span>huy hiệu đã mở</span></div><div className="profile-hero-progress"><progress value={level.current} max={level.required} aria-label={`Kinh nghiệm cấp ${level.level}: ${level.current}/${level.required} EXP`}/><span>{level.current} / {level.required} EXP</span></div></section>
 <section className="profile-stat-grid" aria-label="Thành tích học tập">{[{icon:BookOpen,value:completed,label:'Bài học hoàn thành',color:'green'},{icon:GraduationCap,value:finished,label:'Lớp học hoàn thành',color:'blue'},{icon:Award,value:unlocked,label:'Huy hiệu đã mở',color:'gold'},{icon:CalendarDays,value:attendance?.longest??'—',label:'Chuỗi ngày dài nhất',color:'purple'}].map(item=><article className={`profile-panel profile-stat stat-${item.color}`} key={item.label}><span className="profile-stat-icon"><item.icon size={34}/></span><strong>{item.value}</strong><span>{item.label}</span></article>)}</section>
 <div className="profile-streak-grid"><section className="profile-fire-card" aria-label="Chuỗi điểm danh"><span className="profile-fire-label"><Flame size={17}/>Chuỗi ngày điểm danh</span><div className="profile-fire-number"><strong>{attendance?.current??'—'}</strong><h2>ngày liên tiếp!</h2></div><img className="profile-streak-mascot" src="/images/profile/pineapple-simple-v2.png" alt=""/><div className="profile-checkin"><span className="profile-checkin-icon"><Check size={24}/></span><div><strong>{attendance?'Hôm nay đã điểm danh!':'Chưa tải được điểm danh'}</strong><p>{attendance?'Bạn đã giữ ngọn lửa học tập hôm nay. Hẹn gặp lại ngày mai!':'Thử tải lại để xem chuỗi ngày của bạn.'}</p>{!attendance&&<button onClick={()=>void refresh()}>Thử lại</button>}</div></div></section>
 <section className="profile-panel profile-calendar"><div className="profile-section-title"><h2><ChartNoAxesColumnIncreasing size={24}/>Nhịp học tuần này</h2><span>Giữ lửa nhé! <Flame size={16}/></span></div><div className="profile-streak-stats"><div><strong>{attendance?.current??'—'}</strong><span><Flame size={20}/>Chuỗi hiện tại</span></div><div><strong>{attendance?.longest??'—'}</strong><span><Award size={22}/>Kỷ lục của bạn</span></div></div><div className="profile-week">{week.map(day=><div key={day.day} className={day.day===today?'is-today':''}><span>{day.label}</span><div className={`profile-day ${day.checked?'is-checked':''}`} aria-label={`${day.day}${day.checked?': đã điểm danh':': chưa điểm danh'}`}>{day.checked?<Flame size={22}/>:day.date}</div><small>{day.day===today?'Hôm nay':'\u00a0'}</small></div>)}</div><div className="profile-streak-message"><Sprout size={28}/><div><strong>{attendance?`Đã giữ chuỗi ${attendance.current} ngày!`:'Nuôi dưỡng thói quen mỗi ngày'}</strong><p className="profile-total">Đã ghé thăm <b>{attendance?.total??'—'} ngày</b> · Tiếp tục giữ lửa nhé!</p></div></div><details className="profile-rule"><summary>Quy tắc điểm danh</summary>Tự động điểm danh khi truy cập với tài khoản đã đăng nhập. Mỗi ngày tính một lần theo giờ Việt Nam (UTC+7). Bỏ lỡ một ngày, chuỗi bắt đầu lại từ 1.</details></section></div>
 <div className="profile-benefits-grid"><ProfileMembership user={user}/><a className="profile-garden-link" href="/garden"><div className="profile-garden-copy"><span aria-hidden="true"><Sprout size={40}/></span><div><strong>Khu vườn của bạn</strong><small>Bấm vào khu vườn để chăm sóc cây và thu thập thêm phần thưởng nhé!</small></div></div><span className="profile-garden-arrow" aria-hidden="true"><ArrowRight size={26}/></span><img src="/images/profile/pineapple-simple-v2.png" alt=""/><span className="profile-garden-sign" aria-hidden="true">DUA <Sprout size={16}/><br/>Garden</span></a></div>
 <section className="profile-badges profile-panel" id="badges"><div className="profile-section-title"><div className="profile-badge-heading"><Award size={44}/><div><p className="eyebrow">Bộ sưu tập của bạn</p><h2>Mỗi huy hiệu, một nỗ lực <Sprout size={21}/></h2></div></div><span className="profile-collection-count"><LockKeyhole size={16}/>{unlocked}/{badges.length} đã mở khóa</span></div><div className="profile-badge-grid">{badges.map(badge=>{const earned=badge.value>=badge.goal,value=Math.min(badge.goal,badge.value);return <article className={`profile-panel profile-badge ${earned?'is-earned':'is-locked'} badge-${badge.color}`} key={badge.name}><ProfileBadgeArt icon={badge.icon} color={badge.color}/><span className="profile-badge-state">{earned?<><Check size={12}/>Đã đạt</>:<><LockKeyhole size={12}/>Chưa mở</>}</span><h3>{badge.name}</h3><p>{badge.detail}</p><div className="profile-badge-progress"><progress max={badge.goal} value={value} aria-label={`${badge.name}: ${value}/${badge.goal}`}/><strong>{value}/{badge.goal}</strong></div></article>})}</div></section>
 <p className="profile-sync" role="status">{status}{status.startsWith('Chưa')&&<button onClick={retry}>Thử đồng bộ lại</button>}</p>
 </>}
 </main></div>
}
