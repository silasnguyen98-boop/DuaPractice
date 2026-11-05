import {useSyncExternalStore} from 'react'
import {Moon,Sun} from 'lucide-react'
import './Theme.css'
import './ThemeClassroom.css'
import './ThemePractice.css'
import './ThemeSqlTheory.css'
const key='dua-color-theme'
const eventName='dua-theme-changed'
function applyTheme(dark:boolean){
 document.documentElement.dataset.theme=dark?'dark':'light'
 document.documentElement.style.colorScheme=dark&&document.documentElement.dataset.darkContent==='true'?'dark':'light'
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#141b18':'#f7f8f5')
}
function subscribe(update:()=>void){
 const system=window.matchMedia('(prefers-color-scheme: dark)')
 const refresh=()=>{let preference:string|null=null;try{preference=localStorage.getItem(key)}catch{/* Use system preference when storage is unavailable. */}applyTheme(preference==='dark'||(preference!=='light'&&system.matches));update()}
 const storage=(event:StorageEvent)=>{if(event.key===key||event.key===null)refresh()}
 window.addEventListener(eventName,update)
 window.addEventListener('storage',storage)
 system.addEventListener('change',refresh)
 return()=>{window.removeEventListener(eventName,update);window.removeEventListener('storage',storage);system.removeEventListener('change',refresh)}
}
export default function ThemeToggle(){
 const dark=useSyncExternalStore(subscribe,()=>document.documentElement.dataset.theme==='dark',()=>false)
 function toggle(){const next=!dark;try{localStorage.setItem(key,next?'dark':'light')}catch{/* Theme still works for this session. */}applyTheme(next);window.dispatchEvent(new Event(eventName))}
 return <button className="theme-toggle" type="button" aria-label="Chế độ tối" aria-pressed={dark} title={dark?'Chuyển sang chế độ sáng':'Chuyển sang chế độ tối'} onClick={toggle}>{dark?<Sun size={19} aria-hidden="true"/>:<Moon size={19} aria-hidden="true"/>}</button>
}
