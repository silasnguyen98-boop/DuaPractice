import {useEffect,useId,useRef,useState} from 'react'
import {Download,ImagePlus,X} from 'lucide-react'
import {useAuth} from './authState'
import CompanionArt from './CompanionArt'
import {drawLeaderboardPoster,type PosterData} from './leaderboardPoster'
import './LeaderboardShare.css'
export default function LeaderboardShare({data}:{data:PosterData}) {
 const {user}=useAuth(),dialog=useRef<HTMLDialogElement>(null),canvas=useRef<HTMLCanvasElement>(null),art=useRef<HTMLSpanElement>(null),title=useId()
 const [open,setOpen]=useState(false),[story,setStory]=useState(false),[ready,setReady]=useState(false),[error,setError]=useState('')
 const admin=user?.role==='admin'
 useEffect(()=>{
  if(open&&admin)dialog.current?.showModal();else dialog.current?.close()
 },[open,admin])
 useEffect(()=>{
  const mascot=art.current?.querySelector('svg')
  if(!open||!admin||!mascot)return
  let active=true
  setReady(false);setError('')
  // Draw offscreen so a previous render cannot overwrite the latest selection.
  const next=document.createElement('canvas')
  void drawLeaderboardPoster(next,data,story,mascot).then(()=>{
   if(active&&canvas.current){canvas.current.width=next.width;canvas.current.height=next.height;canvas.current.getContext('2d')?.drawImage(next,0,0);setReady(true)}
  }).catch(()=>{if(active)setError('Chưa tạo được ảnh. Vui lòng đóng và thử lại.')})
  return()=>{active=false}
 },[open,admin,data,story])
 if(!admin)return null
 function selectFormat(nextStory:boolean){
  if(nextStory===story)return
  setReady(false)
  setStory(nextStory)
 }
 function download(){
  if(!ready||!canvas.current)return
  canvas.current.toBlob(blob=>{
   if(!blob){setError('Chưa lưu được ảnh. Vui lòng thử lại.');return}
   const url=URL.createObjectURL(blob),link=document.createElement('a')
   link.href=url;link.download=`duaedu-${data.wealth?'tai-phiet':'cham-hoc'}-${data.period}-${story?'story':'post'}.png`;link.click()
   setTimeout(()=>URL.revokeObjectURL(url),1000)
  },'image/png')
 }
 return <><button type="button" className="leaderboard-rules-button leaderboard-share-button" onClick={()=>setOpen(true)} disabled={!data.entries.length}><ImagePlus size={16}/>Xuất ảnh BXH</button><dialog className="leaderboard-share-dialog" ref={dialog} aria-labelledby={title} onCancel={()=>setOpen(false)} onClose={()=>setOpen(false)}><header><div><h2 id={title}>Ảnh BXH đăng social</h2><p>Top 10 · {data.wealth?'Top Tài Phiệt':'Top chăm học'} · {data.period==='week'?'Tuần này':data.period==='previous-week'?'Tuần trước':'Tổng'}</p></div><button type="button" aria-label="Đóng ảnh BXH" onClick={()=>setOpen(false)}><X size={20}/></button></header><div className="leaderboard-share-formats" role="group" aria-label="Kích thước ảnh"><button type="button" aria-pressed={!story} onClick={()=>selectFormat(false)}>Bài đăng 4:5</button><button type="button" aria-pressed={story} onClick={()=>selectFormat(true)}>Story 9:16</button></div>{!ready&&!error&&<p role="status">Đang tạo ảnh…</p>}{error&&<p role="alert">{error}</p>}<span ref={art} hidden><CompanionArt species="data-trophy" animated={false}/></span><canvas ref={canvas} aria-label="Ảnh xem trước bảng xếp hạng" style={{display:ready?'block':'none'}}/><footer><span>{story?'1080 × 1920':'1080 × 1350'} px · PNG</span><button type="button" disabled={!ready} onClick={download}><Download size={17}/>Tải ảnh PNG</button></footer></dialog></>
}
