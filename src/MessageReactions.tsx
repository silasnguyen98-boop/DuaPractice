import {useEffect,useId,useRef,useState} from 'react'
import {SmilePlus} from 'lucide-react'
export type ReactionCount={emoji:string;count:number}
export type ReactionUpdate={id:string;reactions:ReactionCount[];myReaction?:string|null;reactionVersion:number}
const choices=[['👍','Thích'],['❤️','Yêu thích'],['😂','Haha'],['😮','Ngạc nhiên'],['😢','Buồn'],['🎉','Chúc mừng']]
export default function MessageReactions({name,reactions=[],myReaction=null,disabled,onSelect}:{name:string;reactions?:ReactionCount[];myReaction?:string|null;disabled:boolean;onSelect:(emoji:string|null)=>Promise<boolean>}){
 const [open,setOpen]=useState(false),area=useRef<HTMLDivElement>(null),toggle=useRef<HTMLButtonElement>(null),id=useId()
 useEffect(()=>{if(!open)return;const outside=(event:PointerEvent)=>{if(!area.current?.contains(event.target as Node))setOpen(false)};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside)},[open])
 async function select(emoji:string){if(await onSelect(myReaction===emoji?null:emoji)){setOpen(false);toggle.current?.focus({preventScroll:true})}}
 return <div ref={area} className="world-chat-reactions" role="group" aria-label={`Cảm xúc cho tin nhắn của ${name}`} onKeyDown={event=>{if(event.key==='Escape'&&open){event.preventDefault();setOpen(false);toggle.current?.focus({preventScroll:true})}}}>
  <div className="world-chat-reaction-chips">{choices.flatMap(([emoji,label])=>{const count=reactions.find(r=>r.emoji===emoji)?.count??0;return count>0?[<button key={emoji} type="button" disabled={disabled} className={myReaction===emoji?'is-selected':''} aria-pressed={myReaction===emoji} aria-label={`${label}: ${count} người`} title={myReaction===emoji?`Bỏ ${label}`:`Thả ${label}`} onClick={()=>void select(emoji)}><span aria-hidden="true">{emoji}</span><span>{count}</span></button>]:[]})}<button ref={toggle} type="button" className="world-chat-reaction-toggle" disabled={disabled} aria-label={`Thả cảm xúc cho tin nhắn của ${name}`} aria-expanded={open} aria-controls={id} onClick={()=>setOpen(value=>!value)}><SmilePlus size={14}/><span>{myReaction?'Đổi cảm xúc':'Thả cảm xúc'}</span></button></div>
  {open&&<div id={id} className="world-chat-reaction-picker" role="group" aria-label="Chọn cảm xúc cho tin nhắn">{choices.map(([emoji,label])=><button key={emoji} type="button" disabled={disabled} aria-label={myReaction===emoji?`Bỏ ${label}`:`Thả ${label}`} aria-pressed={myReaction===emoji} title={myReaction===emoji?`Bỏ ${label}`:label} onClick={()=>void select(emoji)}>{emoji}</button>)}</div>}
 </div>
}
