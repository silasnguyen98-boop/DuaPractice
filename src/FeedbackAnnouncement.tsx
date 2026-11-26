import { ArrowRight, MessageSquare, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import './FeedbackAnnouncement.css'

export type SiteAnnouncement = {
  enabled: boolean
  message: string
  linkLabel: string
  href: string
  revision: number
}

const dismissalKey = 'dua:site-announcement:dismissed'

export default function FeedbackAnnouncement() {
  const [banner, setBanner] = useState<SiteAnnouncement | null>(null)
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(dismissalKey) }
    catch { return null }
  })

  useEffect(() => {
    const request = new AbortController()
    fetch('/api/site-announcement', { signal: request.signal, cache: 'no-store' })
      .then(async response => {
        if (response.ok && (response.headers.get('content-type') ?? '').includes('application/json')) {
          const result = await response.json()
          setBanner(result.banner)
        }
      })
      .catch(() => {})
    return () => request.abort()
  }, [])

  if (!banner?.enabled || dismissed === String(banner.revision)) return null

  function dismiss() {
    const revision = String(banner!.revision)
    setDismissed(revision)
    try { localStorage.setItem(dismissalKey, revision) }
    catch { /* The banner still closes for this view. */ }
  }

  return (
    <aside className="feedback-announcement" aria-label="Thông báo DUA Edu">
      <div className="feedback-announcement-inner">
        <MessageSquare size={17} aria-hidden="true" />
        <p>{banner.message.split(/(30 ngày Plus)/).map((part, index) => part === '30 ngày Plus' ? <strong key={index}>{part}</strong> : part)}</p>
        <a href={banner.href}>{banner.linkLabel} <ArrowRight size={15} aria-hidden="true" /></a>
        <button type="button" aria-label="Đóng thông báo" onClick={dismiss}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}
