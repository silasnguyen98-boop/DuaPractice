import {BookOpen,Lightbulb} from 'lucide-react'
import './PracticeReadingTabs.css'
export default function PracticeReadingTabs({prefix,guide,onChange,disabled=false}:{prefix:string;guide:boolean;onChange:(guide:boolean)=>void;disabled?:boolean}){
 return <div className="practice-reading-tabs" role="tablist" aria-label="Nội dung bài thực hành" onKeyDown={event=>{
  if(disabled||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return
  event.preventDefault();const next=event.key==='Home'?false:event.key==='End'?true:!guide
  onChange(next);event.currentTarget.querySelector<HTMLButtonElement>(`#${prefix}-${next?'guide':'problem'}-tab`)?.focus()
 }}>
  <button type="button" id={`${prefix}-problem-tab`} role="tab" aria-selected={!guide} aria-controls={`${prefix}-problem-panel`} tabIndex={guide?-1:0} disabled={disabled} onClick={()=>onChange(false)}><BookOpen size={15}/>Đề bài</button>
  <button type="button" id={`${prefix}-guide-tab`} role="tab" aria-selected={guide} aria-controls={`${prefix}-guide-panel`} tabIndex={guide?0:-1} disabled={disabled} onClick={()=>onChange(true)}><Lightbulb size={15}/>Hướng dẫn</button>
 </div>
}
