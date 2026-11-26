import {useEffect} from 'react'
export default function DailyGardenVisit(){
 useEffect(()=>{
  let active=true
  const visit=()=>{if(!document.hidden)void fetch('/api/learning/daily-missions/visit-garden',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).then(response=>{if(active&&response.ok)window.dispatchEvent(new Event('datalab-daily-missions-changed'))}).catch(()=>{})}
  visit();window.addEventListener('focus',visit);document.addEventListener('visibilitychange',visit)
  const timer=setInterval(visit,60000)
  return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',visit);document.removeEventListener('visibilitychange',visit)}
 },[])
 return null
}
