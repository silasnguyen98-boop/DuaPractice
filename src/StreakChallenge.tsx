import {nextRankingUpdate} from '../shared/ranking-schedule.mjs'
import type {SnapshotTiming} from './RankingSnapshotNote'
import RankingBoardToolbar from './RankingBoardToolbar'
import StreakChest from './StreakChest'
import {useCallback,useEffect,useRef,useState} from 'react'
import {Award, CalendarDays, Check, CircleCheck, Flame, ArrowUpRight, Lock, Target} from 'lucide-react'
import {useAuth} from './authState'
import RankingShowcase,{type ShowcaseEntry} from './WealthShowcase'
import './StreakChallenge.css'
type Goal={id:string;target:number;progress:number;completed:boolean;startDay:string}
type Entry=Omit<ShowcaseEntry,'points'>&{streak:number}
type StreakOverview={streak:number;best:number;today:string;days:{date:string;completed:boolean}[]}
type Board=SnapshotTiming&{entries:Entry[];currentUser:Entry|null;total:number;streakOverview?:StreakOverview}

const milestones = [
 {days:7, label:'Khởi đầu kiên trì', color:'green'},
 {days:14, label:'Giữ vững thói quen', color:'blue'},
 {days:21, label:'Bậc thầy kỷ luật', color:'purple'},
 {days:30, label:'Huyền thoại chuyên cần', color:'gold'},
]
const weekdays=['CN','T2','T3','T4','T5','T6','T7']

function StreakSidebar({board}:{board:Board}){
 const {currentUser:current,streakOverview:overview}=board
 const streak=overview?.streak??current?.streak??0
 const days=overview?.days??[]
 const completedToday=days.some(day=>day.date===overview?.today&&day.completed)
 const next=board.entries.filter(entry=>entry.streak>streak).at(-1)
 const remaining=next?next.streak-streak:0
 return <aside className="streak-sidebar" aria-label="Hành trình chuyên cần">
  <section>
   <h3>Hành trình của bạn</h3>
   <div className="streak-sidebar-current">
    <Flame size={46} aria-hidden="true"/>
    <div><strong>{streak} ngày</strong><p>Chuỗi học hiện tại</p></div>
   </div>
   <dl className="streak-sidebar-stats">
    <div><dt>Kỷ lục cá nhân</dt><dd>{overview?`${overview.best} ngày`:'—'}</dd></div>
    <div><dt>Hạng hiện tại</dt><dd>{current?`#${current.rank}`:'—'}</dd></div>
   </dl>
   {overview&&<p className="streak-sidebar-status">{completedToday?<CircleCheck size={15}/>:<CalendarDays size={15}/>}
    {completedToday?'Đã ghi nhận học tập hôm nay':'Chưa ghi nhận học tập hôm nay'}
   </p>}
  </section>
  <section>
   <div className="streak-sidebar-calendar-heading">
    <h3><CalendarDays size={16}/>Lịch học 14 ngày</h3>
    {overview&&<span>{days.filter(day=>day.completed).length}/14 ngày</span>}
   </div>
   {overview?<><div className="streak-sidebar-calendar">
    {days.slice(0,7).map(day=><span key={day.date} aria-hidden="true">{weekdays[new Date(`${day.date}T00:00:00Z`).getUTCDay()]}</span>)}
    {days.map(day=><time key={day.date} dateTime={day.date}
      className={day.completed?'is-complete':undefined} aria-current={day.date===overview.today?'date':undefined}
      aria-label={`${day.date}, ${day.completed?'đã học':'chưa học'}`} title={day.date}>
      {day.completed?<Check size={14} aria-hidden="true"/>:Number(day.date.slice(-2))}
    </time>)}
   </div><p className="streak-sidebar-legend"><span>Đã học</span><span>Chưa học</span></p></>:<p>Chưa có dữ liệu lịch học.</p>}
  </section>
  <section>
   <h3><Award size={16}/>Cột mốc chuyên cần</h3>
   <ul className="streak-sidebar-milestones">{milestones.map(milestone=>{
    const reached=(overview?.best??streak)>=milestone.days
    return <li key={milestone.days}>
     <span className={`streak-sidebar-medal is-${milestone.color}`} aria-hidden="true">{milestone.days}</span>
     <div><strong>{milestone.days} ngày</strong><small>{milestone.label}</small></div>
     {reached?<CircleCheck size={15} aria-label="Đã đạt"/>:<Lock size={13} aria-label="Chưa đạt"/>}
    </li>
   })}</ul>
  </section>
  <section className="streak-sidebar-next">
   <h3><Target size={17}/>Thử thách tiếp theo</h3>
   <p>{next?`Còn ${remaining} ngày học để đạt chuỗi ${next.streak} ngày, bằng mốc của hạng ${next.rank}.`:`Học thêm 1 ngày để đạt chuỗi ${streak+1} ngày.`}</p>
   <a href="/theory">Tiếp tục học <ArrowUpRight size={14}/></a>
  </section>
 </aside>
}
export default function StreakChallenge({showBoard=false}:{showBoard?:boolean}){
 const {user}=useAuth(),[goal,setGoal]=useState<Goal|null>(null),[board,setBoard]=useState<Board|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[target,setTarget]=useState(7),[streak,setStreak]=useState(0)
 const flight=useRef(false),sequence=useRef(0),boardExpires=useRef(0)
 const load=useCallback(async()=>{
  if(!user||flight.current)return
  const request=++sequence.current
  try{
   const response=await fetch(showBoard?'/api/learning/streak-leaderboard':'/api/learning/streak-goal',{cache:'no-store'})
   const data=await response.json();if(!response.ok)throw Error(data.error??'Chưa tải được mục tiêu.')
   if(request===sequence.current){if(showBoard){setBoard(data);boardExpires.current=data.nextUpdateAt??nextRankingUpdate()}else {setGoal(data.goal);setStreak(data.streak??0)};setError('')}
  }catch(e){if(request===sequence.current)setError(e instanceof Error?e.message:'Chưa kết nối được.')}
  finally{if(request===sequence.current)setLoading(false)}
 },[user?.id,showBoard])
 useEffect(()=>{void load();const update=()=>{if(!document.hidden&&(!showBoard||Date.now()>=boardExpires.current))void load()};window.addEventListener('focus',update);window.addEventListener('datalab-streak-goal-changed',update);return()=>{sequence.current++;window.removeEventListener('focus',update);window.removeEventListener('datalab-streak-goal-changed',update)}},[load,showBoard])
 async function start(){
  if(flight.current)return
  flight.current=true;sequence.current++;setBusy(true);setError('')
  try{
   const response=await fetch('/api/learning/streak-goal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({target,previousId:goal?.id??null})}),data=await response.json()
   if(!response.ok)throw Error(data.error??'Chưa lưu được mục tiêu.')
   setGoal(data.goal);setStreak(data.streak??0);window.dispatchEvent(new Event('datalab-streak-goal-changed'))
  }catch(e){const message=e instanceof Error?e.message:'Chưa kết nối được.';flight.current=false;await load();setError(message)}
  finally{flight.current=false;setBusy(false)}
 }
 useEffect(()=>{
  if(!showBoard||!user)return
  const timer=setTimeout(()=>void load(),nextRankingUpdate()-Date.now()+1000)
  return()=>clearTimeout(timer)
 },[showBoard,user?.id,board?.snapshotAt,load])
 if(!user)return null
 return <section className={showBoard?'study-board-panel':'streak-challenge'} aria-label={showBoard?'Chuyên cần':'Mục tiêu chuỗi ngày'}>
 {showBoard?<RankingBoardToolbar board={board}><p className="study-board-criterion">Số ngày học liên tiếp</p></RankingBoardToolbar>
 :<header><h2><Flame size={22}/>Mục tiêu của bạn</h2><p>Chọn một mốc, giữ thói quen học mỗi ngày.</p></header>}
 {error&&<div role="alert">{error} <button disabled={busy} onClick={()=>void load()}>Tải lại mục tiêu</button></div>}
 {loading?<p role="status">{showBoard?'Đang tải Chuyên cần…':'Đang tải mục tiêu…'}</p>:showBoard?board&&<>
 <StreakChest key={user.id} readOnly={user.role==='admin'}/>
 <RankingShowcase title="Chuyên cần" icon={Flame} unit="ngày" format={value=>value.toLocaleString('vi-VN')}
  entries={board.entries.map(entry=>({...entry,points:entry.streak}))}
  current={board.currentUser?{...board.currentUser,points:board.currentUser.streak}:null} showPosition sidebar={<StreakSidebar board={board}/>}/>
 </>:<>
 <p className="streak-current-summary"><Flame size={18}/><span>Streak hiện tại <strong>{streak} ngày</strong></span></p>
 {goal&&<div className="streak-goal-progress"><div><strong>{goal.progress}<span> / {goal.target} ngày</span></strong><span>{goal.completed?<><Check size={16}/>Đã đạt mục tiêu!</>:`${Math.floor(goal.progress/goal.target*100)}% hoàn thành`}</span></div><progress max={goal.target} value={goal.progress} aria-label={`Mục tiêu ${goal.target} ngày: ${goal.progress}/${goal.target}`}/></div>}
 {(!goal||goal.completed)&&<form onSubmit={event=>{event.preventDefault();void start()}}><fieldset disabled={busy||!!error}><legend>{goal?'Chọn mục tiêu cho lượt mới':'Bạn muốn chinh phục mốc nào?'}</legend><div className="streak-goal-options">{[7,14,30].map(days=><label key={days}><input type="radio" name="streak-target" value={days} checked={target===days} onChange={()=>setTarget(days)}/>{days} ngày</label>)}</div><button className="streak-goal-start" disabled={busy}>{busy?'Đang lưu…':goal?'Bắt đầu lượt mới':'Bắt đầu mục tiêu'}</button></fieldset></form>}
 <p className="streak-goal-note">{goal?.completed?'Chọn lượt mới chỉ đưa tiến độ mục tiêu về 0. Streak hiện tại và điểm Chuyên cần được giữ nguyên.':'Mỗi ngày ghé học được tính một lần theo giờ Việt Nam. Tiến độ mục tiêu mới tính từ ngày mai. Chọn mục tiêu không reset streak hiện tại. Bỏ lỡ một ngày, chuỗi của lượt này về 0.'}</p><a className="streak-goal-ranking" href="/leaderboard#goals">Xem Chuyên cần →</a>
 </>}
 </section>
}
