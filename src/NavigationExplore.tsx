import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ChevronDown,BookOpen,PlayCircle,Code2,Swords,House,Compass,Sprout,Trophy,Store,FolderOpen,Map,Users,UsersRound,MessageCircle,MessageSquareWarning,Gift,type LucideIcon} from 'lucide-react'
import type {LearningRoute} from './routeModel'
import RouteLink from './RouteLink'
import './NavigationExplore.css'

type Section=LearningRoute['section']
type Group='learning'|'practice'|'village'
type Item={section?:Section;href:string;title:string;description:string;icon:LucideIcon;activeSections?:Section[]}
const groups:Record<Group,{label:string;description:string;icon:LucideIcon;sections:Section[];items:Item[]}>= {
 learning:{label:'Học tập',description:'Chọn cách học phù hợp với bạn',icon:BookOpen,sections:['knowledge','library','certification','elearning','roadmap','resources','courses','my-learning'],items:[
  {section:'library',href:'/theory',title:'Tự học',description:'Bài học và kiến thức Data bằng tiếng Việt',icon:BookOpen,activeSections:['knowledge','library','certification']},
  {section:'elearning',href:'/elearning',title:'E-learning',description:'Học qua video theo nhịp của bạn',icon:PlayCircle},
  {section:'courses',href:'/courses',title:'Lớp học Zoom',description:'Học trực tiếp cùng giảng viên',icon:UsersRound},
  {section:'my-learning',href:'/my-learning',title:'Việc học của tôi',description:'Tiếp tục các lớp bạn đang học',icon:BookOpen},
  {section:'roadmap',href:'/roadmap',title:'Lộ trình học tập',description:'Học Data theo định hướng',icon:Map},
  {section:'resources',href:'/resources',title:'Tài nguyên',description:'Dataset, tài liệu và công cụ',icon:FolderOpen},
 ]},
 practice:{label:'Thực hành',description:'Luyện kỹ năng, thử sức mỗi ngày',icon:Code2,sections:['practice','practice-library','arena'],items:[
  {section:'practice-library',href:'/practice',title:'Bài tập thực hành',description:'Luyện SQL, Python và phân tích dữ liệu',icon:Code2,activeSections:['practice','practice-library']},
  {section:'arena',href:'/arena',title:'DUA Arena',description:'Vào đấu trường, cùng nhau lên trình',icon:Swords},
 ]},
 village:{label:'Làng Dứa',description:'Ghé vườn, gặp bạn và khám phá',icon:House,sections:['world','garden','community','missions','leaderboard','shop','member'],items:[
  {section:'world',href:'/world',title:'Bản đồ Làng Dứa',description:'Khám phá các địa điểm trong làng',icon:Compass},
  {section:'garden',href:'/garden',title:'Vườn tri thức',description:'Trồng cây, nuôi vật và mở vườn mới',icon:Sprout},
  {section:'community',href:'/community',title:'Cộng đồng',description:'Chia sẻ, trò chuyện cùng bạn học',icon:Users},
  {section:'leaderboard',href:'/leaderboard',title:'Bảng xếp hạng',description:'Ghi dấu hành trình học tập của bạn',icon:Trophy},
  {section:'shop',href:'/shop',title:'Cửa hàng',description:'Đổi DUA lấy những món quà trong làng',icon:Store},
  {section:'missions',href:'/community/missions',title:'Nhiệm vụ cộng đồng',description:'Tham gia hoạt động và nhận phần thưởng',icon:Gift},
  {href:'https://www.facebook.com/groups/duaeducommunity',title:'Cộng đồng Facebook',description:'Kết nối và chia sẻ cùng cộng đồng',icon:UsersRound},
  {href:'https://zalo.me/g/jklouwyv60291ncrfcq6',title:'Zalo hỗ trợ',description:'Tham gia nhóm để được hỗ trợ',icon:MessageCircle},
  {href:'https://m.me/61568059236647',title:'Feedback/báo lỗi',description:'Nhắn tin trực tiếp cho DUA Edu',icon:MessageSquareWarning},
 ]},
}
export default function NavigationExplore({section,onSwitch,disabled,variant}:{variant:Group;section:Section;onSwitch:(section:Section)=>void;disabled:boolean}){
 const [open,setOpen]=useState(false),[position,setPosition]=useState({top:0,left:0,width:350,maxHeight:600})
 const trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLElement>(null),id=useId()
 const group=groups[variant],label=group.label,TriggerIcon=group.icon,active=group.sections.includes(section)
 useEffect(()=>{setOpen(false)},[section,disabled])
 useLayoutEffect(()=>{
  if(!open)return
  function place(){
   const rect=trigger.current?.getBoundingClientRect();if(!rect)return
   const width=Math.min(350,document.documentElement.clientWidth-24)
   setPosition({top:rect.bottom+10,left:Math.max(12,Math.min(rect.right-width,document.documentElement.clientWidth-width-12)),width,maxHeight:Math.max(120,window.innerHeight-rect.bottom-22)})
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
 return <><button ref={trigger} type="button" className={`navigation-explore-trigger${active?' section-active':''}`} aria-current={active?'page':undefined} aria-expanded={open} aria-controls={id} disabled={disabled} onClick={()=>setOpen(value=>!value)} onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setOpen(true);requestAnimationFrame(()=>panel.current?.querySelector('a')?.focus())}}}><TriggerIcon size={16}/><span>{label}</span><ChevronDown size={14} className={open?'is-open':''}/></button>{open&&createPortal(<nav ref={panel} id={id} aria-label={label} className="navigation-explore-panel" style={position} onKeyDown={event=>{
 if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return
 const links=Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('a')),index=links.indexOf(document.activeElement as HTMLAnchorElement)
 if(!links.length)return
 event.preventDefault()
 links[event.key==='Home'?0:event.key==='End'?links.length-1:(index+(event.key==='ArrowDown'?1:-1)+links.length)%links.length]?.focus()
 }} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node)&&event.relatedTarget!==trigger.current)setOpen(false)}}><div className="navigation-group-heading"><strong>{label}</strong><span>{group.description}</span></div>{group.items.map(({section:target,href,title,description,icon:Icon,activeSections})=>{
 const content=<><span className="navigation-explore-icon"><Icon size={22}/></span><span><strong>{title}</strong><small>{description}</small></span></>
 return target?<RouteLink key={href} href={href} ariaLabel={title} className="navigation-explore-item" active={activeSections?activeSections.includes(section):section===target} disabled={disabled} onNavigate={()=>{setOpen(false);onSwitch(target)}}>{content}</RouteLink>:<a key={href} href={href} aria-label={title} className="navigation-explore-item" target="_blank" rel="noopener noreferrer" onClick={()=>setOpen(false)}>{content}</a>
 })}</nav>,document.body)}</>
}
