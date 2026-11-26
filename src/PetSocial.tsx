import PetDuel from './PetDuel'
import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowLeft,Check,MessageCircle,Send,ShieldBan,UserCheck,UserPlus,Users,X,Swords,Coffee} from 'lucide-react'
import UserAvatar from './UserAvatar'
import CompanionArt from './CompanionArt'
import {createShopRequestId} from './shopRequestId'
import './PetSocial.css'
export type PetSocialTarget={id:string;name:string;pet:{species:string;name:string}}
type Contact={id:string;name:string;image:string|null;friendStatus:'none'|'incoming'|'outgoing'|'friends';blockedByMe:boolean;canMessage:boolean;following?:boolean;followsMe?:boolean;preview?:string|null;at?:number|null;unread?:number;lastMessageId?:number|null}
type Message={id:number;text:string;at:number;mine:boolean;requestId?:string}
type List={contacts:Contact[];unread:number;incomingRequests:number;duelInvites?:number;hasMore:boolean;nextOffset:number}
type Thread={contact:Contact;messages:Message[];hasMore:boolean}
type Pending={requestId:string;text:string}
const pendingKey=(userId:string,peerId:string)=>`dua-pet-message:${userId}:${peerId}`
function loadPending(key:string):Pending|null{try{const p=JSON.parse(sessionStorage.getItem(key)??'null');return p&&typeof p.text==='string'&&p.text.length<=2000&&typeof p.requestId==='string'&&/^[A-Za-z0-9_-]{16,80}$/.test(p.requestId)?p:null}catch{return null}}
function savePending(key:string,value:Pending|null){try{if(value)sessionStorage.setItem(key,JSON.stringify(value));else sessionStorage.removeItem(key)}catch{ /* Server-side request IDs still protect retries in this window. */ }}
export default function PetSocial({userId,target,version,onClose,onUnreadChange,onTreat,embedded=false,showFollows=false,initialTab='messages'}:{embedded?:boolean;showFollows?:boolean;initialTab?:'friends'|'messages';onTreat?:(target:PetSocialTarget)=>void;userId:string;target:PetSocialTarget|null;version:number;onClose:()=>void;onUnreadChange:(count:number)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),controller=useRef(new AbortController()),end=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null)
 const [mode,setMode]=useState<'profile'|'chat'|'directory'|'duel'>(target?'profile':'directory'),[tab,setTab]=useState<'messages'|'friends'|'requests'|'followers'|'following'>(initialTab)
 const [selected,setSelected]=useState<Contact|null>(null),[list,setList]=useState<List|null>(null),[messages,setMessages]=useState<Message[]>([]),[hasMore,setHasMore]=useState(false),[draft,setDraft]=useState(''),[pending,setPending]=useState<Pending|null>(null)
 const [error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(false)
 const closeScene=useRef(onClose);closeScene.current=onClose
 const loadedPages=useRef(1)
 const seenVersion=useRef(version)
 const current=useRef({selected,mode});current.current={selected,mode}
 const threadItems=useRef<Message[]>([]),receivedCursor=useRef(0),initializing=useRef(false),generation=useRef(0),lastRead=useRef(0),sending=useRef(false),refreshing=useRef(false),pendingMessage=useRef<Pending|null>(null)
 const api=useCallback(async<T,>(path:string,body?:unknown):Promise<T>=>{
  const response=await fetch('/api/pet-social'+path,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',signal:controller.current.signal,...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})})
  const data=await response.json();if(!response.ok)throw Object.assign(Error(data.error||'Chưa kết nối được. Bạn thử lại nhé.'),{status:response.status});return data as T
 },[])
 const showError=useCallback((e:unknown)=>{if(e instanceof Error&&e.name!=='AbortError')setError(e instanceof TypeError?'Kết nối bị gián đoạn. Bạn thử lại nhé.':e.message)},[])
 const loadList=useCallback(async()=>{const pages=await Promise.all(Array.from({length:loadedPages.current},(_,i)=>api<List>(i?`?offset=${i*100}`:''))),value={...pages[0],contacts:[...new Map(pages.flatMap(p=>p.contacts).map(c=>[c.id,c])).values()],hasMore:pages.at(-1)!.hasMore,nextOffset:pages.at(-1)!.nextOffset};setList(value);onUnreadChange(value.unread+value.incomingRequests+(value.duelInvites??0));return value},[api,onUnreadChange])
 const receive=useCallback((id:string,items:Message[],reset=false)=>{
  if(current.current.selected?.id!==id)return
  const merged=new Map((reset?[]:threadItems.current).map(m=>[m.id,m]));for(const m of items)merged.set(m.id,m)
  threadItems.current=[...merged.values()].sort((a,b)=>a.id-b.id);setMessages(threadItems.current)
  const outbox=pendingMessage.current
  if(outbox&&items.some(m=>m.mine&&m.requestId===outbox.requestId)){
   pendingMessage.current=null;setPending(null);setDraft('');savePending(pendingKey(userId,id),null);setError('');setNotice('Đã gửi tin nhắn.')
  }
 },[userId])
 const refresh=useCallback(async()=>{
  if(document.hidden||refreshing.current)return
  refreshing.current=true
  try{
   const value=await loadList(),state=current.current,contact=value.contacts.find(c=>c.id===state.selected?.id)
   if(contact){if(contact.friendStatus!==state.selected?.friendStatus)setNotice(contact.friendStatus==='friends'?'Hai bạn đã kết bạn rồi!':'');setSelected(contact)}
   if(state.mode==='chat'&&state.selected&&!initializing.current){
    const id=state.selected.id,after=receivedCursor.current
    let result=await api<Thread>(`/${id}/messages${after?`?after=${after}`:''}`),reset=false
    if(after&&result.hasMore){result=await api<Thread>(`/${id}/messages`);reset=true}
    if(current.current.selected?.id===id&&current.current.mode==='chat'){setSelected(result.contact);receivedCursor.current=Math.max(receivedCursor.current,result.messages.at(-1)?.id??0);if(reset)setHasMore(result.hasMore);receive(id,result.messages,reset)}
   }
  }catch(e){showError(e)}finally{refreshing.current=false}
 },[api,loadList,receive,showError])
 useEffect(()=>{
  controller.current=new AbortController()
  const node=dialog.current,previous=document.activeElement as HTMLElement|null
  void loadList().catch(showError)
  if(target){setLoading(true);void api<{contact:Contact}>('/meet',{playerId:target.id}).then(r=>setSelected(r.contact)).catch(showError).finally(()=>setLoading(false))}
  const poll=setInterval(()=>void refresh(),embedded?5000:30000),visible=()=>{if(!document.hidden)void refresh()}
  document.addEventListener('visibilitychange',visible)
  return()=>{controller.current.abort();generation.current++;clearInterval(poll);document.removeEventListener('visibilitychange',visible);node?.close();if(previous?.isConnected)previous.focus({preventScroll:true})}
 },[api,loadList,refresh,showError,target?.id,embedded])
 // Profile actions live in the scene; chat and games retain their own dialogs.
 useEffect(()=>{
  const node=dialog.current;if(!node||embedded)return
  node.close();node.style.visibility='';node.style.left='';node.style.top=''
  if(mode!=='profile'||!target){node.showModal();return}
  node.show();let frame=0,last=''
  const follow=()=>{
   const player=[...document.querySelectorAll<HTMLElement>('[data-player-id]')].find(el=>el.dataset.playerId===target.id)
   if(player){const r=player.getBoundingClientRect();node.style.visibility=r.bottom<70||r.top>innerHeight-100||r.right<0||r.left>innerWidth?'hidden':'visible';const w=Math.min(300,innerWidth-20),h=node.offsetHeight||150
    const below=r.top<h+88,x=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2)),y=below?Math.min(innerHeight-h-100,r.bottom+12):r.top-h-18
    const value=`${x}:${y}:${below}`;if(value!==last){node.style.left=`${x}px`;node.style.top=`${Math.max(64,y)}px`;node.dataset.below=String(below);last=value}
   }
   frame=requestAnimationFrame(follow)
  };follow()
  const outside=(e:PointerEvent)=>{if(!node.contains(e.target as Node)&&!(e.target as Element).closest?.('.pet-social-player-hit'))closeScene.current()}
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();closeScene.current()}}
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
  return()=>{cancelAnimationFrame(frame);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[mode,target?.id,embedded])
 useEffect(()=>{if(seenVersion.current===version)return;seenVersion.current=version;const timer=setTimeout(()=>void refresh(),150);return()=>clearTimeout(timer)},[version,refresh])
 async function openChat(contact:Contact){
  const token=++generation.current;current.current={selected:contact,mode:'chat'};setSelected(contact);setMode('chat');setError('');setNotice('');setLoading(true);initializing.current=true;setMessages([]);threadItems.current=[];receivedCursor.current=0;lastRead.current=0
  const stored=loadPending(pendingKey(userId,contact.id));pendingMessage.current=stored;setPending(stored);setDraft(stored?.text??'')
  try{const result=await api<Thread>(`/${contact.id}/messages`);if(token!==generation.current)return;setSelected(result.contact);setHasMore(result.hasMore);receivedCursor.current=result.messages.at(-1)?.id??0;receive(contact.id,result.messages,true);input.current?.focus()}
  catch(e){if(token===generation.current)showError(e)}finally{if(token===generation.current){setLoading(false);initializing.current=false}}
 }
 useEffect(()=>{
  if(mode!=='chat'||!selected||!messages.length||document.hidden)return
  const latest=receivedCursor.current;if(!latest||latest<=lastRead.current)return
  lastRead.current=latest
  void api(`/${selected.id}/read`,{lastId:latest}).then(()=>loadList()).catch(showError)
 },[messages,mode,selected?.id,api,loadList,showError])
 useEffect(()=>{if(mode==='chat')end.current?.scrollIntoView({block:'nearest'})},[messages.at(-1)?.id,mode])
 async function friend(action:string){
  if(!selected||sending.current)return;sending.current=true;setBusy(true);setError('')
  try{const result=await api<{contact:Contact}>(`/${selected.id}/friend`,{action});setSelected(result.contact);setNotice(action==='request'?'Đã gửi lời mời kết bạn.':action==='accept'?'Hai bạn đã kết bạn rồi!':'Đã cập nhật lời mời.');await loadList()}
  catch(e){showError(e)}finally{sending.current=false;setBusy(false)}
 }
 async function toggleBlock(){
  if(!selected||sending.current)return;sending.current=true;setBusy(true);setError('')
  try{const result=await api<{contact:Contact}>(`/${selected.id}/block`,{blocked:!selected.blockedByMe});setSelected(result.contact);setNotice(result.contact.blockedByMe?'Đã chặn tài khoản.':'Đã bỏ chặn tài khoản.');await loadList()}
  catch(e){showError(e)}finally{sending.current=false;setBusy(false)}
 }
 async function send(){
  const peer=current.current.selected;if(!peer||sending.current||!draft.trim()&&!pendingMessage.current)return
  const outbox=pendingMessage.current??{requestId:createShopRequestId(),text:draft.trim()},id=peer.id
  sending.current=true;pendingMessage.current=outbox;setPending(outbox);setBusy(true);setError('');savePending(pendingKey(userId,id),outbox)
  try{const result=await api<{message:Message}>(`/${id}/messages`,outbox);if(current.current.selected?.id===id)receive(id,[result.message]);await loadList()}
  catch(e){showError(e);if(e instanceof Error&&'status'in e&&Number(e.status)>=400&&Number(e.status)<500){savePending(pendingKey(userId,id),null);if(current.current.selected?.id===id){pendingMessage.current=null;setPending(null)}}}
  finally{sending.current=false;setBusy(false);input.current?.focus()}
 }
 async function older(){
  if(!selected||loading||!messages.length)return;const id=selected.id,token=generation.current;setLoading(true)
  try{const result=await api<Thread>(`/${id}/messages?before=${messages[0].id}`);if(token===generation.current){receive(id,result.messages);setHasMore(result.hasMore)}}catch(e){showError(e)}finally{if(token===generation.current)setLoading(false)}
 }
 function directory(){generation.current++;current.current={selected:null,mode:'directory'};setMode('directory');setSelected(null);setMessages([]);threadItems.current=[];receivedCursor.current=0;initializing.current=false;setError('');setNotice('')}
 async function toggleFollow(){
  if(!selected||sending.current)return
  sending.current=true;setBusy(true);setError('')
  try{
   const {contact}=await api<{contact:Contact}>(`/${selected.id}/follow`,{following:!selected.following})
   setSelected(contact)
   await loadList()
  }catch(error){showError(error)}
  finally{sending.current=false;setBusy(false)}
 }
 const contacts=(list?.contacts??[]).filter(c=>{
  if(tab==='messages')return !!c.lastMessageId||c.blockedByMe
  if(tab==='friends')return c.friendStatus==='friends'
  if(tab==='followers')return !!c.followsMe&&c.canMessage
  if(tab==='following')return !!c.following&&c.canMessage
  return c.friendStatus==='incoming'||c.friendStatus==='outgoing'
 })
 const followAction=selected?.canMessage&&<button className="pet-social-message-action" disabled={busy} type="button" onClick={()=>void toggleFollow()}>{selected.following?'Bỏ theo dõi':'Theo dõi'}</button>
 const friendActions=selected&&<div className="pet-social-friend-actions">{selected.friendStatus==='incoming'?<><button className="pet-social-primary" disabled={busy||!selected.canMessage} onClick={()=>void friend('accept')}><Check size={16}/>Chấp nhận kết bạn</button><button disabled={busy} onClick={()=>void friend('decline')}>Từ chối</button></>:selected.friendStatus==='outgoing'?<><button disabled><UserCheck size={16}/>Đã gửi lời mời</button><button disabled={busy} onClick={()=>void friend('cancel')}>Hủy lời mời</button></>:<button className="pet-social-primary" disabled={busy||!selected.canMessage||selected.friendStatus==='friends'} onClick={()=>void friend('request')}>{selected.friendStatus==='friends'?<UserCheck size={17}/>:<UserPlus size={17}/>} {selected.friendStatus==='friends'?'Đã là bạn bè':'Kết bạn'}</button>}</div>
 return <dialog ref={dialog} open={embedded||undefined} className={`pet-social-dialog ${showFollows?'profile-friends':''} ${embedded?'is-embedded':''} is-${mode} ${mode==='profile'&&target?'is-scene-menu':''}`} aria-labelledby="pet-social-title" onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget&&mode!=='profile')onClose()}}>
  <header className="pet-social-heading"><div><h2 id="pet-social-title" className={mode==='directory'||mode==='duel'?undefined:'pet-social-title-hidden'}>{mode==='directory'?'Bạn bè & tin nhắn':mode==='duel'?'Đấu vui':selected?.name??target?.name??'Tin nhắn riêng'}</h2></div>{!showFollows&&<button aria-label="Đóng bạn bè và hộp thư" onClick={onClose}><X size={19}/></button>}</header>
  {error&&<div className="pet-social-error" role="alert">{error}<button onClick={()=>{setError('');void refresh()}}>Thử lại</button></div>}
  {notice&&<p className="pet-social-notice" role="status">{notice}</p>}
  {mode==='profile'?<section className="pet-social-profile"><div className="pet-social-identity">{target?<div className="pet-social-pet"><CompanionArt species={target.pet.species}/></div>:selected&&<UserAvatar image={selected.image} name={selected.name}/>}<div><h3>{selected?.name??target?.name}</h3><p>{target?.pet.name??'Bạn ở Tiệm Trà Dứa'}</p></div></div>{loading?<p role="status">Đang mở thẻ bạn…</p>:selected&&<>{selected.blockedByMe?<button className="pet-social-message-action" disabled={busy} onClick={()=>void toggleBlock()}>Bỏ chặn tài khoản</button>:friendActions}{followAction}<button className="pet-social-message-action" disabled={busy||!selected.canMessage} onClick={()=>void openChat(selected)}><MessageCircle size={17}/>Nhắn tin</button>{target&&onTreat&&<button className="pet-social-duel-action" disabled={busy||!selected.canMessage} onClick={()=>onTreat(target)}><Coffee size={15}/>Mời nước</button>}<button className="pet-social-duel-action" disabled={busy||!selected.canMessage} onClick={()=>{generation.current++;setMode('duel');setError('');setNotice('')}}><Swords size={15}/>Thách đấu{list?.duelInvites?` · ${list.duelInvites}`:''}</button></>}</section>:mode==='duel'?<PetDuel target={selected} version={version} onBack={directory}/>:mode==='directory'?<>
   <nav className="pet-social-tabs" aria-label="Danh mục bạn bè">{(showFollows?([{id:'friends',label:'Bạn bè'},{id:'followers',label:'Người theo dõi'},{id:'following',label:'Đang theo dõi'},{id:'requests',label:'Lời mời'}] as const):([{id:'messages',label:'Hộp thư'},{id:'friends',label:'Bạn bè'},{id:'requests',label:'Lời mời'}] as const)).map(t=><button key={t.id} aria-pressed={tab===t.id} onClick={()=>setTab(t.id)}>{t.label}{t.id==='requests'&&!!list?.incomingRequests&&<b>{list.incomingRequests}</b>}</button>)}{!showFollows&&<button className="pet-social-games-tab" onClick={()=>{setSelected(null);setMode('duel');setError('');setNotice('')}}><Swords size={13}/>Đấu vui{list?.duelInvites?<b>{list.duelInvites}</b>:null}</button>}</nav>
   <div className="pet-social-contacts">{!list?<p role="status">Đang mở hộp thư…</p>:!contacts.length?<div className="pet-social-empty"><Users size={34}/><h3>{tab==='messages'?'Một lời chào, một người bạn mới':tab==='friends'?'Kết thêm một người bạn nhé':tab==='followers'?'Chưa có người theo dõi':tab==='following'?'Bạn chưa theo dõi ai':'Chưa có lời mời mới'}</h3><p>Chạm vào một người bạn trong quán để kết bạn hoặc nhắn tin.</p></div>:contacts.map(c=><button className="pet-social-contact" key={c.id} onClick={()=>void openChat(c)}><UserAvatar image={c.image} name={c.name}/><span><strong>{c.name}</strong><small>{tab==='requests'?(c.friendStatus==='incoming'?'Đã gửi bạn lời mời kết bạn':'Bạn đã gửi lời mời'):c.blockedByMe?'Bạn đã chặn tài khoản này':c.preview??'Gửi một lời chào nhé'}</small></span>{!!c.unread&&<b>{c.unread>99?'99+':c.unread}</b>}</button>)}{list?.hasMore&&<button className="pet-social-text-button" disabled={busy} onClick={()=>{setBusy(true);loadedPages.current++;void loadList().catch(showError).finally(()=>setBusy(false))}}>Xem thêm liên hệ</button>}</div>
  </>:selected&&<>
   <div className="pet-social-thread-heading"><button aria-label="Về danh sách bạn bè" onClick={directory}><ArrowLeft size={18}/></button><UserAvatar image={selected.image} name={selected.name}/><div><strong>{selected.name}</strong><small>{selected.friendStatus==='friends'?'Bạn bè ở Tiệm Trà Dứa':'Tin nhắn riêng'}</small></div><details><summary aria-label="Tùy chọn cuộc trò chuyện">•••</summary><div><button disabled={busy||!selected.canMessage} onClick={()=>{setMode('duel');setError('');setNotice('')}}><Swords size={14}/>Thách đấu</button>{selected.friendStatus==='friends'&&<button disabled={busy} onClick={()=>void friend('remove')}>Hủy kết bạn</button>}<button disabled={busy} onClick={()=>void toggleBlock()}><ShieldBan size={14}/>{selected.blockedByMe?'Bỏ chặn':'Chặn tài khoản'}</button></div></details></div>
   {selected.canMessage&&(selected.friendStatus!=='friends'||showFollows)&&<div className="pet-social-thread-friend">{selected.friendStatus!=='friends'&&friendActions}{showFollows&&followAction}</div>}
   <div className="pet-social-messages" role="log" aria-label={`Tin nhắn riêng với ${selected.name}`} aria-live="polite">{hasMore&&<button className="pet-social-text-button" disabled={loading} onClick={()=>void older()}>Xem tin nhắn trước</button>}{loading&&!messages.length?<p role="status">Đang tải tin nhắn…</p>:!messages.length?<div className="pet-social-empty"><MessageCircle size={30}/><p>Một lời chào nhỏ cũng đủ để bắt đầu.</p></div>:messages.map(m=><article key={m.id} className={m.mine?'is-mine':''}><p>{m.text}</p><time dateTime={new Date(m.at).toISOString()}>{new Date(m.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}{m.mine?' · Bạn':''}</time></article>)}<div ref={end}/></div>
   {pending&&<p className="pet-social-pending">{busy?'Đang gửi tin nhắn…':'Tin nhắn chưa được xác nhận. Bấm Gửi lại để kiểm tra; tin đã gửi sẽ không bị gửi trùng.'}</p>}
   <form className="pet-social-compose" onSubmit={e=>{e.preventDefault();void send()}}><input ref={input} aria-label={`Nhắn riêng cho ${selected.name}`} placeholder={selected.canMessage?'Gửi bạn một lời nhắn…':'Không thể gửi tin nhắn'} maxLength={1000} value={draft} disabled={!selected.canMessage||busy||!!pending} onChange={e=>setDraft(e.target.value)}/><button className="pet-social-primary" aria-label={pending?'Gửi lại tin nhắn riêng':'Gửi tin nhắn riêng'} disabled={busy||!selected.canMessage||!draft.trim()&&!pending} type="submit"><Send size={18}/><span>{pending?'Gửi lại':'Gửi'}</span></button></form>
  </>}
 </dialog>
}
