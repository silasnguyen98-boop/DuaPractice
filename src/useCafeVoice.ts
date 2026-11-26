import {useCallback,useEffect,useRef,useState} from 'react'
import {createShopRequestId} from './shopRequestId'

type VoicePeer={id:string;sessionId:string}
type VoiceEvent={seq:number;from:string;fromSessionId:string;description?:RTCSessionDescriptionInit;candidate?:RTCIceCandidateInit}
type VoiceReply={sessionId:string;tableId:string;selfId:string;peers:VoicePeer[];iceServers:RTCIceServer[];events?:VoiceEvent[]}
type Connection={pc:RTCPeerConnection;sessionId:string;audio:HTMLAudioElement;queued:RTCIceCandidateInit[];sender:RTCRtpSender}
type Session={id:string;tableId:string;stream:MediaStream;peers:Map<string,Connection>;cursor:number;closed:boolean;timer?:ReturnType<typeof setTimeout>;iceServers:RTCIceServer[];selfId:string;errors:number;controller:AbortController}
async function post(action:string,body:unknown,signal?:AbortSignal){
 const timeout=new AbortController(),abort=()=>timeout.abort(),timer=setTimeout(abort,8000)
 signal?.addEventListener('abort',abort,{once:true})
 try{const r=await fetch(`/api/pet-room/voice/${action}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:timeout.signal}),data=await r.json();if(!r.ok)throw Object.assign(Error(data.error??'Chưa kết nối được mic.'),{status:r.status});return data as VoiceReply}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
}
function leaveSession(id:string){const body=JSON.stringify({sessionId:id});if(navigator.sendBeacon)navigator.sendBeacon('/api/pet-room/voice/leave',new Blob([body],{type:'application/json'}));else void fetch('/api/pet-room/voice/leave',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{})}
export default function useCafeVoice({tableId,enabled,onError}:{tableId:string|null;enabled:boolean;onError:(message:string)=>void}){
 const [state,setState]=useState<'off'|'joining'|'on'|'muted'>('off'),[connected,setConnected]=useState(0),[audioBlocked,setAudioBlocked]=useState(false),[listening,setListening]=useState(false),[voiceError,setVoiceError]=useState('')
 const reportError=useCallback((message:string)=>{setVoiceError(message);onError(message)},[onError])
 const listenRef=useRef(false)
 const session=useRef<Session|null>(null),generation=useRef(0),joining=useRef(false),context=useRef({tableId,enabled});context.current={tableId,enabled}
 const stop=useCallback(()=>{
  generation.current++;joining.current=false;const s=session.current;session.current=null
  if(s){s.closed=true;clearTimeout(s.timer);s.controller.abort();for(const c of s.peers.values()){c.pc.close();c.audio.pause();c.audio.srcObject=null;c.audio.remove()}s.stream.getTracks().forEach(t=>t.stop());leaveSession(s.id)}
  listenRef.current=false;setListening(false);setVoiceError('');setState('off');setConnected(0);setAudioBlocked(false)
 },[])
 useEffect(()=>{stop();return stop},[tableId,enabled,stop])
 useEffect(()=>{window.addEventListener('pagehide',stop);return()=>window.removeEventListener('pagehide',stop)},[stop])
 const setHearing=useCallback((hear:boolean)=>{
  listenRef.current=hear;setListening(hear);setAudioBlocked(false)
  for(const c of session.current?.peers.values()??[]){c.audio.muted=!hear;if(hear)void c.audio.play().catch(()=>setAudioBlocked(true));else c.audio.pause()}
 },[])
 const playRemote=useCallback(()=>setHearing(true),[setHearing])
 const capture=()=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false,channelCount:1},video:false})
 async function toggle(){
  const s=session.current
  if(s&&!s.closed){
   if(joining.current)return
   const tracks=s.stream.getAudioTracks()
   if(tracks.length){await Promise.all([...s.peers.values()].map(c=>c.sender.replaceTrack(null).catch(()=>{})));for(const t of tracks){s.stream.removeTrack(t);t.stop()}if(session.current===s)setState('muted');return}
   joining.current=true;reportError('')
   let added:MediaStream|null=null
   try{added=await capture();if(s.closed||session.current!==s){added.getTracks().forEach(t=>t.stop());return}const track=added.getAudioTracks()[0];s.stream.addTrack(track);await Promise.all([...s.peers.values()].map(c=>c.sender.replaceTrack(track)));setState('on')}
   catch{if(added){for(const t of added.getTracks()){s.stream.removeTrack(t);t.stop()}}reportError('Chưa bật được mic. Bạn vẫn có thể nghe; kiểm tra quyền microphone rồi thử lại nhé.')}
   finally{if(session.current===s)joining.current=false}
   return
  }
  await start(true)
 }
 async function toggleListening(){if(session.current&&!session.current.closed)setHearing(!listenRef.current);else await start(false)}
 async function start(withMic:boolean){
  if(joining.current||!context.current.tableId||!context.current.enabled)return
  if(!window.isSecureContext||!window.RTCPeerConnection||(withMic&&!navigator.mediaDevices?.getUserMedia)){reportError('Âm thanh cần HTTPS và trình duyệt hỗ trợ.');return}
  const table=context.current.tableId,run=++generation.current;joining.current=true;setState('joining');reportError('')
  let stream:MediaStream|null=null
  try{
   stream=withMic?await capture():new MediaStream()
   if(run!==generation.current||context.current.tableId!==table||!context.current.enabled){stream.getTracks().forEach(t=>t.stop());return}
   const s:Session={id:createShopRequestId(),tableId:table,stream,peers:new Map(),cursor:0,closed:false,iceServers:[],selfId:'',errors:0,controller:new AbortController()};session.current=s
   const value=await post('join',{sessionId:s.id},s.controller.signal)
   if(s.closed||session.current!==s){leaveSession(s.id);return}
   s.iceServers=value.iceServers;s.selfId=value.selfId;joining.current=false;listenRef.current=true;setListening(true);setState(withMic?'on':'muted')
   const refreshCount=()=>{if(!s.closed)setConnected([...s.peers.values()].filter(c=>c.pc.connectionState==='connected').length)}
   const send=async(peer:VoicePeer,signal:{description?:RTCSessionDescriptionInit;candidate?:RTCIceCandidateInit})=>{
    if(s.closed)return
    await post('signal',{sessionId:s.id,to:peer.id,toSessionId:peer.sessionId,...signal},s.controller.signal)
   }
   const closePeer=(id:string)=>{const c=s.peers.get(id);if(!c)return;c.pc.close();c.audio.pause();c.audio.srcObject=null;c.audio.remove();s.peers.delete(id);refreshCount()}
   const ensurePeer=(peer:VoicePeer)=>{
    const old=s.peers.get(peer.id);if(old?.sessionId===peer.sessionId)return old
    if(old)closePeer(peer.id)
    const pc=new RTCPeerConnection({iceServers:s.iceServers}),audio=document.createElement('audio'),sender=pc.addTransceiver('audio',{direction:'sendrecv'}).sender,connection:Connection={pc,audio,sender,sessionId:peer.sessionId,queued:[]}
    audio.autoplay=true;audio.muted=!listenRef.current;audio.setAttribute('playsinline','');audio.dataset.cafeVoicePeer=peer.id;audio.style.display='none';document.body.append(audio);s.peers.set(peer.id,connection)
    const track=s.stream.getAudioTracks()[0];if(track)void sender.replaceTrack(track).catch(()=>{})
    pc.ontrack=event=>{if(s.closed||s.peers.get(peer.id)!==connection||peer.id===s.selfId)return;audio.srcObject=new MediaStream([event.track]);audio.muted=!listenRef.current;if(listenRef.current)void audio.play().catch(()=>{if(!s.closed&&listenRef.current)setAudioBlocked(true)})}
    pc.onicecandidate=event=>{if(event.candidate&&!s.closed)void send(peer,{candidate:event.candidate.toJSON()}).catch(()=>{})}
    pc.onconnectionstatechange=()=>{refreshCount();if(!s.closed&&pc.connectionState==='failed')reportError('Chưa nối được âm thanh với một bạn. Bạn có thể rời mic rồi bật lại để thử nhé.')}
    return connection
   }
   const reconcile=async(input:VoicePeer[])=>{
    const peers=[...new Map(input.filter(p=>p.id!==s.selfId).map(p=>[p.id,p])).values()]
    const live=new Set(peers.map(p=>`${p.id}:${p.sessionId}`))
    for(const [id,c] of s.peers)if(!live.has(`${id}:${c.sessionId}`))closePeer(id)
    for(const peer of peers){if(s.closed)return;const fresh=!s.peers.has(peer.id)||s.peers.get(peer.id)?.sessionId!==peer.sessionId,c=ensurePeer(peer)
     // Exactly one side makes the offer, preventing simultaneous-offer collisions.
     if(fresh&&s.selfId<peer.id){await c.pc.setLocalDescription(await c.pc.createOffer());if(!s.closed)await send(peer,{description:{type:c.pc.localDescription!.type,sdp:c.pc.localDescription!.sdp}})}
    }
   }
   const consume=async(value:VoiceReply)=>{
    if(s.closed)return
    await reconcile(value.peers)
    for(const event of value.events??[]){if(s.closed)return;const c=s.peers.get(event.from);if(!c||c.sessionId!==event.fromSessionId){s.cursor=Math.max(s.cursor,event.seq);continue}
     if(event.description){await c.pc.setRemoteDescription(event.description);for(const candidate of c.queued)await c.pc.addIceCandidate(candidate);c.queued=[]
      if(event.description.type==='offer'){await c.pc.setLocalDescription(await c.pc.createAnswer());await send({id:event.from,sessionId:event.fromSessionId},{description:{type:c.pc.localDescription!.type,sdp:c.pc.localDescription!.sdp}})}
     }else if(event.candidate){if(c.pc.remoteDescription)await c.pc.addIceCandidate(event.candidate);else c.queued.push(event.candidate)}
     s.cursor=Math.max(s.cursor,event.seq)
    }
   }
   const poll=async()=>{
    if(s.closed)return
    try{await consume(await post('poll',{sessionId:s.id,after:s.cursor},s.controller.signal));s.errors=0}
    catch(error){if(s.closed)return;const e=error as Error&{status?:number};if(e.status===409||e.status===403||++s.errors>=3){stop();reportError(e.message||'Mic bị mất kết nối. Bạn bật lại để thử nhé.');return}}
    if(!s.closed)s.timer=setTimeout(()=>void poll(),800)
   }
   await consume(value);void poll()
  }catch(error){
   stream?.getTracks().forEach(t=>t.stop())
   if(run!==generation.current)return
   stop();const e=error as Error
   reportError(e.name==='NotAllowedError'?'Bạn chưa cho phép dùng mic. Mở quyền mic trong trình duyệt rồi thử lại nhé.':e.name==='NotFoundError'?'Chưa tìm thấy microphone. Bạn kiểm tra thiết bị rồi thử lại nhé.':e.name==='NotSupportedError'?'Trình duyệt chưa mở được microphone. Bạn kiểm tra thiết bị hoặc thử trình duyệt khác nhé.':e.message||'Chưa mở được mic. Bạn thử lại nhé.')
  }finally{if(run===generation.current)joining.current=false}
 }
 return {state,error:voiceError,connected,audioBlocked,listening,toggleListening,playRemote,toggle,stop,available:enabled&&!!tableId}
}
