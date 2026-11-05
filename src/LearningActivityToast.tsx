import {useEffect,useRef,useState} from 'react'
import {GraduationCap,UserPlus,X} from 'lucide-react'
import UserAvatar from './UserAvatar'
import './LearningActivityToast.css'
type Activity={id:number;kind:'enrolled'|'completed';name:string;image:string|null;courseTitle:string;href:string;createdAt:number}
const read=(key:string)=>{try{return sessionStorage.getItem(key)}catch{return null}}
const write=(key:string,value:string)=>{try{sessionStorage.setItem(key,value)}catch{/* Storage may be unavailable. */}}
export default function LearningActivityToast(){
 const [active,setActive]=useState<Activity|null>(null),[age,setAge]=useState(''),panel=useRef<HTMLElement>(null),dismiss=useRef<()=>void>(()=>{})
 useEffect(()=>{
  let alive=true,cursor=read('dua-learning-activity-cursor'),shown=Number(read('dua-learning-activity-shown'))||0,expires=0,next=Date.now()+6000,current:Activity|null=null,pending=false,offset=0
  const queue:Activity[]=[],controller=new AbortController()
  const close=()=>{current=null;setActive(null);next=Date.now()+20000}
  dismiss.current=close
  async function poll(){
   if(document.hidden||pending||shown>=5)return
   pending=true
   try{
    const response=await fetch(`/api/learning/activity${cursor!==null?`?after=${encodeURIComponent(cursor)}`:''}`,{cache:'no-store',signal:controller.signal})
    if(!response.ok)return
    const data=await response.json()
    if(!alive||!Array.isArray(data.events)||!Number.isSafeInteger(data.cursor)||data.cursor<0)return
    offset=Number.isFinite(data.serverTime)?data.serverTime-Date.now():0
    for(const event of data.events){
     if(!Number.isSafeInteger(event.id)||!['enrolled','completed'].includes(event.kind)||typeof event.name!=='string'||typeof event.courseTitle!=='string'||typeof event.href!=='string'||!event.href.startsWith('/')||event.href.startsWith('//')||!Number.isFinite(event.createdAt)||queue.some(e=>e.id===event.id)||current?.id===event.id)continue
     if(queue.length<4)queue.push(event)
    }
    cursor=String(data.cursor);write('dua-learning-activity-cursor',cursor)
   }catch{/* The activity feed must not interrupt browsing. */}finally{pending=false}
  }
  const tick=()=>{
   if(document.hidden||document.querySelector('dialog[open]'))return
   if(current){if(Date.now()>=expires&&!panel.current?.matches(':hover, :focus-within'))close();return}
   if(Date.now()<next||shown>=5)return
   const event=queue.shift();if(!event)return
   const minutes=Math.max(0,Math.floor((Date.now()+offset-event.createdAt)/60000))
   if(minutes>=10)return
   current=event;expires=Date.now()+7000;shown++;write('dua-learning-activity-shown',String(shown));setAge(minutes<1?'Vừa xong':`${minutes} phút trước`);setActive(event)
  }
  void poll()
  const polling=setInterval(()=>void poll(),20000),display=setInterval(tick,1000),visible=()=>{if(!document.hidden)void poll()}
  document.addEventListener('visibilitychange',visible)
  return()=>{alive=false;controller.abort();clearInterval(polling);clearInterval(display);document.removeEventListener('visibilitychange',visible);dismiss.current=()=>{}}
 },[])
 if(!active)return null
 return <aside ref={panel} className="learning-activity-toast" role="status" aria-live="polite" aria-atomic="true"><span className="learning-activity-avatar" aria-hidden="true"><UserAvatar name={active.name} image={active.image}/><span aria-hidden="true">{active.kind==='completed'?<GraduationCap size={13}/>:<UserPlus size={13}/>}</span></span><div className="learning-activity-copy"><p><strong>{active.name}</strong> {active.kind==='completed'?'đã hoàn thành':'đã ghi danh'}</p><a href={active.href}>{active.courseTitle}</a><small>{age} · Hoạt động học tập</small></div><button className="learning-activity-close" aria-label="Đóng thông báo hoạt động" onClick={()=>dismiss.current()}><X size={16}/></button></aside>
}
