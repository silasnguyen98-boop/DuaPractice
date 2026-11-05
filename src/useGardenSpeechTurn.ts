import {useEffect,useId,useState} from 'react'

type Listener=(turn:number|null)=>void
const speakers=new Map<string,Listener>()
let timer:ReturnType<typeof setTimeout>|undefined,cursor=0,turn=0,talking=false
function notifyQuiet(){for(const listener of speakers.values())listener(null)}
function schedule(delay:number){clearTimeout(timer);timer=setTimeout(tick,delay)}
function tick(){
 if(!speakers.size)return
 if(document.hidden){talking=false;notifyQuiet();schedule(8000);return}
 if(talking){talking=false;notifyQuiet();schedule(8000);return}
 const entries=[...speakers.values()],limit=window.matchMedia('(max-width:600px)').matches?1:2
 for(let i=0;i<Math.min(limit,entries.length);i++)entries[(cursor+i)%entries.length](turn)
 cursor=(cursor+Math.min(limit,entries.length))%entries.length
 turn++;talking=true;schedule(6000)
}
function visibility(){if(document.hidden){clearTimeout(timer);talking=false;notifyQuiet()}else schedule(2500)}
export default function useGardenSpeechTurn(paused:boolean){
 const id=useId(),[activeTurn,setActiveTurn]=useState<number|null>(null)
 useEffect(()=>{
  if(paused)return
  speakers.set(id,setActiveTurn)
  if(speakers.size===1){document.addEventListener('visibilitychange',visibility);schedule(2500)}
  return()=>{
   speakers.delete(id)
   if(!speakers.size){clearTimeout(timer);timer=undefined;cursor=0;turn=0;talking=false;document.removeEventListener('visibilitychange',visibility)}
  }
 },[id,paused])
 return paused?null:activeTurn
}
