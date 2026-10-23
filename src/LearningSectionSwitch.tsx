import NavigationExplore from './NavigationExplore'
import {PlayCircle} from 'lucide-react'
import RouteLink from './RouteLink'
import {type LearningRoute} from './routeModel'
export default function LearningSectionSwitch({section,onSwitch,disabled=false}:{section:LearningRoute['section'];language:LearningRoute['language'];onSwitch:(section:LearningRoute['section'])=>void;disabled?:boolean}){
 return <nav id={section==='courses'?'class-mobile-menu':undefined} className="section-switch" aria-label="Điều hướng chính">{(['learning','practice','village'] as const).map(group=><NavigationExplore key={group} variant={group} section={section} onSwitch={onSwitch} disabled={disabled}/>)}<RouteLink href="/courses" className="navigation-zoom-tab" active={section==='courses'} disabled={disabled} onNavigate={()=>onSwitch('courses')}><PlayCircle size={16}/>Lớp học Zoom</RouteLink></nav>
}
