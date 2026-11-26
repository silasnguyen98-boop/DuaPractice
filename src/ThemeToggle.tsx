import {useSyncExternalStore} from 'react'
import {Moon,Sun} from 'lucide-react'
import './Theme.css'
import './ThemeClassroom.css'
import './ThemePractice.css'
import './ThemeSqlTheory.css'
import './ThemeLessonContent.css'
import {applyTheme,themeKey as key,themeEvent as eventName} from './themeState'
function subscribe(update:()=>void){
 const system=window.matchMedia('(prefers-color-scheme: dark)')
 const refresh=()=>applyTheme()
 const storage=(event:StorageEvent)=>{if(event.key===key||event.key===null)refresh()}
 window.addEventListener(eventName,update)
 window.addEventListener('storage',storage)
 system.addEventListener('change',refresh)
 return()=>{window.removeEventListener(eventName,update);window.removeEventListener('storage',storage);system.removeEventListener('change',refresh)}
}
export default function ThemeToggle(){
 const dark=useSyncExternalStore(subscribe,()=>document.documentElement.dataset.navigationTheme==='dark',()=>false)
 function toggle(){const next=!dark;try{localStorage.setItem(key,next?'dark':'light')}catch{/* Theme still works for this session. */}applyTheme(next)}
 return <button className="theme-toggle" type="button" aria-label="Chế độ tối" aria-pressed={dark} title={dark?'Chuyển sang chế độ sáng':'Chuyển sang chế độ tối'} onClick={toggle}>{dark?<Sun size={19} aria-hidden="true"/>:<Moon size={19} aria-hidden="true"/>}</button>
}
