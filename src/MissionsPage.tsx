import {useId,useState} from 'react'
import {CalendarDays,Flag,Store} from 'lucide-react'
import AppNavigation from './AppNavigation'
import DailyMissions from './DailyMissions'
import EventMissions from './EventMissions'
import type useLearningRoute from './useLearningRoute'
import './MissionsPage.css'

type MissionTab = 'daily'|'events'
const tabs = [{id:'events',label:'Nhiệm vụ sự kiện',Icon:Flag},{id:'daily',label:'Nhiệm vụ hàng ngày',Icon:CalendarDays}] as const

export function MissionTabs({tab,onChange}:{tab:MissionTab;onChange:(tab:MissionTab)=>void}){
 const id=useId()
 return <>
  <div className="missions-hub-tabs" role="tablist" aria-label="Loại nhiệm vụ">
   {tabs.map(({id:value,label,Icon})=><button type="button" key={value} role="tab" id={`${id}-${value}-tab`} aria-controls={`${id}-${value}-panel`} aria-selected={tab===value} tabIndex={tab===value?0:-1} onClick={()=>onChange(value)} onKeyDown={event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
    event.preventDefault()
    const next=event.key==='Home'?'events':event.key==='End'?'daily':value==='daily'?'events':'daily'
    onChange(next)
    document.getElementById(`${id}-${next}-tab`)?.focus()
   }}><Icon size={18}/>{label}</button>)}
  </div>
  {tabs.map(({id:value})=><section key={value} role="tabpanel" id={`${id}-${value}-panel`} aria-labelledby={`${id}-${value}-tab`} hidden={tab!==value}>
   {tab===value&&(value==='daily'?<DailyMissions/>:<EventMissions/>)}
  </section>)}
 </>
}

export default function MissionsPage({route}:{route:ReturnType<typeof useLearningRoute>}){
 const [tab,setTab]=useState<MissionTab>(()=>new URLSearchParams(location.search).get('tab')==='daily'?'daily':'events')
 function choose(value:MissionTab){
  setTab(value)
  const url=new URL(location.href)
  url.pathname='/missions'
  url.searchParams.set('tab',value)
  if(value==='daily')url.searchParams.delete('mission')
  history.replaceState(null,'',url.pathname+url.search)
 }
 return <div className="app-shell general-shell missions-hub">
  <AppNavigation language={route.language} section="missions" trail="Nhiệm vụ" onLanguage={route.setLanguage} onSection={section=>{if(section==='missions')choose('events');else route.setSection(section)}}/>
  <main className="missions-hub-main">
   <header className="missions-hub-title"><h1>Nhiệm vụ</h1><a className="missions-shop-link" href="/shop"><Store size={18}/>Ghé tiệm Dứa</a></header>
   <MissionTabs tab={tab} onChange={choose}/>
  </main>
 </div>
}
