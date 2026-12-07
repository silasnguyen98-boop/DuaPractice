import {useId,useEffect,useState,type RefObject} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'
import './CourseOutlineToggle.css'
export default function CourseOutlineToggle({container,collapsed,onToggle}:{container:RefObject<HTMLDivElement|null>;collapsed:boolean;onToggle:()=>void}) {
 const id=useId()
 const [position,setPosition]=useState<{edge:number;top:number;right:boolean}|null>(null)
 const [targetId,setTargetId]=useState('')
 useEffect(()=>{
  const root=container.current
  if(!root)return
  let sidebar:HTMLElement|null=null,header:HTMLElement|null=null
  const resize=new ResizeObserver(()=>measure())
  const measure=()=>{
   const next=root.querySelector<HTMLElement>('.app-shell > .sidebar, .elearning-classroom-sidebar')
   if(next!==sidebar){if(sidebar)resize.unobserve(sidebar);sidebar=next;if(sidebar)resize.observe(sidebar)}
   if(!sidebar){setPosition(null);return}
   if(!sidebar.id)sidebar.id=id
   setTargetId(sidebar.id)
   const nextHeader=root.querySelector<HTMLElement>('.app-navigation,.elearning-classroom-header')
   if(nextHeader!==header){if(header)resize.unobserve(header);header=nextHeader;if(header)resize.observe(header)}
   const right=sidebar.classList.contains('elearning-classroom-sidebar'),rect=sidebar.getBoundingClientRect()
   const headerRect=header?.getBoundingClientRect()
   const top=Math.min(window.innerHeight-90,Math.max(headerRect?.bottom??0,collapsed?0:rect.top,0)+24)
   const collapsedEdge=right?Math.min(document.documentElement.clientWidth,document.body.clientWidth)-26:Math.max(0,headerRect?.left??0)
   const edge=collapsed?collapsedEdge:right?rect.left-13:rect.right-13
   setPosition(previous=>previous&&previous.edge===edge&&previous.top===top&&previous.right===right?previous:{edge,top,right})
  }
  const mutation=new MutationObserver(measure)
  mutation.observe(root,{childList:true,subtree:true})
  measure();window.addEventListener('resize',measure);window.addEventListener('scroll',measure,{passive:true})
  return()=>{mutation.disconnect();resize.disconnect();window.removeEventListener('resize',measure);window.removeEventListener('scroll',measure)}
 },[container,collapsed,id])
 if(!position)return null
 const label=collapsed?'Mở danh sách bài học':'Thu gọn danh sách bài học'
 const pointsRight=position.right?!collapsed:collapsed
 return <div className={`course-outline-handle${position.right?' is-right':''}`} style={{top:position.top,left:position.edge}}><button type="button" aria-label={label} aria-expanded={!collapsed} aria-controls={targetId} onClick={onToggle}>{pointsRight?<ChevronRight size={21}/>:<ChevronLeft size={21}/>}</button><span className="course-outline-tooltip" role="tooltip">{label}</span></div>
}
