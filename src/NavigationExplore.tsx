import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ChevronDown,Compass,FolderOpen,Map,Users,UsersRound,MessageCircle,MessageSquareWarning} from 'lucide-react'
import type {LearningRoute} from './routeModel'
import RouteLink from './RouteLink'
import './NavigationExplore.css'

export default function NavigationExplore({section,onSwitch,disabled,variant='explore'}:{variant?:'explore'|'community';section:LearningRoute['section'];onSwitch:(section:LearningRoute['section'])=>void;disabled:boolean}){
 const [open,setOpen]=useState(false),[position,setPosition]=useState({top:0,left:0,width:310})
 const trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLElement>(null),id=useId()
 const community=variant==='community',label=community?'Cộng đồng':'Khám phá',TriggerIcon=community?Users:Compass
 const active=community?section==='community'||section==='missions':section==='world'||section==='garden'||section==='roadmap'||section==='resources'
 useEffect(()=>{setOpen(false)},[section,disabled])
 useLayoutEffect(()=>{
  if(!open)return
  function place(){
   const rect=trigger.current?.getBoundingClientRect();if(!rect)return
   const width=Math.min(330,window.innerWidth-24)
   setPosition({top:rect.bottom+10,left:Math.max(12,Math.min(rect.right-width,window.innerWidth-width-12)),width})
  }
  place();window.addEventListener('resize',place);window.addEventListener('scroll',place,true)
  return()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true)}
 },[open])
 useEffect(()=>{
  if(!open)return
  const outside=(event:PointerEvent)=>{if(!trigger.current?.contains(event.target as Node)&&!panel.current?.contains(event.target as Node))setOpen(false)}
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);trigger.current?.focus()}}
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[open])
 return <><button ref={trigger} type="button" className={`navigation-explore-trigger${active?' section-active':''}`} aria-current={active?'page':undefined} aria-expanded={open} aria-controls={id} disabled={disabled} onClick={()=>setOpen(value=>!value)} onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setOpen(true);requestAnimationFrame(()=>panel.current?.querySelector('a')?.focus())}}}><TriggerIcon size={16}/><span>{label}</span><ChevronDown size={14} className={open?'is-open':''}/></button>{open&&createPortal(<nav ref={panel} id={id} aria-label={label} className="navigation-explore-panel" style={position} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node)&&event.relatedTarget!==trigger.current)setOpen(false)}}>{community?[{href:'https://www.facebook.com/groups/duaeducommunity',title:'Cộng đồng Facebook',description:'Kết nối và chia sẻ cùng cộng đồng',icon:UsersRound},{href:'https://zalo.me/g/jklouwyv60291ncrfcq6',title:'Zalo hỗ trợ',description:'Tham gia nhóm để được hỗ trợ',icon:MessageCircle},{href:'https://m.me/61568059236647',title:'Feedback/báo lỗi',description:'Nhắn tin trực tiếp cho DUA Edu',icon:MessageSquareWarning}].map(({href,title,description,icon:Icon})=><a key={href} href={href} className="navigation-explore-item" target="_blank" rel="noopener noreferrer" onClick={()=>setOpen(false)}><span className="navigation-explore-icon"><Icon size={22}/></span><span><strong>{title}</strong><small>{description}</small></span></a>):([{section:'world',href:'/world',title:'Thế giới tri thức',description:'Bản đồ khu vườn và đấu trường',icon:Compass},{section:'roadmap',href:'/roadmap',title:'Lộ trình học tập',description:'Học Data theo định hướng',icon:Map},{section:'resources',href:'/resources',title:'Tài nguyên',description:'Dataset, tài liệu và công cụ',icon:FolderOpen}] as const).map(({section:target,href,title,description,icon:Icon})=><RouteLink key={href} href={href} className="navigation-explore-item" active={section===target} disabled={disabled} onNavigate={()=>{setOpen(false);onSwitch(target)}}><span className="navigation-explore-icon"><Icon size={22}/></span><span><strong>{title}</strong><small>{description}</small></span></RouteLink>)}</nav>,document.body)}</>
}
