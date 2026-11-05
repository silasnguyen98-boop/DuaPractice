import {useLayoutEffect,useRef,useState} from 'react'
import {Eye,PenLine,Undo2,Redo2} from 'lucide-react'
import './LessonDocumentEditor.css'
export type LessonField={path:string[];label:string;value:string}
type Point={index:number;offset:number}
const headings=new Set(['title','heading','contrastTitle'])
export default function LessonDocumentEditor({fields,disabled,onChange}:{fields:LessonField[];disabled:boolean;onChange:(index:number,value:string)=>void}){
 const root=useRef<HTMLDivElement>(null),latest=useRef(fields),change=useRef(onChange)
 const history=useRef<string[][]>([]),future=useRef<string[][]>([])
 const [preview,setPreview]=useState(false),[version,setVersion]=useState(0)
 const [historyState,setHistoryState]=useState({undo:false,redo:false})
 function blocks(){return Array.from(root.current?.querySelectorAll<HTMLElement>('[data-field]')??[])}
 function setText(block:HTMLElement,text:string){block.textContent=text;if(text.endsWith('\n'))block.append(document.createElement('br'))}
 function values(){return blocks().map(block=>(block.textContent??''))}
 function commit(){values().forEach((value,index)=>{if(value!==latest.current[index]?.value)change.current(index,value)});setHistoryState({undo:history.current.length>0,redo:future.current.length>0});setVersion(v=>v+1)}
 function checkpoint(){history.current.push(values());if(history.current.length>100)history.current.shift();future.current=[]}
 function apply(snapshot:string[]){blocks().forEach((block,index)=>{setText(block,snapshot[index]??'')});commit()}
 function undo(){const previous=history.current.pop();if(previous){future.current.push(values());apply(previous)}}
 function redo(){const next=future.current.pop();if(next){history.current.push(values());apply(next)}}
 useLayoutEffect(()=>{
  latest.current=fields;change.current=onChange
  const node=root.current;if(!node)return
  if(!node.children.length){
   fields.forEach((field,index)=>{
    const key=field.path.at(-1)!,heading=headings.has(key)
    const block=document.createElement(heading?(index===0?'h2':'h3'):field.path.includes('code')||key==='example'?'pre':'p')
    block.dataset.field=String(index);setText(block,field.value)
    if(field.path.includes('goals')||field.path.includes('checks'))block.className='lesson-document-list-item'
    node.append(block)
   })
  }else if(!node.contains(document.activeElement)){
   blocks().forEach((block,index)=>{if((block.textContent??'')!==fields[index]?.value)setText(block,fields[index]?.value??'')})
  }
 },[fields,preview,version,onChange])
 function point(node:Node|null,offset:number):Point|null{
  const element=node instanceof Element?node:node?.parentElement
  const block=element?.closest<HTMLElement>('[data-field]')
  if(!block||!root.current?.contains(block))return null
  const range=document.createRange();range.selectNodeContents(block);range.setEnd(node!,offset)
  return {index:Number(block.dataset.field),offset:range.toString().length}
 }
 function selection(){
  const selected=window.getSelection();if(!selected?.rangeCount)return null
  const range=selected.getRangeAt(0)
  if(!range.collapsed&&range.startContainer===root.current&&range.endContainer===root.current){const list=blocks();if(!list.length)return null;return {start:{index:0,offset:0},end:{index:list.length-1,offset:(list.at(-1)!.textContent??'').length}}}
  const start=point(range.startContainer,range.startOffset),end=point(range.endContainer,range.endOffset)
  return start&&end?{start,end}:null
 }
 function caret(index:number,offset:number){
  const block=blocks()[index];if(!block)return
  const walk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);let text=walk.nextNode(),remaining=offset
  while(text&&remaining>text.textContent!.length){remaining-=text.textContent!.length;text=walk.nextNode()}
  const range=document.createRange()
  if(text)range.setStart(text,Math.min(remaining,text.textContent!.length));else range.setStart(block,0)
  range.collapse(true);const selected=window.getSelection();selected?.removeAllRanges();selected?.addRange(range)
 }
 function replace(text:string){
  const selected=selection();if(!selected)return
  checkpoint();const list=blocks(),{start,end}=selected
  const prefix=(list[start.index].textContent??'').slice(0,start.offset),suffix=(list[end.index].textContent??'').slice(end.offset)
  setText(list[start.index],prefix+text+suffix)
  for(let i=start.index+1;i<=end.index;i++)setText(list[i],'')
  caret(start.index,prefix.length+text.length);commit()
 }
 return <div className="lesson-document"><div className="lesson-document-toolbar"><div role="group" aria-label="Chế độ biên tập"><button type="button" aria-pressed={!preview} onClick={()=>setPreview(false)}><PenLine size={15}/>Soạn bài</button><button type="button" aria-pressed={preview} onClick={()=>setPreview(true)}><Eye size={15}/>Xem trước</button></div>{!preview&&<div className="lesson-document-history"><button type="button" aria-label="Hoàn tác" disabled={disabled||!historyState.undo} onClick={undo}><Undo2 size={16}/></button><button type="button" aria-label="Làm lại" disabled={disabled||!historyState.redo} onClick={redo}><Redo2 size={16}/></button></div>}</div><div className={`lesson-document-paper${preview?' is-preview':''}`}><div ref={root} className="lesson-document-canvas" role="textbox" aria-label="Nội dung toàn bộ bài học" aria-multiline="true" aria-readonly={preview||disabled} contentEditable={!preview&&!disabled} suppressContentEditableWarning spellCheck={false}
 onBeforeInput={event=>{
  if(preview||disabled)return
  const input=event.nativeEvent as InputEvent,selected=selection()
  if(selected&&selected.start.index!==selected.end.index){event.preventDefault();replace(input.data??'');return}
  checkpoint()
 }}
 onDrop={event=>event.preventDefault()}
 onInput={commit}
 onPaste={event=>{if(preview||disabled)return;event.preventDefault();replace(event.clipboardData.getData('text/plain'))}}
 onCut={event=>{if(preview||disabled)return;const selected=selection();if(selected&&selected.start.index!==selected.end.index){event.preventDefault();event.clipboardData.setData('text/plain',window.getSelection()?.toString()??'');replace('')}}}
 onKeyDown={event=>{
  if(preview||disabled)return
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();if(event.shiftKey)redo();else undo();return}
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='y'){event.preventDefault();redo();return}
  if(event.key==='Enter'){event.preventDefault();replace('\n');return}
  if(event.key==='Backspace'||event.key==='Delete'){
   const selected=selection();if(!selected)return
   const {start,end}=selected,list=blocks()
   if(start.index!==end.index){event.preventDefault();replace('');return}
   if(start.offset===end.offset&&((event.key==='Backspace'&&start.offset===0)||(event.key==='Delete'&&end.offset===(list[end.index].textContent??'').length))){event.preventDefault()}
  }
 }}/></div><p className="lesson-document-hint">{preview?'Bản xem trước nội dung đang soạn.':'Soạn trực tiếp trong bài. Enter để xuống dòng; Ctrl/Cmd + Z để hoàn tác.'}</p></div>
}
