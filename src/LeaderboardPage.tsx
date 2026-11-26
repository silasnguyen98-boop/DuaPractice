import {nextRankingUpdate} from '../shared/ranking-schedule.mjs'
import type {SnapshotTiming} from './RankingSnapshotNote'
import CompanionArt from './CompanionArt'
import RankingBoardToolbar from './RankingBoardToolbar'
import TeamLeaderboard from './TeamLeaderboard'
import LeaderboardShare from './LeaderboardShare'
import RankingShowcase from './WealthShowcase'
import StudyShowcase,{type StudyEntry,type StudyOverview} from './StudyShowcase'
import StreakChallenge from './StreakChallenge'
import PetLeaderboard from './PetLeaderboard'
import {FileText,Trophy,Users,X} from 'lucide-react'
import {useEffect,useId,useRef,useState} from 'react'
import AppNavigation from './AppNavigation'
import {useAuth} from './authState'
import type {LearningRoute} from './routeModel'
import rules from './experienceRules.json'
import './LeaderboardExperience.css'
import './LeaderboardArena.css'
import './LeaderboardPodium.css'
import './LeaderboardCompact.css'
type Board=SnapshotTiming&{personalProgress?:{xp:number;level:number;periodXP:number;pendingXP:number};studyOverview?:StudyOverview;entries:StudyEntry[];currentUser:StudyEntry|null;total:number}
const rankingTabs=[
 {id:'level',label:'Học bá',species:'data-starter-sky'},
 {id:'wealth',label:'Tài phiệt',species:'noel-ice-queen'},
 {id:'goals',label:'Chuyên cần',species:'data-starter-lime'},
 {id:'pets',label:'Thợ săn',species:'data-detective'},
 {id:'warrior',label:'Chiến binh',species:'noel-nutcracker'},
] as const
type RankingCategory=(typeof rankingTabs)[number]['id']
export default function LeaderboardPage({language,onLanguage,onSection,embedded=false,initialRanking}:{embedded?:boolean;initialRanking?:RankingCategory;language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const {user,loading:authLoading,requestLogin}=useAuth(),dialog=useRef<HTMLDialogElement>(null),title=useId()
 const [scope,setScope]=useState<'personal'|'teams'>(()=>!embedded&&location.hash!=='#goals'&&new URLSearchParams(location.search).get('board')==='teams'?'teams':'personal')
 const scopeId=useId()
 function chooseScope(value:'personal'|'teams'){setScope(value);if(embedded)return;const url=new URL(location.href);if(value==='teams'){url.searchParams.set('board','teams');url.hash=''}else {url.searchParams.delete('board');url.searchParams.delete('round')}history.replaceState(null,'',url.pathname+url.search+url.hash)}
 const [ranking,setRanking]=useState<RankingCategory>(()=>initialRanking??(embedded||window.location.hash==='#wealth'?'wealth':window.location.hash==='#goals'?'goals':'level'))
 useEffect(()=>{if(embedded)return;const openGoalTab=()=>{if(['#goals','#wealth'].includes(window.location.hash)){setRanking(window.location.hash==='#wealth'?'wealth':'goals');setScope('personal')}};window.addEventListener('hashchange',openGoalTab);return()=>window.removeEventListener('hashchange',openGoalTab)},[embedded])
 const [period,setPeriod]=useState<'all'|'week'|'previous-week'|'month'>('week')
 const wealthPeriod='all' as const
 const [wealthResult,setWealth]=useState<{key:string;board?:Board;error?:string}>({key:''})
 const [refresh,setRefresh]=useState(0),userId=user?.id,requestKey=`${userId??''}:${refresh}:${period}`
 const wealthKey=`${userId??''}:${refresh}:${wealthPeriod}`,wealth:{board?:Board;error?:string}=wealthResult.key===wealthKey?wealthResult:{}
 const [result,setResult]=useState<{key:string;board:Board|null;error:string}>({key:'',board:null,error:''})
 const board=result.key===requestKey?result.board:null,error=result.key===requestKey?result.error:'',loading=Boolean(userId&&result.key!==requestKey)
 useEffect(()=>{
  if(!userId||scope!=='personal'||ranking!=='level'||result.key===requestKey&&result.board)return
  const controller=new AbortController()
  fetch(`/api/learning/leaderboard?subject=all&period=${period}`,{credentials:'same-origin',signal:controller.signal,cache:'no-store'}).then(async response=>{
   if(!response.ok)throw new Error(response.status===401?'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.':'Chưa tải được bảng xếp hạng. Vui lòng thử lại.')
   return response.json() as Promise<Board>
  }).then(value=>{if(!controller.signal.aborted)setResult({key:requestKey,board:value,error:''})}).catch(reason=>{if(!controller.signal.aborted)setResult({key:requestKey,board:null,error:reason.message})})
  return()=>controller.abort()
 },[userId,requestKey,period,scope,ranking])
 useEffect(()=>{
  if(!userId||scope!=='personal'||ranking!=='wealth'||wealthResult.key===wealthKey&&wealthResult.board)return
  const controller=new AbortController()
  fetch(`/api/learning/wealth-leaderboard?period=${wealthPeriod}`,{credentials:'same-origin',signal:controller.signal,cache:'no-store'})
   .then(async response=>{if(!response.ok)throw new Error('Chưa tải được Tài phiệt.');return response.json() as Promise<Board>})
   .then(board=>{if(!board||!Array.isArray(board.entries)||!Number.isFinite(board.total)||board.entries.some(entry=>typeof entry.name!=='string'||!Number.isFinite(entry.points)||!Number.isFinite(entry.rank)))throw new Error('Dữ liệu bảng xếp hạng không hợp lệ.');if(!controller.signal.aborted)setWealth({key:wealthKey,board})})
   .catch(()=>{if(!controller.signal.aborted)setWealth({key:wealthKey,error:'Chưa tải được Tài phiệt. Bạn thử tải lại nhé.'})})
  return()=>controller.abort()
 },[userId,refresh,wealthKey,wealthPeriod,scope,ranking])
 useEffect(()=>{
  const refreshRankings=()=>{setRefresh(value=>value+1)}
  const now=Date.now(),next=nextRankingUpdate(now)
  const timer=setTimeout(refreshRankings,next-now+1000)
  return()=>clearTimeout(timer)
 },[refresh])

 useEffect(()=>{
  const refreshProgress=()=>setRefresh(value=>value+1)
  window.addEventListener('datalab-progress-saved',refreshProgress)
  return()=>window.removeEventListener('datalab-progress-saved',refreshProgress)
 },[])
 const positionKey=`${userId??''}:${period}:${refresh}`
 const [positions,setPositions]=useState<{key:string;ranks:Record<RankingCategory,number|null>}>()
 useEffect(()=>{
  if(!userId||scope!=='personal')return
  const controller=new AbortController()
  void fetch(`/api/learning/ranking-positions?period=${period}`,{cache:'no-store',signal:controller.signal})
   .then(response=>response.ok?response.json():null)
   .then(ranks=>{if(ranks&&!controller.signal.aborted)setPositions({key:positionKey,ranks})})
   .catch(()=>{})
  return()=>controller.abort()
 },[userId,scope,period,positionKey])
 const activeTitle=rankingTabs.find(tab=>tab.id===ranking)?.label
 const shareBoard=scope==='teams'?null:ranking==='wealth'?wealth.board:ranking==='level'?board:null
 return <div className="app-shell general-shell leaderboard-game-shell">{!embedded&&<AppNavigation section="leaderboard" language={language} onLanguage={onLanguage} onSection={onSection} trail="Bảng xếp hạng"/>}<main className="leaderboard-main">
 <div className="leaderboard-board-shell">
 <div className={`leaderboard-masthead${embedded?' is-embedded':''}`}>
 {!embedded&&<div className="leaderboard-masthead-art" aria-hidden="true">
  <span className="leaderboard-masthead-hills"/>
  <span className="leaderboard-books is-left"/>
  <CompanionArt species="data-trophy" animated={false}/>
  <span className="leaderboard-books is-right"/>
 </div>}
 <header className={`leaderboard-heading arena-heading${embedded?' is-embedded':''}`}>{!embedded&&<div className="leaderboard-title"><Trophy size={27}/><div><h1>Bảng vàng DUA</h1><p>Hành trình nhỏ, thành tựu lớn cùng DUA Edu.</p></div></div>}<div className="leaderboard-heading-actions">{shareBoard&&<LeaderboardShare data={{entries:shareBoard.entries,total:shareBoard.total,wealth:ranking==='wealth',period:ranking==='wealth'?wealthPeriod:period,snapshotAt:shareBoard.snapshotAt}}/>}</div></header>
 <div className="leaderboard-masthead-nav">
 <div className="leaderboard-scope-tabs" role="tablist" aria-label="Phạm vi bảng xếp hạng">{(['personal','teams'] as const).map((value,index)=><button key={value} type="button" role="tab" id={`${scopeId}-${value}-tab`} aria-controls={`${scopeId}-${value}-panel`} aria-selected={scope===value} tabIndex={scope===value?0:-1} onClick={()=>chooseScope(value)} onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?'personal':event.key==='End'?'teams':index===0?'teams':'personal';chooseScope(next);document.getElementById(`${scopeId}-${next}-tab`)?.focus()}}>{value==='personal'?<Trophy size={18}/>:<Users size={18}/>}{value==='personal'?'BXH cá nhân':'BXH đội'}</button>)}</div>
 </div>
 {scope==='personal'&&<button type="button" className="leaderboard-rules-icon" aria-label="Quy tắc xếp hạng" title="Quy tắc xếp hạng" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>
  <FileText size={19} aria-hidden="true"/>
 </button>}
 </div>
 <section role="tabpanel" id={`${scopeId}-personal-panel`} aria-labelledby={`${scopeId}-personal-tab`} hidden={scope!=='personal'}>
 <div className="leaderboard-category-cards" role="group" aria-label="Loại bảng xếp hạng">
  {rankingTabs.map(tab=>{
   const rank=positions?.key===positionKey?positions.ranks[tab.id]:null
   return <button key={tab.id} type="button" className={`leaderboard-category-card category-${tab.id}`} aria-pressed={tab.id===ranking} onClick={()=>setRanking(tab.id)}>
    <span className="leaderboard-category-shield" aria-hidden="true"><CompanionArt species={tab.species} animated={false}/></span>
    <span className="leaderboard-category-copy">
     <strong>{tab.label}</strong>
     {user&&<span className="leaderboard-category-rank">
      <b>{rank!=null?`#${rank}`:'—'}</b><small>{tab.id==='warrior'?'Hạng trong đội':'Hạng của bạn'}</small>
     </span>}
    </span>
   </button>
  })}
 </div>
 <div className="leaderboard-category-panel" role="region" aria-label={`BXH ${activeTitle}`}>
 {authLoading?<p role="status">Đang kiểm tra đăng nhập…</p>:!user?<section className="leaderboard-empty"><h2>Học cùng mọi người</h2><p>Đăng nhập để xem bảng xếp hạng và điểm của bạn.</p><button className="check-button" onClick={()=>requestLogin()}>Đăng nhập</button></section>:<>
 <div hidden={ranking!=='goals'}>{ranking==='goals'&&<StreakChallenge showBoard/>}</div>
 <div hidden={ranking!=='pets'}>{scope==='personal'&&ranking==='pets'&&<PetLeaderboard refresh={refresh} key={user.id} showPosition/>}</div>
 <div className="study-board-panel" hidden={ranking!=='level'}>
 <RankingBoardToolbar board={board}>
  <h2 className="leaderboard-category-title">BXH Học bá</h2>
  <div className="study-period-switch" role="group" aria-label="Kỳ xếp hạng">
   {([{value:'week',label:'Tuần này'},{value:'previous-week',label:'Tuần trước'},{value:'month',label:'Tháng này'},{value:'all',label:'Mọi lúc'}] as const).map(({value,label})=><button key={value} type="button" aria-pressed={period===value} onClick={()=>setPeriod(value)}>{label}</button>)}
  </div>
 </RankingBoardToolbar>
 {board?.personalProgress&&board.personalProgress.pendingXP>0&&<p className="study-pending-xp" role="status"><strong>+{board.personalProgress.pendingXP} XP</strong> sẽ vào bản chốt tiếp theo.</p>}
 {loading&&<div className="leaderboard-skeleton" role="status" aria-label="Đang tải bảng xếp hạng"><div/><div/><div/><span>Đang tải bảng xếp hạng…</span></div>}
 {error&&<div role="alert" className="leaderboard-empty"><p>{error}</p><button className="check-button" onClick={()=>setRefresh(value=>value+1)}>Thử lại</button></div>}
 {board&&<StudyShowcase key={period} entries={board.entries} current={board.currentUser} overview={board.studyOverview}
  viewer={user} liveXP={board.personalProgress?.xp} showPosition/>}
 </div>
 <div hidden={ranking!=='wealth'}>
 {ranking==='wealth'&&<section className="study-board-panel" aria-label="Tài phiệt">
  <RankingBoardToolbar board={wealth.board}><p className="study-board-criterion">Tài sản DUA · Ví và tiền gốc đang gửi</p></RankingBoardToolbar>
  {wealth.error?<div role="alert"><p>{wealth.error}</p><button className="leaderboard-rules-button" onClick={()=>setRefresh(value=>value+1)}>Thử lại</button></div>
  :!wealth.board?<p role="status">Đang tải Tài phiệt…</p>
  :<RankingShowcase wealthOwnerId={user.id} entries={wealth.board.entries} current={wealth.board.currentUser} showPosition/>}
 </section>}</div>
 <div hidden={ranking!=='warrior'}>
  {scope==='personal'&&ranking==='warrior'&&<TeamLeaderboard personal/>}
 </div>
 </>}</div></section><section role="tabpanel" id={`${scopeId}-teams-panel`} aria-labelledby={`${scopeId}-teams-tab`} hidden={scope!=='teams'}>{scope==='teams'&&<TeamLeaderboard/>}</section>
 </div></main><dialog ref={dialog} className="leaderboard-rules-dialog" aria-labelledby={title} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}>
  <header className="leaderboard-rules-heading">
   <h2 id={title}><FileText size={22} aria-hidden="true"/>Quy tắc xếp hạng</h2>
   <button type="button" className="leaderboard-rules-dismiss" aria-label="Đóng quy tắc" onClick={()=>dialog.current?.close()}><X size={20} aria-hidden="true"/></button>
  </header>
  <div className="leaderboard-rules-content">
   <section><h3>XP và Level</h3>
    <ul><li>Level cao hơn đứng trước. Nếu cùng Level, người có XP cao hơn xếp trên. Cùng Level và XP được xếp cùng hạng; thứ tự hiển thị theo tên.</li><li>Bài kiến thức hoàn thành nhận {rules.knowledge} XP; bài thực hành vượt qua kiểm tra nhận {rules.practice} XP. Mỗi bài chỉ tính một lần trong mỗi khóa. Bài đã hoàn thành trước đây cũng được tính.</li><li>Bắt đầu ở Level 1. Lên Level 2 cần {rules.baseLevelXP} XP, mỗi cấp sau cần thêm {rules.levelXPIncrement} XP so với cấp trước (100 → 150 → 200…); Level và XP tích lũy theo toàn bộ hành trình học.</li><li>XP chỉ đến từ học và thực hành. Thu hoạch hoa, điểm danh và mua vật phẩm không cộng XP.</li></ul>
   </section>
   <section><h3>Thứ hạng</h3>
    <ul><li>DUA là tiền chung của game, hiện thu thập trong DUA Garden. Dùng DUA để mua hạt giống, mở đất, trang trí và động vật. DUA không quyết định thứ hạng học tập. Tài phiệt tính tiền trong ví cộng tiền gốc pet đang giữ tại thời điểm chốt. Lãi chưa nhận không được tính; cùng tài sản được cùng hạng.</li><li>BXH Tuần này và Tuần trước tính Level từ XP kiếm được trong tuần tương ứng, từ thứ Hai đến Chủ nhật theo giờ Việt Nam. BXH tổng tính toàn bộ XP tích lũy. Tài phiệt xếp theo tổng tài sản, không chia kỳ tuần.</li><li>Thợ săn xếp theo tổng số thẻ đang sở hữu, sau đó theo số thẻ Secret. Cùng cả hai số lượng thì đồng hạng.</li><li>Vị trí của bạn vẫn hiển thị khi nằm ngoài nhóm dẫn đầu.</li></ul>
   </section>
   <section><h3>Quà tuần</h3>
    <ul><li>Quà tuần Học bá và Top kiếm DUA vẫn tính theo XP hoặc DUA kiếm được trong tuần (riêng với BXH tài sản). Mỗi tuần trao 1 suất Top 1 mỗi bảng cho người đứng đầu danh sách có điểm lớn hơn 0. Khi đồng điểm, chọn theo thứ tự tên rồi mã tài khoản như thứ tự hiển thị. Khung vinh danh có hạn 30 ngày từ lúc nhấn Nhận quà trong thông báo; thắng lại cùng bảng được cộng thêm 30 ngày. Người dẫn đầu cả hai bảng nhận hai khung riêng. Tuần chốt lúc 00:00 thứ Hai (giờ Việt Nam). Mở chuông thông báo và chọn Nhận quà để dùng khung hoặc xem trong Đồ của tôi.</li></ul>
   </section>
   <section><h3>Điều kiện tham gia</h3>
    <ul><li>Tài khoản admin không tham gia bảng xếp hạng và không được chọn làm quán quân tuần.</li></ul>
   </section>
  </div>
  <footer><button type="button" className="check-button" onClick={()=>dialog.current?.close()}>Đã hiểu</button></footer>
 </dialog></div>
}
