import {useEffect,useState} from 'react'
import {RANKING_INTERVAL_MS} from '../shared/ranking-schedule.mjs'
export type SnapshotTiming={snapshotAt?:number;nextUpdateAt?:number;comparisonAt?:number|null}
export default function RankingSnapshotNote({board,compact=false}:{board?:SnapshotTiming|null;compact?:boolean}){
 const [now,setNow]=useState(Date.now)
 useEffect(()=>{if(compact)return;const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer)},[compact])
 if(!board?.snapshotAt)return null
 const next=board.nextUpdateAt??board.snapshotAt+RANKING_INTERVAL_MS
 const seconds=Math.max(0,Math.ceil((next-now)/1000))
 const countdown=`${Math.floor(seconds/3600)} giờ ${Math.floor(seconds%3600/60)} phút ${seconds%60} giây`
 const date=(time:number)=>new Date(time).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
 if(compact)return <p className="study-snapshot-note" title={`Giờ Việt Nam. ${board.comparisonAt?'Biến động so với lần chốt trước.':'Chưa có lần chốt trước để so sánh.'}`}>Chốt {date(board.snapshotAt)} <span>·</span> Cập nhật {date(next)}</p>
 return <p className="ranking-daily-note">Bản chốt {date(board.snapshotAt)} · Cập nhật tiếp {date(next)} (giờ Việt Nam) · Mỗi 6 giờ · <span>{seconds>0?`Còn ${countdown}`:'Đang chờ bản chốt mới'}</span>. {board.comparisonAt?'Biến động so với lần chốt trước.':'Chưa có lần chốt trước để so sánh.'}</p>
}
