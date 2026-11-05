import {useEffect, useRef, useState} from 'react'
import {useAuth} from './authState'
import LoadingScreen from './LoadingScreen'
import type {NotificationDraft, NotificationFeed, NotificationItem} from './notificationModel'
import {notificationAudiences, type NotificationAudience} from './notificationModel'
import './Notifications.css'

const empty = ():NotificationDraft => ({title:'',body:'',link:'',ctaLabel:'',audience:'all'})
export default function AdminNotifications({reload}: {reload:number}) {
  const {refresh} = useAuth()
  const [data,setData] = useState<NotificationFeed|null>(null), [draft,setDraft] = useState<NotificationDraft>(empty)
  const [selected,setSelected] = useState<string|null>(null), [published,setPublished] = useState(false)
  const [page,setPage] = useState(1), [version,setVersion] = useState(0), [loading,setLoading] = useState(true)
  const [saving,setSaving] = useState(false), [error,setError] = useState(''), [loadError,setLoadError] = useState(''), [notice,setNotice] = useState(''), [deleting,setDeleting] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    const controller = new AbortController()
    void (async () => {
      try {
        const response = await fetch(`/api/admin/notifications?page=${page}`, {cache:'no-store',signal:controller.signal})
        if (response.status === 401 || response.status === 403) void refresh()
        if (!response.ok) throw new Error('Chưa tải được danh sách thông báo. Hãy bấm Làm mới để thử lại.')
        const result = await response.json() as NotificationFeed
        if (!controller.signal.aborted) {setData(result); setLoadError('')}
      } catch (failure) {if (!controller.signal.aborted) setLoadError(failure instanceof Error ? failure.message : 'Chưa tải được thông báo.')}
      finally {if (!controller.signal.aborted) setLoading(false)}
    })()
    return () => controller.abort()
  }, [page,reload,version,refresh])
  function select(item?:NotificationItem) {
    setSelected(item?.id ?? null); setDraft(item ? {title:item.title,body:item.body,link:item.link,ctaLabel:item.ctaLabel ?? '',audience:item.audience ?? 'all'} : empty()); setPublished(Boolean(item?.publishedAt)); setDeleting(false); setError(''); setNotice('')
  }
  async function request(path:string, method:string, body?:NotificationDraft) {
    const response = await fetch(path,{method,headers:{'Content-Type':'application/json'},...(body ? {body:JSON.stringify(body)} : {})})
    if (response.status === 401 || response.status === 403) void refresh()
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || 'Chưa lưu được thông báo. Vui lòng thử lại.')
    return result
  }
  async function save(send = false) {
    if (!form.current?.reportValidity()) return
    setSaving(true); setError(''); setNotice('')
    let saved = false
    try {
      const result = await request(`/api/admin/notifications${selected ? `/${selected}` : ''}`,selected ? 'PATCH' : 'POST',draft)
      setSelected(result.id); saved = true
      if (send) {
        await request(`/api/admin/notifications/${result.id}/publish`,'POST')
        setPublished(true); setNotice(draft.audience && draft.audience !== 'all' ? `Đã gửi thông báo cho nhóm ${notificationAudiences[draft.audience]}.` : 'Đã gửi thông báo cho mọi người.')
      } else setNotice(published ? 'Đã lưu thay đổi thông báo.' : 'Đã lưu bản nháp. Chưa gửi cho người dùng.')
      window.dispatchEvent(new Event('datalab-notifications-changed'))
    } catch (failure) {setError((send && saved ? 'Bản nháp đã được lưu. ' : '') + (failure instanceof Error ? failure.message : 'Chưa gửi được thông báo.'))}
    finally {if (saved) {setPage(1); setVersion(value => value + 1)} setSaving(false)}
  }
  async function remove() {
    if (!selected) return
    setSaving(true); setError(''); setNotice('')
    try {
      await request(`/api/admin/notifications/${selected}`,'DELETE')
      select(); setNotice('Đã xóa thông báo.'); setPage(1); setVersion(value => value + 1)
      window.dispatchEvent(new Event('datalab-notifications-changed'))
    } catch (failure) {setError(failure instanceof Error ? failure.message : 'Chưa xóa được thông báo.')}
    finally {setSaving(false)}
  }
  return <section className="notification-admin" aria-label="Quản lý thông báo">
    <button disabled={saving} onClick={() => select()}>Soạn thông báo mới</button>
    {error && <p role="alert" className="auth-error">{error}</p>}{notice && <p role="status" className="admin-notice">{notice}</p>}
    <div className="notification-admin-layout"><div>{loading && !data ? <LoadingScreen compact message="Đang tải thông báo…"/> : loadError ? <p role="alert">{loadError}</p> : data && <><p>{data.total} thông báo</p><nav className="notification-admin-list" aria-label="Danh sách thông báo">{data.items.map(item => <button key={item.id} disabled={saving} aria-pressed={selected === item.id} onClick={() => select(item)}><strong>{item.title}</strong>{item.publishedAt && <small className="notification-read-count">{(item.readCount ?? 0).toLocaleString('vi-VN')} người đã đọc</small>}<small>Người nhận: {notificationAudiences[item.audience ?? 'all']}</small><small className={item.publishedAt ? 'notification-published' : ''}>{item.publishedAt ? `Đã gửi · ${new Date(item.publishedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}` : 'Bản nháp · Chưa gửi'}</small></button>)}</nav>{!data.items.length && <p>Chưa có thông báo. Soạn bản nháp đầu tiên để bắt đầu.</p>}{(data.total > data.pageSize || page > 1) && <div className="admin-pagination"><button disabled={saving || page <= 1} onClick={() => setPage(value => value - 1)}>Trang trước</button><span>Trang {page}</span><button disabled={saving || page * data.pageSize >= data.total} onClick={() => setPage(value => value + 1)}>Trang sau</button></div>}</>}</div>
      <form className="notification-editor" ref={form} aria-label="Soạn thông báo" onSubmit={event => {event.preventDefault(); void save()}}><h2>{published ? 'Chỉnh sửa thông báo đã gửi' : selected ? 'Chỉnh sửa bản nháp' : 'Soạn thông báo'}</h2><p>Khi gửi, thông báo cũng được đẩy đến thiết bị đã bật nhận của đúng nhóm người nhận, kể cả khi họ đã đóng web. Chỉnh sửa thông báo đã gửi sẽ không đẩy lại.</p><fieldset disabled={saving}>
        <p>Số người đã đọc được tính theo tài khoản đăng nhập đã xem thông báo trên màn hình ít nhất 1 giây. Mỗi tài khoản tính một lần; bắt đầu ghi nhận từ khi cập nhật tính năng.</p>
        <label>Người nhận thông báo<select value={draft.audience ?? 'all'} onChange={event => setDraft({...draft,audience:event.target.value as NotificationAudience})}>{Object.entries(notificationAudiences).map(([value,label]) => <option value={value} key={value}>{label}</option>)}</select></label>
        {draft.audience === 'vip' && <p>Nhóm VIP sẽ nhận thông báo khi hệ thống bổ sung hạng tài khoản VIP.</p>}
        <label>Tiêu đề thông báo<input required maxLength={160} value={draft.title} onChange={event => setDraft({...draft,title:event.target.value})}/></label>
        <label>Nội dung thông báo<textarea required maxLength={5000} rows={8} value={draft.body} onChange={event => setDraft({...draft,body:event.target.value})}/></label>
        <label>Nội dung nút CTA<input maxLength={60} placeholder="Xem thêm" value={draft.ctaLabel ?? ''} onChange={event => setDraft({...draft,ctaLabel:event.target.value})}/></label>
        <p>Ví dụ: Vào học ngay, Xem lớp học, Tải tài liệu. Để trống sẽ dùng “Xem thêm”. CTA chỉ hiển thị khi có liên kết.</p>
        <label>Liên kết xem thêm (tùy chọn)<input type="url" maxLength={2048} placeholder="https://…" value={draft.link} onChange={event => setDraft({...draft,link:event.target.value})}/></label>
        <p>{published ? 'Sửa nội dung sẽ cập nhật thông báo hiện có, không tạo thêm lượt thông báo chưa đọc.' : 'Bản nháp chỉ admin xem được. Bấm Gửi để hiển thị trên chuông của nhóm đã chọn. Người đang mở website sẽ nhận cập nhật trong khoảng 1 phút.'}</p>
        <div className="notification-admin-actions"><button type="submit">{saving ? 'Đang lưu…' : published ? 'Lưu thay đổi' : 'Lưu bản nháp'}</button>{!published && <button className="notification-send" type="button" onClick={() => void save(true)}>{!draft.audience || draft.audience === 'all' ? 'Gửi cho mọi người' : `Gửi cho ${notificationAudiences[draft.audience]}`}</button>}{selected && <button className="notification-delete" type="button" onClick={() => setDeleting(true)}>Xóa thông báo</button>}</div>
        {deleting && <div className="notification-admin-confirm"><p>Xóa “{draft.title}”? Thông báo này sẽ không còn xuất hiện trên chuông.</p><div className="notification-admin-actions"><button className="notification-delete" type="button" onClick={() => void remove()}>Xác nhận xóa</button><button type="button" onClick={() => setDeleting(false)}>Hủy</button></div></div>}
      </fieldset></form>
    </div>
  </section>
}
