import {Crown,Info,Medal,Swords,Target,Trophy,Zap,Coins} from 'lucide-react'
import {useEffect,useId,useRef,useState} from 'react'
import AppNavigation from './AppNavigation'
import {useAuth} from './authState'
import type {LearningRoute} from './routeModel'
import rules from './experienceRules.json'
import {levelFromXP} from './experienceCurve.mjs'
import './LeaderboardExperience.css'
type Entry={rank:number;name:string;image?:string|null;points:number;xp?:number;level?:number;isCurrentUser:boolean}
type Board={entries:Entry[];currentUser:Entry|null;total:number}
const level=(entry?:Entry|null)=>entry?.level??levelFromXP(entry?.points)
function PodiumAvatar({entry}:{entry?:Entry}){
 const [failed,setFailed]=useState<string|null>(null),image=entry?.image
 return <div className="podium-avatar" aria-hidden="true">{image?.startsWith('https://')&&failed!==image?<img src={image} alt="" referrerPolicy="no-referrer" onError={()=>setFailed(image)}/>:entry?entry.name.trim().charAt(0).toLocaleUpperCase('vi'):'—'}</div>
}
export default function LeaderboardPage({language,onLanguage,onSection}:{language:LearningRoute['language'];onLanguage:(language:LearningRoute['language'])=>void;onSection:(section:LearningRoute['section'])=>void}){
 const {user,loading:authLoading,requestLogin}=useAuth(),dialog=useRef<HTMLDialogElement>(null),title=useId()
 const [refresh,setRefresh]=useState(0),userId=user?.id,requestKey=`${userId??''}:${refresh}`
 const [result,setResult]=useState<{key:string;board:Board|null;error:string}>({key:'',board:null,error:''})
 const board=result.key===requestKey?result.board:null,error=result.key===requestKey?result.error:'',loading=Boolean(userId&&result.key!==requestKey)
 useEffect(()=>{
  if(!userId)return
  const controller=new AbortController()
  fetch('/api/learning/leaderboard?subject=all&period=all',{credentials:'same-origin',signal:controller.signal,cache:'no-store'}).then(async response=>{
   if(!response.ok)throw new Error(response.status===401?'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.':'Chưa tải được bảng xếp hạng. Vui lòng thử lại.')
   return response.json() as Promise<Board>
  }).then(value=>{if(!controller.signal.aborted)setResult({key:requestKey,board:value,error:''})}).catch(reason=>{if(!controller.signal.aborted)setResult({key:requestKey,board:null,error:reason.message})})
  return()=>controller.abort()
 },[userId,requestKey])
 useEffect(()=>{
  const update=()=>{if(!document.hidden)setRefresh(value=>value+1)}
  window.addEventListener('focus',update);window.addEventListener('datalab-progress-saved',update);document.addEventListener('visibilitychange',update)
  return()=>{window.removeEventListener('focus',update);window.removeEventListener('datalab-progress-saved',update);document.removeEventListener('visibilitychange',update)}
 },[])
 const current=board?.currentUser
 return <div className="app-shell general-shell leaderboard-game-shell"><AppNavigation section="leaderboard" language={language} onLanguage={onLanguage} onSection={onSection} trail="Bảng xếp hạng"/><main className="leaderboard-main">
 <header className="leaderboard-heading"><div><p className="eyebrow"><Swords size={16}/>ĐẤU TRƯỜNG HỌC TẬP</p><h1>Bảng xếp hạng</h1><p>Học thêm XP, tăng Level, vươn lên cùng mọi người.</p></div><button className="leaderboard-rules-button" onClick={()=>dialog.current?.showModal()}><Info size={15}/>Quy tắc xếp hạng</button></header>
 <div className="leaderboard-currencies"><p><Zap size={17}/><strong>XP</strong><span>Kinh nghiệm học tập, tăng Level</span></p><p><Coins size={17}/><strong>DUA</strong><span>Tiền trong game, mua hạt giống và vật phẩm</span></p></div>
 {authLoading?<p role="status">Đang kiểm tra đăng nhập…</p>:!user?<section className="leaderboard-empty"><h2>Học cùng mọi người</h2><p>Đăng nhập để xem bảng xếp hạng và điểm của bạn.</p><button className="check-button" onClick={()=>requestLogin()}>Đăng nhập</button></section>:<>
 {board&&<p className="leaderboard-participants">{board.total.toLocaleString('vi-VN')} người tham gia · Xếp theo Level, sau đó XP</p>}
 {loading&&<div className="leaderboard-skeleton" role="status" aria-label="Đang tải bảng xếp hạng"><div/><div/><div/><span>Đang tải bảng xếp hạng…</span></div>}
 {error&&<div role="alert" className="leaderboard-empty"><p>{error}</p><button className="check-button" onClick={()=>setRefresh(value=>value+1)}>Thử lại</button></div>}
 {board&&<><section className="leaderboard-top-group" aria-label="Bảng xếp hạng"><section className="leaderboard-podium-section" aria-label="Top 3"><ol className="leaderboard-podium">{Array.from({length:3},(_,index)=>{const entry=board.entries[index];return <li key={index} className={`leaderboard-podium-card podium-${index+1}${entry?.isCurrentUser?' leaderboard-current':''}${!entry?' leaderboard-vacant':''}`}><div className="podium-emblem" aria-hidden="true">{index===0?<Crown size={30}/>:<Medal size={28}/>}</div><PodiumAvatar entry={entry}/><h3><span className="podium-name">{entry?.name??'Chưa có người xếp hạng'}</span>{entry?.isCurrentUser&&<span className="leaderboard-you">Bạn</span>}</h3><span className="leaderboard-level-badge">{entry?`Level ${level(entry)}`:'—'}</span><p className="podium-xp"><Zap size={14}/><strong>{entry?.points??'—'}</strong> XP</p></li>})}</ol></section>
 <section className="leaderboard-top-ten" aria-label="Các vị trí tiếp theo"><h2><Trophy size={19}/>Các vị trí tiếp theo</h2><div className="leaderboard-table-wrap"><table className="leaderboard-table"><thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">Level</th><th scope="col">XP</th></tr></thead><tbody>{Array.from({length:7},(_,index)=>{const entry=board.entries[index+3];return <tr key={index} className={entry?.isCurrentUser?'leaderboard-current':!entry?'leaderboard-vacant':''}><td><span className="leaderboard-rank-badge">{entry?.rank??index+4}</span></td><th scope="row">{entry?.name??'Chưa có người xếp hạng'}{entry?.isCurrentUser&&<span className="leaderboard-you">Bạn</span>}</th><td><strong>{entry?level(entry):'—'}</strong></td><td><strong>{entry?.points??'—'}</strong></td></tr>})}</tbody></table></div></section></section>
 {!board.entries.length&&<p className="leaderboard-count">Hoàn thành bài học hoặc bài thực hành để nhận XP đầu tiên.</p>}
 <section className="leaderboard-position" aria-label="Vị trí của bạn"><h2><Target size={20}/>Vị trí của bạn</h2><p className="leaderboard-motivation"><Zap size={15}/>Bài kiến thức +{rules.knowledge} XP · Bài thực hành +{rules.practice} XP · Càng lên cấp, càng cần nhiều XP</p><div className="leaderboard-table-wrap"><table className="leaderboard-table"><thead><tr><th scope="col">Hạng</th><th scope="col">Tên</th><th scope="col">Level</th><th scope="col">XP</th></tr></thead><tbody><tr className="leaderboard-current"><td>{current?`#${current.rank}`:'Chưa xếp hạng'}</td><th scope="row">{current?.name??user.name}</th><td><strong>{level(current)}</strong></td><td><strong>{current?.points??0}</strong></td></tr></tbody></table></div></section></>}
 </>}</main><dialog ref={dialog} className="domain-dialog leaderboard-rules-dialog" aria-labelledby={title} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}><button className="domain-dialog-close" aria-label="Đóng quy tắc" onClick={()=>dialog.current?.close()}>×</button><h2 id={title}>Quy tắc xếp hạng</h2><ul><li>Level cao hơn đứng trước. Nếu cùng Level, người có XP cao hơn xếp trên. Cùng Level và XP được xếp cùng hạng; thứ tự hiển thị theo tên.</li><li>Bài kiến thức hoàn thành nhận {rules.knowledge} XP; bài thực hành vượt qua kiểm tra nhận {rules.practice} XP. Mỗi bài chỉ tính một lần trong mỗi khóa. Bài đã hoàn thành trước đây cũng được tính.</li><li>Bắt đầu ở Level 1. Lên Level 2 cần {rules.baseLevelXP} XP, mỗi cấp sau cần thêm {rules.levelXPIncrement} XP so với cấp trước (100 → 150 → 200…); Level và XP tích lũy theo toàn bộ hành trình học.</li><li>XP chỉ đến từ học và thực hành. Thu hoạch hoa, điểm danh và mua vật phẩm không cộng XP.</li><li>DUA là tiền chung của game, hiện thu thập trong DUA Garden. Dùng DUA để mua hạt giống, mở đất, trang trí và động vật. DUA không quyết định thứ hạng học tập.</li><li>Vị trí của bạn vẫn hiển thị khi nằm ngoài nhóm dẫn đầu.</li></ul><button className="check-button" onClick={()=>dialog.current?.close()}>Đã hiểu</button></dialog></div>
}
