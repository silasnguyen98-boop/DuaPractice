import {useEffect,useRef,useState} from 'react'
import {Send} from 'lucide-react'
import type {ArenaChatMessage} from './arenaModel'
import './ArenaChat.css'
export default function ArenaChat({roomId,messages,connected,active=true}:{roomId:string;messages:ArenaChatMessage[];connected:boolean;active?:boolean}){
 const [text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const list=useRef<HTMLOListElement>(null),follow=useRef(true),alive=useRef(true)
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 const latest=messages.at(-1)?.id
 useEffect(()=>{if(active&&follow.current&&list.current)list.current.scrollTop=list.current.scrollHeight},[latest,active])
 async function send(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy||!text.trim())return
  setBusy(true);setError('')
  try{
   const response=await fetch(`/api/arena/${roomId}/chat`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text})})
   const data=await response.json()
   if(!response.ok)throw new Error(data.error??'Chưa gửi được tin nhắn.')
   if(alive.current){setText('');follow.current=true}
  }catch(e){if(alive.current)setError(e instanceof Error?e.message:'Chưa gửi được tin nhắn.')}
  finally{if(alive.current)setBusy(false)}
 }
 return <section className="arena-chat" aria-label="Chat phòng"><p>Vào phòng là cùng trò chuyện · Tin nhắn tự hết hạn sau 30 phút.</p><ol ref={list} className="arena-chat-messages" role="log" aria-label="Tin nhắn trong phòng" aria-live="polite" aria-relevant="additions" onScroll={()=>{const el=list.current;if(el)follow.current=el.scrollHeight-el.scrollTop-el.clientHeight<48}}>{messages.length?messages.map(message=><li key={message.id} className={message.isYou?'is-you':''}><div><strong>{message.name}{message.isYou?' (Bạn)':''}</strong><time dateTime={new Date(message.at).toISOString()}>{new Date(message.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}</time></div><p>{message.text}</p></li>):<li className="arena-chat-empty">Chào cả phòng một câu nhé!</li>}</ol><form onSubmit={event=>void send(event)}><label className="garden-screen-reader" htmlFor="arena-chat-input">Tin nhắn</label><input id="arena-chat-input" value={text} maxLength={500} autoComplete="off" placeholder="Nhắn với mọi người…" disabled={busy} onChange={event=>setText(event.target.value)}/><button type="submit" disabled={busy||!connected||!text.trim()} aria-label="Gửi tin nhắn"><Send size={18}/></button></form>{error&&<p className="arena-chat-error" role="alert">{error}</p>}{!connected&&<p role="status">Đang kết nối lại chat…</p>}</section>
}
