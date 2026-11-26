import ChatImagePreview from './ChatImagePreview'
import Inbox from './Inbox'
import PetSocial from './PetSocial'
import MessageReactions,{type ReactionCount,type ReactionUpdate} from './MessageReactions'
import WorldChatText from './WorldChatText'
import {useEffect,useRef,useState,type FormEvent,type ClipboardEvent} from 'react'
import {Globe,Send,X,ChevronDown,Reply,Smile,Pin,Trash2,ImagePlus,MessageCircle} from 'lucide-react'
import {useAuth} from './authState'
import UserAvatar from './UserAvatar'
import './WorldChat.css'
import './ThemeChat.css'
type ReplyTarget={id:string;name:string;text:string}
type Message={id:string;name:string;image:string|null;avatarFrame:string|null;text:string;at:number;replyTo?:ReplyTarget;attachment?:string;reactions?:ReactionCount[];myReaction?:string|null;reactionVersion?:number}
import {chatEmojis,prepareChatImage} from './chatMedia'
function ChatImage({message}:{message:Message}){
 if(!message.attachment||!/^\/api\/world-chat\/images\/[A-Za-z0-9_-]+$/.test(message.attachment))return null
 return <ChatImagePreview className="world-chat-image" src={message.attachment} name={message.name}/>
}
function ConnectedChat(){
 const [visible,setVisible]=useState(()=>document.visibilityState==='visible')
 useEffect(()=>{const update=()=>setVisible(document.visibilityState==='visible');document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[])
 const {user}=useAuth()
 const [tab,setTab]=useState<'world'|'private'>(()=>new URLSearchParams(window.location.search).get('push')==='inbox'?'private':'world'),[privateUnread,setPrivateUnread]=useState(0)
 const [privateKind,setPrivateKind]=useState<'friends'|'support'>(()=>new URLSearchParams(window.location.search).get('push')==='inbox'?'support':'friends'),[friendUnread,setFriendUnread]=useState(0),[friendVersion,setFriendVersion]=useState(0)
 const admin=user?.role==='admin'
 useEffect(()=>{
  if(!visible)return
  const stop=new AbortController();let busy=false
  const refresh=async()=>{if(busy)return;busy=true;try{const r=await fetch('/api/pet-social/status',{signal:stop.signal,cache:'no-store'});if(r.ok){const v=await r.json();if(!stop.signal.aborted)setFriendUnread(v.unread+v.incomingRequests+(v.duelInvites??0))}}catch{/* Retry on the next visible poll. */}finally{busy=false}}
  void refresh();const timer=setInterval(()=>void refresh(),30000)
  return()=>{stop.abort();clearInterval(timer)}
 },[visible,friendVersion])
 const [reacting,setReacting]=useState<Set<string>>(new Set()),reactionFlight=useRef(new Set<string>())
 const applyReactions=(update:ReactionUpdate)=>{const apply=(items:Message[])=>items.map(message=>message.id===update.id&&update.reactionVersion>=(message.reactionVersion??0)?{...message,...update}:message);setMessages(apply);setPins(apply)}
 const [pins,setPins]=useState<Message[]>([]),[moderating,setModerating]=useState(false)
 const [open,setOpen]=useState(()=>new URLSearchParams(window.location.search).get('push')==='inbox'),[online,setOnline]=useState(0),[connected,setConnected]=useState(false),[messages,setMessages]=useState<Message[]>([]),[draft,setDraft]=useState(''),[error,setError]=useState(''),[sending,setSending]=useState(false),[unread,setUnread]=useState(0)
 const [attachment,setAttachment]=useState<string|null>(null),[preparingImage,setPreparingImage]=useState(false)
 const imageInput=useRef<HTMLInputElement>(null)
 const [emojiOpen,setEmojiOpen]=useState(false)
 const [pinsExpanded,setPinsExpanded]=useState(false)
 const emojiArea=useRef<HTMLDivElement>(null),emojiButton=useRef<HTMLButtonElement>(null)
 const [replyTo,setReplyTo]=useState<ReplyTarget|null>(null)
 const reply=(message:Message)=>{setReplyTo({id:message.id,name:message.name,text:message.text||'[Ảnh]'});input.current?.focus()}
 const chatRoot=useRef<HTMLElement>(null)
 const openRef=useRef(open),end=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null)
 const toggle=()=>{const next=!open;openRef.current=next&&tab==='world';setOpen(next);setEmojiOpen(false);if(next&&tab==='world')setUnread(0)}
 const selectTab=(next:'world'|'private')=>{setTab(next);openRef.current=open&&next==='world';setEmojiOpen(false);if(next==='world')setUnread(0)}
 // iOS keeps the layout viewport tall when its keyboard covers the screen.
 // Position the mobile panel within the visible viewport instead.
 useEffect(()=>{
  if(!open)return
  const viewport=window.visualViewport,root=chatRoot.current
  if(!viewport||!root)return
  const measure=()=>{
   root.style.setProperty('--chat-visible-height',`${viewport.height}px`)
   root.style.setProperty('--chat-visible-top',`${viewport.offsetTop}px`)
  }
  measure();viewport.addEventListener('resize',measure);viewport.addEventListener('scroll',measure)
  return()=>{viewport.removeEventListener('resize',measure);viewport.removeEventListener('scroll',measure);root.style.removeProperty('--chat-visible-height');root.style.removeProperty('--chat-visible-top')}
 },[open])
 useEffect(()=>{
  if(!emojiOpen)return
  const outside=(event:PointerEvent)=>{if(!emojiArea.current?.contains(event.target as Node))setEmojiOpen(false)}
  document.addEventListener('pointerdown',outside)
  return()=>document.removeEventListener('pointerdown',outside)
 },[emojiOpen])
 const insertEmoji=(emoji:string)=>{
  const field=input.current,start=field?.selectionStart??draft.length,finish=field?.selectionEnd??start
  if(draft.length-(finish-start)+emoji.length>500){setError('Tin nhắn tối đa 500 ký tự.');return}
  setDraft(draft.slice(0,start)+emoji+draft.slice(finish));setError('')
  requestAnimationFrame(()=>{field?.focus();field?.setSelectionRange(start+emoji.length,start+emoji.length)})
 }
 useEffect(()=>{
  if(!visible)return
  const stream=new EventSource('/api/world-chat/stream')
  stream.onopen=()=>setFriendVersion(value=>value+1)
  const presence=(event:MessageEvent)=>{const value=JSON.parse(event.data);setOnline(value.online);setConnected(true)}
  stream.addEventListener('private-changed',()=>setFriendVersion(value=>value+1))
  stream.addEventListener('presence',presence);stream.addEventListener('heartbeat',presence)
  stream.addEventListener('history',(event:MessageEvent)=>{const {messages:history,pins:historyPins=[]}=JSON.parse(event.data) as {messages:Message[];pins?:Message[]};setMessages(history);setPins(historyPins)})
  stream.addEventListener('message',(event:MessageEvent)=>{const message=JSON.parse(event.data) as Message;setMessages(old=>old.some(item=>item.id===message.id)?old:[...old,message]);if(!openRef.current)setUnread(n=>Math.min(99,n+1))})
  stream.addEventListener('reactions',(event:MessageEvent)=>applyReactions(JSON.parse(event.data) as ReactionUpdate))
  stream.addEventListener('pins',(event:MessageEvent)=>setPins((JSON.parse(event.data) as {pins:Message[]}).pins))
  stream.addEventListener('message-deleted',(event:MessageEvent)=>{const {id}=JSON.parse(event.data);setMessages(old=>old.filter(message=>message.id!==id));setPins(old=>old.filter(message=>message.id!==id));setReplyTo(old=>old?.id===id?null:old)})
  stream.onerror=()=>setConnected(false)
  return()=>stream.close()
 },[visible])
 const latestMessageId=messages.at(-1)?.id
 useEffect(()=>{if(open&&tab==='world')end.current?.scrollIntoView({block:'nearest'})},[latestMessageId,open,tab])
 async function reactTo(message:Message,emoji:string|null){
  if(!connected||reactionFlight.current.has(message.id))return false
  reactionFlight.current.add(message.id);setReacting(new Set(reactionFlight.current));setError('')
  try{
   const response=await fetch(`/api/world-chat/messages/${encodeURIComponent(message.id)}/reaction`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({emoji})}),data=await response.json()
   if(!response.ok)throw Error(data.error??'Chưa cập nhật được cảm xúc.')
   applyReactions(data);return true
  }catch(reason){setError(reason instanceof Error?reason.message:'Mất kết nối. Bạn thử lại nhé.');return false}
  finally{reactionFlight.current.delete(message.id);setReacting(new Set(reactionFlight.current))}
 }
 async function moderate(message:Message,remove=false){
  if(!admin||moderating)return
  setModerating(true);setError('')
  try{
   const response=await fetch(`/api/world-chat/${remove?'messages':'pins'}/${encodeURIComponent(message.id)}`,{method:remove?'DELETE':'PUT',headers:{'Content-Type':'application/json'}})
   const data=await response.json()
   if(!response.ok)throw Error(data.error??'Chưa cập nhật được tin ghim.')
   setPins(data.pins)
   if(remove){setMessages(old=>old.filter(item=>item.id!==message.id));setReplyTo(old=>old?.id===message.id?null:old)}
  }catch(reason){setError(reason instanceof Error?reason.message:'Mất kết nối. Bạn thử lại nhé.')}
  finally{setModerating(false)}
 }
 function pasteImage(event:ClipboardEvent<HTMLDivElement>){
  const item=Array.from(event.clipboardData.items).find(item=>item.kind==='file'&&item.type.startsWith('image/'))
  const file=item?.getAsFile()??Array.from(event.clipboardData.files).find(file=>file.type.startsWith('image/'))
  if(!file)return
  event.preventDefault()
  if(!admin){setError('Chỉ admin được gửi ảnh trong chat.');return}
  if(sending||preparingImage){setError('Chờ xử lý ảnh hoặc gửi tin nhắn xong rồi dán ảnh nhé.');return}
  void chooseImage(file)
 }
 async function chooseImage(file?:File){
  if(!file||!admin)return
  setError('')
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){setError('Chọn ảnh PNG, JPEG hoặc WebP.');return}
  if(file.size>10*1024*1024){setError('Chọn ảnh không quá 10 MB.');return}
  setPreparingImage(true)
  try{
   const data=await prepareChatImage(file)
   setAttachment(data)
  }catch(reason){setError(reason instanceof Error?reason.message:'Chưa đọc được ảnh. Bạn chọn lại nhé.')}
  finally{setPreparingImage(false)}
 }
 async function submit(event:FormEvent){event.preventDefault();if((!draft.trim()&&!attachment)||sending||preparingImage||!connected)return;setSending(true);setError('');try{const response=await fetch('/api/world-chat/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:draft.trim(),...(admin&&attachment?{attachment}:{}),...(replyTo?{replyToId:replyTo.id}:{})})});if(!response.ok){const data=await response.json();if(data.code==='REPLY_UNAVAILABLE')setReplyTo(null);throw Error(data.error??'Chưa gửi được tin nhắn.')}setDraft('');setAttachment(null);setReplyTo(null);setEmojiOpen(false)}catch(reason){setError(reason instanceof Error?reason.message:'Mất kết nối. Bạn thử lại nhé.')}finally{setSending(false)}}
 return <aside ref={chatRoot} className={`world-chat${open?' is-open':''}`} aria-label="Chat thế giới">
  <section hidden={!open} className={`world-chat-panel${tab==='private'?' is-private':''}`} aria-labelledby="world-chat-title"><header><span className="world-chat-globe">{tab==='private'?<MessageCircle size={21}/>:<Globe size={21}/>}</span><div><h2 id="world-chat-title">{tab==='world'?'Chat thế giới':'Tin nhắn riêng'}</h2><p><i className={connected?'is-online':''}/>{tab==='private'?(privateKind==='friends'?'Cùng hộp thư với Tiệm Trà Dứa':admin?'Hỗ trợ học viên qua hội thoại riêng':'Hỗ trợ từ đội ngũ DUA Edu'):connected?`${online} người đang online`:'Đang kết nối lại…'}</p></div><button type="button" aria-label="Thu gọn chat" onClick={toggle}><X size={19}/></button></header>
   <div className="chat-tabs" role="tablist" aria-label="Loại hội thoại" onKeyDown={event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?'world':event.key==='End'?'private':tab==='world'?'private':'world';selectTab(next);document.getElementById(`chat-${next}-tab`)?.focus()}}}><button id="chat-world-tab" role="tab" tabIndex={tab==='world'?0:-1} aria-selected={tab==='world'} aria-controls="chat-world-panel" onClick={()=>selectTab('world')}>Thế giới{unread>0&&<b>{unread}</b>}</button><button id="chat-private-tab" role="tab" tabIndex={tab==='private'?0:-1} aria-selected={tab==='private'} aria-controls="chat-private-panel" onClick={()=>selectTab('private')}>Tin nhắn riêng{privateUnread+friendUnread>0&&<b>{privateUnread+friendUnread>99?'99+':privateUnread+friendUnread}</b>}</button></div>
   <div id="chat-private-panel" role="tabpanel" aria-labelledby="chat-private-tab" hidden={tab!=='private'} className="chat-tab-content"><nav className="private-chat-kinds" aria-label="Hộp thư riêng"><button aria-pressed={privateKind==='friends'} onClick={()=>setPrivateKind('friends')}>Bạn bè{friendUnread>0?` · ${friendUnread}`:''}</button><button aria-pressed={privateKind==='support'} onClick={()=>setPrivateKind('support')}>DUA Edu{privateUnread>0?` · ${privateUnread}`:''}</button></nav>{open&&tab==='private'&&privateKind==='friends'&&user&&<PetSocial embedded userId={user.id} target={null} version={friendVersion} onClose={()=>selectTab('world')} onUnreadChange={setFriendUnread}/>}<div hidden={privateKind!=='support'} className="private-support-thread"><Inbox active={open&&tab==='private'&&privateKind==='support'} onUnreadChange={setPrivateUnread}/></div></div>
   <div id="chat-world-panel" role="tabpanel" aria-labelledby="chat-world-tab" hidden={tab!=='world'} className="chat-tab-content">
   {pins.length>0&&<section className="world-chat-pins" aria-label="Tin nhắn đã ghim"><button type="button" className="world-chat-pins-title" aria-expanded={pinsExpanded} aria-controls="world-chat-pinned-content" onClick={()=>setPinsExpanded(value=>!value)}><Pin size={13}/><strong>Tin đã ghim</strong><span>{pins.length}</span><small>{pinsExpanded?'Ẩn':'Hiện'}</small><ChevronDown size={13} aria-hidden="true"/></button><div id="world-chat-pinned-content" hidden={!pinsExpanded}>{pins.map(message=><article key={message.id} data-message-id={message.id}><strong>{message.name}</strong><ChatImage message={message}/>{message.text&&<p><WorldChatText text={message.text}/></p>}<div className="world-chat-pin-actions"><button type="button" onClick={()=>reply(message)} aria-label={`Trả lời tin ghim của ${message.name}`}><Reply size={12}/>Trả lời</button>{admin&&<button type="button" disabled={moderating} onClick={()=>void moderate(message,true)} aria-label={`Xóa tin ghim của ${message.name}`}><Trash2 size={12}/>Xóa tin ghim</button>}</div><MessageReactions name={message.name} reactions={message.reactions} myReaction={message.myReaction} disabled={!connected||reacting.has(message.id)} onSelect={emoji=>reactTo(message,emoji)}/></article>)}</div></section>}
   <div className="world-chat-messages" role="log" aria-label="Tin nhắn thế giới" aria-live="polite" aria-relevant="additions">{messages.length===0?<div className="world-chat-empty"><Globe size={32}/><strong>Chào cả thế giới!</strong><p>Gửi lời chào đến những người đang học cùng bạn.</p></div>:messages.map(message=><article key={message.id} data-message-id={message.id}><UserAvatar image={message.image} name={message.name} frame={message.avatarFrame}/><div><div className="world-chat-author"><strong>{message.name}</strong><time dateTime={new Date(message.at).toISOString()}>{new Date(message.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}</time></div>{message.replyTo&&<blockquote className="world-chat-quote"><strong><Reply size={12}/> @{message.replyTo.name}</strong><span>{message.replyTo.text}</span></blockquote>}<ChatImage message={message}/>{message.text&&<p><WorldChatText text={message.text}/></p>}<button type="button" className="world-chat-reply-button" aria-label={`Trả lời ${message.name}`} onClick={()=>reply(message)}><Reply size={12}/>Trả lời</button>{pins.some(pin=>pin.id===message.id)?<span className="world-chat-pinned-badge"><Pin size={11}/>Đã ghim</span>:admin&&<button type="button" className="world-chat-reply-button world-chat-pin-button" disabled={moderating} aria-label={`Ghim tin nhắn của ${message.name}`} onClick={()=>void moderate(message)}><Pin size={12}/>Ghim</button>}{admin&&<button type="button" className="world-chat-reply-button world-chat-delete-button" disabled={moderating} aria-label={`Xóa tin nhắn của ${message.name}`} onClick={()=>void moderate(message,true)}><Trash2 size={12}/>Xóa</button>}<MessageReactions name={message.name} reactions={message.reactions} myReaction={message.myReaction} disabled={!connected||reacting.has(message.id)} onSelect={emoji=>reactTo(message,emoji)}/></div></article>)}<div ref={end}/></div>
   {replyTo&&<div className="world-chat-reply-compose" role="status"><Reply size={16}/><div><strong>Đang trả lời @{replyTo.name}</strong><span>{replyTo.text}</span></div><button type="button" aria-label="Hủy trả lời" onClick={()=>{setReplyTo(null);input.current?.focus()}}><X size={16}/></button></div>}
   <div ref={emojiArea} className="world-chat-compose" onPaste={pasteImage} onKeyDown={event=>{if(event.key==='Escape'&&emojiOpen){event.preventDefault();setEmojiOpen(false);emojiButton.current?.focus()}}}>
   {emojiOpen&&<div id="world-chat-emojis" className="world-chat-emoji-picker" role="group" aria-label="Biểu cảm"><div className="world-chat-emoji-heading"><span>Chọn biểu cảm</span><button type="button" aria-label="Đóng bảng biểu cảm" onClick={()=>{setEmojiOpen(false);emojiButton.current?.focus()}}><X size={14}/></button></div><div className="world-chat-emoji-grid">{chatEmojis.map(([emoji,label])=><button type="button" key={emoji} title={label} aria-label={label} onClick={()=>insertEmoji(emoji)}>{emoji}</button>)}</div></div>}
   {attachment&&<div className="world-chat-image-preview"><img src={attachment} alt="Ảnh sắp gửi"/><span>Ảnh sắp gửi</span><button type="button" aria-label="Bỏ ảnh đính kèm" disabled={sending} onClick={()=>setAttachment(null)}><X size={16}/></button></div>}
   {preparingImage&&<p className="world-chat-image-status" role="status">Đang chuẩn bị ảnh…</p>}
   <form onSubmit={submit}>{admin&&<><input ref={imageInput} type="file" accept="image/png,image/jpeg,image/webp" hidden aria-label="Chọn ảnh để gửi" onChange={event=>{const file=event.target.files?.[0];event.target.value='';void chooseImage(file)}}/><button type="button" className="world-chat-image-toggle" aria-label="Đính kèm ảnh" disabled={sending||preparingImage} onClick={()=>imageInput.current?.click()}><ImagePlus size={20}/></button></>}<button ref={emojiButton} type="button" className="world-chat-emoji-toggle" aria-label="Chọn biểu cảm" aria-expanded={emojiOpen} aria-controls="world-chat-emojis" onClick={()=>setEmojiOpen(value=>!value)}><Smile size={20}/></button><label className="world-chat-sr" htmlFor="world-chat-input">Tin nhắn</label><input ref={input} id="world-chat-input" value={draft} maxLength={500} onChange={event=>setDraft(event.target.value)} placeholder="Nhắn gì đó với mọi người…" autoComplete="off"/><button type="submit" aria-label="Gửi tin nhắn" disabled={!connected||sending||preparingImage||(!draft.trim()&&!attachment)}><Send size={18}/></button></form></div>{error&&<p className="world-chat-error" role="alert">{error}</p>}
   </div>
  </section>
  <button type="button" className="world-chat-toggle" aria-label={open?'Thu gọn chat Thế giới':'Mở chat Thế giới'} aria-expanded={open} onClick={toggle}>{open?<ChevronDown size={20}/>:<Globe size={20}/>}<strong>Thế giới</strong><span><i className={connected?'is-online':''}/>{connected?online:'…'} online</span>{unread+privateUnread+friendUnread>0&&!open&&<b>{Math.min(99,unread+privateUnread+friendUnread)}</b>}</button>
 </aside>
}
export default function WorldChat(){
 const {user}=useAuth(),[path,setPath]=useState(()=>window.location.pathname)
 useEffect(()=>{const update=()=>setPath(window.location.pathname);window.addEventListener('popstate',update);window.addEventListener('dua-route-changed',update);return()=>{window.removeEventListener('popstate',update);window.removeEventListener('dua-route-changed',update)}},[])
 return user&&path!=='/tiem-tra-dua'?<ConnectedChat key={user.id}/>:null
}
