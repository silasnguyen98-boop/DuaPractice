import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { useAuth } from './authState'
import './CourseShareButton.css'
export default function CourseShareButton({course}: {course: string}) {
  const {user, requestLogin} = useAuth()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [link, setLink] = useState('')
  if (course.startsWith('classes/')) return null
  async function share() {
    if (!user) { requestLogin(); return }
    setBusy(true); setMessage(''); setLink('')
    try {
      const response = await fetch('/api/learning/referral', {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body:JSON.stringify({course})})
      if (!response.ok) throw new Error('Chưa tạo được link chia sẻ. Vui lòng thử lại.')
      const data = await response.json() as {code:string;path:string;count:number;total:number}
      const url = new URL(data.path, window.location.origin)
      url.searchParams.set('ref',data.code); url.searchParams.set('refCourse',course)
      try {
        await navigator.clipboard.writeText(url.href)
        setMessage(`Đã sao chép link · Bạn đã giới thiệu ${data.count} người vào lớp này (${data.total} lượt tổng cộng).`)
      } catch {
        setLink(url.href); setMessage(`Sao chép link bên dưới · Bạn đã giới thiệu ${data.count} người vào lớp này.`)
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Chưa chia sẻ được.') }
    finally { setBusy(false) }
  }
  return <div className="course-share"><button type="button" disabled={busy} onClick={()=>void share()} title="Mỗi người mới được chấp thuận tham gia qua link của bạn sẽ cộng 1 lượt giới thiệu"><Share2 size={15}/>{busy?'Đang tạo link…':'Chia sẻ lớp'}</button>{message&&<small role="status">{message}</small>}{link&&<input aria-label="Link giới thiệu lớp học" readOnly value={link} onFocus={event=>event.currentTarget.select()}/>}</div>
}
