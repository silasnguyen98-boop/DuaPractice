import LearningCollection from './MyLearningPage'
import LearningCalendar from './LearningCalendar'
import MonthlyAttendance from './MonthlyAttendance'
import StreakChallenge from './StreakChallenge'
import {useEffect,useState} from 'react'
import {Award,BookOpen,Check,Flame,LockKeyhole,Target,Trophy,ArrowRight,GraduationCap,CalendarDays,Crown,Sprout,Pencil,UserRound,Shirt,Layers,Users} from 'lucide-react'
import AppNavigation from './AppNavigation'
import AccountTierBadge from './AccountTierBadge'
import UserAvatar from './UserAvatar'
import {useAuth} from './authState'
import {useLearningProgress} from './LearningProgress'
import learningCourses from './courseSummaries.json'
import {levelProgress} from './experienceCurve.mjs'
import rules from './experienceRules.json'
import type {LearningRoute} from './routeModel'
import type {GardenState} from './gardenModel'
import ProfileDisplayName from './ProfileDisplayName'
import ProfileMembership from './ProfileMembership'
import ProfileBadgeArt from './ProfileBadgeArt'
import ProfileOverview from './ProfileOverview'
import ProfileInventory from './ProfileInventory'
import PetSocial from './PetSocial'
import './ProfilePage.css'
import './ProfileScenic.css'
import './ProfileSimple.css'
import './ProfileBadges.css'
import './ProfileFocus.css'
import './ProfileBackground.css'
import './ProfileTabs.css'
import './ProfileSocial.css'
const profileTabs=[
 {id:'overview',label:'Tổng quan',icon:UserRound},
 {id:'courses',label:'Việc học',icon:BookOpen},
 {id:'wardrobe',label:'Tủ đồ',icon:Shirt},
 {id:'collection',label:'Bộ sưu tập',icon:Layers},
 {id:'badges',label:'Thành tựu',icon:Trophy},
 {id:'friends',label:'Bạn bè',icon:Users},
] as const
const ignoreUnread=()=>{}
const activityDate=new Intl.DateTimeFormat('vi-VN',{dateStyle:'medium',timeZone:'Asia/Ho_Chi_Minh'})
type ProfileTab=typeof profileTabs[number]['id']|'account'
function readProfileTab():ProfileTab{
 const hash=window.location.hash.slice(1)
 return hash==='learning'||hash==='calendar'||window.location.pathname==='/my-learning'
  ? 'courses'
  : hash==='account'?'account':hash==='attendance'?'badges':profileTabs.find(item=>item.id===hash)?.id??'overview'
}
export default function ProfilePage({language,onLanguage,onSection}:{language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const [tab,setTab]=useState<ProfileTab>(readProfileTab)
 const [learningCalendar,setLearningCalendar]=useState(()=>['#learning','#calendar'].includes(window.location.hash))
 useEffect(()=>{
  const update=()=>{
   setTab(readProfileTab())
   setLearningCalendar(['#learning','#calendar'].includes(window.location.hash))
  }
  window.addEventListener('hashchange',update)
  return()=>window.removeEventListener('hashchange',update)
 },[])
 const chooseTab=(value:ProfileTab)=>{setTab(value);setLearningCalendar(false);history.replaceState(null,'',`/profile#${value}`)}
 const openOverviewTab=(value:'courses'|'badges'|'account'|'wardrobe')=>{
  chooseTab(value)
  if(value==='account')requestAnimationFrame(()=>document.getElementById('profile-panel-account')?.focus())
  else document.getElementById(`profile-tab-${value}`)?.focus()
 }
 useEffect(()=>{if(window.location.pathname==='/my-learning')history.replaceState(null,'','/profile#courses')},[])
 const {user,requestLogin}=useAuth()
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
 const recentLessons=tab==='courses'?completedEntries
  .map(entry=>({entry,date:entry.completedAt??0}))
  .filter(({date})=>date>0&&Number.isFinite(new Date(date).getTime()))
  .sort((a,b)=>b.date-a.date)
  .slice(0,5)
  .map(item=>{
   const course=learningCourses.find(course=>course.id===item.entry.course)
   return {...item,course,lesson:course?.lessons.find(lesson=>lesson.id===item.entry.lesson)}
  }):[]
 const learningHistory=recentLessons.length>0?<ul className="profile-activity-list">{recentLessons.map(({entry,course,lesson,date})=>
    <li key={`${entry.course}/${entry.lesson}`}>
     <span className="profile-activity-icon"><Check size={18} aria-hidden="true"/></span>
     <div><strong>{lesson?.title}</strong><span>{course?.title}</span></div>
     <time dateTime={new Date(date).toISOString()}>{activityDate.format(date)}</time>
    </li>
   )}</ul>:<p className="profile-activity-empty">{completed>0?'Các bài học mới hoàn thành sẽ xuất hiện tại đây.':'Bạn chưa có hoạt động học tập gần đây.'}</p>
 const week=today?Array.from({length:7},(_,i)=>{const date=new Date(`${today}T00:00:00Z`);const weekday=(date.getUTCDay()+6)%7;date.setUTCDate(date.getUTCDate()-weekday+i);const day=date.toISOString().slice(0,10);return{day,label:['T2','T3','T4','T5','T6','T7','CN'][i],date:date.getUTCDate(),checked:attendance.days.includes(day)}}):[]
 return <div className="app-shell general-shell profile-scenic-shell" data-profile-background={user?.profileBackground??undefined}><AppNavigation section="profile" language={language} onLanguage={onLanguage} onSection={onSection} trail="Hồ sơ của tôi"/><main className="profile-main profile-scenic profile-social"><h1 className="profile-page-title">Hồ sơ của tôi</h1>
 {!user?<section className="profile-panel profile-guest"><Award size={40}/><h2>Hành trình của bạn bắt đầu từ đây</h2><p>Đăng nhập để điểm danh mỗi ngày, lưu thành tích và sưu tập huy hiệu.</p><button className="check-button" onClick={()=>requestLogin()}>Đăng nhập với Google</button></section>:<>
 <section className="profile-social-header" aria-label="Thông tin hồ sơ">
  <div className="profile-social-cover" data-profile-background={user.profileBackground??undefined} aria-hidden="true"/>
  <div className="profile-identity">
   <div className="profile-avatar-frame">
    <UserAvatar frame={user.avatarFrame} image={user.image} name={user.name} fallbackImage="/images/profile/pineapple-simple-v2.png" className="profile-avatar"/>
    {['student','admin'].includes(user.role)&&<span className="profile-avatar-crown" aria-hidden="true"><Crown size={22}/></span>}
   </div>
   <div className="profile-bio">
    <h2>{user.name}</h2>
    <div className="profile-social-meta">
     <AccountTierBadge role={user.role}/>
     <span className="profile-level-tag">Lv {level.level}</span>
     <span>{completed} bài đã hoàn thành</span>
    </div>
   </div>
   <button className="profile-edit-button" type="button" onClick={()=>openOverviewTab('account')}><Pencil size={16} aria-hidden="true"/> Chỉnh sửa hồ sơ</button>
  </div>
 <div className="profile-tabs" role="tablist" aria-label="Nội dung hồ sơ">{profileTabs.map((item,index)=><button key={item.id} id={`profile-tab-${item.id}`} role="tab" type="button" aria-selected={tab===item.id} aria-controls={`profile-panel-${item.id}`} tabIndex={tab===item.id||tab==='account'&&index===0?0:-1} onClick={()=>chooseTab(item.id)} onKeyDown={event=>{
  let next=index
  if(event.key==='ArrowRight')next=(index+1)%profileTabs.length
  else if(event.key==='ArrowLeft')next=(index+profileTabs.length-1)%profileTabs.length
  else if(event.key==='Home')next=0
  else if(event.key==='End')next=profileTabs.length-1
  else return
  event.preventDefault();chooseTab(profileTabs[next].id);document.getElementById(`profile-tab-${profileTabs[next].id}`)?.focus()
 }}><item.icon size={20} aria-hidden="true"/><span>{item.label}</span></button>)}</div>
 </section>
 <div className="profile-tab-content" role={tab==='account'?'region':'tabpanel'} id={`profile-panel-${tab}`} aria-labelledby={tab==='account'?'profile-account-title':`profile-tab-${tab}`} tabIndex={0}>
 {tab==='overview'&&<ProfileOverview key={user.id} userId={user.id} level={level} xp={xp} completed={completed} streak={attendance?.current} badges={badges} onBadges={()=>openOverviewTab('badges')} onCourses={()=>openOverviewTab('courses')} onWardrobe={()=>openOverviewTab('wardrobe')}/>}
 {tab==='courses'&&<LearningCollection key={String(learningCalendar)} initialCalendar={learningCalendar} completed={completed} finished={finished} streak={attendance?.current} calendar={<LearningCalendar entries={completedEntries}/>} history={learningHistory}/>}
 {(tab==='wardrobe'||tab==='collection')&&<ProfileInventory key={user.id} view={tab}/>}
 {tab==='friends'&&<PetSocial key={user.id} embedded showFollows initialTab="friends" userId={user.id} target={null} version={0} onUnreadChange={ignoreUnread} onClose={()=>chooseTab('overview')}/>}
 {tab==='badges'&&<section className="profile-panel profile-social-card profile-achievement-summary">
  <h2>Danh hiệu và kỷ lục</h2>
  <dl>
   <div><dt>Danh hiệu</dt><dd>Nhà thám hiểm dữ liệu</dd></div>
   <div><dt>Chuỗi điểm danh dài nhất</dt><dd>{attendance?.longest==null?'—':`${attendance.longest} ngày`}</dd></div>
   <div><dt>Khóa học hoàn thành</dt><dd>{finished}</dd></div>
  </dl>
 </section>}
 {tab==='badges'&&<details id="attendance" className="profile-panel profile-social-card profile-attendance-details" open={window.location.hash==='#attendance'}><summary>Điểm danh</summary><MonthlyAttendance inline/><section className="profile-panel profile-calendar"><StreakChallenge/><h3 className="streak-week-heading">Điểm danh tuần này</h3><div className="profile-week">{week.map(day=><div key={day.day} className={day.day===today?'is-today':''}><span>{day.label}</span><div className={`profile-day ${day.checked?'is-checked':''}`} aria-label={`${day.day}${day.checked?': đã điểm danh':': chưa điểm danh'}`}>{day.checked?<Flame size={22}/>:day.date}</div><small>{day.day===today?'Hôm nay':'\u00a0'}</small></div>)}</div><p className="profile-total">Đã ghé thăm <b>{attendance?.total??'—'} ngày</b></p><details className="profile-rule"><summary>Quy tắc điểm danh</summary>Tự động điểm danh khi truy cập với tài khoản đã đăng nhập. Mỗi ngày tính một lần theo giờ Việt Nam (UTC+7). Bỏ lỡ một ngày, chuỗi bắt đầu lại từ 1.</details></section>
 </details>}
 {tab==='badges'&&<section className="profile-badges profile-panel" id="badges"><div className="profile-section-title"><div className="profile-badge-heading"><Award size={44}/><div><p className="eyebrow">Bộ sưu tập của bạn</p><h2>Mỗi huy hiệu, một nỗ lực <Sprout size={21}/></h2></div></div><span className="profile-collection-count"><LockKeyhole size={16}/>{unlocked}/{badges.length} đã mở khóa</span></div><div className="profile-badge-grid">{badges.map(badge=>{const earned=badge.value>=badge.goal,value=Math.min(badge.goal,badge.value);return <article className={`profile-panel profile-badge ${earned?'is-earned':'is-locked'} badge-${badge.color}`} key={badge.name}><ProfileBadgeArt icon={badge.icon} color={badge.color}/><span className="profile-badge-state">{earned?<><Check size={12}/>Đã đạt</>:<><LockKeyhole size={12}/>Chưa mở</>}</span><h3>{badge.name}</h3><p>{badge.detail}</p><div className="profile-badge-progress"><progress max={badge.goal} value={value} aria-label={`${badge.name}: ${value}/${badge.goal}`}/><strong>{value}/{badge.goal}</strong></div></article>})}</div></section>
 }
 {tab==='account'&&<><section className="profile-panel profile-account-settings"><h2 id="profile-account-title">Thông tin tài khoản</h2><p>Tên hiển thị của bạn</p><ProfileDisplayName/></section>
 <div className="profile-benefits-grid"><ProfileMembership user={user}/><a className="profile-garden-link" href="/garden"><div className="profile-garden-copy"><span aria-hidden="true"><Sprout size={40}/></span><div><strong>Khu vườn của bạn</strong><small>Bấm vào khu vườn để chăm sóc cây và thu thập thêm phần thưởng nhé!</small></div></div><span className="profile-garden-arrow" aria-hidden="true"><ArrowRight size={26}/></span><img src="/images/profile/pineapple-simple-v2.png" alt=""/><span className="profile-garden-sign" aria-hidden="true">DUA <Sprout size={16}/><br/>Garden</span></a></div>
 </>}
 </div>
 <p className="profile-sync" role="status">{status}{status.startsWith('Chưa')&&<button onClick={retry}>Thử đồng bộ lại</button>}</p>
 </>}
 </main></div>
}
