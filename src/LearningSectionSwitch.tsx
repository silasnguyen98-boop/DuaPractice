import NavigationExplore from './NavigationExplore'
import {House,PlayCircle} from 'lucide-react'
import RouteLink from './RouteLink'
import {type LearningRoute} from './routeModel'
export default function LearningSectionSwitch({section,onSwitch,disabled=false}:{section:LearningRoute['section'];language:LearningRoute['language'];onSwitch:(section:LearningRoute['section'])=>void;disabled?:boolean}){
 return <nav id={section==='courses'?'class-mobile-menu':undefined} className="section-switch" aria-label="Điều hướng chính">{(['learning','practice'] as const).map(group=><NavigationExplore key={group} variant={group} section={section} onSwitch={onSwitch} disabled={disabled}/>)}<RouteLink href="/world" className="navigation-village-link" active={(['world','garden','community','missions','leaderboard','shop','member'] as string[]).includes(section)} disabled={disabled} onNavigate={()=>onSwitch('world')}><House size={16}/>Làng Dứa</RouteLink><RouteLink href="/courses" className="navigation-zoom-tab" active={section==='courses'} disabled={disabled} onNavigate={()=>onSwitch('courses')}><PlayCircle size={16}/>Lớp học Zoom</RouteLink></nav>
}
