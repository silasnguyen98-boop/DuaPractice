import {useEffect,useMemo,useState,type ReactNode} from 'react'
import {ArrowRight,Check,ChevronRight,Gem,Sparkles,Target} from 'lucide-react'
import AppNavigation from './AppNavigation'
import CompanionArt from './CompanionArt'
import DesktopMenuArt,{type MenuArtKind} from './DesktopMenuArt'
import HomeSearch from './HomeSearch'
import SiteFooter from './SiteFooter'
import {activeHomeCourse,homeCourses,lessonHref,type HomeCourse,type HomeProgress} from './homeLearning'
import {useAuth,type User} from './authState'
import {useCourseEnrollment} from './courseEnrollmentState'
import type useLearningRoute from './useLearningRoute'
import './HomePage.css'

const dailyHref='/missions?tab=daily'
const number=new Intl.NumberFormat('vi-VN')
const learningTiles={
 theory:{title:'Tự học',href:'/theory',description:'Học SQL, Python và phân tích dữ liệu theo từng bài.',art:'library',tone:'leaf'},
 practice:{title:'Thực hành',href:'/practice',description:'Luyện trên dữ liệu mẫu và kiểm tra kết quả ngay.',art:'practice',tone:'honey'},
 quiz:{title:'Quiz nhanh',href:'/quiz',description:'Thử kiến thức Data và khám phá phong cách phân tích.',art:'arena',tone:'leaf'},
} satisfies Record<string,{title:string;href:string;description:string;art:MenuArtKind;tone:string}>

const worldTiles=[
 {title:'Sự kiện',href:'/events',text:'Đấu đội, đua hạng và săn quà theo mùa.',art:'events',tone:'honey'},
 {title:'Vườn Dứa',href:'/garden',text:'Chăm vườn và ghé thăm bạn bè.',art:'garden',tone:'leaf'},
 {title:'Bảng xếp hạng',href:'/leaderboard',text:'Xem thành tích học tập và thứ hạng.',art:'leaderboard',tone:'honey'},
 {title:'Tiệm Trà Dứa',href:'/tiem-tra-dua',text:'Gặp Thầy Tuấn Mạnh Data và luyện câu hỏi SQL.',art:'cafe',tone:'leaf'},
 {title:'Cửa hàng',href:'/shop',text:'Dùng DUA đổi vật phẩm, trang phục và phụ kiện.',art:'shop',tone:'honey'},
] satisfies {title:string;href:string;text:string;art:MenuArtKind;tone:string}[]

const quickLinks=[
 ['Đấu trường','/arena'],['Đua đội','/team-battle'],['Kho tài nguyên','/resources'],
 ['Chứng chỉ','/certification/sql'],['Lớp học Zoom','/courses'],['Cộng đồng','/community'],
]

type Mission={id:string;title:string;complete:boolean;claimed:boolean;tier:'silver'|'gold'}
type Overview={
 progress:HomeProgress[];xp:number;completedCourses:number;
 quizzes:{completed:number;total:number;active:number};
 daily:{complete:number;total:number;diamondReady:boolean;missions:Mission[]};
}
type CourseTrack=NonNullable<ReturnType<typeof activeHomeCourse>>
type Meter={value:number;total:number;label:string}

function useOverview(userId?:string){
 const [data,setData]=useState<Overview|null>(null)
 const [unavailable,setUnavailable]=useState(false)
 const [attempt,setAttempt]=useState(0)
 useEffect(()=>{
  if(!userId)return
  let request:AbortController|undefined
  function load(){
   if(document.hidden)return
   request?.abort()
   const controller=new AbortController()
   request=controller
   void fetch('/api/learning/home',{cache:'no-store',signal:controller.signal}).then(async response=>{
    if(!response.ok)throw Error()
    const payload=await response.json() as Overview
    if(!controller.signal.aborted){setData(payload);setUnavailable(false)}
   }).catch(()=>{if(!controller.signal.aborted)setUnavailable(true)})
  }
  load()
  window.addEventListener('focus',load)
  document.addEventListener('visibilitychange',load)
  window.addEventListener('datalab-progress-saved',load)
  return()=>{
   request?.abort();window.removeEventListener('focus',load)
   document.removeEventListener('visibilitychange',load)
   window.removeEventListener('datalab-progress-saved',load)
  }
 },[userId,attempt])
 return {data,unavailable,retry:()=>setAttempt(value=>value+1)}
}

export default function HomePage({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {user,loading,requestLogin}=useAuth()
 const {theoryCards,practiceCards,courses:policies}=useCourseEnrollment()
 const courses=useMemo(()=>homeCourses({
  role:user?.role,courses:policies,theoryCards,practiceCards,
 }),[user?.role,policies,theoryCards,practiceCards])

 return <div className="app-shell general-shell home-shell">
  <AppNavigation language={route.language} section="home" onLanguage={route.setLanguage} onSection={route.setSection}
   trail="Trang chủ" searchControl={<HomeSearch courses={courses}/>}/>
  <main className="home-main">
   <HomeDashboard key={user?.id??'guest'} user={user} loading={loading} courses={courses} login={()=>requestLogin()}/>
   <SiteFooter/>
  </main>
 </div>
}

function HomeDashboard({user,loading,courses,login}:{user:User|null;loading:boolean;courses:HomeCourse[];login:()=>void}){
 const {data,unavailable,retry}=useOverview(user?.id)
 const theory=data?activeHomeCourse(courses,data.progress,'theory/'):undefined
 const practice=data?activeHomeCourse(courses,data.progress,'practice/'):undefined
 const suggestion=courses.find(course=>course.id==='theory/da101')??courses.find(course=>course.id.startsWith('theory/'))
 const practiceSuggestion=courses.find(course=>course.id===theory?.id.replace('theory/','practice/'))

 return <div className="home-dashboard">
  <section className="home-welcome" aria-labelledby="home-title">
   <div className="home-welcome-mascot" aria-hidden="true">
    <span className="home-mascot-halo"/><CompanionArt species="data-starter-lime" mood="happy" animated={false}/>
    <span className="home-welcome-book"><DesktopMenuArt kind="library"/></span><Sparkles className="home-welcome-spark"/>
   </div>
   <div className="home-welcome-copy">
    <h1 id="home-title">{user?`Chào mừng quay lại, ${user.name.trim()||'Dứa học viên'}!`:'Bắt đầu học Data cùng Dứa'}</h1>
    <p>{user?'Tiếp tục bài đang học, thử sức với Quiz nhanh và xem nhiệm vụ hôm nay.':'Học SQL, Python và phân tích dữ liệu qua bài học, bài tập và Quiz nhanh.'}</p>
    {!user&&!loading&&<button className="home-welcome-login" type="button" onClick={login}>Đăng nhập <ArrowRight size={16}/></button>}
   </div>
  </section>

  {unavailable&&<div className="home-overview-error" role="status">Chưa tải được tiến độ của bạn. <button type="button" onClick={retry}>Thử lại</button></div>}
  <section aria-labelledby="home-learning-title">
   <SectionTitle id="home-learning-title" title={user?'Tiếp tục học':'Chọn cách học'} art="library"
    link={{href:user?'/my-learning':'/theory',label:user?'Việc học của tôi':'Xem lớp học'}}/>
   <div className="home-learning-grid">
    <LearningTile type="theory" track={theory}/>
    <LearningTile type="practice" track={practice}/>
    <LearningTile type="quiz" quiz={data?.quizzes}/>
   </div>
  </section>

  {user&&<section className="home-stats" aria-label="Tổng quan tiến độ">
   <Stat art="streak" label="Chuỗi điểm danh" value={user.attendance?number.format(user.attendance.current):'—'} suffix="ngày" tone="honey"/>
   <Stat art="secret" label="Kinh nghiệm" value={data?number.format(data.xp):'—'} suffix="XP" tone="honey"/>
   <Stat art="missions" label="Nhiệm vụ hôm nay" value={data?`${data.daily.complete}/${data.daily.total}`:'—'} suffix="đã xong" href={dailyHref}/>
   <Stat art="level" label="Khóa học đã hoàn thành" value={data?number.format(data.completedCourses):'—'} suffix="khóa" href="/my-learning"/>
  </section>}

  <div className="home-focus-grid">
   <TodayPanel theory={theory?.next?theory:undefined} practice={practice?.next?practice:undefined} suggestion={suggestion} practiceSuggestion={practiceSuggestion}/>
   <DailyPanel daily={data?.daily} account={Boolean(user)} unavailable={unavailable}/>
  </div>

  <section aria-labelledby="home-world-title">
   <SectionTitle id="home-world-title" title="Khám phá thế giới Dứa" art="explore"/>
   <div className="home-world-grid">{worldTiles.map(tile=>
    <a key={tile.href} href={tile.href} className="home-world-tile" data-tone={tile.tone}>
     <span className="home-world-art"><DesktopMenuArt kind={tile.art}/></span>
     <span className="home-world-copy"><strong>{tile.title}</strong><small>{tile.text}</small></span>
     <span className="home-round-arrow"><ArrowRight size={17} aria-hidden="true"/></span>
    </a>,
   )}</div>
   <nav className="home-shortcuts" aria-label="Khám phá thêm">
    {quickLinks.map(([label,href])=><a href={href} key={href}>{label}<ChevronRight size={14} aria-hidden="true"/></a>)}
   </nav>
  </section>
 </div>
}

function SectionTitle({id,title,art,link}:{id:string;title:string;art:MenuArtKind;link?:{href:string;label:string}}){
 return <div className="home-overview-heading">
  <h2 id={id}><DesktopMenuArt kind={art}/>{title}</h2>
  {link&&<a href={link.href}>{link.label}<ArrowRight size={16} aria-hidden="true"/></a>}
 </div>
}

function LearningTile({type,track,quiz}:{type:keyof typeof learningTiles;track?:CourseTrack;quiz?:Overview['quizzes']}){
 const tile=learningTiles[type]
 const next=track?.next
 const href=track&&next?lessonHref(track,next):type==='quiz'&&quiz?.active?'/quiz?stage=doing':tile.href
 const meter:Meter|undefined=track?{
  value:track.done.size,total:track.lessons.length,label:`${track.done.size}/${track.lessons.length} bài hoàn thành`,
 }:quiz&&quiz.total?{value:quiz.completed,total:quiz.total,label:`${quiz.completed}/${quiz.total} bài quiz đã làm`}:undefined
 return <a className="home-learning-tile" href={href} data-tone={tile.tone}>
  <span className="home-learning-art"><DesktopMenuArt kind={tile.art}/></span>
  <div className="home-learning-copy">
   <h3>{tile.title}</h3>
   <p>{track?.title??(type==='quiz'&&quiz?.active?`${quiz.active} bài quiz đang làm`:tile.description)}</p>
  </div>
  <span className="home-round-arrow"><ArrowRight size={19} aria-hidden="true"/></span>
  {meter&&<div className="home-learning-meter">
   <div><span>{meter.label}</span><strong>{Math.round(meter.value/meter.total*100)}%</strong></div>
   <progress value={meter.value} max={meter.total} aria-label={`Tiến độ ${tile.title}`}/>
  </div>}
 </a>
}

function Stat({art,label,value,suffix,tone,href}:{art:MenuArtKind;label:string;value:string;suffix:string;tone?:string;href?:string}){
 const Tag=href?'a':'div'
 return <Tag className="home-stat-tile" data-tone={tone} href={href}>
  <DesktopMenuArt kind={art}/>
  <span><small>{label}</small><span className="home-stat-value"><strong>{value}</strong> {suffix}</span></span>
  {href&&<ChevronRight size={16} aria-hidden="true"/>}
 </Tag>
}

function TodayPanel({theory,practice,suggestion,practiceSuggestion}:{theory?:CourseTrack;practice?:CourseTrack;suggestion?:HomeCourse;practiceSuggestion?:HomeCourse}){
 const study=theory??suggestion
 const nextStudy=theory?.next??suggestion?.lessons[0]
 const exercise=practice??practiceSuggestion
 const nextExercise=practice?.next??practiceSuggestion?.lessons[0]
 const items=[
  {label:theory?'Bài học tiếp theo':'Bài học gợi ý',art:'library' as const,title:nextStudy?.title??'Chọn một bài tự học',
   href:study&&nextStudy?lessonHref(study,nextStudy):'/theory'},
  {label:practice?'Bài thực hành tiếp theo':'Luyện tay',art:'practice' as const,title:nextExercise?.title??'Chọn bài tập theo kỹ năng',
   href:exercise&&nextExercise?lessonHref(exercise,nextExercise):'/practice'},
 ]
 return <section className="home-panel home-today-panel" aria-labelledby="home-today-title">
  <div className="home-panel-heading">
   <span className="home-panel-symbol"><DesktopMenuArt kind="library"/></span>
   <div><h2 id="home-today-title">Hôm nay học gì?</h2></div>
  </div>
  <div className="home-today-lessons">{items.map(item=><a href={item.href} key={item.label}>
   <span className="home-today-icon"><DesktopMenuArt kind={item.art}/></span>
   <span><small>{item.label}</small><strong>{item.title}</strong></span>
   <ArrowRight size={16} aria-hidden="true"/>
  </a>)}</div>
 </section>
}

function DailyPanel({daily,account,unavailable}:{daily?:Overview['daily'];account:boolean;unavailable:boolean}){
 const complete=daily?.missions.filter(mission=>mission.complete)??[]
 const open=daily?.missions.filter(mission=>!mission.complete)??[]
 const recent=[...complete.slice(0,2),...open,...complete.slice(2)].slice(0,3)
 let content:ReactNode
 if(!daily){
  content=<p className="home-daily-empty">{account?(unavailable?'Mở bảng nhiệm vụ để kiểm tra tiến độ.':'Đang tải nhiệm vụ…'):'Học, luyện tập hoặc làm quiz để mở rương hằng ngày.'}</p>
 }else{
  content=<>
   <progress value={daily.complete} max={daily.total} aria-label="Tiến độ nhiệm vụ hằng ngày"/>
   <ul className="home-mission-rows">
    {recent.map(item=><li key={item.id} data-status={item.complete?'complete':'todo'}>
     {item.complete?<Check size={15} aria-label="Hoàn thành"/>:<span className="home-task-empty" aria-label="Chưa hoàn thành"/>}
     <span>{item.title}</span>
     <small data-tier={item.tier}>{item.claimed?'Đã mở':item.tier==='gold'?'Rương vàng':'Rương bạc'}</small>
    </li>)}
   </ul>
   {daily.diamondReady&&<p className="home-diamond-ready"><Gem size={16}/> Rương kim cương đã mở khóa</p>}
  </>
 }
 return <section className="home-panel home-daily-panel" aria-labelledby="home-daily-title">
  <div className="home-panel-heading">
   <span className="home-panel-symbol"><Target size={23}/></span>
   <div><h2 id="home-daily-title">Nhiệm vụ hằng ngày</h2><p>{daily?'Hoàn thành nhiệm vụ để mở rương.':'Mở bảng nhiệm vụ để bắt đầu.'}</p></div>
   {daily&&<span className="home-daily-count">{daily.complete}/{daily.total}</span>}
  </div>
  <div className="home-daily-content">{content}</div>
  <a className="home-panel-link home-daily-action" href={dailyHref}>{daily?.diamondReady?'Mở rương':'Xem nhiệm vụ'} <ArrowRight size={16}/></a>
  <span className="home-daily-art"><DesktopMenuArt kind="missions"/></span>
 </section>
}
