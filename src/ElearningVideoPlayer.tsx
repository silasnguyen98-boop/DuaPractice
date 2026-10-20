import {useEffect,useRef,useState} from 'react'
import {Maximize2,Minimize2,Pause,Play,Volume2,VolumeX} from 'lucide-react'
import './ElearningVideoPlayer.css'
type Player={playVideo:()=>void;pauseVideo:()=>void;seekTo:(seconds:number,allowSeekAhead:boolean)=>void;getCurrentTime:()=>number;getDuration:()=>number;getIframe:()=>HTMLIFrameElement;destroy:()=>void;mute:()=>void;unMute:()=>void}
type PlayerOptions={videoId:string;host:string;width:string;height:string;playerVars:Record<string,string|number>;events:{onReady:(event:{target:Player})=>void;onStateChange:(event:{data:number})=>void;onError:()=>void}}
type VideoWindow=Window&{YT?:{Player:new(element:HTMLElement,options:PlayerOptions)=>Player};onYouTubeIframeAPIReady?:()=>void}
const videoWindow=window as VideoWindow
let apiPromise:Promise<void>|null=null
function loadVideoApi(){
 if(videoWindow.YT?.Player)return Promise.resolve()
 if(apiPromise)return apiPromise
 apiPromise=new Promise<void>((resolve,reject)=>{
  const previous=videoWindow.onYouTubeIframeAPIReady
  let script=document.querySelector<HTMLScriptElement>('script[src="https://www.youtube.com/iframe_api"]')
  let timeout:ReturnType<typeof setTimeout>
  const fail=()=>{clearTimeout(timeout);script?.remove();apiPromise=null;videoWindow.onYouTubeIframeAPIReady=previous;reject(new Error('Không tải được trình phát video.'))}
  videoWindow.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);script?.removeEventListener('error',fail);previous?.();resolve()}
  timeout=setTimeout(fail,20000)
  if(!script){script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.addEventListener('error',fail,{once:true});document.head.appendChild(script)}
  else script.addEventListener('error',fail,{once:true})
 })
 return apiPromise
}
function timeLabel(value:number){const seconds=Math.max(0,Math.floor(value||0));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`}
export default function ElearningVideoPlayer({videoId,title}:{videoId:string;title:string}){
 const shell=useRef<HTMLDivElement>(null),mount=useRef<HTMLDivElement>(null),player=useRef<Player|null>(null)
 const [ready,setReady]=useState(false),[playing,setPlaying]=useState(false),[started,setStarted]=useState(false),[duration,setDuration]=useState(0),[current,setCurrent]=useState(0),[muted,setMuted]=useState(false),[fullscreen,setFullscreen]=useState(false),[error,setError]=useState(''),[attempt,setAttempt]=useState(0)
 useEffect(()=>{
  let cancelled=false,instance:Player|null=null
  setReady(false);setStarted(false);setPlaying(false);setError('');setCurrent(0);setDuration(0);setMuted(false)
  void loadVideoApi().then(()=>{
   if(cancelled||!mount.current||!videoWindow.YT)return
   const element=document.createElement('div');mount.current.replaceChildren(element)
   instance=new videoWindow.YT.Player(element,{
    videoId,host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',
    playerVars:{autoplay:0,controls:0,disablekb:1,fs:0,iv_load_policy:3,playsinline:1,rel:0,origin:window.location.origin},
    events:{
     onReady:event=>{if(cancelled)return;const iframe=event.target.getIframe();iframe.tabIndex=-1;iframe.setAttribute('aria-hidden','true');iframe.title=title;iframe.classList.add('elearning-video');setDuration(event.target.getDuration()||0);setReady(true)},
     onStateChange:event=>{if(cancelled)return;setPlaying(event.data===1);if(event.data===1)setStarted(true)},
     onError:()=>{if(!cancelled){setPlaying(false);setError('Chưa phát được video. Vui lòng thử lại.')}},
    },
   });player.current=instance
  }).catch(()=>{if(!cancelled)setError('Không tải được trình phát video. Kiểm tra kết nối rồi thử lại.')})
  const timer=window.setInterval(()=>{if(cancelled||!player.current)return;try{setCurrent(player.current.getCurrentTime()||0);setDuration(player.current.getDuration()||0)}catch{/* The player may still be loading. */}},500)
  return()=>{cancelled=true;window.clearInterval(timer);instance?.destroy();player.current=null}
 },[videoId,title,attempt])
 useEffect(()=>{const sync=()=>setFullscreen(document.fullscreenElement===shell.current);document.addEventListener('fullscreenchange',sync);return()=>document.removeEventListener('fullscreenchange',sync)},[])
 function togglePlay(){if(!ready||!player.current)return;if(playing)player.current.pauseVideo();else{player.current.playVideo();setStarted(true)}}
 function seek(value:number){if(ready){player.current?.seekTo(value,true);setCurrent(value)}}
 function toggleMute(){if(!player.current||!ready)return;if(muted)player.current.unMute();else player.current.mute();setMuted(!muted)}
 async function toggleFullscreen(){try{if(document.fullscreenElement===shell.current)await document.exitFullscreen();else await shell.current?.requestFullscreen()}catch{/* Fullscreen availability depends on the device. */}}
 return <div className="elearning-video-player" ref={shell} data-playing={playing} onContextMenu={event=>event.preventDefault()} role="group" aria-label={`Trình phát: ${title}`}><div className="elearning-video-source" ref={mount} aria-hidden="true" inert/>{error?<div className="elearning-video-error" role="alert"><p>{error}</p><button type="button" onClick={()=>setAttempt(value=>value+1)}>Thử lại video</button></div>:<><button className={`elearning-video-surface${!started?' is-start':''}`} style={{backgroundColor:!playing?'#10211a':undefined,backgroundImage:!playing?`linear-gradient(#071a1266,#071a1299),url("https://i.ytimg.com/vi/${videoId}/hqdefault.jpg")`:undefined}} type="button" aria-label={!started?'Phát video':playing?'Tạm dừng video':'Phát tiếp video'} disabled={!ready} onClick={togglePlay}>{(!started||!playing)&&<span className="elearning-video-start-icon"><Play size={30}/></span>}{!started&&<span>{ready?title:'Đang tải video…'}</span>}</button><div className="elearning-video-controls"><button type="button" disabled={!ready} onClick={togglePlay} aria-label={playing?'Tạm dừng':'Phát'}>{playing?<Pause size={18}/>:<Play size={18}/>}</button><span>{timeLabel(current)}</span><input type="range" min={0} max={duration||0} step={0.1} value={Math.min(current,duration||0)} disabled={!ready||duration<=0} onChange={event=>seek(Number(event.target.value))} aria-label="Thanh thời gian video"/><span>{timeLabel(duration)}</span><button type="button" disabled={!ready} onClick={toggleMute} aria-label={muted?'Bật âm thanh':'Tắt âm thanh'}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button><button type="button" onClick={()=>void toggleFullscreen()} aria-label={fullscreen?'Thoát toàn màn hình':'Mở toàn màn hình'}>{fullscreen?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button></div></>}</div>
}
