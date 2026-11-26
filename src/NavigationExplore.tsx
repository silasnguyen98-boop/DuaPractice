import {useEffect,useId,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {ChevronDown,Compass,Ellipsis,type LucideIcon} from 'lucide-react'
import type {LearningRoute} from './routeModel'
import {AccountActions} from './AuthContext'
import DesktopMenuArt,{type MenuArtKind} from './DesktopMenuArt'
import RouteLink from './RouteLink'
import './NavigationExplore.css'

type Section=LearningRoute['section']
type Group='learning'|'account'
type Item={section?:Section;href:string;title:string;description:string;art:MenuArtKind;activeSections?:Section[]}
const groups:Record<Group,{label:string;description?:string;icon:LucideIcon;sections:Section[];items:Item[]}>= {
 learning:{label:'Học thêm',description:'Video, tài liệu, sự kiện và đố vui',icon:Compass,sections:['elearning','resources','events','arena'],items:[
  {section:'elearning',href:'/elearning',title:'E-learning',description:'Học qua video theo nhịp của bạn',art:'elearning'},
  {section:'resources',href:'/resources',title:'Tài nguyên',description:'Dataset, tài liệu và công cụ',art:'resources'},

  {section:'events',href:'/events',title:'Sự kiện',description:'Workshop và hoạt động cùng DUA Edu',art:'events'},
  {section:'arena',href:'/arena',title:'Đố vui',description:'Thử sức tại đấu trường tri thức',art:'arena'},
 ]},
 account:{label:'Thêm',icon:Ellipsis,sections:[],items:[]},
}

export default function NavigationExplore({section,onSwitch,disabled,variant,placement='below',compact=false,triggerArt}:{variant:Group;placement?:'below'|'side';compact?:boolean;triggerArt?:ReactNode;section:Section;onSwitch:(section:Section)=>void;disabled:boolean}){
 const [open,setOpen]=useState(false),[position,setPosition]=useState({top:0,left:0,width:350,maxHeight:600})
 const trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLElement>(null),id=useId()
 const account=variant==='account'
 const group=groups[variant],TriggerIcon=group.icon,active=group.sections.includes(section)
 const label=placement==='side'?(account?'Tùy chọn tài khoản':'Học mở rộng'):group.label
 useEffect(()=>{setOpen(false)},[section,disabled])
 useLayoutEffect(()=>{
  if(!open)return
  function place(){
   const rect=trigger.current?.getBoundingClientRect();if(!rect?.width){setOpen(false);return}
   const width=Math.min(account?260:350,document.documentElement.clientWidth-24)
   if(placement==='side'){
    const top=Math.max(12,Math.min(rect.top,window.innerHeight-(account?270:420)))
    const edge=trigger.current?.closest('.desktop-navigation')?.getBoundingClientRect().right??rect.right
    setPosition({top,left:edge+10,width:Math.min(width,document.documentElement.clientWidth-edge-22),maxHeight:window.innerHeight-top-12})
    return
   }
   setPosition({top:rect.bottom+10,left:Math.max(12,Math.min(rect.right-width,document.documentElement.clientWidth-width-12)),width,maxHeight:Math.max(120,window.innerHeight-rect.bottom-22)})
  }
  place();window.addEventListener('resize',place);window.addEventListener('scroll',place,true)
  return()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true)}
 },[open,placement,account])
 useEffect(()=>{
  if(!open)return
  const outside=(event:PointerEvent)=>{if(!trigger.current?.contains(event.target as Node)&&!panel.current?.contains(event.target as Node))setOpen(false)}
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.stopPropagation();setOpen(false);trigger.current?.focus()}}
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[open])
 return <><button ref={trigger} type="button" className={`navigation-explore-trigger${account?' is-account-trigger':''}${active?' section-active':''}`} aria-label={label} title={compact?label:undefined} aria-current={active?'page':undefined} aria-expanded={open} aria-controls={id} disabled={disabled} onClick={()=>setOpen(value=>!value)} onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setOpen(true);requestAnimationFrame(()=>panel.current?.querySelector('a')?.focus())}}}>{triggerArt??<TriggerIcon size={16}/>}<span>{label}</span><ChevronDown size={14} className={open?'is-open':''}/></button>{open&&createPortal(<nav ref={panel} id={id} aria-label={label} className={`navigation-explore-panel${account?' is-account-panel':''}`} style={position} onKeyDown={event=>{
 if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return
 const links=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)')),index=links.indexOf(document.activeElement as HTMLElement)
 if(!links.length)return
 event.preventDefault()
 links[event.key==='Home'?0:event.key==='End'?links.length-1:(index+(event.key==='ArrowDown'?1:-1)+links.length)%links.length]?.focus()
 }} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node)&&event.relatedTarget!==trigger.current)setOpen(false)}}>{account?<>
  <AccountActions illustrated showLogout={false}/>
 </>:<><div className="navigation-group-heading"><strong>{label}</strong><span>{group.description}</span></div>{group.items.map(({section:target,href,title,description,art,activeSections})=>{
 const content=<><span className="navigation-explore-icon"><DesktopMenuArt kind={art}/></span><span><strong>{title}</strong><small>{description}</small></span></>
 return target?<RouteLink key={href} href={href} ariaLabel={title} className="navigation-explore-item" active={activeSections?activeSections.includes(section):section===target} disabled={disabled} onNavigate={()=>{setOpen(false);onSwitch(target)}}>{content}</RouteLink>:<a key={href} href={href} aria-label={title} className="navigation-explore-item" target="_blank" rel="noopener noreferrer" onClick={()=>setOpen(false)}>{content}</a>
 })}</>}</nav>,document.body)}</>
}
