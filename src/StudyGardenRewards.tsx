import {useEffect,useState} from 'react'
import {Sprout,X} from 'lucide-react'
import {useAuth} from './authState'
import {useCourseEnrollment} from './courseEnrollmentState'
import {courseForPath} from './courseAccess'
import {routePath} from './routeModel'
import type useLearningRoute from './useLearningRoute'
import type {GardenState} from './gardenModel'
import './StudyGardenRewards.css'
export default function StudyGardenRewards({route}:{route:ReturnType<typeof useLearningRoute>}){
 const {user}=useAuth()
 const learning=['knowledge','practice','elearning'].includes(route.section)
 const course=learning?courseForPath(routePath(route))?.id:undefined
 const {enrollments}=useCourseEnrollment()
 const enrolled=enrollments.some(item=>item.course===course&&item.status==='approved')
 const [notice,setNotice]=useState('')
 useEffect(()=>{
  if(!user?.id||!course||!enrolled)return
  let alive=true,sending=false,session:string|undefined,lastInteraction=Date.now(),noticeTimer:ReturnType<typeof setTimeout>|undefined
  const controller=new AbortController()
  const interact=(event:Event)=>{if(event.isTrusted)lastInteraction=Date.now()}
  const beat=async()=>{
   if(sending)return
   const active=document.visibilityState==='visible' && document.hasFocus() && Date.now()-lastInteraction<90000
   sending=true
   try{
    const response=await fetch('/api/learning/garden/study',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({course,session,active}),signal:controller.signal})
    if(!response.ok)return
    const data=await response.json() as {session:string|null;garden:GardenState;rewards:{label:string}[]}
    if(!alive)return
    if(data.session===null)return
    session=data.session
    window.dispatchEvent(new CustomEvent('datalab-garden-changed',{detail:data.garden}))
    if(data.rewards?.length){setNotice(data.rewards.map(reward=>reward.label).join(' · '));clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>setNotice(''),8000)}
   }catch{/* Study time already saved stays available after reconnecting. */}
   finally{sending=false}
  }
  for(const event of ['pointerdown','keydown','scroll'])window.addEventListener(event,interact,{passive:true})
  const refresh=()=>void beat(),focus=()=>{session=undefined;void beat()},timer=setInterval(refresh,15000)
  window.addEventListener('focus',focus);window.addEventListener('blur',refresh);document.addEventListener('visibilitychange',refresh)
  void beat()
  return()=>{
   alive=false;controller.abort();clearInterval(timer);clearTimeout(noticeTimer)
   for(const event of ['pointerdown','keydown','scroll'])window.removeEventListener(event,interact)
   window.removeEventListener('focus',focus);window.removeEventListener('blur',refresh);document.removeEventListener('visibilitychange',refresh)
   if(session)void fetch('/api/learning/garden/study',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({course,session,active:false}),keepalive:true}).catch(()=>{})
  }
 },[user?.id,course,enrolled])
 return notice&&learning?<div className="garden-study-toast" role="status"><Sprout size={21}/><div><strong>Món quà từ giờ học của bạn</strong><a href="/garden">{notice}</a></div><button aria-label="Đóng thông báo quà học tập" onClick={()=>setNotice('')}><X size={16}/></button></div>:null
}
