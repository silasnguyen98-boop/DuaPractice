import {useEffect,useState} from 'react'
import {ArrowUpRight,Coins,PawPrint} from 'lucide-react'
import {duaAmount} from './duaCurrency.mjs'
import RankingShowcase,{type ShowcaseEntry} from './WealthShowcase'
import type {SnapshotTiming} from './RankingSnapshotNote'
import RankingBoardToolbar from './RankingBoardToolbar'
import PetCollectorSidebar from './PetCollectorSidebar'
import {useAuth} from './authState'

type Entry = Omit<ShowcaseEntry,'points'> & {petCount:number;secretCount:number;principal?:number}
type Board = SnapshotTiming & {entries:Entry[];currentUser:Entry|null;total:number}

const formatCount=(value:number)=>value.toLocaleString('vi-VN')
const formatPrincipal=(minor:number)=>duaAmount(minor).toLocaleString('vi-VN',{maximumFractionDigits:1})

export default function PetLeaderboard({showPosition,investment=false,refresh}:{showPosition:boolean;investment?:boolean;refresh:number}){
 const {user}=useAuth()
 const title=investment?'Top tích lũy':'Thợ săn'
 const Icon=investment?Coins:PawPrint
 const [board,setBoard]=useState<Board|null>(null)
 const [error,setError]=useState('')
 const [retry,setRetry]=useState(0)

 useEffect(()=>{
  const controller=new AbortController()
  fetch(investment?'/api/learning/pet-investment-leaderboard':'/api/learning/pet-leaderboard',{cache:'no-store',signal:controller.signal})
   .then(async response=>{
    if(!response.ok)throw new Error(response.status===401?'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.':`Chưa tải được BXH ${title}.`)
    return response.json() as Promise<Board>
   })
   .then(value=>{if(!controller.signal.aborted){setBoard(value);setError('')}})
   .catch(reason=>{if(!controller.signal.aborted)setError(reason.message)})
  return()=>controller.abort()
 },[investment,refresh,retry,title])

 const ranked=(entry:Entry)=>({...entry,points:investment?entry.principal??0:entry.petCount})
 return <section className="study-board-panel" aria-label={`BXH ${title}`}>
  <RankingBoardToolbar board={board}><p className="study-board-criterion">{investment?'DUA gốc đang gửi':'Số thẻ sở hữu · Ưu tiên thẻ Secret khi đồng hạng'}</p></RankingBoardToolbar>
  {error?<div className="leaderboard-empty" role="alert"><p>{error}</p><button className="check-button" onClick={()=>{setError('');setRetry(value=>value+1)}}>Thử lại</button></div>
   :!board?<p role="status">Đang tải BXH {title}…</p>
   :<div className={investment?'':'pet-collector-layout study-showcase has-sidebar'}>
    <RankingShowcase title={title} entries={board.entries.map(ranked)} current={board.currentUser?ranked(board.currentUser):null}
      showPosition={investment&&showPosition} icon={Icon} unit={investment?'DUA':'thẻ'} format={investment?formatPrincipal:formatCount}
      detail={investment?undefined:entry=>`${formatCount(entry.secretCount)} Secret`}/>
    {!investment&&user&&<PetCollectorSidebar key={user.id} viewer={{name:user.name,species:board.currentUser?.dua?.species}} rank={showPosition?board.currentUser?.rank:undefined} refresh={refresh}/>}
   </div>}
  {investment&&<section className="ranking-challenge" aria-label="Cách tham gia">
   <div className="ranking-challenge-icon"><Icon size={26}/></div>
   <div>
    <h2>Bắt đầu tích lũy DUA</h2>
    <p>Mở túi mù để đón pet, rồi chọn bé và bấm Gửi DUA.</p>
    <p><a className="leaderboard-member-link" href="/shop?tab=pet#pet-bank-title">Đến chỗ gửi DUA <ArrowUpRight size={13} aria-hidden="true"/></a></p>
   </div>
   <a href="/shop?tab=pet">Mở túi mù <ArrowUpRight size={16} aria-hidden="true"/></a>
  </section>}
 </section>
}
