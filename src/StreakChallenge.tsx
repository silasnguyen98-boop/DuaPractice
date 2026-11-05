import {useCallback,useEffect,useRef,useState} from 'react'
import {Check,Flame,Target,Medal,Users,ArrowUpRight,Crown} from 'lucide-react'
import {useAuth} from './authState'
import RankingPodium from './RankingPodium'
import './StreakChallenge.css'
type Goal={id:string;target:number;progress:number;completed:boolean;startDay:string}
type Entry={streak:number;memberId:string;rank:number;name:string;image:string|null;avatarFrame:string|null;isCurrentUser:boolean}
type Board={entries:Entry[];currentUser:Entry|null;total:number}
export default function StreakChallenge({showBoard=false}:{showBoard?:boolean}){
 const {user}=useAuth(),[goal,setGoal]=useState<Goal|null>(null),[board,setBoard]=useState<Board|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[target,setTarget]=useState(7),[streak,setStreak]=useState(0)
 const flight=useRef(false),sequence=useRef(0)
 const load=useCallback(async()=>{
  if(!user||flight.current)return
  const request=++sequence.current
  try{
   const response=await fetch(showBoard?'/api/learning/streak-leaderboard':'/api/learning/streak-goal',{cache:'no-store'})
   const data=await response.json();if(!response.ok)throw Error(data.error??'Chưa tải được mục tiêu.')
   if(request===sequence.current){if(showBoard)setBoard(data);else {setGoal(data.goal);setStreak(data.streak??0)};setError('')}
  }catch(e){if(request===sequence.current)setError(e instanceof Error?e.message:'Chưa kết nối được.')}
  finally{if(request===sequence.current)setLoading(false)}
 },[user?.id,showBoard])
 useEffect(()=>{void load();const update=()=>{if(!document.hidden)void load()};window.addEventListener('focus',update);window.addEventListener('datalab-streak-goal-changed',update);return()=>{sequence.current++;window.removeEventListener('focus',update);window.removeEventListener('datalab-streak-goal-changed',update)}},[load])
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
 if(!user)return null
 return <section className={`streak-challenge${showBoard?' streak-challenge-board':''}`} aria-label={showBoard?'Top chuyên cần':'Mục tiêu chuỗi ngày'}><header><h2>{showBoard?<><Flame size={22}/>Top chuyên cần</>:<><Flame size={22}/>Mục tiêu của bạn</>}</h2><p>{showBoard?'Xếp theo streak hiện tại · Cùng số ngày, cùng hạng · Đổi mục tiêu không reset streak.':'Chọn một mốc, giữ thói quen học mỗi ngày.'}</p></header>
 {error&&<div role="alert">{error} <button disabled={busy} onClick={()=>void load()}>Tải lại mục tiêu</button></div>}
 {loading?<p role="status">{showBoard?'Đang tải Top chuyên cần…':'Đang tải mục tiêu…'}</p>:showBoard?board&&<><p className="leaderboard-participants"><Users size={14}/>{board.total.toLocaleString('vi-VN')} người đang giữ chuỗi · Xếp theo streak hiện tại</p>
 {user.role!=='admin'&&<section className="ranking-challenge ranking-challenge-streak" aria-label="Hành trình chuyên cần"><div className="ranking-challenge-icon"><Flame size={26}/></div><div><span className="ranking-kicker">HÀNH TRÌNH CỦA BẠN</span><h2>{board.currentUser?.streak??0} ngày liên tiếp</h2><p>Ghé học mỗi ngày để giữ chuỗi. Chọn mục tiêu mới không làm mất streak.</p></div><a href="/theory">Học tiếp<ArrowUpRight size={16}/></a></section>}
 <RankingPodium entries={board.entries.map(entry=>({...entry,points:entry.streak}))} streak/>
 <h2 className="wealth-honor-title"><Medal size={19}/>Bảng danh dự</h2>
 <div className="leaderboard-table-wrap"><table className="leaderboard-table" aria-label="Bảng danh dự chuyên cần"><thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">Streak hiện tại</th></tr></thead><tbody>{board.entries.map(entry=><tr key={entry.memberId} className={entry.isCurrentUser?'leaderboard-current':''}><td><span className="leaderboard-rank-badge">{entry.rank<=3&&<Crown size={17}/>} {entry.rank}</span></td><th scope="row"><a className="leaderboard-member-link" href={`/members/${encodeURIComponent(entry.memberId)}`}>{entry.name}</a>{entry.isCurrentUser&&<span className="leaderboard-you">Bạn</span>}</th><td className="streak-score"><Flame size={15}/><strong>{entry.streak.toLocaleString('vi-VN')} ngày</strong></td></tr>)}</tbody></table></div>
 {!board.total&&<p>Chưa có streak đang hoạt động. Ghé học mỗi ngày để giữ chuỗi!</p>}
 {user.role!=='admin'&&<section className="leaderboard-position" aria-label="Vị trí chuyên cần của bạn"><h2><Target size={20}/>Vị trí của bạn</h2><div className="wealth-personal streak-personal"><strong>{board.currentUser?`#${board.currentUser.rank}`:'Chưa xếp hạng'}</strong><a className="leaderboard-member-link" href={board.currentUser?.memberId?`/members/${encodeURIComponent(board.currentUser.memberId)}`:'/profile'}>{board.currentUser?.name??user.name}</a><b><Flame size={15}/>{board.currentUser?.streak??0} ngày</b></div><a className="streak-goal-ranking" href="/profile">Xem hồ sơ của tôi →</a></section>}
 </>:<>
 <p className="streak-current-summary"><Flame size={18}/><span>Streak hiện tại <strong>{streak} ngày</strong></span></p>
 {goal&&<div className="streak-goal-progress"><div><strong>{goal.progress}<span> / {goal.target} ngày</span></strong><span>{goal.completed?<><Check size={16}/>Đã đạt mục tiêu!</>:`${Math.floor(goal.progress/goal.target*100)}% hoàn thành`}</span></div><progress max={goal.target} value={goal.progress} aria-label={`Mục tiêu ${goal.target} ngày: ${goal.progress}/${goal.target}`}/></div>}
 {(!goal||goal.completed)&&<form onSubmit={event=>{event.preventDefault();void start()}}><fieldset disabled={busy||!!error}><legend>{goal?'Chọn mục tiêu cho lượt mới':'Bạn muốn chinh phục mốc nào?'}</legend><div className="streak-goal-options">{[7,14,30].map(days=><label key={days}><input type="radio" name="streak-target" value={days} checked={target===days} onChange={()=>setTarget(days)}/>{days} ngày</label>)}</div><button className="streak-goal-start" disabled={busy}>{busy?'Đang lưu…':goal?'Bắt đầu lượt mới':'Bắt đầu mục tiêu'}</button></fieldset></form>}
 <p className="streak-goal-note">{goal?.completed?'Chọn lượt mới chỉ đưa tiến độ mục tiêu về 0. Streak hiện tại và điểm Top chuyên cần được giữ nguyên.':'Mỗi ngày ghé học được tính một lần theo giờ Việt Nam. Tiến độ mục tiêu mới tính từ ngày mai. Chọn mục tiêu không reset streak hiện tại. Bỏ lỡ một ngày, chuỗi của lượt này về 0.'}</p><a className="streak-goal-ranking" href="/leaderboard#goals">Xem Top chuyên cần →</a>
 </>}
 </section>
}
