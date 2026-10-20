import {useEffect,useId,useRef,useState} from 'react'
export type Mention={id:string;name:string}
export function CommunityText({content,mentions=[]}:{content:string;mentions?:Mention[]}){
 const names=[...new Set(mentions.map(item=>'@'+item.name))].sort((a,b)=>b.length-a.length)
 if(!names.length)return <>{content}</>
 const pattern=new RegExp('('+names.map(name=>name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g')
 return <>{content.split(pattern).map((part,index)=>names.includes(part)?<mark className="community-mention" key={index}>{part}</mark>:part)}</>
}
export default function MentionInput({id,label,value,onChange,onMention,disabled,rows=3}:{id:string;label:string;value:string;onChange:(value:string)=>void;onMention:(mention:Mention)=>void;disabled?:boolean;rows?:number}){
 const input=useRef<HTMLTextAreaElement>(null),listId=useId()
 const [query,setQuery]=useState<{text:string;start:number;end:number}|null>(null)
 const [users,setUsers]=useState<Mention[]>([]),[active,setActive]=useState(0)
 const queryValid=Boolean(query && value.slice(query.start,query.end)==='@'+query.text)
 useEffect(()=>{
  if(!query?.text || !queryValid)return
  const abort=new AbortController()
  const timer=setTimeout(()=>{void fetch('/api/community/mentions?q='+encodeURIComponent(query.text),{signal:abort.signal,credentials:'same-origin'}).then(r=>r.ok?r.json():{users:[]}).then(data=>{setUsers(data.users);setActive(0)}).catch(()=>{})},180)
  return()=>{clearTimeout(timer);abort.abort()}
 },[query,queryValid])
 function choose(person:Mention){
  if(!query)return
  const prefix=value.slice(0,query.start),suffix=value.slice(query.end)
  const text=prefix+'@'+person.name+' '
  onChange(text+suffix);onMention(person);setQuery(null);setUsers([])
  requestAnimationFrame(()=>{input.current?.focus();input.current?.setSelectionRange(text.length,text.length)})
 }
 return <div className="community-mention-input"><label htmlFor={id}>{label}</label><textarea ref={input} id={id} rows={rows} maxLength={2000} required disabled={disabled} value={value} placeholder="Viết chia sẻ… Gõ @ để nhắc tên" aria-autocomplete="list" aria-controls={queryValid && users.length?listId:undefined} aria-activedescendant={queryValid && users.length?`${listId}-${active}`:undefined} onChange={event=>{
  onChange(event.target.value);const end=event.target.selectionStart;const match=/(?:^|\s)@([^@\n]{1,60})$/.exec(event.target.value.slice(0,end));setUsers([]);setQuery(match?{text:match[1],start:end-match[1].length-1,end}:null)
 }} onKeyDown={event=>{
  if(!queryValid || !users.length)return
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();setQuery(null)}
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setActive(index=>(index+(event.key==='ArrowDown'?1:users.length-1))%users.length)}
  if(event.key==='Enter'){event.preventDefault();choose(users[active])}
 }}/>{queryValid && users.length>0 && <div className="community-mention-options" id={listId} role="listbox" aria-label="Người để nhắc tên">{users.map((person,index)=><button type="button" role="option" aria-selected={index===active} id={`${listId}-${index}`} key={person.id} onMouseDown={event=>event.preventDefault()} onClick={()=>choose(person)}>@{person.name}</button>)}</div>}</div>
}
