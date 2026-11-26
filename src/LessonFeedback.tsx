import {useEffect,useId,useRef,useState} from 'react'
import {Star,MessageSquareText} from 'lucide-react'
import './LessonFeedback.css'
import feedbackChoices from './lessonFeedbackChoices.json'
const clarity=['','Rất khó hiểu','Khó hiểu','Tạm hiểu','Dễ hiểu','Rất dễ hiểu']
const {reasons,steps}=feedbackChoices
export default function LessonFeedback({course,lesson,userId,onContinue}:{course:string;lesson:string;userId:string;onContinue?:()=>void}){
 const [stars,setStars]=useState(0),[comment,setComment]=useState(''),[tags,setTags]=useState<string[]>([])
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[saved,setSaved]=useState(false),[error,setError]=useState(''),[retry,setRetry]=useState(0)
 const skipKey=`lesson-feedback-skip:${userId}:${course}:${lesson}`
 const [skipped,setSkipped]=useState(()=>{try{return sessionStorage.getItem(skipKey)==='true'}catch{return false}})
 const heading=useId(),note=useId(),lock=useRef(false)
 useEffect(()=>{
  const controller=new AbortController()
  void fetch(`/api/learning/lesson-feedback?${new URLSearchParams({course,lesson})}`,{signal:controller.signal,cache:'no-store'}).then(async response=>{
   const data=await response.json();if(!response.ok)throw Error(data.error??'Chưa tải được đánh giá.')
   if(controller.signal.aborted)return
   if(data.feedback){setStars(data.feedback.stars);setComment(data.feedback.comment);setTags(data.feedback.tags);setSaved(true)}
  }).catch(reason=>{if(!controller.signal.aborted)setError(reason instanceof Error?reason.message:'Chưa tải được đánh giá.')}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
  return()=>controller.abort()
 },[course,lesson,retry])
 async function send(){
  if(lock.current||!stars)return
  lock.current=true;setBusy(true);setError('')
  try{
   const response=await fetch('/api/learning/lesson-feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({course,lesson,stars,comment,tags})})
   const data=await response.json();if(!response.ok)throw Error(data.error??'Chưa gửi được đánh giá. Bạn thử lại nhé.')
   setSaved(true);window.dispatchEvent(new Event('datalab-notifications-changed'));onContinue?.()
  }catch(reason){setError(reason instanceof Error?reason.message:'Chưa gửi được đánh giá. Bạn thử lại nhé.')}
  finally{lock.current=false;setBusy(false)}
 }
 function skip(){try{sessionStorage.setItem(skipKey,'true')}catch{/* Optional local preference. */}setSkipped(true);onContinue?.()}
 if(skipped)return <button type="button" className="lesson-feedback-reopen" onClick={()=>{try{sessionStorage.removeItem(skipKey)}catch{/* Optional preference. */}setSkipped(false)}}>Đánh giá bài học</button>
 return <section className="lesson-feedback" aria-labelledby={heading}><div className="lesson-feedback-inner">
  {saved?<><p id={heading} role="status">Cảm ơn bạn đã đánh giá bài học {stars}/5 sao.</p><div className="lesson-feedback-actions"><button type="button" onClick={()=>setSaved(false)}>Sửa đánh giá</button>{onContinue&&<button type="button" onClick={onContinue}>Sang bài tiếp</button>}</div></>:<div className="lesson-feedback-layout"><div className="lesson-feedback-assessment">
   <h3 id={heading}>Bài này có dễ hiểu không?</h3>
   <p className="lesson-feedback-note">Đánh giá tùy chọn, không ảnh hưởng tiến độ học.</p>
   {loading?<p role="status">Đang tải đánh giá…</p>:<>
    <fieldset disabled={busy} className="lesson-feedback-stars"><legend className="sr-only">Mức độ dễ hiểu của bài học</legend>{[1,2,3,4,5].map(value=><label key={value} title={`${value}/5 sao`}><input type="radio" name={`stars-${heading}`} value={value} aria-label={`${value} sao`} checked={stars===value} onChange={()=>{setStars(value);if(value>3)setTags([])}}/><Star size={28} aria-hidden="true" fill={value<=stars?'currentColor':'none'}/></label>)}<span aria-live="polite">{stars?`${stars}/5 · ${clarity[stars]}`:'1 = Rất khó hiểu · 5 = Rất dễ hiểu'}</span></fieldset>
    {stars>0&&stars<=3&&<fieldset className="lesson-feedback-tags" disabled={busy}><legend>Điều gì cần cải thiện? (Không bắt buộc)</legend>{reasons.map(tag=><label key={tag}><input type="checkbox" checked={tags.includes(tag)} onChange={()=>setTags(current=>current.includes(tag)?current.filter(t=>t!==tag):[...current,tag])}/>{tag}</label>)}</fieldset>}

    {stars>0&&stars<=3&&<fieldset className="lesson-feedback-tags" disabled={busy}>
      <legend>Bạn vướng ở bước nào? (Không bắt buộc)</legend>
      {steps.map(step=><label key={step}>
        <input type="radio" name={`feedback-step-${heading}`} checked={tags.includes(step)} onChange={()=>setTags(current=>[...current.filter(tag=>!steps.includes(tag)),step])}/>
        {step.replace('Bước vướng: ','')}
      </label>)}
      {tags.some(tag=>steps.includes(tag))&&<button type="button" onClick={()=>setTags(current=>current.filter(tag=>!steps.includes(tag)))}>Bỏ chọn bước</button>}
    </fieldset>}
   </>}
   </div><div className="lesson-feedback-writing">
   {!loading&&<div className="lesson-feedback-comment"><label className="lesson-feedback-label" htmlFor={note}><MessageSquareText size={16} aria-hidden="true"/>Góp ý thêm <small>Không bắt buộc</small></label><div className="feedback-composer"><textarea id={note} aria-describedby={`${note}-count`} value={comment} maxLength={2000} rows={3} disabled={busy} onChange={event=>setComment(event.target.value)} placeholder="Chia sẻ điều bạn muốn bài học làm rõ hơn…"/><div className="feedback-composer-footer"><span>Mỗi góp ý đều giúp bài học tốt hơn.</span><span id={`${note}-count`}>{comment.length.toLocaleString('vi-VN')}/2.000</span></div></div></div>}
   {error&&<p className="lesson-feedback-error" role="alert">{error} <button type="button" disabled={busy} onClick={()=>{setLoading(true);setError('');setRetry(value=>value+1)}}>Tải lại đánh giá</button></p>}
   <div className="lesson-feedback-actions"><button type="button" disabled={busy||loading||!stars} onClick={()=>void send()}>{busy?'Đang gửi…':onContinue?'Gửi & sang bài tiếp':'Gửi đánh giá'}</button><button type="button" disabled={busy} onClick={skip}>Bỏ qua</button></div>
  </div></div>}
 </div></section>
}
