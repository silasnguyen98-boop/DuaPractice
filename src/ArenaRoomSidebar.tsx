import {useState,type ReactNode,type KeyboardEvent} from 'react'
import {MessageCircle,Trophy} from 'lucide-react'
import ArenaChat from './ArenaChat'
import type {ArenaChatMessage} from './arenaModel'
import './ArenaRoomSidebar.css'
export default function ArenaRoomSidebar({roomId,messages,connected,rank,children}:{roomId:string;messages:ArenaChatMessage[];connected:boolean;rank?:number;children:ReactNode}){
 const [tab,setTab]=useState<'chat'|'ranking'>('chat'),[seen,setSeen]=useState(()=>new Set(messages.map(message=>message.id)))
 const unread=tab==='chat'?0:messages.filter(message=>!message.isYou&&!seen.has(message.id)).length
 function select(next:'chat'|'ranking'){
  setSeen(new Set(messages.map(message=>message.id)));setTab(next)
 }
 function keyboard(event:KeyboardEvent<HTMLButtonElement>){
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
  event.preventDefault()
  const next=event.key==='Home'?'chat':event.key==='End'?'ranking':tab==='chat'?'ranking':'chat'
  select(next);document.getElementById(`arena-tab-${next}`)?.focus()
 }
 return <aside className="arena-room-sidebar" aria-label="Trò chuyện và bảng xếp hạng"><div className="arena-room-tabs" role="tablist" aria-label="Thông tin phòng"><button id="arena-tab-chat" role="tab" aria-selected={tab==='chat'} aria-controls="arena-panel-chat" tabIndex={tab==='chat'?0:-1} onKeyDown={keyboard} onClick={()=>select('chat')}><MessageCircle size={17}/>Trò chuyện{unread>0&&<span className="arena-unread" aria-label={`${unread} tin mới`}>{unread}</span>}</button><button id="arena-tab-ranking" role="tab" aria-selected={tab==='ranking'} aria-controls="arena-panel-ranking" tabIndex={tab==='ranking'?0:-1} onKeyDown={keyboard} onClick={()=>select('ranking')}><Trophy size={17}/>BXH{rank&&<span className="arena-tab-rank">#{rank}</span>}</button></div><div id="arena-panel-chat" role="tabpanel" aria-labelledby="arena-tab-chat" hidden={tab!=='chat'}><ArenaChat roomId={roomId} messages={messages} connected={connected} active={tab==='chat'}/></div><div id="arena-panel-ranking" role="tabpanel" aria-labelledby="arena-tab-ranking" hidden={tab!=='ranking'}>{children}</div></aside>
}
