import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { SiteAnnouncement } from './FeedbackAnnouncement'
import './FeedbackAnnouncement.css'

const endpoint = '/api/admin/site-announcement'

async function requestBanner(banner?: SiteAnnouncement, signal?: AbortSignal): Promise<SiteAnnouncement> {
  const response = await fetch(endpoint, {
    cache: 'no-store',
    signal,
    ...(banner && { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(banner) }),
  })
  const result = await response.json()
  if (!response.ok) throw Error(result.error ?? 'Không thể lưu banner.')
  return result.banner
}

export default function AdminSiteAnnouncement() {
  const [banner, setBanner] = useState<SiteAnnouncement | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function load(signal?: AbortSignal) {
    setLoading(true)
    setNotice('')
    setError('')
    try { setBanner(await requestBanner(undefined, signal)) }
    catch (failure) { if (!signal?.aborted) setError(failure instanceof Error ? failure.message : 'Không tải được banner.') }
    finally { if (!signal?.aborted) setLoading(false) }
  }

  useEffect(() => {
    const request = new AbortController()
    void load(request.signal)
    return () => request.abort()
  }, [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!banner || saving) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      setBanner(await requestBanner(banner))
      setNotice('Đã lưu banner.')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Không lưu được banner.') }
    finally { setSaving(false) }
  }

  return (
    <section className="admin-panel admin-site-announcement">
      <header className="admin-panel-heading">
        <div><h2>Banner dưới navbar</h2><p>Hiển thị tại Trang chủ, Lộ trình, Tự học và Thực hành.</p></div>
      </header>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      {loading ? <p role="status">Đang tải banner…</p> : <>
        {banner && <form onSubmit={save}>
          <label><input type="checkbox" checked={banner.enabled} onChange={event => setBanner({...banner, enabled: event.target.checked})} disabled={saving} /> Hiển thị banner</label>
          <label>Nội dung <input required maxLength={140} value={banner.message} onChange={event => setBanner({...banner, message: event.target.value})} disabled={saving} /></label>
          <label>Nhãn nút <input required maxLength={28} value={banner.linkLabel} onChange={event => setBanner({...banner, linkLabel: event.target.value})} disabled={saving} /></label>
          <label>Đường dẫn <input required maxLength={400} placeholder="/community/feedback hoặc https://…" value={banner.href} onChange={event => setBanner({...banner, href: event.target.value})} disabled={saving} /></label>
          <button type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu banner'}</button>
        </form>}
        {error && <button type="button" disabled={saving} onClick={() => void load()}>Tải lại cấu hình</button>}
      </>}
    </section>
  )
}
