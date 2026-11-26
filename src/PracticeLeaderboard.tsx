import RankingSnapshotNote,{type SnapshotTiming} from './RankingSnapshotNote'
import RankChange,{type RankMovement} from './RankChange'
import {useEffect, useId, useRef, useState} from 'react'
import {Trophy, X} from 'lucide-react'
import {useAuth} from './authState'
import './PracticeLeaderboard.css'
import experience from './experienceRules.json'
type Entry = RankMovement & {rank:number;name:string;points:number;completed:number;isCurrentUser:boolean}
type Board = SnapshotTiming & {entries:Entry[];currentUser:Entry|null;total:number;totalLessons:number}
export default function PracticeLeaderboard({course,title}:{course:string;title:string}) {
  const {user,requestLogin} = useAuth()
  const dialog = useRef<HTMLDialogElement>(null), heading = useId()
  const [open,setOpen] = useState(false), [board,setBoard] = useState<Board|null>(null), [error,setError] = useState(''), [retry,setRetry] = useState(0)
  useEffect(() => {
    if (!open || !user) return
    const controller = new AbortController()
    void fetch(`/api/learning/practice-leaderboard?course=${encodeURIComponent(course)}`,{signal:controller.signal,cache:'no-store'}).then(async response => {
      if (!response.ok) throw Error('Chưa tải được bảng xếp hạng. Vui lòng thử lại.')
      const data = await response.json() as Board
      if (!controller.signal.aborted) setBoard(data)
    }).catch(failure => {if (!controller.signal.aborted) setError(failure.message)})
    return () => controller.abort()
  },[open,user,course,retry])
  function row(entry:Entry) {
    return <tr key={`${entry.rank}-${entry.name}`} className={entry.isCurrentUser?'practice-ranking-you':''}><td>#{entry.rank}<RankChange entry={entry}/></td><th scope="row">{entry.name}{entry.isCurrentUser && <small>Bạn</small>}</th><td>{entry.completed}</td><td>{entry.points}</td></tr>
  }
  return <><button className="practice-ranking-trigger" onClick={() => {setBoard(null);setError('');setOpen(true);dialog.current?.showModal()}}><Trophy size={15} aria-hidden="true"/>BXH lớp</button><dialog className="practice-ranking-dialog" ref={dialog} aria-labelledby={heading} onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}>
    <header><div><h2 id={heading}><Trophy size={20} aria-hidden="true"/>Bảng xếp hạng lớp</h2><p>{title}</p></div><button aria-label="Đóng bảng xếp hạng" onClick={()=>dialog.current?.close()}><X size={20}/></button></header>
    {!user ? <div className="practice-ranking-empty"><p>Đăng nhập để xem top 10 và vị trí của bạn.</p><button onClick={()=>{dialog.current?.close();requestLogin()}}>Đăng nhập</button></div> : error ? <div role="alert"><p>{error}</p><button onClick={()=>{setError('');setBoard(null);setRetry(value=>value+1)}}>Thử lại</button></div> : !board ? <p role="status">Đang tải bảng xếp hạng…</p> : <>
      <RankingSnapshotNote board={board}/><p className="practice-ranking-note">{board.total.toLocaleString('vi-VN')} người đã thực hành · Mỗi bài thực hành hoàn thành được {experience.practice} XP. Cùng điểm xếp cùng hạng. Chốt mỗi 6 giờ (giờ Việt Nam); biến động so với lần chốt trước.</p>
      {board.entries.length ? <div className="practice-ranking-table"><table aria-label="Top 10 của lớp"><thead><tr><th>Hạng</th><th>Người học</th><th>Bài xong</th><th>XP</th></tr></thead><tbody>{board.entries.slice(0,10).map(row)}</tbody></table></div> : <p className="practice-ranking-empty">Chưa có ai thực hành lớp này. Hãy là người đầu tiên!</p>}
      {user.role==='admin'?<p className="practice-ranking-note">Tài khoản admin không tham gia xếp hạng.</p>:<section className="practice-ranking-position" aria-label="Vị trí của bạn"><h3>Vị trí của bạn</h3>{board.currentUser ? <div className="practice-ranking-table"><table><tbody>{row(board.currentUser)}</tbody></table></div> : <p>Bạn chưa có vị trí. Bắt đầu thực hành để tham gia bảng xếp hạng.</p>}</section>}
    </>}
  </dialog></>
}
