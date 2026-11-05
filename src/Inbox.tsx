import ChatImagePreview from './ChatImagePreview'
import {useEffect,useRef,useState,type FormEvent,type ClipboardEvent} from 'react'
import {Send,ArrowLeft,Search,MessageCircle,ChevronRight,Smile,ImagePlus,X,Reply,Pin,Trash2,ShieldCheck,ChevronDown} from 'lucide-react'
import {useAuth} from './authState'
import UserAvatar from './UserAvatar'
import MessageReactions,{type ReactionCount} from './MessageReactions'
import WorldChatText from './WorldChatText'
import {chatEmojis,prepareChatImage} from './chatMedia'
import './Inbox.css'
type Contact={id:string;name:string;image?:string|null;preview?:string;unread?:number;at?:number}
type ReplyTarget={id:number;text:string;fromAdmin:number}
type Message=ReplyTarget&{at:number;attachment?:string;replyTo?:ReplyTarget;pinned?:number;reactions?:ReactionCount[];myReaction?:string|null}
async function api(path:string,signal?:AbortSignal,body?:object,method=body?'POST':'GET'){
 const response=await fetch('/api/inbox'+path,{signal,method,...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
 const data=await response.json();if(!response.ok)throw Object.assign(Error(data.error??'Không tải được tin nhắn.'),{code:data.code});return data
}
type InboxProps={active:boolean;onUnreadChange:(count:number)=>void}
function ConnectedInbox({active:open,onUnreadChange}:InboxProps){
 const {user}=useAuth(),admin=user?.role==='admin'
 const [contacts,setContacts]=useState<Contact[]>([]),[selected,setSelected]=useState<Contact|null>(()=>!admin&&user?{id:user.id,name:'DUA Edu'}:null),[query,setQuery]=useState(''),[messages,setMessages]=useState<Message[]>([]),[pins,setPins]=useState<Message[]>([]),[hasMore,setHasMore]=useState(false),[draft,setDraft]=useState(''),[sending,setSending]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(false)
 const [replyTo,setReplyTo]=useState<ReplyTarget|null>(null),[attachment,setAttachment]=useState<string|null>(null),[preparing,setPreparing]=useState(false),[emojiOpen,setEmojiOpen]=useState(false),[pinsExpanded,setPinsExpanded]=useState(false),[busy,setBusy]=useState<Set<number>>(new Set())
 const end=useRef<HTMLDivElement>(null),selectedId=useRef(selected?.id),input=useRef<HTMLTextAreaElement>(null),fileInput=useRef<HTMLInputElement>(null),emojiArea=useRef<HTMLDivElement>(null),emojiButton=useRef<HTMLButtonElement>(null),inFlight=useRef(new Set<number>()),imageVersion=useRef(0)
 const nameFor=(message:ReplyTarget)=>message.fromAdmin?'DUA Edu':admin?selected?.name??'Bạn học':'Bạn'
 useEffect(()=>{
  const controller=new AbortController()
  const load=async()=>{try{const data=await api('?q='+encodeURIComponent(open?query:''),controller.signal);setContacts(data.contacts??[]);onUnreadChange(data.unread??0)}catch(e){if(!controller.signal.aborted&&open)setError((e as Error).message)}}
  void load();const timer=setInterval(()=>void load(),open?5000:15000)
  return()=>{controller.abort();clearInterval(timer)}
 },[open,query,onUnreadChange])
 useEffect(()=>{
  if(!open||!selected)return
  const controller=new AbortController()
  let firstLoad=true
  const load=async()=>{try{
   const data=await api('/'+selected.id+'/messages',controller.signal)
   if(controller.signal.aborted)return
   setMessages(old=>[...old.filter(m=>data.messages.length&&m.id<data.messages[0].id),...data.messages])
   setPins(data.pins??[])
   if(firstLoad){setHasMore(data.hasMore);firstLoad=false}setLoading(false)
   const last=data.messages.at(-1);if(last&&document.visibilityState==='visible')await api('/'+selected.id+'/read',controller.signal,{lastId:last.id})
  }catch(e){if(!controller.signal.aborted){setError((e as Error).message);setLoading(false)}}}
  void load();const timer=setInterval(()=>void load(),4000)
  return()=>{controller.abort();clearInterval(timer)}
 },[open,selected])
 const latest=messages.at(-1)?.id
 useEffect(()=>{if(open)end.current?.scrollIntoView({block:'nearest'})},[latest,open])
 useEffect(()=>{if(!open)setEmojiOpen(false)},[open])
 useEffect(()=>{if(!emojiOpen)return;const outside=(event:PointerEvent)=>{if(!emojiArea.current?.contains(event.target as Node)&&!emojiButton.current?.contains(event.target as Node))setEmojiOpen(false)};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside)},[emojiOpen])
 async function older(){if(!selected||!messages.length)return;const id=selected.id;try{const data=await api('/'+id+'/messages?before='+messages[0].id);if(selectedId.current!==id)return;setMessages(old=>[...data.messages,...old.filter(m=>!data.messages.some((n:Message)=>n.id===m.id))]);setHasMore(data.hasMore)}catch(e){setError((e as Error).message)}}
 async function send(event:FormEvent){
  event.preventDefault();if(!selected||sending||preparing||(!draft.trim()&&!attachment))return
  const id=selected.id;setSending(true);setError('')
  try{const data=await api('/'+id+'/messages',undefined,{text:draft.trim(),...(replyTo?{replyToId:replyTo.id}:{}),...(attachment?{attachment}:{})});if(selectedId.current===id){setMessages(old=>old.some(m=>m.id===data.message.id)?old:[...old,data.message]);setDraft('');setAttachment(null);setReplyTo(null);setEmojiOpen(false)}}catch(e){if(selectedId.current===id){setError((e as Error).message);if((e as Error&{code?:string}).code==='REPLY_UNAVAILABLE')setReplyTo(null)}}finally{setSending(false)}
 }
 function choose(contact:Contact){imageVersion.current++;selectedId.current=contact.id;setSelected(contact);setMessages([]);setPins([]);setHasMore(false);setLoading(true);setDraft('');setReplyTo(null);setAttachment(null);setPreparing(false);setEmojiOpen(false);setError('')}
 function reply(message:ReplyTarget){setReplyTo({...message,text:message.text||'[Ảnh]'});input.current?.focus()}
 function insertEmoji(emoji:string){const field=input.current,start=field?.selectionStart??draft.length,finish=field?.selectionEnd??draft.length;if(draft.length-(finish-start)+emoji.length>2000)return;setDraft(draft.slice(0,start)+emoji+draft.slice(finish));requestAnimationFrame(()=>{field?.focus();field?.setSelectionRange(start+emoji.length,start+emoji.length)})}
 async function chooseImage(file?:File){if(!file||!admin||sending||preparing)return;const version=++imageVersion.current;setPreparing(true);setError('');try{const data=await prepareChatImage(file);if(version===imageVersion.current)setAttachment(data)}catch(e){if(version===imageVersion.current)setError((e as Error).message)}finally{if(version===imageVersion.current)setPreparing(false)}}
 function pasteImage(event:ClipboardEvent){const file=Array.from(event.clipboardData.items).find(item=>item.kind==='file'&&item.type.startsWith('image/'))?.getAsFile();if(!file)return;event.preventDefault();if(!admin){setError('Chỉ admin được gửi ảnh trong chat.');return}void chooseImage(file)}
 async function update(message:Message,action:'reaction'|'pin'|'delete',body?:object){
  if(!selected||inFlight.current.has(message.id))return false
  const thread=selected.id;inFlight.current.add(message.id);setBusy(new Set(inFlight.current));setError('')
  try{
   const data=await api(`/${thread}/messages/${message.id}${action==='delete'?'':'/'+action}`,undefined,body,action==='delete'?'DELETE':'PUT')
   if(selectedId.current!==thread)return true
   if(action==='delete'){setMessages(old=>old.filter(m=>m.id!==message.id));setPins(old=>old.filter(m=>m.id!==message.id));setReplyTo(old=>old?.id===message.id?null:old);requestAnimationFrame(()=>end.current?.scrollIntoView({block:'nearest'}))}
   else{setMessages(old=>old.map(m=>m.id===message.id?data.message:m));setPins(old=>data.message.pinned?[...old.filter(m=>m.id!==message.id),data.message]:old.filter(m=>m.id!==message.id))}
   return true
  }catch(e){if(selectedId.current===thread)setError((e as Error).message);return false}finally{inFlight.current.delete(message.id);setBusy(new Set(inFlight.current))}
 }
 function image(message:Message){return message.attachment&&/^\/api\/inbox\/[^/]+\/messages\/\d+\/image$/.test(message.attachment)?<ChatImagePreview className="inbox-image" src={message.attachment} name={nameFor(message)} onLoad={()=>{if(open&&message.id===latest)end.current?.scrollIntoView({block:'nearest'})}}/>:null}
 return <section id="private-inbox" hidden={!open} className="inbox-panel" aria-label="Inbox riêng với admin">
  {admin&&!selected?<>
   <div className="inbox-directory-heading"><span className="inbox-directory-icon"><MessageCircle size={20}/></span><div><strong>Hội thoại của bạn</strong><p>Lắng nghe và hỗ trợ từng học viên</p></div></div>
   <div className="inbox-search"><Search size={17}/><input aria-label="Tìm user" placeholder="Tìm tên hoặc email…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
   <div className="inbox-contacts">{contacts.map(c=><button key={c.id} onClick={()=>choose(c)}><UserAvatar image={c.image??null} name={c.name}/><span className="inbox-contact-copy"><span><strong>{c.name}</strong>{c.at&&<time>{new Date(c.at).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})}</time>}</span><small>{c.preview??'Chưa có hội thoại · Nhắn tin mới'}</small></span>{!!c.unread?<b className="inbox-unread">{c.unread>99?'99+':c.unread}</b>:<ChevronRight className="inbox-contact-arrow" size={15}/>}</button>)}{!contacts.length&&<div className="inbox-empty"><Search size={26}/><strong>{query.trim()?'Chưa tìm thấy người dùng':'Chưa có hội thoại'}</strong><p>{query.trim()?'Thử tìm bằng tên hoặc email khác.':'Tìm tên hoặc email để bắt đầu nhắn tin.'}</p></div>}</div>
  </>:<>
   <div className="inbox-thread-heading">{admin&&<button onClick={()=>{imageVersion.current++;selectedId.current=undefined;setSelected(null);setEmojiOpen(false)}} aria-label="Danh sách user"><ArrowLeft size={18}/></button>}{admin?<UserAvatar image={selected?.image??null} name={selected?.name??'Bạn học'}/>:<span className="inbox-support-icon"><ShieldCheck size={20}/></span>}<div><strong>{selected?.name??'DUA Edu'}</strong><small>{admin?'Tin nhắn riêng':'Đội ngũ hỗ trợ DUA Edu'}</small></div></div>
   {pins.length>0&&<div className="inbox-pins"><button type="button" className="inbox-pins-toggle" aria-expanded={pinsExpanded} onClick={()=>setPinsExpanded(value=>!value)}><Pin size={13}/><strong>Tin đã ghim</strong><span>{pins.length}</span><ChevronDown size={14}/></button>{pinsExpanded&&pins.map(m=><div className="inbox-pin" key={m.id}>{image(m)}<p><WorldChatText text={m.text||'[Ảnh]'}/></p><button type="button" onClick={()=>reply(m)} aria-label={`Trả lời tin ghim của ${nameFor(m)}`}><Reply size={12}/>Trả lời</button>{admin&&<button type="button" disabled={busy.has(m.id)} onClick={()=>void update(m,'pin',{pinned:false})} aria-label="Bỏ ghim tin nhắn"><Pin size={12}/>Bỏ ghim</button>}</div>)}</div>}
   <div className="inbox-messages" role="log" aria-label="Tin nhắn riêng" aria-live="polite">{hasMore&&<button className="inbox-load-older" onClick={()=>void older()}>Xem tin nhắn cũ</button>}{loading?<div className="inbox-empty"><p>Đang tải hội thoại…</p></div>:!messages.length&&<div className="inbox-empty"><MessageCircle size={32}/><strong>Bắt đầu một cuộc trò chuyện</strong><p>{admin?'Gửi lời chào hoặc hỗ trợ học viên tại đây.':'Bạn cần hỗ trợ gì? Hãy để lại lời nhắn cho DUA Edu.'}</p></div>}{messages.map(m=><article key={m.id} data-message-id={m.id} className={Boolean(m.fromAdmin)===admin?'is-mine':''}><div className="inbox-bubble"><small>{nameFor(m)}</small>{m.replyTo&&<blockquote><strong>{nameFor(m.replyTo)}</strong><span>{m.replyTo.text}</span></blockquote>}{image(m)}{m.text&&<p><WorldChatText text={m.text}/></p>}<time dateTime={new Date(m.at).toISOString()}>{new Date(m.at).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</time></div><div className="inbox-message-actions"><button type="button" onClick={()=>reply(m)} aria-label={`Trả lời ${nameFor(m)}`}><Reply size={12}/>Trả lời</button>{admin&&<button type="button" disabled={busy.has(m.id)} onClick={()=>void update(m,'pin',{pinned:!m.pinned})} aria-label={m.pinned?'Bỏ ghim tin nhắn':'Ghim tin nhắn'}><Pin size={12}/>{m.pinned?'Bỏ ghim':'Ghim'}</button>}{!admin&&!!m.pinned&&<span><Pin size={11}/>Đã ghim</span>}{admin&&<button type="button" disabled={busy.has(m.id)} onClick={()=>void update(m,'delete')} aria-label="Xóa tin nhắn"><Trash2 size={12}/></button>}</div><MessageReactions name={nameFor(m)} reactions={m.reactions} myReaction={m.myReaction} disabled={busy.has(m.id)} onSelect={emoji=>update(m,'reaction',{emoji})}/></article>)}<div ref={end}/></div>
   <div className="inbox-compose" onPaste={pasteImage} onKeyDown={event=>{if(event.key==='Escape'&&emojiOpen){event.preventDefault();setEmojiOpen(false);emojiButton.current?.focus()}}}>
    {replyTo&&<div className="inbox-reply-compose"><Reply size={15}/><div><strong>Đang trả lời {nameFor(replyTo)}</strong><span>{replyTo.text}</span></div><button type="button" onClick={()=>setReplyTo(null)} aria-label="Hủy trả lời"><X size={16}/></button></div>}
    {attachment&&<div className="inbox-attachment-preview"><img src={attachment} alt="Ảnh sắp gửi"/><span>Ảnh sắp gửi</span><button type="button" disabled={sending} onClick={()=>setAttachment(null)} aria-label="Bỏ ảnh đính kèm"><X size={16}/></button></div>}
    {preparing&&<p className="inbox-image-status" role="status">Đang chuẩn bị ảnh…</p>}
    {emojiOpen&&<div ref={emojiArea} className="inbox-emoji-picker" role="group" aria-label="Biểu cảm">{chatEmojis.map(([emoji,label])=><button type="button" key={emoji} aria-label={label} onClick={()=>insertEmoji(emoji)}>{emoji}</button>)}</div>}
    <form onSubmit={send}><div className="inbox-compose-tools">{admin&&<><input ref={fileInput} hidden type="file" accept="image/png,image/jpeg,image/webp" aria-label="Chọn ảnh để gửi" onChange={event=>{const file=event.target.files?.[0];event.target.value='';void chooseImage(file)}}/><button type="button" disabled={preparing||sending} aria-label="Đính kèm ảnh" onClick={()=>fileInput.current?.click()}><ImagePlus size={19}/></button></>}<button ref={emojiButton} type="button" aria-label="Chọn biểu cảm" aria-expanded={emojiOpen} onClick={()=>setEmojiOpen(value=>!value)}><Smile size={19}/></button></div><textarea ref={input} aria-label="Nội dung tin nhắn" placeholder="Viết tin nhắn…" maxLength={2000} rows={1} value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.nativeEvent.isComposing){event.preventDefault();event.currentTarget.form?.requestSubmit()}}}/><button type="submit" disabled={sending||preparing||(!draft.trim()&&!attachment)||loading} aria-label="Gửi tin nhắn"><Send size={18}/></button></form>
   </div>
  </>}{error&&<p className="inbox-error" role="alert">{error}</p>}
 </section>
}
export default function Inbox(props:InboxProps){const {user}=useAuth();return user?<ConnectedInbox key={user.id+user.role} {...props}/>:null}
