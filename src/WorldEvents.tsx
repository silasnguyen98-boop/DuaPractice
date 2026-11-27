import {useEffect,useState} from 'react'
import WorldWoodSign from './WorldWoodSign'
import './WorldEvents.css'
export const worldEventTemplates={
 booth:'Quầy sự kiện',
 threads:'Nhiệm vụ Threads',
 battle:'Đấu đội',
 ranking:'Đường đua hằng tuần',
} as const
export type WorldEvent={id:string;title:string;description:string;href:string;startsAt:number;endsAt:number;theme:'gift'|'festival'|'study';enabled:boolean;template:keyof typeof worldEventTemplates;actionLabel:string;showOnMap:boolean}
export function EventBooth({theme}:{theme:WorldEvent['theme']}){return <svg viewBox="0 0 180 150" aria-hidden="true"><ellipse cx="90" cy="139" rx="72" ry="9" fill="#648946" opacity=".26"/><g fill="none" stroke="#84663f" strokeWidth="2"><path d="M25 43q-10 40 8 70M150 37q12 35-4 76"/></g><g className="event-balloons" stroke="#876b48" strokeWidth="2"><ellipse cx="24" cy="29" rx="13" ry="18" fill="#ff9c9b"/><ellipse cx="151" cy="23" rx="13" ry="18" fill="#ffd666"/></g><g stroke="#786641" strokeWidth="3" strokeLinejoin="round"><path d="M42 66v69m96-69v69" fill="none"/><path d="M34 68 48 38h84l14 30Z" fill={theme==='festival'?'#f2a480':theme==='study'?'#9cc9cf':'#f7cd72'}/><path d="M34 68h112v9q-9 13-19 0-10 13-19 0-9 13-18 0-9 13-19 0-9 13-18 0-10 13-19 0Z" fill="#fff1bd"/><path d="M40 107h100v28H40Z" fill="#c9985a"/><path d="M35 105h110v8H35Z" fill="#f3d394"/>{theme==='study'?<><path d="M66 92q12-8 24 0 12-8 24 0v13q-12-7-24 0-12-7-24 0Z" fill="#fff4cd"/><path d="M90 92v13" fill="none"/></>:<><rect x="73" y="87" width="34" height="22" rx="2" fill="#ee967d"/><path d="M90 86v23m-18-13h36" stroke="#ffe7a0"/><path d="M90 87q-22-18-17-4 3 7 17 4 20-19 18-5-4 8-18 5" fill="#ffe7a0"/></>}</g><path d="m51 46 7 12 7-12m13 0 7 12 7-12m13 0 7 12 7-12" fill="#ed927c"/></svg>}
export default function WorldEvents(){
 const [events,setEvents]=useState<WorldEvent[]>([]),[now,setNow]=useState(Date.now()),[offset,setOffset]=useState(0),[open,setOpen]=useState(false)
 useEffect(()=>{const c=new AbortController();void fetch('/api/world/events',{signal:c.signal,cache:'no-store'}).then(async r=>{if(!r.ok)return;const data=await r.json();if(!c.signal.aborted){setEvents(data.events);setOffset(data.serverTime-Date.now());setNow(data.serverTime)}}).catch(()=>{});return()=>c.abort()},[])
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()+offset),1000);return()=>clearInterval(timer)},[offset])
 const visible=events.filter(e=>e.enabled&&(!e.endsAt||e.endsAt>now)).sort((a,b)=>Number(a.startsAt>now)-Number(b.startsAt>now)||a.startsAt-b.startsAt),event=visible[0]
 if(!event)return null
 const upcoming=event.startsAt>now,days=Math.ceil(((upcoming?event.startsAt:event.endsAt)-now)/86400000),status=upcoming?`Mở sau ${days} ngày`:event.endsAt?`Còn ${days} ngày`:'Đang diễn ra'
 return <div className="world-event-spot"><button className="world-event-booth" onClick={()=>setOpen(v=>!v)} aria-expanded={open} aria-label={`Sự kiện: ${event.title}`}><span className="world-event-badge">{upcoming?'Sắp diễn ra':'Sự kiện'} · {status}</span><EventBooth theme={event.theme}/><WorldWoodSign name={event.title}/>{visible.length>1&&<small>{visible.length} sự kiện</small>}</button>{open&&<section className="world-event-menu" aria-label="Sự kiện bản đồ"><button className="world-event-close" onClick={()=>setOpen(false)} aria-label="Đóng sự kiện">×</button>{visible.map(e=><article key={e.id}><strong>{e.title}</strong><p>{e.description}</p><small>{new Date(e.startsAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})} – {new Date(e.endsAt-1).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</small>{e.startsAt<=now?<a href={e.href}>Tham gia sự kiện →</a>:<span>Sắp diễn ra</span>}</article>)}</section>}</div>
}
