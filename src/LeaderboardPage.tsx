import UserAvatar from './UserAvatar'
import {Crown,Info,Medal,Swords,Target,Trophy,Zap,Coins,Sparkles,ArrowUpRight,Users} from 'lucide-react'
import {useEffect,useId,useRef,useState} from 'react'
import AppNavigation from './AppNavigation'
import {useAuth} from './authState'
import type {LearningRoute} from './routeModel'
import rules from './experienceRules.json'
import {levelProgress,levelFromXP} from './experienceCurve.mjs'
import './LeaderboardExperience.css'
import './LeaderboardArena.css'
import './LeaderboardPodium.css'
type Entry={memberId?:string;rank:number;name:string;image?:string|null;points:number;xp?:number;level?:number;isCurrentUser:boolean}
type Board={entries:Entry[];currentUser:Entry|null;total:number}
const level=(entry?:Entry|null)=>entry?.level??levelFromXP(entry?.points)
function MemberName({entry}:{entry:Entry}){return entry.memberId?<a className="leaderboard-member-link" href={`/members/${encodeURIComponent(entry.memberId)}`}>{entry.name}</a>:<>{entry.name}</>}
function PodiumAvatar({entry}:{entry?:Entry}){
 return <div className="podium-avatar">{entry?<a href={entry.memberId?`/members/${encodeURIComponent(entry.memberId)}`:undefined} aria-label={`Xem hồ sơ của ${entry.name}`}><UserAvatar image={entry.image} name={entry.name}/></a>: '—'}</div>
}
function RankingPodium({entries,wealth=false}:{entries:Entry[];wealth?:boolean}){
 return <section className={`leaderboard-podium-section${wealth?' wealth-podium':''}`} aria-label={wealth?'Top 3 Tài Phiệt':'Top 3'}><ol className="leaderboard-podium">{Array.from({length:3},(_,index)=>{const entry=entries[index];return <li key={index} className={`leaderboard-podium-card podium-${index+1}${entry?.isCurrentUser?' leaderboard-current':''}${!entry?' leaderboard-vacant':''}`}><div className="podium-portrait"><PodiumAvatar entry={entry}/><div className="podium-emblem" aria-hidden="true">{index===0?<Crown/>:<Medal/>}<strong>{entry?.rank??index+1}</strong></div></div><span className="podium-ribbon">{entry?`HẠNG ${entry.rank}`:'CHỜ NGƯỜI CHƠI'}</span><div className="podium-details"><h3><span className="podium-name">{entry?<MemberName entry={entry}/>:'Chưa có người xếp hạng'}</span>{entry?.isCurrentUser&&<span className="leaderboard-you">Bạn</span>}</h3><div className="podium-stats">{wealth?<div className="wealth-earnings"><span className="wealth-earnings-label">Đã kiếm được</span><p className="podium-coins"><Coins size={17}/><strong>{entry?.points.toLocaleString('vi-VN')??'—'}</strong><span>DUA</span></p></div>:<><span className="leaderboard-level-badge"><span>Level</span><strong>{entry?level(entry):'—'}</strong></span><p className="podium-xp"><Zap size={14}/><strong>{entry?.points??'—'}</strong> XP</p></>}</div></div></li>})}</ol></section>
}
function PlayerChallenge({entry,wealth=false}:{entry?:Entry|null;wealth?:boolean}){
 const progress=levelProgress(entry?.points)
 return <section className={`ranking-challenge${wealth?' ranking-challenge-wealth':''}`} aria-label={wealth?'Hành trình DUA':'Hành trình lên cấp'}><div className="ranking-challenge-icon">{wealth?<Coins size={26}/>:<Zap size={26}/>}</div><div><span className="ranking-kicker">HÀNH TRÌNH CỦA BẠN</span><h2>{wealth?`${(entry?.points??0).toLocaleString('vi-VN')} DUA đã kiếm được`:`Còn ${progress.remaining} XP đến Level ${progress.level+1}`}</h2><p>{wealth?'Gieo hạt, thu hoạch hoa và nuôi vật nuôi để tích lũy DUA.':`Bài học +${rules.knowledge} XP · Thực hành +${rules.practice} XP · Mỗi bước đều được ghi nhận.`}</p>{!wealth&&<progress value={progress.current} max={progress.required} aria-label="Tiến độ Level trong kỳ"/>}</div><a href={wealth?'/garden':'/theory'}>{wealth?'Ghé khu vườn':'Học tiếp'}<ArrowUpRight size={16}/></a></section>
}
export default function LeaderboardPage({language,onLanguage,onSection}:{language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const {user,loading:authLoading,requestLogin}=useAuth(),dialog=useRef<HTMLDialogElement>(null),title=useId()
 const [ranking,setRanking]=useState<'level'|'wealth'>('level')
 const tabsId=useId()
 const [period,setPeriod]=useState<'all'|'week'|'previous-week'>('week')
 const [wealthResult,setWealth]=useState<{key:string;board?:Board;error?:string}>({key:''})
 const [refresh,setRefresh]=useState(0),userId=user?.id,requestKey=`${userId??''}:${refresh}:${period}`
 const wealthKey=`${userId??''}:${refresh}`,wealth:{board?:Board;error?:string}=wealthResult.key===wealthKey?wealthResult:{}
 const [result,setResult]=useState<{key:string;board:Board|null;error:string}>({key:'',board:null,error:''})
 const board=result.key===requestKey?result.board:null,error=result.key===requestKey?result.error:'',loading=Boolean(userId&&result.key!==requestKey)
 useEffect(()=>{
  if(!userId)return
  const controller=new AbortController()
  fetch(`/api/learning/leaderboard?subject=all&period=${period}`,{credentials:'same-origin',signal:controller.signal,cache:'no-store'}).then(async response=>{
   if(!response.ok)throw new Error(response.status===401?'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.':'Chưa tải được bảng xếp hạng. Vui lòng thử lại.')
   return response.json() as Promise<Board>
  }).then(value=>{if(!controller.signal.aborted)setResult({key:requestKey,board:value,error:''})}).catch(reason=>{if(!controller.signal.aborted)setResult({key:requestKey,board:null,error:reason.message})})
  return()=>controller.abort()
 },[userId,requestKey,period])
 useEffect(()=>{
  if(!userId)return
  const controller=new AbortController()
  fetch('/api/learning/wealth-leaderboard',{credentials:'same-origin',signal:controller.signal,cache:'no-store'})
   .then(async response=>{if(!response.ok)throw new Error('Chưa tải được BXH Tài Phiệt.');return response.json() as Promise<Board>})
   .then(board=>{if(!board||!Array.isArray(board.entries)||!Number.isFinite(board.total)||board.entries.some(entry=>typeof entry.name!=='string'||!Number.isFinite(entry.points)||!Number.isFinite(entry.rank)))throw new Error('Dữ liệu bảng xếp hạng không hợp lệ.');if(!controller.signal.aborted)setWealth({key:wealthKey,board})})
   .catch(()=>{if(!controller.signal.aborted)setWealth({key:wealthKey,error:'Chưa tải được BXH Tài Phiệt. Bạn thử tải lại nhé.'})})
  return()=>controller.abort()
 },[userId,refresh,wealthKey])
 useEffect(()=>{
  const update=()=>{if(!document.hidden)setRefresh(value=>value+1)}
  window.addEventListener('datalab-garden-changed',update);window.addEventListener('focus',update);window.addEventListener('datalab-progress-saved',update);document.addEventListener('visibilitychange',update)
  return()=>{window.removeEventListener('datalab-garden-changed',update);window.removeEventListener('focus',update);window.removeEventListener('datalab-progress-saved',update);document.removeEventListener('visibilitychange',update)}
 },[])
 const current=board?.currentUser
 return <div className="app-shell general-shell leaderboard-game-shell"><AppNavigation section="leaderboard" language={language} onLanguage={onLanguage} onSection={onSection} trail="Bảng xếp hạng"/><main className="leaderboard-main">
 <header className="leaderboard-heading arena-heading"><span className="arena-trophy" aria-hidden="true"><Trophy/><Sparkles/></span><div><p className="eyebrow"><Swords size={16}/>ĐẤU TRƯỜNG HỌC TẬP</p><h1>Bảng xếp hạng</h1><p>Mỗi bài học, một bước tiến. Chinh phục thứ hạng của bạn!</p></div><button className="leaderboard-rules-button" onClick={()=>dialog.current?.showModal()}><Info size={15}/>Quy tắc xếp hạng</button></header>
 <div className="leaderboard-tabs" role="tablist" aria-label="Loại bảng xếp hạng">{([{id:'level',label:'BXH Level',icon:Zap},{id:'wealth',label:'Top Tài Phiệt',icon:Coins}] as const).map((tab,index)=><button key={tab.id} type="button" role="tab" id={`${tabsId}-${tab.id}-tab`} aria-controls={`${tabsId}-${tab.id}-panel`} aria-selected={ranking===tab.id} tabIndex={ranking===tab.id?0:-1} onClick={()=>setRanking(tab.id)} onKeyDown={event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?'level':event.key==='End'?'wealth':index===0?'wealth':'level';setRanking(next);document.getElementById(`${tabsId}-${next}-tab`)?.focus()}}><tab.icon size={18}/>{tab.label}</button>)}</div>
 {authLoading?<p role="status">Đang kiểm tra đăng nhập…</p>:!user?<section className="leaderboard-empty"><h2>Học cùng mọi người</h2><p>Đăng nhập để xem bảng xếp hạng và điểm của bạn.</p><button className="check-button" onClick={()=>requestLogin()}>Đăng nhập</button></section>:<>
 <div role="tabpanel" id={`${tabsId}-level-panel`} aria-labelledby={`${tabsId}-level-tab`} hidden={ranking!=='level'} tabIndex={0}>
 <div className="leaderboard-period-toolbar"><div><h2><Zap size={19}/>BXH Level</h2><p>{period==='week'?'Level tính từ XP kiếm được trong tuần này (từ thứ Hai).':period==='previous-week'?'Level tính từ XP kiếm được trong tuần trước (thứ Hai đến Chủ nhật).':'Level tích lũy trong toàn bộ hành trình học.'}</p></div><div className="leaderboard-periods" role="group" aria-label="Kỳ xếp hạng">{(['week','previous-week','all'] as const).map(value=><button key={value} aria-pressed={period===value} onClick={()=>setPeriod(value)}>{value==='week'?'Tuần này':value==='previous-week'?'Tuần trước':'Tổng'}</button>)}</div></div>
 {board&&<p className="leaderboard-participants">{board.total.toLocaleString('vi-VN')} người tham gia · Xếp theo Level, sau đó XP</p>}
 {loading&&<div className="leaderboard-skeleton" role="status" aria-label="Đang tải bảng xếp hạng"><div/><div/><div/><span>Đang tải bảng xếp hạng…</span></div>}
 {error&&<div role="alert" className="leaderboard-empty"><p>{error}</p><button className="check-button" onClick={()=>setRefresh(value=>value+1)}>Thử lại</button></div>}
 {board&&<><PlayerChallenge entry={current}/><section className="leaderboard-top-group" aria-label="Bảng xếp hạng"><RankingPodium entries={board.entries}/>
 <section className="leaderboard-top-ten" aria-label="Các vị trí tiếp theo"><h2><Trophy size={19}/>Các vị trí tiếp theo</h2><div className="leaderboard-table-wrap"><table className="leaderboard-table"><thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">Level</th><th scope="col">XP</th></tr></thead><tbody>{Array.from({length:7},(_,index)=>{const entry=board.entries[index+3];return <tr key={index} className={entry?.isCurrentUser?'leaderboard-current':!entry?'leaderboard-vacant':''}><td><span className="leaderboard-rank-badge">{entry?.rank??index+4}</span></td><th scope="row">{entry?<MemberName entry={entry}/>:'Chưa có người xếp hạng'}{entry?.isCurrentUser&&<span className="leaderboard-you">Bạn</span>}</th><td><strong>{entry?level(entry):'—'}</strong></td><td><strong>{entry?.points??'—'}</strong></td></tr>})}</tbody></table></div></section></section>
 {!board.entries.length&&<p className="leaderboard-count">Hoàn thành bài học hoặc bài thực hành để nhận XP đầu tiên.</p>}
 <section className="leaderboard-position" aria-label="Vị trí của bạn"><h2><Target size={20}/>Vị trí của bạn</h2><p className="leaderboard-motivation"><Zap size={15}/>Bài kiến thức +{rules.knowledge} XP · Bài thực hành +{rules.practice} XP · Càng lên cấp, càng cần nhiều XP</p><div className="leaderboard-table-wrap"><table className="leaderboard-table"><thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">Level</th><th scope="col">XP</th></tr></thead><tbody><tr className="leaderboard-current"><td>{current?`#${current.rank}`:'Chưa xếp hạng'}</td><th scope="row">{current?<MemberName entry={current}/>:<a className="leaderboard-member-link" href="/profile">{user.name}</a>}</th><td><strong>{level(current)}</strong></td><td><strong>{current?.points??0}</strong></td></tr></tbody></table></div></section></>}
 </div>
 <div role="tabpanel" id={`${tabsId}-wealth-panel`} aria-labelledby={`${tabsId}-wealth-tab`} hidden={ranking!=='wealth'} tabIndex={0}>
 {ranking==='wealth'&&<section className="leaderboard-wealth" aria-label="Top 10 Tài Phiệt"><header><div><p className="eyebrow"><Coins size={16}/>ĐIỂM DUA</p><h2><Coins size={24}/>BXH DUA kiếm được</h2><p>Xếp theo tổng DUA kiếm được · Mua vật phẩm không trừ điểm BXH.</p></div><span className="wealth-period"><Trophy size={14}/>TÍCH LŨY TRỌN HÀNH TRÌNH</span></header>
 {wealth.error?<div role="alert"><p>{wealth.error}</p><button className="leaderboard-rules-button" onClick={()=>setRefresh(value=>value+1)}>Tải lại Tài Phiệt</button></div>:!wealth.board?<p role="status">Đang tải BXH Tài Phiệt…</p>:<><p className="leaderboard-participants"><Users size={14}/>{wealth.board.total.toLocaleString('vi-VN')} người tham gia · Xếp theo DUA kiếm được</p><PlayerChallenge entry={wealth.board.currentUser} wealth/><RankingPodium entries={wealth.board.entries} wealth/><h2 className="wealth-honor-title"><Medal size={19}/>Bảng danh dự</h2><div className="leaderboard-table-wrap"><table className="leaderboard-table"><thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">DUA</th></tr></thead><tbody>{wealth.board.entries.map((entry,index)=><tr key={index} className={entry.isCurrentUser?'leaderboard-current':''}><td><span className="leaderboard-rank-badge">{entry.rank<=3?<Crown size={17}/>:null}{entry.rank}</span></td><th scope="row">{<MemberName entry={entry}/>}{entry.isCurrentUser&&<span className="leaderboard-you">Bạn</span>}</th><td className="wealth-score"><Coins size={15}/><strong>{entry.points.toLocaleString('vi-VN')}</strong></td></tr>)}</tbody></table></div>{!wealth.board.entries.length&&<p>Chưa có người xếp hạng. Kiếm DUA để tham gia!</p>}<section className="leaderboard-position" aria-label="Vị trí Tài Phiệt của bạn"><h2><Target size={20}/>Vị trí của bạn</h2><div className="wealth-personal"><strong>{wealth.board.currentUser?`#${wealth.board.currentUser.rank}`:'Chưa xếp hạng'}</strong><span>{wealth.board.currentUser?<MemberName entry={wealth.board.currentUser}/>:<a className="leaderboard-member-link" href="/profile">{user.name}</a>}</span><b><Coins size={16}/>{(wealth.board.currentUser?.points??0).toLocaleString('vi-VN')} DUA</b></div></section></>}
 </section>}</div>
 </>}</main><dialog ref={dialog} className="domain-dialog leaderboard-rules-dialog" aria-labelledby={title} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}><button className="domain-dialog-close" aria-label="Đóng quy tắc" onClick={()=>dialog.current?.close()}>×</button><h2 id={title}>Quy tắc xếp hạng</h2><ul><li>Level cao hơn đứng trước. Nếu cùng Level, người có XP cao hơn xếp trên. Cùng Level và XP được xếp cùng hạng; thứ tự hiển thị theo tên.</li><li>Bài kiến thức hoàn thành nhận {rules.knowledge} XP; bài thực hành vượt qua kiểm tra nhận {rules.practice} XP. Mỗi bài chỉ tính một lần trong mỗi khóa. Bài đã hoàn thành trước đây cũng được tính.</li><li>Bắt đầu ở Level 1. Lên Level 2 cần {rules.baseLevelXP} XP, mỗi cấp sau cần thêm {rules.levelXPIncrement} XP so với cấp trước (100 → 150 → 200…); Level và XP tích lũy theo toàn bộ hành trình học.</li><li>XP chỉ đến từ học và thực hành. Thu hoạch hoa, điểm danh và mua vật phẩm không cộng XP.</li><li>DUA là tiền chung của game, hiện thu thập trong DUA Garden. Dùng DUA để mua hạt giống, mở đất, trang trí và động vật. DUA không quyết định thứ hạng học tập. Top 10 Tài Phiệt tính theo tổng DUA kiếm được, không trừ DUA đã chi tiêu; cùng điểm được cùng hạng.</li><li>BXH Tuần này và Tuần trước tính Level từ XP kiếm được trong tuần tương ứng, từ thứ Hai đến Chủ nhật theo giờ Việt Nam. BXH tổng tính toàn bộ XP tích lũy.</li><li>Vị trí của bạn vẫn hiển thị khi nằm ngoài nhóm dẫn đầu.</li></ul><button className="check-button" onClick={()=>dialog.current?.close()}>Đã hiểu</button></dialog></div>
}
