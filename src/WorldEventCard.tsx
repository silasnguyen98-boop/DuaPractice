import type {ReactNode} from 'react'
import {ArrowRight,CalendarDays,Clock,Gift,Swords,Trophy} from 'lucide-react'
import AvatarFrameArt from './AvatarFrameArt'
import CompanionArt from './CompanionArt'
import type {MissionData} from './CommunityMissionCard'
import DesktopMenuArt,{type MenuArtKind} from './DesktopMenuArt'
import {battleDate,battleMascot,type Battle} from './teamBattleModel'
import {EventBooth,type WorldEvent} from './WorldEvents'
import './EventsPage.css'

const eventDate=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})

type EventCardProps={
 title:string;description:string;category:string;icon:MenuArtKind;status:string
 tone:'honey'|'leaf'|'mint';art:ReactNode;details?:ReactNode;href?:string;action?:string;active?:boolean;preview?:boolean
}

function EventCard({title,description,category,icon,status,tone,art,details,href,action,active,preview}:EventCardProps){
 return <article className="events-card" data-tone={tone}>
  <div className="events-card-scene">
   <span className="events-card-icon" aria-hidden="true"><DesktopMenuArt kind={icon}/></span>
   <span className="events-card-status" data-active={active||undefined}>{status}</span>
   <div className="events-card-art" aria-hidden="true">{art}</div>
  </div>
  <div className="events-card-body">
   <span className="events-card-category">{category}</span>
   <h3>{title}</h3>
   {description&&<p>{description}</p>}
   {details&&<div className="events-card-details">{details}</div>}
   {href&&(preview?<span className="events-button">{action}<ArrowRight size={17} aria-hidden="true"/></span>:<a href={href} className="events-button">{action}<ArrowRight size={17} aria-hidden="true"/></a>)}
  </div>
 </article>
}

export default function WorldEventCard({event,upcoming=false,threads,battle,preview=false}:{
 event:WorldEvent;upcoming?:boolean;threads?:MissionData|null;battle?:Battle|null;preview?:boolean
}){
 const deadline=event.endsAt>0?<><Clock size={16}/> Hết hạn lúc {eventDate.format(event.endsAt)}</>:undefined
 let card:Omit<EventCardProps,'title'|'description'>={
  category:'Thế giới Dứa',icon:'events',status:'Đang diễn ra',active:true,
  tone:event.theme==='study'?'mint':event.theme==='festival'?'leaf':'honey',
  art:<div className="events-card-booth"><EventBooth theme={event.theme}/></div>,
  details:deadline,action:'Tham gia',
 }
 switch(event.template){
  case 'threads':{
   const open=threads?.status==='active'&&threads.remaining>0
   const claim=threads?.claim?.status
   const canShare=open&&claim!=='pending'&&claim!=='approved'
   card={...card,
    category:'Nhiệm vụ cộng đồng',icon:'missions',active:canShare,
    status:threads?.status==='ended'?'Đã kết thúc':threads?.status==='upcoming'?'Sắp mở':
     claim==='approved'?'Đã nhận quà':claim==='pending'?'Đang chờ duyệt':
     threads?.remaining===0?'Đã hết suất':open?'Đang diễn ra':'Sự kiện cộng đồng',
    art:<div className="events-pass"><Gift size={22}/><div><strong>30 ngày</strong><b>DUA Plus</b></div></div>,
    details:threads?.status==='active'?<><Gift size={16}/> Còn {threads.remaining.toLocaleString('vi-VN')}/{threads.quantity.toLocaleString('vi-VN')} suất</>:deadline,
    action:canShare?'Tham gia sự kiện':'Xem chi tiết',
   }
   break
  }
  case 'battle':{
   const active=battle?.status==='registration'||battle?.status==='live'
   card={...card,
    category:'Đấu đội',icon:'arena',active,
    status:battle?.status==='registration'?'Đang chọn đội':battle?.status==='live'?'Đang thi đấu':battle?'Đã kết thúc':'Đấu trường',
    art:<div className="events-teams"><img src={battleMascot('a')} alt="" width="96" height="96"/><Swords size={25}/><img src={battleMascot('b')} alt="" width="96" height="96"/></div>,
    details:active?<><Clock size={16}/> Chốt trận lúc {battleDate(battle.endsAt)}</>:deadline,
    action:battle?.status==='registration'?'Chọn đội':battle?'Xem trận':'Vào đấu trường',
   }
   break
  }
  case 'ranking':
   card={...card,
    category:'BXH XP & DUA',icon:'leaderboard',status:'Hằng tuần',active:false,
    art:<div className="events-rank-prizes">{(['frame-champion-level','frame-champion-wealth'] as const).map(frame=>
     <div key={frame}><CompanionArt species="data-starter-lime" animated={false}/><AvatarFrameArt frame={frame}/></div>)}</div>,
    details:deadline??<><Trophy size={16}/> Chốt lúc 00:00 thứ Hai (giờ Việt Nam)</>,
    action:'Xem bảng xếp hạng',
   }
 }
 if(upcoming)card={...card,status:'Sắp mở',active:false,details:<><CalendarDays size={16}/> Mở lúc {eventDate.format(event.startsAt)}</>}
 const action=event.actionLabel||card.action
 return <EventCard {...card} title={event.title} description={event.description} href={upcoming?undefined:event.href} action={action} preview={preview}/>
}
