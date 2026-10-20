import {useEffect, useRef, useState} from 'react'
import {createPortal} from 'react-dom'
import {Award, ArrowRight, Sparkles, X} from 'lucide-react'
import {useAuth} from './authState'
import './BadgeCelebration.css'
type Badge = {id:string; name:string; detail:string}
export default function BadgeCelebration() {
  const {user}=useAuth()
  return user ? <CelebrationSession key={user.id}/> : null
}
function CelebrationSession() {
  const [badges,setBadges]=useState<Badge[]>([]),[saving,setSaving]=useState(false),[error,setError]=useState('')
  const close=useRef<HTMLButtonElement>(null)
  const badge=badges[0]
  const badgeId=badge?.id
  useEffect(()=>{
    let alive=true
    const controller=new AbortController()
    const load=async()=>{
      if(document.visibilityState==='hidden')return
      try {
        const response=await fetch('/api/learning/badges',{signal:controller.signal,cache:'no-store'})
        if(!response.ok)return
        const data=await response.json()
        if(alive && Array.isArray(data.badges))setBadges(data.badges)
      } catch {/* Retry on focus or the next poll. */}
    }
    void load()
    const refresh=()=>void load(), interval=setInterval(refresh,30000)
    window.addEventListener('focus',refresh)
    window.addEventListener('datalab-progress-saved',refresh)
    return()=>{alive=false;controller.abort();clearInterval(interval);window.removeEventListener('focus',refresh);window.removeEventListener('datalab-progress-saved',refresh)}
  },[])
  useEffect(()=>{
    if(!badgeId)return
    const previous=document.activeElement as HTMLElement|null
    close.current?.focus()
    window.dispatchEvent(new Event('datalab-notifications-changed'))
    return()=>previous?.focus()
  },[badgeId])
  async function dismiss(visit=false) {
    if(saving)return
    setSaving(true);setError('')
    try {
      const response=await fetch('/api/learning/badges',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:badge.id})})
      if(!response.ok)throw new Error()
      setBadges(current=>current.filter(item=>item.id!==badge.id))
      if(visit)window.location.assign('/profile#badges')
    } catch {setError('Chưa lưu được. Bạn thử lại nhé.')} finally {setSaving(false)}
  }
  if(!badge)return null
  return createPortal(<div className="badge-celebration-backdrop"><section className="badge-celebration" role="dialog" aria-modal="true" aria-labelledby="badge-celebration-title" aria-describedby="badge-celebration-detail" onKeyDown={event=>{
    if(event.key==='Escape'){event.preventDefault();void dismiss()}
    if(event.key==='Tab'){
      const buttons=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
      const first=buttons[0],last=buttons[buttons.length-1]
      if(event.shiftKey && document.activeElement===first){event.preventDefault();last?.focus()}
      else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus()}
    }
  }}><button ref={close} className="badge-celebration-close" aria-label="Đóng chúc mừng" disabled={saving} onClick={()=>void dismiss()}><X size={20}/></button><div className="badge-celebration-art" aria-hidden="true"><Sparkles className="badge-sparkle"/><Award size={68}/></div><p className="badge-celebration-kicker">MỘT CỘT MỐC MỚI!</p><h2 id="badge-celebration-title">Bạn làm được rồi!</h2><p id="badge-celebration-detail">Chúc mừng bạn đã mở khóa huy hiệu</p><h3>{badge.name}</h3><p>{badge.detail}. Mỗi bước nhỏ đều đáng tự hào.</p>{badges.length>1 && <small>Còn {badges.length-1} huy hiệu đang chờ bạn khám phá</small>}{error&&<p role="alert">{error}</p>}<button className="badge-celebration-primary" disabled={saving} onClick={()=>void dismiss(true)}>Xem bộ sưu tập <ArrowRight size={17}/></button><button className="badge-celebration-secondary" disabled={saving} onClick={()=>void dismiss()}>{saving?'Đang lưu…':badges.length>1?'Khám phá huy hiệu tiếp theo':'Tiếp tục hành trình'}</button></section></div>,document.body)
}
