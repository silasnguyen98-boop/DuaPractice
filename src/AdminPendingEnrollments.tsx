import AccountTierBadge from './AccountTierBadge'
/* oxlint-disable react/set-state-in-effect -- Reset request state when filters change. */
import { useEffect, useState } from 'react'
import { useAuth } from './authState'
import LoadingScreen from './LoadingScreen'

type Request = { availability?: string | null; zaloPhone?: string | null;role?: string; id: string; name: string; email: string; course: string; courseTitle: string; enrolledAt: number}
type PendingCourse = {id: string; title: string; kind: string; pending: number}
type Queue = {courses: PendingCourse[]; requests: Request[]; total: number; page: number; pageSize: number}

export default function AdminPendingEnrollments({reload, onChanged}: {reload: number; onChanged: () => void}) {
  const {refresh} = useAuth()
  const [data, setData] = useState<Queue | null>(null)
  const [course, setCourse] = useState('')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setLoadError('')
    void (async () => {
      try {
        const params = new URLSearchParams({search, page: String(page)})
        if (course) params.set('course', course)
        const response = await fetch(`/api/admin/pending-enrollments?${params}`, {cache: 'no-store', signal: controller.signal})
        if (response.status === 401 || response.status === 403) void refresh()
        if (!response.ok) throw new Error('Chưa tải được yêu cầu chờ duyệt. Hãy bấm Làm mới để thử lại.')
        const result = await response.json() as Queue
        if (!controller.signal.aborted) {
          if (page > 1 && !result.requests.length) setPage(Math.max(1, Math.ceil(result.total / result.pageSize)))
          else setData(result)
        }
      } catch (failure) {
        if (!controller.signal.aborted) setLoadError(failure instanceof Error ? failure.message : 'Chưa tải được yêu cầu chờ duyệt.')
      } finally { if (!controller.signal.aborted) setLoading(false) }
    })()
    return () => controller.abort()
  }, [reload, search, page, course, refresh])

  async function review(request: Request, status: 'approved' | 'rejected' | 'deleted') {
    if (status === 'deleted' && !window.confirm(`Xóa ghi danh của ${request.name} (${request.email}) khỏi lớp ${request.courseTitle}? Tài khoản và tiến độ học vẫn được giữ lại.`)) return
    setSaving(true); setError(''); setNotice('')
    try {
      const response = await fetch('/api/admin/enrollments', {method: status === 'deleted' ? 'DELETE' : 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({course: request.course, userId: request.id, ...(status === 'deleted' ? {} : {status})})})
      if (response.status === 401 || response.status === 403) void refresh()
      if (!response.ok) throw new Error('Chưa lưu được thay đổi. Vui lòng thử lại.')
      setNotice(`${status === 'deleted' ? 'Đã xóa ghi danh của' : status === 'approved' ? 'Đã duyệt' : 'Đã từ chối'} ${request.name} · ${request.courseTitle}.`)
      window.dispatchEvent(new Event('datalab-enrollment-changed'))
      onChanged()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Chưa lưu được thay đổi.')
    } finally { setSaving(false) }
  }

  return <section className="admin-pending-enrollments" aria-label="Yêu cầu chờ duyệt">
    <p>Yêu cầu từ tất cả lớp học, xếp theo thời điểm đăng ký từ cũ đến mới. Một người đăng ký nhiều lớp sẽ có từng yêu cầu riêng.</p>
    {notice && <p role="status" className="admin-notice">{notice}</p>}
    {(error || loadError) && <p role="alert" className="auth-error">{error || loadError}</p>}
    <label className="admin-pending-course-filter">Lớp học
      <select aria-label="Lọc lớp chờ duyệt" value={course} disabled={saving || loading} onChange={event => {setCourse(event.target.value); setPage(1); setNotice(''); setError('')}}>
        <option value="">Tất cả lớp ({data?.courses?.reduce((sum, item) => sum + item.pending, 0) ?? 0} chờ duyệt)</option>
        {data?.courses?.map(item => <option key={item.id} value={item.id}>{item.title} · {item.kind} ({item.pending} chờ duyệt)</option>)}
      </select>
    </label>
    <form className="admin-users-search" onSubmit={event => {event.preventDefault(); setSearch(query.trim()); setPage(1)}}>
      <input aria-label="Tìm người chờ duyệt" placeholder={course ? "Tìm tên hoặc email trong lớp đã chọn" : "Tìm tên hoặc email trong tất cả lớp"} value={query} onChange={event => setQuery(event.target.value)} disabled={saving}/>
      <button type="submit" disabled={saving}>Tìm kiếm</button>
    </form>
    {loading ? <LoadingScreen compact message="Đang tải yêu cầu chờ duyệt…"/> : !loadError && data && <>
      <p><strong>{course ? data.courses?.find(item => item.id === course)?.title : 'Tất cả lớp'}</strong> · {data.total} yêu cầu chờ duyệt{search ? ' khớp tìm kiếm' : ''}</p>
      {data.requests.length ? <div className="admin-users-scroll"><table className="admin-users-table"><thead><tr><th>Người học</th><th>Khóa đăng ký</th><th>Đăng ký lúc</th><th>Xử lý yêu cầu</th></tr></thead><tbody>
        {data.requests.map(request => <tr key={`${request.id}:${request.course}`}>
          <td><strong>{request.name} <AccountTierBadge role={request.role}/></strong><span>{request.email}</span>{request.zaloPhone && <span>Zalo: <a href={`tel:${request.zaloPhone}`}>{request.zaloPhone}</a></span>}{request.availability && <span>Lịch rảnh: {request.availability}</span>}</td>
          <td><a href={`/admin?tab=enrollments&course=${encodeURIComponent(request.course)}`}>{request.courseTitle}</a></td>
          <td>{new Date(request.enrolledAt).toLocaleString('vi-VN', {timeZone: 'Asia/Ho_Chi_Minh'})}</td>
          <td><div className="admin-review-actions">
            <button disabled={saving} aria-label={`Duyệt ${request.email} · ${request.courseTitle}`} onClick={() => void review(request, 'approved')}>Duyệt</button>
            <button disabled={saving} aria-label={`Từ chối ${request.email} · ${request.courseTitle}`} onClick={() => void review(request, 'rejected')}>Từ chối</button>
            <button className="enrollment-delete" disabled={saving} aria-label={`Xóa ghi danh ${request.email} · ${request.courseTitle}`} onClick={() => void review(request, 'deleted')}>Xóa</button>
          </div></td>
        </tr>)}
      </tbody></table></div> : <p>{search ? 'Không tìm thấy yêu cầu chờ duyệt phù hợp.' : course ? 'Lớp này không còn yêu cầu chờ duyệt.' : 'Không còn yêu cầu chờ duyệt.'}</p>}
      <div className="admin-pagination">
        <button disabled={saving || page <= 1} onClick={() => setPage(value => value - 1)}>Trang trước</button>
        <span>Trang {page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}</span>
        <button disabled={saving || page * data.pageSize >= data.total} onClick={() => setPage(value => value + 1)}>Trang sau</button>
      </div>
    </>}
  </section>
}
