import type {CompanionOutfit} from '../shared/data-outfits.mjs'
import GameAreaHeader,{GameResource} from './GameAreaHeader'
import {CafeTeacherAnswerBubble,CafeTeacherDialog,CafeTeacherNpc,CafeTeacherReward,CafeTeacherRound,teacherWalletChanged,type TeacherSnapshot,type TeacherView} from './CafeTeacher'
import CafeTravelDock from './CafeTravelDock'
import RpsQuick from './RpsQuick'
import CafeTreats from './CafeTreats'
import {reportGardenSpend} from './duaSpending'
import PetSocial,{type PetSocialTarget} from './PetSocial'
import {createShopRequestId} from './shopRequestId'
import {memo,useCallback,useEffect,useRef,useState} from 'react'
import type {CSSProperties,PointerEvent} from 'react'
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Coffee,LocateFixed,LogOut,MessageCircle,Send,Users,VolumeX,WifiOff,X,MoreHorizontal,Map,HelpCircle,Keyboard,PictureInPicture2,TreePine} from 'lucide-react'
import CompanionArt from './CompanionArt'
import {useAuth} from './authState'
import type useLearningRoute from './useLearningRoute'
import './PetRoom.css'
import CafeScenery,{CafeChristmasTree,CAFE_GALLERY_POSITION} from './CafeScenery'
import CafeGuests from './CafeGuests'
import CafeHost,{CAFE_HOST_POSITION} from './CafeHost'
import CafeDrinkMenu from './CafeDrinkMenu'
import {readCafeOrder,saveCafeOrder,type PendingCafeOrder} from './cafeOrderRequest'
import useCafeVoice from './useCafeVoice'
import CafeVoiceControls from './CafeVoiceControls'
import {CafeChairArt,CafeTableArt} from './CafeFurniture'
import useCafeCamera from './useCafeCamera'
import './CafeInterface.css'
import {CAFE_TABLES,CAFE_SEATS,CAFE_LOBBY_CAPACITY,CAFE_SEATED_CAPACITY,CAFE_DRINKS,CAFE_TREE_POSITION,cafeWalkIsClear,cafeWalkPoint,cafeWalkWaypoint} from '../shared/pet-cafe.mjs'
type RoomFigure={species:string;name:string;outfit?:CompanionOutfit}
type Player={id:string;name:string;pet:RoomFigure;character?:RoomFigure;follower?:RoomFigure|null;x:number;y:number;facing:number;tableId?:string|null;seat?:number|null;drinkId?:string|null;drinkExpiresAt?:number|null;chatUntil?:number;voiceActive?:boolean}
type Message={id:string;playerId:string;name:string;text:string;at:number;tableId?:string|null}
export type Snapshot={treatRevision?:number;selfId:string;socialRevision?:number;players:Player[];messages:Message[];coins:number;activeOrderId:string|null;teacher?:TeacherSnapshot;garden?:unknown;order?:{id:string};alreadyPurchased?:boolean}
const RoomCompanionArt=memo(CompanionArt)
const RoomChristmasTree=memo(CafeChristmasTree)
const keys:Record<string,[number,number]>={ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1],ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0]}
async function roomPost(path:string,body:unknown){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000)
 try{const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal}),data=await r.json();if(!r.ok)throw Object.assign(Error(data.error??'Chưa thực hiện được.'),{status:r.status});return data}
 catch(error){if(controller.signal.aborted||error instanceof TypeError)throw Object.assign(Error('Kết nối bị chậm. Đang nối lại sân, bạn thử thao tác lại nhé.'),{retryRoom:true});throw error}
 finally{clearTimeout(timer)}
}
export default function PetRoom({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {user,loading,requestLogin}=useAuth(),[players,setPlayers]=useState<Player[]>([]),[messages,setMessages]=useState<Message[]>([]),[selfId,setSelfId]=useState(''),[status,setStatus]=useState<'loading'|'online'|'reconnecting'|'blocked'>('loading'),[error,setError]=useState(''),[text,setText]=useState(''),[sending,setSending]=useState(false),[clock,setClock]=useState(()=>Date.now()),[chatOpen,setChatOpen]=useState(false),[bubbles,setBubbles]=useState(true),[moving,setMoving]=useState<Record<string,number>>({}),[connectionAttempt,setConnectionAttempt]=useState(0),[speech,setSpeech]=useState<Record<string,{id:string;text:string;until:number;at:number}>>({})
 const [shopOpen,setShopOpen]=useState(false)
 const [socialTab,setSocialTab]=useState<'friends'|'messages'>('messages')
 const [socialOpen,setSocialOpen]=useState(false),[socialTarget,setSocialTarget]=useState<PetSocialTarget|null>(null),[socialVersion,setSocialVersion]=useState(0),[socialUnread,setSocialUnread]=useState(0)
 const [teacherOpen,setTeacherOpen]=useState(false),[teacher,setTeacher]=useState<TeacherView|null>(null)
 const teacherWalletVersion=useRef(-1)
 const applyTeacherWallet=useCallback((wallet:NonNullable<TeacherSnapshot['wallet']>)=>{
  if(wallet.version<=teacherWalletVersion.current)return
  teacherWalletVersion.current=wallet.version
  setCoins(wallet.coins);teacherWalletChanged(wallet)
 },[])
 const applyTeacher=useCallback((value:TeacherSnapshot|undefined)=>{
  if(!value)return
  if(value.wallet)applyTeacherWallet(value.wallet)
  const offset=value.serverNow-Date.now()
  setTeacher(previous=>{
   if(previous&&(previous.serverNow>value.serverNow||(previous.round?.id??0)>(value.round?.id??0)))return previous
   if(previous?.round&&previous.round.id===value.round?.id){
    if(previous.round.result&&!value.round.result)return previous
    if(previous.round.choice!==null&&value.round.choice===null)return previous
   }
   const choiceAt=value.round?.choice!=null
    ? (previous?.round?.id===value.round.id?previous?.choiceAt:undefined)??value.serverNow
    : undefined
   return {...value,offset,choiceAt}
  })
 },[applyTeacherWallet])
 const [mapOpen,setMapOpen]=useState(false),[controlsOpen,setControlsOpen]=useState(false)
 const toolsMenu=useRef<HTMLDetailsElement>(null)
 const closeTools=()=>toolsMenu.current?.removeAttribute('open')
 useEffect(()=>{const outside=(e:globalThis.PointerEvent)=>{if(!toolsMenu.current?.contains(e.target as Node))closeTools()},escape=(e:KeyboardEvent)=>{if(e.key==='Escape'&&toolsMenu.current?.open){closeTools();toolsMenu.current.querySelector('summary')?.focus()}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}},[])
 const [treatTarget,setTreatTarget]=useState<PetSocialTarget|null>(null),[treatVersion,setTreatVersion]=useState(0)
 const [coins,setCoins]=useState<number|null>(null),[pendingOrder,setPendingOrder]=useState<PendingCafeOrder|null>(null)
 const orderOwner=useRef(user?.id);orderOwner.current=user?.id
 const [drinkMenuOpen,setDrinkMenuOpen]=useState(false),[preferredSeat,setPreferredSeat]=useState<{tableId:string;seat:number}|null>(null)
 const [seating,setSeating]=useState(false),[helpOpen,setHelpOpen]=useState(false)
 const mapTouch=useRef<{x:number;y:number}|null>(null),nudgeAfterStanding=useRef<[number,number]|null>(null)
 const voiceStop=useRef<()=>void>(()=>{}),leaveExplicit=useRef<()=>void>(()=>{})
 const channel=useRef<string|null>(null),seated=useRef(false),changingSeat=useRef(false),walkingOut=useRef(false),channelVersion=useRef(0)
 const seenMessages=useRef(new Set<string>()),historyReady=useRef(false)
 const receiveMessages=useCallback((items:Message[],live=false)=>{
  const additions:Record<string,{id:string;text:string;until:number;at:number}>={}
  for(const message of items){
   if(!seenMessages.current.has(message.id)&&(live||historyReady.current))additions[message.playerId]={id:message.id,text:message.text,until:Date.now()+9000,at:message.at}
   seenMessages.current.add(message.id)
  }
  historyReady.current=true
  if(Object.keys(additions).length)setSpeech(previous=>({...previous,...additions}))
 },[])
 const roomShell=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const viewport=window.visualViewport,update=()=>roomShell.current?.style.setProperty('--room-view-height',`${viewport?.height??window.innerHeight}px`)
  update();viewport?.addEventListener('resize',update);window.addEventListener('resize',update)
  return()=>{viewport?.removeEventListener('resize',update);window.removeEventListener('resize',update)}
 },[])
 useEffect(()=>{setSocialOpen(false);setSocialTarget(null);setSocialUnread(0);setTreatTarget(null)},[user?.id])
 const userId=user?.id
 useEffect(()=>{
  teacherWalletVersion.current=-1;setTeacher(null);setTeacherOpen(false)
 },[userId])
 useEffect(()=>{
  if(!userId||socialOpen)return
  const stop=new AbortController(),timer=setTimeout(()=>{void fetch('/api/pet-social/status',{signal:stop.signal,cache:'no-store'}).then(async r=>{if(!r.ok)return;const value=await r.json();if(!stop.signal.aborted)setSocialUnread(value.unread+value.incomingRequests+(value.duelInvites??0))}).catch(()=>{})},200)
  return()=>{clearTimeout(timer);stop.abort()}
 },[userId,socialOpen,socialVersion])
 useEffect(()=>{setPendingOrder(userId?readCafeOrder(userId):null)},[userId])
 useEffect(()=>{if(pendingOrder&&status==='online'){setPreferredSeat({tableId:pendingOrder.tableId,seat:pendingOrder.seat});setDrinkMenuOpen(true)}},[pendingOrder,status])
 const selfElement=useRef<HTMLDivElement|null>(null),localWalking=useRef(false),confirmed=useRef({x:50,y:65})
 const target=useRef<{x:number;y:number}|null>(null),held=useRef(new Set<string>()),position=useRef({x:50,y:65}),pending=useRef(false),board=useRef<HTMLDivElement>(null),chatInput=useRef<HTMLInputElement>(null),chatLog=useRef<HTMLDivElement>(null),speechId=useRef('')
 const {viewport:mapViewport,miniView,cameraFollowing,focusCamera,pauseCamera,lookAt}=useCafeCamera({board,position,enabled:status==='online'})
 const applySeatSnapshot=useCallback((value:Snapshot)=>{
  const self=value.players.find(p=>p.id===value.selfId)
  channel.current=self?.tableId??null;seated.current=!!self?.tableId
  setSpeech({});seenMessages.current.clear();historyReady.current=false
  setCoins(value.coins);setPlayers(value.players);setMessages(value.messages);receiveMessages(value.messages);setText('');setError('')
  if(self){position.current={x:self.x,y:self.y};confirmed.current={x:self.x,y:self.y}}
 },[receiveMessages])
 useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(timer)},[])
 useEffect(()=>{
  if(!userId)return
  const pressed=held.current,controller=new AbortController(),visitId=createShopRequestId()
  let source:EventSource|null=null,disposed=false,fallback=false,pollBusy=false,watchdog:ReturnType<typeof setTimeout>|undefined,pollTimer:ReturnType<typeof setInterval>|undefined
  let observedSocialRevision:number|undefined,observedTreatRevision:number|undefined
  const socialHint=(revision:number|undefined,live=false)=>{if(revision===undefined){if(live)setSocialVersion(n=>n+1);return}if(observedSocialRevision===undefined){observedSocialRevision=revision;if(live)setSocialVersion(n=>n+1)}else if(revision!==observedSocialRevision){observedSocialRevision=revision;setSocialVersion(n=>n+1)}}
  setStatus('loading');setError('')
  const read=async(path:string,body?:unknown)=>{
   const abort=new AbortController(),stop=()=>abort.abort(),timer=setTimeout(stop,8000)
   controller.signal.addEventListener('abort',stop,{once:true})
   try{const response=await fetch(path,{cache:'no-store',signal:abort.signal,...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}),data=await response.json().catch(()=>{throw Error('Không đọc được dữ liệu sân. Bạn thử lại nhé.')});if(!response.ok)throw Object.assign(Error(data.error??'Chưa vào được sân.'),{code:data.code});return data}
   catch(error){if(abort.signal.aborted&&!disposed)throw Error('Kết nối vào sân mất quá nhiều thời gian. Bạn thử lại nhé.');throw error}
   finally{clearTimeout(timer);controller.signal.removeEventListener('abort',stop)}
  }
  const apply=(value:Snapshot)=>{
   if(disposed)return
   socialHint(value.socialRevision);applyTeacher(value.teacher)
   if(value.treatRevision!==undefined){if(observedTreatRevision!==undefined&&observedTreatRevision!==value.treatRevision)setTreatVersion(n=>n+1);observedTreatRevision=value.treatRevision}
   const nextChannel=value.players.find(p=>p.id===value.selfId)?.tableId??null
   if(channel.current!==nextChannel){channel.current=nextChannel;setSpeech({});seenMessages.current.clear();historyReady.current=false;if(!walkingOut.current){held.current.clear();target.current=null}setText('')}
   seated.current=!!nextChannel
   setSelfId(value.selfId);speechId.current=value.selfId;setPlayers(value.players);setMessages(value.messages);receiveMessages(value.messages)
   const self=value.players.find(p=>p.id===value.selfId);if(self&&!pending.current&&!localWalking.current&&!held.current.size&&!target.current){position.current={x:self.x,y:self.y};confirmed.current={x:self.x,y:self.y}}
   setCoins(value.coins);setStatus('online');setError('')
  }
  const startFallback=()=>{
   if(disposed||fallback)return
   fallback=true;clearTimeout(watchdog);source?.close();setStatus('reconnecting')
   const poll=async()=>{
    if(disposed||pollBusy)return
    pollBusy=true;const version=channelVersion.current
    try{const value=await read('/api/pet-room/join',{visitId});if(version===channelVersion.current&&!changingSeat.current)apply(value)}
    catch(error){if(!disposed){setError(error instanceof Error?error.message:'Không thể kết nối sân.');setStatus('blocked');clearInterval(pollTimer)}}
    finally{pollBusy=false}
   }
   void poll();pollTimer=setInterval(()=>void poll(),1800)
  }
  const start=async()=>{
   try{
    const data=await read('/api/pet-room').catch(async(error:Error&{code?:string})=>{
     if(error.code!=='NEEDS_PET'||disposed)throw error
     await read('/api/shop/starter-pet',{feature:'cafe'})
     if(disposed)return
     window.dispatchEvent(new Event('datalab-shop-changed'))
     return read('/api/pet-room')
    })
    if(disposed)return
    setSelfId(data.selfId);speechId.current=data.selfId;setCoins(data.coins)
    // HTTP/IP previews lack HTTP/2 multiplexing; finite requests avoid SSE socket starvation.
    if(!window.isSecureContext){startFallback();return}
    watchdog=setTimeout(startFallback,4500)
    source=new EventSource(`/api/pet-room/stream?visitId=${encodeURIComponent(visitId)}`)
    source.addEventListener('snapshot',event=>{if(fallback||disposed)return;clearTimeout(watchdog);apply(JSON.parse((event as MessageEvent).data))})
    source.addEventListener('channel',event=>{if(!disposed)apply(JSON.parse((event as MessageEvent).data))})
    source.addEventListener('presence',event=>{if(disposed)return;const value=JSON.parse((event as MessageEvent).data);setPlayers(value.players);const self=value.players.find((p:Player)=>p.id===speechId.current);seated.current=!!self?.tableId;if(self&&!pending.current&&!localWalking.current&&!held.current.size&&!target.current){position.current={x:self.x,y:self.y};confirmed.current={x:self.x,y:self.y}}})
    source.addEventListener('move',event=>{if(disposed)return;const value=JSON.parse((event as MessageEvent).data);if(value.id===speechId.current)return;setPlayers(previous=>previous.map(p=>p.id===value.id?{...p,...value}:p));setMoving(previous=>({...previous,[value.id]:Date.now()}))})
    source.addEventListener('activity',event=>{if(disposed)return;const value=JSON.parse((event as MessageEvent).data);setPlayers(previous=>previous.map(p=>p.id===value.playerId?{...p,chatUntil:value.until}:p))})
    source.addEventListener('teacher',event=>{if(!disposed)applyTeacher(JSON.parse((event as MessageEvent).data))})
    source.addEventListener('treats',()=>{if(!disposed)setTreatVersion(n=>n+1)})
    source.addEventListener('social',event=>{if(!disposed)socialHint(JSON.parse((event as MessageEvent).data).revision,true)})
    source.addEventListener('chat',event=>{if(disposed)return;const value=JSON.parse((event as MessageEvent).data) as Message;if((value.tableId??null)!==channel.current)return;receiveMessages([value],true);setMessages(previous=>previous.some(m=>m.id===value.id)?previous:[...previous,value].slice(-100))})
    source.onerror=startFallback
   }catch(error){if(!disposed){setError(error instanceof Error?error.message:'Chưa vào được sân chơi.');setStatus('blocked')}}
  }
  const leave=(exit=false)=>{
   voiceStop.current();source?.close()
   {const body=JSON.stringify({visitId,exit});if(navigator.sendBeacon)navigator.sendBeacon('/api/pet-room/leave',new Blob([body],{type:'application/json'}));else void fetch('/api/pet-room/leave',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{})}
  }
  leaveExplicit.current=()=>leave(true)
  const onNavigate=(event:MouseEvent)=>{if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const anchor=(event.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;const url=new URL(anchor.href,location.href);if(url.origin!==location.origin||url.pathname!=='/tiem-tra-dua')leave(true)}
  document.addEventListener('click',onNavigate)
  const onOnline=()=>{if(!disposed)setConnectionAttempt(value=>value+1)}
  window.addEventListener('online',onOnline)
  const onHide=()=>{controller.abort();leave()},onShow=(event:PageTransitionEvent)=>{if(event.persisted)setConnectionAttempt(value=>value+1)}
  window.addEventListener('pagehide',onHide);window.addEventListener('pageshow',onShow)
  void start()
  return()=>{
   window.removeEventListener('online',onOnline)
   document.removeEventListener('click',onNavigate)
   window.removeEventListener('pagehide',onHide);window.removeEventListener('pageshow',onShow)

   disposed=true;clearTimeout(watchdog);clearInterval(pollTimer);controller.abort();source?.close();pressed.clear();target.current=null
   leave()
  }
 },[userId,connectionAttempt,receiveMessages,applyTeacher])
 useEffect(()=>{if(chatOpen&&chatLog.current)chatLog.current.scrollTop=chatLog.current.scrollHeight},[messages,chatOpen])
 useEffect(()=>{
  const down=(event:KeyboardEvent)=>{if(!keys[event.key]||(event.target as HTMLElement).closest('dialog,input,textarea,button,a,[contenteditable]'))return;event.preventDefault();focusCamera();nudgeAfterStanding.current=null;held.current.add(event.key);target.current=null}
  const pressed=held.current
  const up=(event:KeyboardEvent)=>pressed.delete(event.key),blur=()=>{pressed.clear();target.current=null}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur)
  return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);pressed.clear()}
 },[focusCamera])
 useEffect(()=>{
  if(status!=='online')return
  let disposed=false
  const timer=setInterval(()=>{
   if(pending.current||changingSeat.current)return
   let dx=0,dy=0
   for(const key of held.current){const d=keys[key];if(d){dx+=d[0];dy+=d[1]}}
   if(!dx&&!dy&&target.current){dx=target.current.x-position.current.x;dy=target.current.y-position.current.y;if(Math.hypot(dx,dy)<.5){target.current=null;return}}
   const length=Math.hypot(dx,dy);if(!length)return
   // Walking intent also leaves a seat; preserve the held direction / destination.
   if(seated.current){
    voiceStop.current();pending.current=true;changingSeat.current=true;walkingOut.current=true;channelVersion.current++;setSeating(true)
    roomPost('/api/pet-room/seat',{tableId:null}).then(value=>{if(!disposed){
     applySeatSnapshot(value)
     const direction=nudgeAfterStanding.current
     if(direction){target.current=cafeWalkPoint({x:position.current.x+direction[0]*3,y:position.current.y+direction[1]*3});nudgeAfterStanding.current=null}
    }}).catch(e=>{if(!disposed){held.current.clear();target.current=null;setError(e.message)}}).finally(()=>{pending.current=false;changingSeat.current=false;walkingOut.current=false;setSeating(false)})
    return
   }
   // Rendering is independent of the network. Send only the newest destination,
   // with one in-flight request and the same authoritative speed limits.
  },120)
  let frame=0,last=0
  const render=(time:number)=>{
   const dt=last?Math.min(50,time-last)/1000:0;last=time
   let dx=0,dy=0
   for(const key of held.current){const d=keys[key];if(d){dx+=d[0];dy+=d[1]}}
   const from=position.current
   if(!dx&&!dy&&target.current){
    if(Math.hypot(target.current.x-from.x,target.current.y-from.y)<.08)target.current=null
    else {const waypoint=cafeWalkWaypoint(from,target.current);dx=waypoint.x-from.x;dy=waypoint.y-from.y}
   }
   const length=Math.hypot(dx,dy),canWalk=length>0&&!seated.current&&!changingSeat.current&&!document.hidden
   localWalking.current=canWalk
   const el=selfElement.current
   el?.classList.toggle('is-walking',canWalk)
   if(canWalk){
    const step=Math.min(17.5*dt,length),x=Math.max(8,Math.min(92,position.current.x+dx/length*step)),y=Math.max(30,Math.min(86,position.current.y+dy/length*step))
    // Bound prediction during a stalled connection instead of drifting forever.
    const stepPoint=cafeWalkIsClear(from,{x,y})?{x,y}:cafeWalkIsClear(from,{x,y:from.y})?{x,y:from.y}:cafeWalkIsClear(from,{x:from.x,y})?{x:from.x,y}:from
    if(Math.hypot(stepPoint.x-confirmed.current.x,stepPoint.y-confirmed.current.y)<=22){
     position.current=stepPoint
     const {x,y}=stepPoint
     el?.classList.toggle('is-walking',x!==from.x||y!==from.y)
     if(el){el.style.setProperty('--self-x',`${x}cqw`);el.style.setProperty('--self-y',`${y*.7}cqw`);el.style.zIndex=String((Number(el.style.zIndex)>=200?200:0)+Math.round(y));if(dx)el.querySelector<HTMLElement>('.pet-room-avatar')?.style.setProperty('--pet-facing',dx>0?'1':'-1')}
    }
   }
   frame=requestAnimationFrame(render)
  }
  frame=requestAnimationFrame(render)
  const send=setInterval(()=>{
   if(pending.current||changingSeat.current||seated.current||document.hidden)return
   const waypoint=cafeWalkWaypoint(confirmed.current,position.current)
   const dx=waypoint.x-confirmed.current.x,dy=waypoint.y-confirmed.current.y,length=Math.hypot(dx,dy)
   if(length<.01)return
   // Keep a distant destination active while syncing steps that fit even when packets bunch up.
   const maxStep=2.99
   const {x,y}=length<=maxStep?waypoint:{x:confirmed.current.x+dx/length*maxStep,y:confirmed.current.y+dy/length*maxStep}
   pending.current=true
   roomPost('/api/pet-room/move',{x,y}).then(data=>{if(!disposed){confirmed.current={x:data.x,y:data.y};setPlayers(previous=>previous.map(p=>p.id===speechId.current?{...p,x:position.current.x,y:position.current.y,facing:data.facing}:p))}}).catch(e=>{if(!disposed&&e.status!==429){position.current={...confirmed.current};target.current=null;held.current.clear();setError(e.message);if(e.retryRoom)setConnectionAttempt(value=>value+1)}}).finally(()=>{pending.current=false})
  },160)
  return()=>{disposed=true;clearInterval(timer);clearInterval(send);cancelAnimationFrame(frame);localWalking.current=false}
 },[status,applySeatSnapshot])
 function nudge(key:string){if(status!=='online'||(changingSeat.current&&!walkingOut.current))return;focusCamera();const [dx,dy]=keys[key];held.current.clear();nudgeAfterStanding.current=seated.current||walkingOut.current?[dx,dy]:null;target.current=cafeWalkPoint({x:position.current.x+dx*3,y:position.current.y+dy*3})}
 function go(event:PointerEvent<HTMLDivElement>){
  if(status!=='online'||changingSeat.current||(event.target as HTMLElement).closest('button'))return
  focusCamera();nudgeAfterStanding.current=null;const rect=event.currentTarget.getBoundingClientRect();target.current=cafeWalkPoint({x:(event.clientX-rect.left)/rect.width*100,y:(event.clientY-rect.top)/rect.height*100});held.current.clear();board.current?.focus({preventScroll:true})
 }
 async function send(){
  if(sending||seating||changingSeat.current||!text.trim()||status!=='online')return
  setSending(true);setError('');const draft=text
  try{const value=await roomPost('/api/pet-room/chat',{text:draft});if((value.tableId??null)===channel.current){receiveMessages([value],true);setMessages(previous=>previous.some(m=>m.id===value.id)?previous:[...previous,value].slice(-100))}setText(current=>current===draft?'':current)}catch(e){setError(e instanceof Error?e.message:'Chưa gửi được tin.');if(e instanceof Error&&'retryRoom' in e)setConnectionAttempt(value=>value+1)}finally{setSending(false)}
 }
 async function chooseSeat(tableId:string|null,seat?:number,purchase?:PendingCafeOrder){
  if(changingSeat.current||sending||status!=='online')return false
  if(tableId!==channel.current)voiceStop.current()
  changingSeat.current=true;channelVersion.current++;nudgeAfterStanding.current=null;held.current.clear();target.current=null;setSeating(true);setError('')
  try{
   while(pending.current)await new Promise(resolve=>setTimeout(resolve,30))
   const owner=user?.id
   if(purchase&&(!owner||owner!==orderOwner.current))return false
   const value:Snapshot=await roomPost('/api/pet-room/seat',purchase??{tableId,seat})
   if(purchase&&owner!==orderOwner.current)return false
   if(purchase&&owner){saveCafeOrder(owner,null);setPendingOrder(null)}
   if(purchase&&!value.alreadyPurchased)reportGardenSpend(value.garden,coins,`Gọi món · ${CAFE_DRINKS.find(d=>d.id===purchase.drinkId)?.name??'Tiệm Trà Dứa'}`,false,purchase.expectedPrice)
   if(value.garden){window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:value.garden}));window.dispatchEvent(new Event('datalab-shop-changed'))}
   applySeatSnapshot(value);focusCamera(true)
   if(purchase&&value.activeOrderId!==value.order?.id){setError('Đơn này đã thanh toán trước đó, món đã được dọn khi bạn rời quán hoặc hết hạn. Không trừ thêm DUA.');return false}
   if(!tableId)board.current?.focus({preventScroll:true})
   return true
  }catch(error){const failure=error as Error&{status?:number};setError(failure.message||'Chưa chọn được ghế.');if(purchase&&userId&&failure.status&&failure.status<500){saveCafeOrder(userId,null);setPendingOrder(null);void fetch('/api/pet-room',{cache:'no-store'}).then(r=>r.json()).then(value=>{if(typeof value.coins==='number')setCoins(value.coins)}).catch(()=>{})}return false}finally{changingSeat.current=false;setSeating(false)}
 }
 const myself=players.find(p=>p.id===selfId),currentTable=CAFE_TABLES.find(t=>t.id===myself?.tableId)
 const voice=useCafeVoice({tableId:myself?.tableId??null,enabled:status==='online',onError:setError});voiceStop.current=voice.stop
 useEffect(()=>{if(myself?.tableId&&!seating&&!drinkMenuOpen)chatInput.current?.focus({preventScroll:true})},[myself?.tableId,seating,drinkMenuOpen])
 function openDrinkMenu(preferred:{tableId:string;seat:number}|null=null){held.current.clear();target.current=null;setPreferredSeat(preferred);setError('');setDrinkMenuOpen(true);void fetch('/api/pet-room',{cache:'no-store'}).then(r=>r.json()).then(value=>{if(typeof value.coins==='number')setCoins(value.coins)}).catch(()=>{})}
 function requestSeat(tableId:string|null,seat:number){
  if(tableId&&!myself?.drinkId){openDrinkMenu({tableId,seat});return}
  void chooseSeat(tableId,seat)
 }
 async function orderDrink(drinkId:string,tableId:string,seat:number){
  if(!userId)return
  const item=CAFE_DRINKS.find(i=>i.id===drinkId);if(!item)return
  const purchase=pendingOrder??{requestId:createShopRequestId(),drinkId,tableId,seat,expectedPrice:item.price}
  saveCafeOrder(userId,purchase);setPendingOrder(purchase)
  if(await chooseSeat(purchase.tableId,purchase.seat,purchase))setDrinkMenuOpen(false)
 }
 const visibleMessages=messages.filter(m=>(m.tableId??null)===(currentTable?.id??null))
 const occupied=players.filter(p=>p.tableId).length
 return <div ref={roomShell} className="app-shell general-shell pet-room-shell has-travel-dock">
  <GameAreaHeader area="cafe" onStudy={()=>{leaveExplicit.current();route.setSection('library')}}
   resources={user&&coins!==null&&<GameResource kind="coins" value={coins} action="Mở cửa hàng" onClick={()=>setShopOpen(true)}/>}
   status={<p className={`pet-room-connection ${status==='online'?'is-online':''}`}>{status==='online'?<span className="cafe-open-dot"/>:<WifiOff size={10}/>}<span>{status==='online'?`${players.length} bạn đang ghé`:status==='reconnecting'?'Đang nối lại…':'Đang mở quán…'}</span></p>}/>
  <main className="pet-room-main">
   {!!teacher?.round?.reward&&<CafeTeacherReward key={teacher.round.id} amount={teacher.round.reward}/>}
   {error&&status!=='blocked'&&<p className="pet-room-error" role="alert">{error}<button aria-label="Đóng thông báo" onClick={()=>setError('')}>×</button></p>}
   {!user&&!loading?<section className="pet-room-gate"><CompanionArt species="cat"/><h2>Mời bạn ghé Tiệm Trà Dứa</h2><p>Mang bé theo, tìm một chiếc ghế và gặp những người bạn mới.</p><button onClick={()=>requestLogin()}>Đăng nhập để vào quán</button></section>:status==='blocked'?<section className="pet-room-gate"><CompanionArt species={null}/><h2>Chưa vào được quán</h2><p role="alert">{error}</p><button onClick={()=>setConnectionAttempt(value=>value+1)}>Thử lại</button></section>:<div className="pet-room-layout">
    <section className="pet-room-play">

     {helpOpen&&<div className="cafe-help" role="status"><strong>Cứ tự nhiên như ở nhà.</strong><p>Chạm sàn hoặc dùng WASD / phím mũi tên để đi; camera sẽ theo bé. Sơ đồ góc trái giúp bạn tìm bàn. Lăn chuột hoặc vuốt để xem quanh, bấm Về chỗ thú để quay lại. Ghé menu đặt nước hoặc đồ ăn, chọn ghế và xác nhận DUA trước khi ngồi. Khi món còn hạn, chọn ghế trống trên bản đồ để đổi chỗ không mất thêm tiền. Tin nhắn khi ngồi chỉ gửi đến người cùng bàn. Bấm Đứng dậy, chạm sàn hoặc bấm phím hướng để rời bàn. Nút Rời quán đưa bạn về Tiệm Dứa. Sảnh có 50 chỗ, bốn bàn có tổng cộng 24 ghế. Khi sảnh đầy, bạn có thể đổi bàn hoặc rời quán; chờ sảnh có chỗ để đứng dậy.</p><button onClick={()=>setHelpOpen(false)}>Đã hiểu</button></div>}
     <div ref={mapViewport} className="cafe-map-viewport" onWheel={pauseCamera} onTouchMove={pauseCamera}>
      <div ref={board} className={`pet-room-board ${status!=='online'?'is-connecting':''}`} tabIndex={0} role="application" aria-label="Tiệm Trà Dứa. Dùng phím mũi tên, W A S D hoặc chạm sàn để di chuyển. Đặt món ở menu rồi chọn ghế trống để ngồi vào bàn." onPointerDown={event=>{if(event.pointerType==='touch')mapTouch.current={x:event.clientX,y:event.clientY};else go(event)}} onPointerMove={event=>{const touch=mapTouch.current;if(event.pointerType==='touch'&&touch&&Math.hypot(event.clientX-touch.x,event.clientY-touch.y)>8)pauseCamera()}} onPointerUp={event=>{const touch=mapTouch.current;mapTouch.current=null;if(event.pointerType==='touch'&&touch&&Math.hypot(event.clientX-touch.x,event.clientY-touch.y)<8)go(event)}} onPointerCancel={()=>{mapTouch.current=null}}>
       <CafeScenery/>
       <RoomChristmasTree/>
       {status==='online'&&<CafeGuests minute={Math.floor((clock + (teacher?.offset ?? 0)) / 60000)}/>}
       <CafeHost onOrder={()=>openDrinkMenu()}/>
       <CafeTeacherNpc round={teacher} clock={clock} disabled={status!=='online'} onOpen={()=>{held.current.clear();target.current=null;setTeacherOpen(true)}}/>
       {CAFE_TABLES.map(table=>{
        const guests=players.filter(p=>p.tableId===table.id),isHere=currentTable?.id===table.id
        return <div className={`cafe-table-group ${isHere?'is-current':''}`} key={table.id} style={{'--table-color':table.color,'--table-light':table.light} as CSSProperties}>
         <div className="cafe-rug" style={{left:`${table.x}%`,top:`${table.y+1}%`}}/>
         {CAFE_SEATS.map((offset,index)=>{const guest=guests.find(p=>p.seat===index);return <button key={index} className={`cafe-seat ${guest?'is-occupied':''} ${offset.y<0?'faces-down':'faces-up'}`} style={{left:`${table.x+offset.x}%`,top:`${table.y+offset.y}%`}} aria-label={`${guest?.id===selfId?'Đứng dậy khỏi ghế':guest?`Ghế ${index+1} có ${guest.name}`:`Ngồi ghế ${index+1}`} · Bàn ${table.name}`} title={guest?.id===selfId?'Đứng dậy':guest?guest.name:`Ghế ${index+1} · Mời bạn ngồi`} disabled={(!!guest&&guest.id!==selfId)||seating||sending||status!=='online'} onClick={()=>requestSeat(guest?.id===selfId?null:table.id,index)}><CafeChairArt front={offset.y>0}/>{!guest&&<span className="cafe-seat-number">{index+1}</span>}</button>})}
         <div className="cafe-table" style={{left:`${table.x}%`,top:`${table.y}%`}}>
          <CafeTableArt number={table.number} drinks={guests.filter(guest=>guest.drinkId&&typeof guest.seat==='number').map(guest=>({seat:guest.seat!,drinkId:guest.drinkId!,name:guest.name}))}/>
         </div>
         <div className="cafe-table-label" style={{left:`${table.x}%`,top:`${table.y+11}%`}}><strong>Bàn {table.name}</strong><span>{isHere?'BẠN ĐANG NGỒI':`${guests.length} / 6 CHỖ`}</span></div>
        </div>
       })}
       {status!=='online'&&<div className="pet-room-reconnect" role="status">{status==='reconnecting'?'Đang tìm lại kết nối…':'Đang mở cửa quán…'}</div>}
       {[...players].sort((a,b)=>a.y-b.y).map(player=>{
        const sameChannel=(player.tableId??null)===(myself?.tableId??null),latest=sameChannel&&(speech[player.id]?.until??0)>clock?speech[player.id]:null,privateActivity=!!player.tableId&&!sameChannel&&(player.chatUntil??0)>clock,walking=!player.tableId&&(player.id===selfId?localWalking.current:clock-(moving[player.id]??0)<1200)
        const round=player.id===selfId?teacher?.round:null
        const selected=round&&round.choice!==null&&!round.result?round:null
        const chatBubble=bubbles&&latest&&(!selected||latest.at>=(teacher?.choiceAt??0))?latest:null
        const answerBubble=chatBubble?null:selected
        const speechAlignment=player.x<20?'speech-left':player.x>80?'speech-right':''
        const character=player.character??player.pet
        const view=player.tableId&&typeof player.seat==='number'&&player.seat>=3?'back':'front'
        return <div key={player.id} ref={player.id===selfId?selfElement:undefined} className={`pet-room-player ${player.id===selfId?'is-you':''} ${walking?'is-walking':''} ${player.tableId?'is-seated':''} ${player.tableId&&typeof player.seat==='number'&&player.seat>=3?'seat-faces-up':''}`} data-player-id={player.id} role="group" aria-label={`${player.name} · ${character.name}${player.id===selfId?' · Bạn':''}`} style={{'--self-x':`${position.current.x}cqw`,'--self-y':`${position.current.y*.7}cqw`,left:`${player.id===selfId&&!player.tableId?position.current.x:player.x}%`,top:`${player.id===selfId&&!player.tableId?position.current.y:player.y}%`,zIndex:(answerBubble||chatBubble||privateActivity&&bubbles?200:0)+Math.round(player.y)} as CSSProperties}>
         {player.id!==selfId&&<button className="pet-social-player-hit" aria-label={`Tương tác với ${player.name}`} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();held.current.clear();target.current=null;setSocialTarget({id:player.id,name:player.name,pet:player.pet});setSocialOpen(true)}}/>}
         {answerBubble&&<CafeTeacherAnswerBubble round={answerBubble} alignment={speechAlignment}/>}
         {chatBubble&&<span key={chatBubble.id} data-message-id={chatBubble.id} className={`pet-room-speech ${speechAlignment}`}><span className="pet-room-speech-text">{chatBubble.text}</span></span>}
         {privateActivity&&bubbles&&<span className="pet-room-speech is-private" role="img" aria-label="Đang trò chuyện trong bàn" title="Đang trò chuyện trong bàn"><i/><i/><i/></span>}
         <div className="pet-room-avatar" style={{'--pet-facing':player.facing} as CSSProperties}><RoomCompanionArt species={character.species} outfit={character.outfit} view={view}/>{player.follower&&<span className="cafe-player-follower" role="img" aria-label={player.follower.name} style={{'--cafe-pet-roam-delay':`-${player.id.charCodeAt(0)%7}s`} as CSSProperties}><span className="cafe-player-follower-roam"><RoomCompanionArt species={player.follower.species} outfit={player.follower.outfit} view={view}/></span></span>}</div><span className="pet-room-name"><span>{player.name}</span>{player.id===selfId&&<b aria-hidden="true">· bạn</b>}</span>
        </div>
       })}
      </div>
     </div>
     <div className="cafe-camera-tools" hidden={!mapOpen}>
      <div className="cafe-minimap" aria-label="Sơ đồ quán café">
       <span className="cafe-minimap-bar"/>
       {CAFE_TABLES.map(table=><button key={table.id} style={{left:`${table.x}%`,top:`${table.y}%`,'--table-color':table.color} as CSSProperties} aria-label={`Xem bàn ${table.name}`} title={`Xem bàn ${table.name}`} onClick={()=>lookAt(table.x,table.y)}>{table.number}</button>)}
       <button className="cafe-minimap-host" aria-label="Gặp chủ quán Dứa" title="Gặp chủ quán Dứa" style={{left:`${CAFE_HOST_POSITION.x}%`,top:`${CAFE_HOST_POSITION.y}%`}} onClick={()=>lookAt(CAFE_HOST_POSITION.x,CAFE_HOST_POSITION.y)}><Coffee size={11}/></button>
       <span ref={miniView} className="cafe-minimap-view"/>
       {myself&&<span className="cafe-minimap-self" style={{left:`${myself.x}%`,top:`${myself.y}%`}}/>}
      </div>
      <button className={`cafe-camera-follow ${cameraFollowing?'is-following':''}`} onClick={()=>focusCamera(true)} aria-pressed={cameraFollowing}><LocateFixed size={15}/><span>{cameraFollowing?'Camera theo thú':'Về chỗ thú'}</span></button>
     </div>
     <div className={`cafe-chat-dock ${currentTable?'is-table':'is-lobby'}`}><div className="cafe-bottom-bar">
      <div className="cafe-channel" style={currentTable?{'--channel-color':currentTable.color} as CSSProperties:undefined}><span className="cafe-channel-icon">{currentTable?<Coffee size={19}/>:<Users size={19}/>}</span><div><strong>{currentTable?`Bàn ${currentTable.name}`:'Sảnh chung'}<span>{currentTable?`${players.filter(p=>p.tableId===currentTable.id).length}/6`:`${players.length-occupied}/${CAFE_LOBBY_CAPACITY}`}</span></strong><small>{currentTable?'Chỉ người cùng bàn thấy tin nhắn':'Chọn một ghế trống để trò chuyện theo bàn'}</small></div></div>
      <div className="cafe-channel-actions">
      {currentTable&&<button className="cafe-stand" aria-label="Đứng dậy" onClick={()=>void chooseSeat(null)} disabled={seating||sending}><LogOut size={15}/><span>Đứng dậy</span></button>}<CafeVoiceControls voice={voice}/>
      {user&&<CafeTreats key={user.id} target={treatTarget} version={treatVersion} enabled={status==='online'} players={players} selfId={selfId} coins={coins} onCloseTarget={()=>setTreatTarget(null)} onWallet={setCoins} onReceived={value=>{applySeatSnapshot(value);focusCamera(true)}}/>}
      <details ref={toolsMenu} className="cafe-more-menu"><summary aria-label="Tiện ích quán" title="Tiện ích quán"><MoreHorizontal size={21}/></summary><div className="cafe-more-panel">
      <button type="button" aria-label="Quầy đồ uống và ăn vặt" disabled={status!=='online'} onClick={()=>{closeTools();openDrinkMenu()}}><Coffee size={16}/>Gọi món</button>
      <button onClick={()=>{focusCamera();closeTools()}}><LocateFixed size={16}/>Về chỗ thú</button>
      <button onClick={()=>{lookAt(CAFE_GALLERY_POSITION.x,CAFE_GALLERY_POSITION.y);closeTools()}}><PictureInPicture2 size={16}/>Xem tranh Data</button>
      <button onClick={()=>{lookAt(CAFE_TREE_POSITION.x,CAFE_TREE_POSITION.y);closeTools()}}><TreePine size={16}/>Ngắm cây thông</button>
      <button aria-pressed={mapOpen} onClick={()=>{setMapOpen(!mapOpen);closeTools()}}><Map size={16}/>{mapOpen?'Ẩn sơ đồ quán':'Hiện sơ đồ quán'}</button>
      <button aria-pressed={controlsOpen} onClick={()=>{setControlsOpen(!controlsOpen);closeTools()}}><Keyboard size={16}/>{controlsOpen?'Ẩn phím điều khiển':'Hiện phím điều khiển'}</button>
      <button onClick={()=>{setHelpOpen(!helpOpen);closeTools()}}><HelpCircle size={16}/>Cách chơi</button>
      <button onClick={()=>{setBubbles(!bubbles);closeTools()}}><VolumeX size={16}/>{bubbles?'Ẩn bong bóng chat':'Hiện bong bóng chat'}</button>
      <p>Khách mô phỏng ghé quán theo từng đợt.</p>
      <p>Sảnh {players.length-occupied}/{CAFE_LOBBY_CAPACITY} · Bàn {occupied}/{CAFE_SEATED_CAPACITY} chỗ</p>
      <a href="/shop?tab=pet"><LogOut size={16}/>Rời quán</a>
     </div></details>
      <button className="pet-room-history-toggle" aria-label="Lịch sử trò chuyện" title="Lịch sử trò chuyện" aria-expanded={chatOpen} aria-controls="pet-room-history" onClick={()=>setChatOpen(!chatOpen)}><MessageCircle size={16}/></button>
      </div>
     </div>
     {currentTable&&!chatOpen&&<div className="cafe-chat-preview" role="log" aria-label="Tin nhắn mới nhất trong bàn">{visibleMessages.length?<><strong>{visibleMessages.at(-1)?.playerId===selfId?'Bạn':visibleMessages.at(-1)?.name}</strong><span>{visibleMessages.at(-1)?.text}</span></>:<span>Chào bạn mới vào bàn! Gõ lời chào ở ô bên dưới nhé.</span>}</div>}
     {!myself?.tableId&&teacher?.round&&<CafeTeacherRound key={teacher.round.id} view={teacher} clock={clock} disabled={status!=='online'} onUpdate={applyTeacher}/>}
     <form className="pet-room-composer" aria-label="Nhắn tin trong quán" onSubmit={e=>{e.preventDefault();void send()}}>
      <label className="pet-room-sr" htmlFor="pet-room-chat-input">Tin nhắn</label><MessageCircle size={18} className="pet-room-composer-icon" aria-hidden="true"/>
      <input ref={chatInput} id="pet-room-chat-input" placeholder={currentTable?`Nhắn với bàn ${currentTable.name}…`:'Chào mọi người ở sảnh chung…'} maxLength={240} value={text} onChange={e=>setText(e.target.value)} disabled={status!=='online'||seating} autoComplete="off" onFocus={()=>{held.current.clear();target.current=null}} onKeyDown={e=>{if(e.key==='Enter'&&e.nativeEvent.isComposing)e.preventDefault();if(e.key==='Escape'){e.preventDefault();board.current?.focus({preventScroll:true})}}}/>
      <button type="submit" aria-label="Gửi tin nhắn" onPointerDown={e=>e.preventDefault()} onClick={()=>chatInput.current?.focus({preventScroll:true})} disabled={sending||!text.trim()||status!=='online'||seating}><Send size={17}/><span>Gửi</span></button>
     </form>
     <p className="pet-room-composer-hint"><span>Camera theo thú · Đặt món trước khi ngồi · Chạm sàn để đi</span><span>Enter gửi tin <i>·</i> Esc quay lại quán</span></p></div>
     <footer className="pet-room-controls" hidden={!controlsOpen}><div className="pet-room-dpad" aria-label="Điều khiển thú">{([{key:'ArrowLeft',Icon:ArrowLeft,label:'Đi trái'},{key:'ArrowUp',Icon:ArrowUp,label:'Đi lên'},{key:'ArrowDown',Icon:ArrowDown,label:'Đi xuống'},{key:'ArrowRight',Icon:ArrowRight,label:'Đi phải'}]).map(({key,Icon,label})=><button key={key} aria-label={label} disabled={status!=='online'||seating} onClick={()=>nudge(key)} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);focusCamera();held.current.add(key);target.current=null}} onPointerUp={()=>held.current.delete(key)} onPointerCancel={()=>held.current.delete(key)} onLostPointerCapture={()=>held.current.delete(key)} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();focusCamera();held.current.add(key);target.current=null}}} onKeyUp={e=>{if(e.key===' '||e.key==='Enter'){held.current.delete(key);nudge(key)}}}><Icon size={16}/></button>)}</div></footer>
    </section>
    {chatOpen&&<aside id="pet-room-history" className="pet-room-social">
     <div className="cafe-drawer-title"><div><span>GÓC TRÒ CHUYỆN</span><h2>{currentTable?`Bàn ${currentTable.name}`:'Sảnh chung'}</h2></div><button aria-label="Đóng lịch sử" onClick={()=>setChatOpen(false)}><X size={19}/></button></div>
     <div className="pet-room-roster"><h2><Users size={15}/>{currentTable?'Bạn cùng bàn':'Đang ở trong quán'}<span>{currentTable?players.filter(p=>p.tableId===currentTable.id).length:players.length}</span></h2><div className="pet-room-roster-list">{players.filter(p=>!currentTable||p.tableId===currentTable.id).map(player=><div key={player.id} title={`${player.name} · ${player.pet.name}`}><span><RoomCompanionArt species={player.pet.species} animated={false}/></span><strong>{player.name}{player.id===selfId?' · Bạn':''}</strong></div>)}</div></div>
     <section className="pet-room-chat" aria-label="Trò chuyện trong quán"><div className="pet-room-chat-heading"><MessageCircle size={15}/><span>{currentTable?'Câu chuyện bên bàn':'Chuyện ở sảnh'}</span></div><div ref={chatLog} className="pet-room-messages" role="log" aria-label={currentTable?'Tin nhắn trong bàn':'Tin nhắn trong sảnh'}>{!visibleMessages.length&&<div className="pet-room-empty-chat"><Coffee size={30}/><p>Một lời chào, một câu chuyện mới.</p></div>}{visibleMessages.map(message=><article key={message.id} className={message.playerId===selfId?'is-mine':''}><header><strong>{message.name}</strong><time>{new Date(message.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Ho_Chi_Minh'})}</time></header><p>{message.text}</p></article>)}</div><small className="pet-room-chat-note">{currentTable?'Chỉ người đang ngồi cùng bàn nhận được tin nhắn. Người mới ngồi có thể xem lịch sử bàn.':'Tin nhắn gửi đến những người đang ở sảnh chung.'}</small></section>
    </aside>}
   </div>}
   {user&&<RpsQuick key={user.id} version={socialVersion} onOpen={()=>setSocialOpen(false)}/>}
   {user&&socialOpen&&<PetSocial onTreat={target=>{setSocialOpen(false);setTreatTarget(target)}} key={`${user.id}:${socialTarget?.id??'directory'}`} initialTab={socialTab} userId={user.id} target={socialTarget} version={socialVersion} onUnreadChange={setSocialUnread} onClose={()=>setSocialOpen(false)}/>}
  {teacherOpen&&<CafeTeacherDialog onClose={()=>setTeacherOpen(false)} onPlay={()=>{
   setTeacherOpen(false)
   requestAnimationFrame(()=>roomShell.current?.querySelector<HTMLElement>('.cafe-teacher-round')?.focus({preventScroll:true}))
  }}/>}
  {user&&<CafeTravelDock route={route} shopOpen={shopOpen} onShopChange={setShopOpen} socialUnread={socialUnread} onSocial={tab=>{held.current.clear();target.current=null;setSocialTarget(null);setSocialTab(tab);setSocialOpen(true)}}/>}
  </main>
  <CafeDrinkMenu open={drinkMenuOpen} onClose={()=>setDrinkMenuOpen(false)} onOrder={(drinkId,tableId,seat)=>void orderDrink(drinkId,tableId,seat)} players={players} selfId={selfId} currentDrink={myself?.drinkId} busy={seating} error={error} preferredSeat={preferredSeat} coins={coins} pendingOrder={pendingOrder}/>
 </div>
}
