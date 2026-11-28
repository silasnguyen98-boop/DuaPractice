import {useEffect,useId,useRef,useState} from 'react'
import {Trophy,X} from 'lucide-react'
import {useAuth} from './authState'
import UserAvatar from './UserAvatar'
import {formatDua} from './duaCurrency.mjs'

type QuizRankingEntry = { name: string; image: string | null; earned: number; rank: number; position: number; isCurrentUser: boolean }
type QuizRanking = { entries: QuizRankingEntry[]; currentUser: QuizRankingEntry | null; total: number }

export default function QuizLeaderboard(){
 const {loading}=useAuth()
 const dialog=useRef<HTMLDialogElement>(null)
 const title=useId()
 const [open,setOpen]=useState(false)

 function show(){
  const element=dialog.current
  if(!element||element.open)return
  element.showModal()
  setOpen(true)
 }

 useEffect(()=>{
  if(loading)return
  const url=new URL(location.href)
  if(url.searchParams.get('view')!=='leaderboard')return
  url.searchParams.delete('view')
  window.history.replaceState(window.history.state,'',url)
  show()
 },[loading])

 return <>
  <button type="button" className="quiz-ranking-trigger" aria-haspopup="dialog" onClick={show}>
   <Trophy size={16} aria-hidden="true"/> BXH DUA
  </button>
  <dialog ref={dialog} className="quiz-ranking" aria-labelledby={title} onClose={()=>setOpen(false)}
   onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close()}}>
   <header className="quiz-ranking-header">
    <div className="quiz-ranking-icon"><Trophy size={24} aria-hidden="true"/></div>
    <div><h2 id={title}>BXH Quiz nhanh</h2><p>Xếp theo DUA đã nhận từ các bài quiz, tính từ trước đến nay.</p></div>
    <button type="button" className="quiz-ranking-close" aria-label="Đóng bảng xếp hạng" onClick={()=>dialog.current?.close()}><X size={20}/></button>
   </header>
   {open&&<RankingTable onLogin={()=>dialog.current?.close()}/>}
  </dialog>
 </>
}

function RankingTable({onLogin}:{onLogin:()=>void}){
 const {user,loading,requestLogin}=useAuth()
 const userId=user?.id
 const [board,setBoard]=useState<QuizRanking|null>(null)
 const [unavailable,setUnavailable]=useState(false)
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  if(!userId)return
  const controller=new AbortController()
  void fetch('/api/learning/quiz?view=leaderboard',{cache:'no-store',signal:controller.signal})
   .then(async response=>{
    if(!response.ok)throw Error()
    const data:QuizRanking=await response.json()
    if(!controller.signal.aborted){setBoard(data);setUnavailable(false)}
   })
   .catch(()=>{if(!controller.signal.aborted)setUnavailable(true)})
  return ()=>controller.abort()
 },[userId,retry])
 return <>
  {loading?<p className="quiz-ranking-message" role="status">Đang kiểm tra đăng nhập…</p>
   :!userId?<div className="quiz-ranking-message"><p>Đăng nhập để xem bảng xếp hạng và vị trí của bạn.</p><button type="button" className="quiz-primary" onClick={()=>{onLogin();requestLogin()}}>Đăng nhập</button></div>
   :unavailable?<div className="quiz-ranking-message"><p role="alert">Chưa tải được bảng xếp hạng.</p><button type="button" className="quiz-secondary" onClick={()=>{setUnavailable(false);setRetry(n=>n+1)}}>Thử lại</button></div>
   :!board?<p className="quiz-ranking-message" role="status">Đang tải bảng xếp hạng…</p>
   :board.entries.length===0?<p className="quiz-ranking-message">Chưa có ai nhận DUA từ quiz.</p>
   :<>
    <table className="quiz-ranking-table">
     <thead><tr><th scope="col">Hạng</th><th scope="col">Người chơi</th><th scope="col">DUA đã kiếm</th></tr></thead>
     <tbody>{board.entries.map(entry=><tr key={entry.position} data-own-row={entry.isCurrentUser||undefined}>
      <td><span className="quiz-ranking-rank" data-rank={entry.rank}>{entry.rank}</span></td>
      <th scope="row"><span className="quiz-ranking-player"><UserAvatar name={entry.name} image={entry.image}/><span>{entry.name}{entry.isCurrentUser&&<small> (Bạn)</small>}</span></span></th>
      <td>{formatDua(entry.earned)} <small>DUA</small></td>
     </tr>)}</tbody>
    </table>
    {board.currentUser&&board.currentUser.position>board.entries.length&&<p className="quiz-ranking-message">
     Bạn đang ở hạng <strong>{board.currentUser.rank.toLocaleString('vi-VN')}</strong> với <strong>{formatDua(board.currentUser.earned)} DUA</strong>.
    </p>}
    {!board.currentUser&&userId&&<p className="quiz-ranking-message">Bạn sẽ có hạng khi nhận DUA đầu tiên từ quiz.</p>}
   </>}
 </>
}
