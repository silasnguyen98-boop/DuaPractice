import AccountTierBadge from './AccountTierBadge'
/* oxlint-disable react/set-state-in-effect -- Clear stale roster data when switching filters. */
import { useEffect, useState } from 'react'
import { useAuth } from './authState'
import LoadingScreen from './LoadingScreen'
import {ArrowUpRight, GraduationCap, Search, Users} from 'lucide-react'
import './AdminEnrollments.css'
type Mode = 'open' | 'approval'
type Status = 'pending' | 'approved' | 'rejected'
const statusLabel = {pending:'Chờ duyệt',approved:'Được học',rejected:'Từ chối'}
type Course = { pricing?: 'free' | 'members' | 'paid' | null; priceVnd?: number | null; mode: Mode; approved: number; pending: number; id: string; title: string; kind: string; count: number }
type Learner = { availability?: string | null; zaloPhone?: string | null; role?: string; status: Status; id: string; name: string; email: string; enrolledAt: number; lastStudiedAt: number | null; completedLessons: number }
type Data = { courses: Course[]; course: string; learners: Learner[]; total: number; pageSize: number }
function EnrollmentDate({value}: {value: number | null}) {
  if (value === null) return <span className="enrollment-no-activity">Chưa ghi nhận</span>
  const date = new Date(value)
  return <time dateTime={date.toISOString()}>{date.toLocaleDateString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh', day:'2-digit', month:'2-digit', year:'numeric'})}<small>{date.toLocaleTimeString('vi-VN', {timeZone:'Asia/Ho_Chi_Minh', hour:'2-digit', minute:'2-digit'})}</small></time>
}
export default function AdminEnrollments({ reload, onChanged }: { reload: number; onChanged?:()=>void }) {
  const { refresh } = useAuth()
  const [course, setCourse] = useState(()=>new URLSearchParams(location.search).get('course') || '')
  const [filterStatus, setFilterStatus] = useState(()=>new URLSearchParams(location.search).get('status')==='pending'?'pending':'all')
  const [saving, setSaving] = useState('')
  const [notice, setNotice] = useState('')
  const [mutationVersion, setMutationVersion] = useState(0)
  const [page, setPage] = useState(1)
  const [courseQuery, setCourseQuery] = useState('')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [data, setData] = useState<Data | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError(''); setLoadError('')
    void (async () => {
      try {
        const params = new URLSearchParams({ page: String(page), search, status: filterStatus })
        if (course) params.set('course', course)
        const response = await fetch(`/api/admin/enrollments?${params}`, { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
        if (response.status === 401 || response.status === 403) { void refresh(); throw new Error('Phiên đăng nhập hoặc quyền quản trị đã thay đổi.') }
        if (!response.ok) throw new Error('Chưa tải được danh sách ghi danh. Hãy bấm Làm mới để thử lại.')
        const result = await response.json() as Data
        if (!controller.signal.aborted) { if(page > 1 && !result.learners.length) setPage(Math.max(1,Math.ceil(result.total/result.pageSize))); else setData(result) }
      } catch (failure) { if (!controller.signal.aborted) setLoadError(failure instanceof Error ? failure.message : 'Chưa tải được danh sách ghi danh.') }
      finally { if (!controller.signal.aborted) setLoading(false) }
    })()
    return () => controller.abort()
  }, [course, page, search, filterStatus, reload, refresh, mutationVersion])
  const selected = data?.courses.find(item => item.id === data.course)
  async function mutate(path: string, body: object, key: string, success: string, method: 'PATCH' | 'DELETE' = 'PATCH') {
    setSaving(key); setNotice(''); setError('')
    try {
      const response = await fetch(path, { method, credentials:'same-origin', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) })
      if(response.status===401 || response.status===403) { void refresh(); throw new Error('Phiên đăng nhập hoặc quyền quản trị đã thay đổi.') }
      if(!response.ok) throw new Error('Chưa lưu được thay đổi. Vui lòng thử lại.')
      setPage(1); setMutationVersion(value=>value+1); setNotice(success); window.dispatchEvent(new Event('datalab-enrollment-changed')); onChanged?.()
    } catch(failure) { setError(failure instanceof Error ? failure.message : 'Chưa lưu được thay đổi.') }
    finally { setSaving('') }
  }
  function removeLearner(learner: Learner) {
    if (!data || !window.confirm(`Xóa ghi danh của ${learner.name} (${learner.email}) khỏi lớp ${selected?.title ?? data.course}? Tài khoản và tiến độ học vẫn được giữ lại.`)) return
    void mutate('/api/admin/enrollments', {course:data.course,userId:learner.id},learner.id,'Đã xóa ghi danh của '+learner.name+'.','DELETE')
  }
  const matchingCourses = data?.courses.filter(item => `${item.title} ${item.kind}`.toLocaleLowerCase('vi').includes(courseQuery.trim().toLocaleLowerCase('vi'))) ?? []
  return <section className="admin-enrollments enrollment-workspace" aria-label="Ghi danh lớp học">
    {(error || loadError) && <p className="auth-error" role="alert">{error || loadError}</p>}
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    {data && <div className="admin-enrollment-layout">
      <aside className="enrollment-course-panel">
        <header><div><GraduationCap size={18}/><h2>Lớp học</h2></div><span>{data.courses.length}</span></header>
        <label className="enrollment-course-search"><Search size={15} aria-hidden="true"/><input aria-label="Tìm lớp ghi danh" placeholder="Tìm lớp học…" value={courseQuery} onChange={event => setCourseQuery(event.target.value)}/></label>
        <nav className="admin-enrollment-courses" aria-label="Danh sách lớp và số người ghi danh">
          {matchingCourses.map(item => <button key={item.id} disabled={Boolean(saving)} aria-pressed={item.id === (course || data.course)} onClick={() => {setCourse(item.id); setPage(1); setQuery(''); setSearch(''); setFilterStatus('all'); setNotice('')}}>
            <span><strong>{item.title}</strong><small>{item.kind}{item.pending ? <b className="enrollment-course-pending">{item.pending} chờ duyệt</b> : null}</small></span>
            <span className="admin-enrollment-count" aria-label={`${item.count} người ghi danh`}>{item.count}</span>
          </button>)}
        </nav>
        {!matchingCourses.length && <p className="enrollment-course-empty">Không tìm thấy lớp phù hợp.</p>}
      </aside>
      <div className="admin-enrollment-roster" aria-busy={loading}>
        <header className="enrollment-roster-header"><div><p className="enrollment-course-kind">{selected?.kind}</p><h3>{selected?.title}</h3></div><a className="enrollment-settings-link" href={`/admin?tab=courses&course=${encodeURIComponent(data.course)}`}>Cài đặt lớp<ArrowUpRight size={15}/></a></header>
        <div className="enrollment-summary" aria-label="Thống kê ghi danh">
          <div><span>Tổng ghi danh</span><strong>{selected?.count ?? 0}</strong></div>
          <div><span>Được học</span><strong>{selected?.approved ?? 0}</strong></div>
          <div><span>Chờ duyệt</span><strong>{selected?.pending ?? 0}</strong></div>
        </div>
        <div className="enrollment-roster-toolbar">
          <form className="admin-users-search" onSubmit={event => {event.preventDefault(); setSearch(query.trim()); setPage(1)}}>
            <label><Search size={16} aria-hidden="true"/><input aria-label="Tìm người ghi danh" placeholder="Tìm tên hoặc email trong lớp…" value={query} onChange={event => setQuery(event.target.value)} disabled={Boolean(saving)}/></label><button type="submit" disabled={Boolean(saving)}>Tìm kiếm</button>
          </form>
          <label className="admin-enrollment-filter">Trạng thái<select aria-label="Lọc trạng thái ghi danh" value={filterStatus} disabled={Boolean(saving)} onChange={event => {setFilterStatus(event.target.value); setPage(1)}}><option value="all">Tất cả</option><option value="pending">Chờ duyệt</option><option value="approved">Được học</option><option value="rejected">Từ chối</option></select></label>
        </div>
        {loading ? <LoadingScreen compact message="Đang tải danh sách ghi danh…"/> : !loadError && <>
          {data.learners.length ? <div className="admin-users-scroll"><table className="admin-users-table enrollment-learner-table"><thead><tr><th scope="col">Người học</th><th scope="col">Trạng thái</th><th scope="col">Ghi danh lúc</th><th scope="col">Học gần nhất</th><th scope="col">Hoàn thành</th><th scope="col">Thao tác</th></tr></thead><tbody>
            {data.learners.map(learner => <tr key={learner.id}>
              <td data-label="Người học"><div className="enrollment-learner"><i aria-hidden="true">{learner.name.trim().slice(0,1).toUpperCase()}</i><div><strong>{learner.name} <AccountTierBadge role={learner.role}/></strong><span>{learner.email}</span>{learner.zaloPhone && <span>Zalo: <a href={`tel:${learner.zaloPhone}`}>{learner.zaloPhone}</a></span>}{learner.availability && <span>Lịch rảnh: {learner.availability}</span>}</div></div></td>
              <td data-label="Trạng thái"><span className={`enrollment-status status-${learner.status}`}>{statusLabel[learner.status]}</span></td>
              <td data-label="Ghi danh lúc"><EnrollmentDate value={learner.enrolledAt}/></td>
              <td data-label="Học gần nhất"><EnrollmentDate value={learner.lastStudiedAt}/></td>
              <td data-label="Hoàn thành"><span className="enrollment-lesson-count">{learner.completedLessons}<small> bài</small></span></td>
              <td data-label="Thao tác"><div className="admin-review-actions">{learner.status !== 'approved' && <button disabled={Boolean(saving)} aria-label={`Duyệt ${learner.email}`} onClick={() => void mutate('/api/admin/enrollments', {course:data.course, userId:learner.id, status:'approved'}, learner.id, 'Đã cấp quyền học cho '+learner.name+'.')}>Duyệt</button>}{learner.status !== 'rejected' && <button className="enrollment-reject" disabled={Boolean(saving)} aria-label={`${learner.status === 'approved' ? 'Thu hồi quyền học' : 'Từ chối'} ${learner.email}`} onClick={() => void mutate('/api/admin/enrollments', {course:data.course, userId:learner.id, status:'rejected'}, learner.id, 'Đã cập nhật quyền học của '+learner.name+'.')}>{learner.status === 'approved' ? 'Thu hồi quyền học' : 'Từ chối'}</button>}<button className="enrollment-delete" disabled={Boolean(saving)} aria-label={`Xóa ghi danh ${learner.email}`} onClick={() => removeLearner(learner)}>Xóa</button></div></td>
            </tr>)}
          </tbody></table></div> : <div className="enrollment-roster-empty"><Users size={28}/><h4>{search ? 'Không tìm thấy người học phù hợp trong lớp.' : filterStatus !== 'all' ? 'Không có người học ở trạng thái này.' : 'Lớp chưa có người ghi danh.'}</h4><p>Thử đổi bộ lọc, từ khóa hoặc chọn một lớp khác.</p></div>}
          <footer className="admin-pagination"><span>{data.total} kết quả · Trang {page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}</span><div><button disabled={Boolean(saving) || page <= 1} onClick={() => setPage(value => value - 1)}>Trang trước</button><button disabled={Boolean(saving) || page * data.pageSize >= data.total} onClick={() => setPage(value => value + 1)}>Trang sau</button></div></footer>
        </>}
      </div>
    </div>}
    {!data && loading && <LoadingScreen compact message="Đang tải ghi danh lớp học…"/>}
  </section>
}
