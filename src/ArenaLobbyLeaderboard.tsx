import RankChange from './RankChange'
import RankingSnapshotNote from './RankingSnapshotNote'
import {useEffect,useRef} from 'react'
import {Trophy,Users,X} from 'lucide-react'
import type {ArenaLobby} from './arenaModel'
function Board({lobby,mobile=false}:{lobby:ArenaLobby|null;mobile?:boolean}){
 const id=mobile?'arena-mobile-ranking-title':'arena-lobby-ranking-title',board=lobby?.leaderboard
 return <section className="arena-ranking arena-lobby-ranking" aria-labelledby={id}><header><span className="arena-board-trophy"><Trophy size={25}/></span><div><span className="arena-board-kicker">BẢNG THÀNH TÍCH</span><h2 id={id}>BXH thế giới</h2></div></header><p>7 ngày gần đây · Mỗi câu đúng 1 điểm</p><RankingSnapshotNote board={board}/>{board?.entries.length?<ol>{board.entries.map(player=><li className={player.isYou?'is-you':''} key={player.key}><span className={`arena-rank rank-${player.rank}`}>{player.rank}</span><RankChange entry={player}/><span className="arena-player-initial">{player.name.slice(0,1).toUpperCase()}</span><strong>{player.name}{player.isYou&&<small>Bạn</small>}<small className="arena-player-matches">{player.matches} trận</small></strong><span className="arena-player-score">{player.score}<small>điểm</small></span></li>)}</ol>:<div className="arena-empty-players"><Users size={28}/><p>{lobby?'Chưa có kết quả thi đấu trong 7 ngày qua.':'Đang tải bảng xếp hạng…'}</p></div>}{board?.currentUser&&!board.entries.some(player=>player.isYou)&&<div className="arena-personal-rank">Bạn: hạng #{board.currentUser.rank}<strong>{board.currentUser.score} điểm</strong></div>}<footer>Điểm từ phòng hệ thống · Không tính phòng người chơi tự tạo.</footer></section>
}
function MobileBoard({lobby,onClose}:{lobby:ArenaLobby|null;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const node=dialog.current,trigger=document.activeElement as HTMLElement|null;node?.showModal();return()=>{node?.close();if(trigger?.isConnected)trigger.focus({preventScroll:true})}},[])
 return <dialog ref={dialog} id="arena-mobile-board" className="arena-mobile-board" aria-labelledby="arena-mobile-ranking-title" onCancel={event=>{event.preventDefault();onClose()}}><button type="button" className="arena-close-board" aria-label="Đóng bảng xếp hạng" onClick={onClose}><X size={19}/></button><Board lobby={lobby} mobile/></dialog>
}
export default function ArenaLobbyLeaderboard({lobby,open,onClose}:{lobby:ArenaLobby|null;open:boolean;onClose:()=>void}){
 return <><aside className="arena-lobby-board" aria-label="Bảng xếp hạng Arena"><Board lobby={lobby}/></aside>{open&&<MobileBoard lobby={lobby} onClose={onClose}/>}</>
}
