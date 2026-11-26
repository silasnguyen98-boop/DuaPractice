import {useCallback,useEffect,useRef,useState} from 'react'
import {ArrowRight,CheckCircle2} from 'lucide-react'
import './PracticeCompletion.css'
export default function PracticeCompletion({nextLesson,onNext,disabled}:{nextLesson?:{title:string};onNext:()=>void;disabled:boolean}) {
 const [seconds,setSeconds]=useState(5),[paused,setPaused]=useState(true),[visible,setVisible]=useState(()=>document.visibilityState!=='hidden')
 const latestNext=useRef(onNext),advanced=useRef(false)
 useEffect(()=>{latestNext.current=onNext},[onNext])
 useEffect(()=>{const update=()=>setVisible(document.visibilityState!=='hidden');document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[])
 const advance=useCallback(()=>{
  if(disabled||!nextLesson||advanced.current)return
  advanced.current=true;latestNext.current()
  requestAnimationFrame(()=>document.querySelector('.lesson-panel')?.scrollIntoView({block:'start',behavior:'instant'}))
 },[disabled,nextLesson])
 useEffect(()=>{
  if(disabled||paused||!visible||!nextLesson||seconds===0)return
  const timer=setTimeout(()=>setSeconds(value=>value-1),1000)
  return()=>clearTimeout(timer)
 },[disabled,paused,visible,nextLesson,seconds])
 useEffect(()=>{if(seconds===0&&!paused&&visible)advance()},[seconds,paused,visible,advance])
 return <div className="success-banner practice-completion"><div><CheckCircle2 size={18}/><span>Đáp án đúng! Bạn đã hoàn thành bài này.{!nextLesson?<small>Đây là bài cuối trong khóa thực hành.</small>:<small role="status">{paused?'Bạn có thể xem lại bài làm trước khi sang bài tiếp theo.':!visible?'Sẽ tiếp tục đếm khi bạn quay lại trang.':`Tự sang bài tiếp theo sau ${seconds} giây.`}</small>}</span></div>{nextLesson&&<div className="practice-completion-actions"><button type="button" disabled={disabled} title={nextLesson.title} onClick={advance}>Bài tiếp theo<ArrowRight size={16}/></button><button className="practice-auto-pause" type="button" aria-pressed={!paused} disabled={disabled} onClick={()=>{if(paused)setSeconds(5);setPaused(value=>!value)}}>{paused?'Bật tự chuyển':'Ở lại xem kết quả'}</button></div>}</div>
}
