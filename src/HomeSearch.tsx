import {useEffect,useId,useRef,useState} from 'react'
import {ArrowDownRight,ArrowRight,BookOpen,FolderOpen,Search,X} from 'lucide-react'
import type {HomeCourse} from './homeLearning'
import {lessonHref} from './homeLearning'
import useResources from './useResources'

const destinations=[
 {label:'Thư viện tự học',href:'/theory',words:'lớp học self study kiến thức'},
 {label:'Thư viện thực hành',href:'/practice',words:'bài tập luyện code practice'},
 {label:'Quiz nhanh',href:'/quiz',words:'dua quiz trắc nghiệm kiểm tra kiến thức'},
 {label:'Lộ trình học',href:'/roadmap',words:'roadmap học data phân tích'},
 {label:'Kho tài nguyên',href:'/resources',words:'dataset tài liệu sách cheatsheet'},
 {label:'Nhiệm vụ hằng ngày',href:'/missions?tab=daily',words:'mở rương sự kiện'},
 {label:'Vườn Dứa',href:'/garden',words:'garden cây trồng'},
 {label:'Tiệm Trà Dứa',href:'/tiem-tra-dua',words:'cafe thầy tuấn mạnh data'},
 {label:'Bảng xếp hạng',href:'/leaderboard',words:'leaderboard streak xp'},
 {label:'Cửa hàng',href:'/shop',words:'shop vật phẩm DUA'},
]
const fold=(value:string)=>value.toLocaleLowerCase('vi-VN').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/đ/g,'d')
const searchFor=(route:string,query:string)=>`${route}?q=${encodeURIComponent(query)}`
type Hit={label:string;href:string;context:string}

function findHits(courses:HomeCourse[],query:string):Hit[]{
 if(!query)return destinations.slice(0,5).map(({label,href})=>({label,href,context:'Lối tắt'}))
 const term=fold(query),words=term.split(/\s+/)
 const find=(value:string)=>words.every(word=>value.includes(word))
 const pages=destinations.filter(value=>find(fold(`${value.label} ${value.words}`))).map(({label,href})=>({label,href,context:'Trang'}))
 const classes:Hit[]=[],lessons:Hit[]=[]
 for(const course of courses){
  const title=fold(course.title)
  if(find(title))classes.push({label:course.title,href:course.href,context:'Lớp học'})
  for(const lesson of course.lessons){
   const name=fold(lesson.title)
   if(find(name)||(!find(title)&&find(`${title} ${name}`))){
    lessons.push({label:lesson.title,href:lessonHref(course,lesson),context:course.title})
   }
  }
 }
 const prioritize=(a:Hit,b:Hit)=>Number(fold(b.label).startsWith(term))-Number(fold(a.label).startsWith(term))
 return [...pages,...classes.sort(prioritize).slice(0,3),...lessons.sort(prioritize)].slice(0,7)
}

function ResourceMatches({query}:{query:string}){
 const {data,loading}=useResources(false,0,query,'',1)
 if(loading||!data?.resources.length)return null
 return <div className="home-search-resources">
  <h3><FolderOpen size={16}/>Tài nguyên</h3>
  <ul>{data.resources.slice(0,3).map(resource=><li key={resource.id}>
   <a href={resource.viewUrl||resource.downloadUrl||searchFor('/resources',query)}
    target={resource.viewUrl||resource.downloadUrl?'_blank':undefined} rel="noopener noreferrer">
    <span><strong>{resource.title}</strong>{resource.source&&<small>{resource.source}</small>}</span>
    <ArrowDownRight size={16} aria-hidden="true"/>
   </a>
  </li>)}</ul>
 </div>
}

export default function HomeSearch({courses}:{courses:HomeCourse[]}){
 const [opened,setOpened]=useState(false),[query,setQuery]=useState(''),[resourceQuery,setResourceQuery]=useState('')
 const dialog=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null),button=useRef<HTMLButtonElement>(null)
 const id=useId(),term=query.trim()
 const hits=opened?findHits(courses,term):[]
 function open(){
  if(!dialog.current?.open){dialog.current?.showModal();setOpened(true)}
  input.current?.focus()
 }
 useEffect(()=>{
  const keys=(event:KeyboardEvent)=>{
   if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
    event.preventDefault()
    open()
   }
  }
  window.addEventListener('keydown',keys)
  return()=>window.removeEventListener('keydown',keys)
 },[])
 useEffect(()=>{
  if(!opened||term.length<2)return
  const delay=setTimeout(()=>setResourceQuery(term),240)
  return()=>clearTimeout(delay)
 },[opened,term])

 return <>
  <button type="button" ref={button} className="home-search-launcher" onClick={open}
   aria-haspopup="dialog" aria-controls={id} aria-label="Tìm kiếm bài học và tài liệu">
   <Search size={20} aria-hidden="true"/><span>Tìm kiếm bài học, chủ đề, tài liệu…</span><kbd>⌘ K</kbd>
  </button>
  <dialog ref={dialog} id={id} className="home-search-dialog" aria-labelledby={`${id}-name`} onClose={()=>{setOpened(false);button.current?.focus()}}
   onKeyDown={event=>{
    if(event.key!=='Escape')return
    event.preventDefault()
    event.stopPropagation()
    dialog.current?.close()
   }}>
   <form className="home-search-input" role="search" onSubmit={event=>{
    event.preventDefault()
    if(!term)return
    const first=dialog.current?.querySelector<HTMLAnchorElement>('.home-search-results li a')
    if(first)first.click()
    else location.assign(searchFor('/theory',term))
   }}>
    <label htmlFor={`${id}-query`} id={`${id}-name`} className="home-sr-only">Tìm trên DUA Edu</label>
    <Search size={21} aria-hidden="true"/>
    <input id={`${id}-query`} type="search" ref={input} value={query} onChange={event=>setQuery(event.target.value)}
     maxLength={120} placeholder="Tìm bài học, chủ đề, tài liệu…"/>
    <button type="button" onClick={()=>dialog.current?.close()} aria-label="Đóng tìm kiếm"><X size={20}/></button>
   </form>
   {opened&&<div className="home-search-results">
    {!!hits.length&&<><h3><BookOpen size={16}/>{term?'Kết quả tìm kiếm':'Lối tắt'}</h3>
     <ul>{hits.map(hit=><li key={hit.href}>
      <a href={hit.href}><span><strong>{hit.label}</strong>{term&&<small>{hit.context}</small>}</span><ArrowRight size={16} aria-hidden="true"/></a>
     </li>)}</ul>
    </>}
    {term.length>=2&&resourceQuery===term&&<ResourceMatches key={term} query={term}/>}
    {term&&<div className="home-search-scopes">
     <a href={searchFor('/theory',term)}>Tìm lớp tự học <ArrowRight size={14}/></a>
     <a href={searchFor('/practice',term)}>Tìm lớp thực hành <ArrowRight size={14}/></a>
     <a href={searchFor('/resources',term)}>Tìm trong tài nguyên <ArrowRight size={14}/></a>
     <a href={searchFor('/quiz',term)}>Tìm trong Quiz nhanh <ArrowRight size={14}/></a>
    </div>}
   </div>}
  </dialog>
 </>
}
