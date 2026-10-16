/* oxlint-disable react/set-state-in-effect -- Clear stale roster data when switching filters. */
import { useEffect, useState } from 'react'
import { useAuth } from './authState'
import LoadingScreen from './LoadingScreen'
type Mode = 'open' | 'approval'
type Status = 'pending' | 'approved' | 'rejected'
const statusLabel = {pending:'Chờ duyệt',approved:'Được học',rejected:'Từ chối'}
type Course = { pricing?: 'free' | 'members' | 'paid' | null; priceVnd?: number | null; mode: Mode; approved: number; pending: number; id: string; title: string; kind: string; count: number }
type Learner = { status: Status; id: string; name: string; email: string; enrolledAt: number; lastStudiedAt: number | null; completedLessons: number }
type Data = { courses: Course[]; course: string; learners: Learner[]; total: number; pageSize: number }
const date = (value: number) => new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
export default function AdminEnrollments({ reload, onChanged }: { reload: number; onChanged?:()=>void }) {
  const { refresh } = useAuth()
  const [course, setCourse] = useState(()=>new URLSearchParams(location.search).get('course') || '')
  const [filterStatus, setFilterStatus] = useState(()=>new URLSearchParams(location.search).get('status')==='pending'?'pending':'all')
  const [saving, setSaving] = useState('')
  const [notice, setNotice] = useState('')
  const [mutationVersion, setMutationVersion] = useState(0)
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [data, setData] = useState<Data | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true); setError('')
    void (async () => {
      try {
        const params = new URLSearchParams({ page: String(page), search, status: filterStatus })
        if (course) params.set('course', course)
        const response = await fetch(`/api/admin/enrollments?${params}`, { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
        if (response.status === 401 || response.status === 403) { void refresh(); throw new Error('Phiên đăng nhập hoặc quyền quản trị đã thay đổi.') }
        if (!response.ok) throw new Error('Chưa tải được danh sách ghi danh. Hãy bấm Làm mới để thử lại.')
        const result = await response.json() as Data
        if (!controller.signal.aborted) setData(result)
      } catch (failure) { if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Chưa tải được danh sách ghi danh.') }
      finally { if (!controller.signal.aborted) setLoading(false) }
    })()
    return () => controller.abort()
  }, [course, page, search, filterStatus, reload, refresh, mutationVersion])
  const selected = data?.courses.find(item => item.id === data.course)
  async function mutate(path: string, body: object, key: string, success: string) {
    setSaving(key); setNotice(''); setError('')
    try {
      const response = await fetch(path, { method:'PATCH', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) })
      if(response.status===401 || response.status===403) { void refresh(); throw new Error('Phiên đăng nhập hoặc quyền quản trị đã thay đổi.') }
      if(!response.ok) throw new Error('Chưa lưu được thay đổi. Vui lòng thử lại.')
      setPage(1); setMutationVersion(value=>value+1); setNotice(success); onChanged?.()
    } catch(failure) { setError(failure instanceof Error ? failure.message : 'Chưa lưu được thay đổi.') }
    finally { setSaving('') }
  }
  return <section className="admin-enrollments" aria-label="Ghi danh lớp học"><h2>Ghi danh lớp học</h2><p>Số người ghi danh theo từng lớp. Hoạt động học được ghi nhận từ tiến độ đã lưu trong tài khoản.</p>{error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
    {data && <div className="admin-enrollment-layout"><nav className="admin-enrollment-courses" aria-label="Danh sách lớp và số người ghi danh">{data.courses.map(item => <button key={item.id} disabled={Boolean(saving)} aria-pressed={item.id === (course || data.course)} onClick={() => { setCourse(item.id); setPage(1); setQuery(''); setSearch(''); setFilterStatus('all'); setNotice('') }}><span><strong>{item.title}</strong><small>{item.kind}{item.pending ? ` · ${item.pending} chờ duyệt` : ''}</small></span><span className="admin-enrollment-count">{item.count}</span></button>)}</nav><div className="admin-enrollment-roster" aria-busy={loading}>
      <h3>{selected?.title}</h3><p>{selected?.count ?? 0} người ghi danh · {selected?.approved ?? 0} được học · {selected?.pending ?? 0} chờ duyệt</p>
      <a className="admin-text-link" href={`/admin?tab=courses&course=${encodeURIComponent(data.course)}`}>Quản lý học phí và chế độ ghi danh →</a>
      <label className="admin-enrollment-filter">Trạng thái<select aria-label="Lọc trạng thái ghi danh" value={filterStatus} disabled={Boolean(saving)} onChange={event=>{setFilterStatus(event.target.value);setPage(1)}}><option value="all">Tất cả</option><option value="pending">Chờ duyệt</option><option value="approved">Được học</option><option value="rejected">Từ chối</option></select></label><form className="admin-users-search" onSubmit={event => { event.preventDefault(); setSearch(query.trim()); setPage(1) }}><input aria-label="Tìm người ghi danh" placeholder="Tìm tên hoặc email trong lớp" value={query} onChange={event => setQuery(event.target.value)}/><button type="submit">Tìm kiếm</button></form>
      {loading ? <LoadingScreen compact message="Đang tải danh sách ghi danh…"/> : !error && <><div className="admin-users-scroll"><table className="admin-users-table"><thead><tr><th>Người học</th><th>Trạng thái</th><th>Ghi danh lúc</th><th>Học gần nhất</th><th>Bài đã hoàn thành</th><th>Duyệt ghi danh</th></tr></thead><tbody>{data.learners.map(learner => <tr key={learner.id}><td><strong>{learner.name}</strong><span>{learner.email}</span></td><td><span className={`enrollment-status status-${learner.status}`}>{statusLabel[learner.status]}</span></td><td>{date(learner.enrolledAt)}</td><td>{learner.lastStudiedAt ? date(learner.lastStudiedAt) : 'Chưa ghi nhận'}</td><td>{learner.completedLessons}</td><td><div className="admin-review-actions">{learner.status!=='approved' && <button disabled={Boolean(saving)} aria-label={`Duyệt ${learner.email}`} onClick={()=>void mutate('/api/admin/enrollments',{course:data.course,userId:learner.id,status:'approved'},learner.id,'Đã cấp quyền học cho '+learner.name+'.')}>Duyệt</button>}{learner.status!=='rejected' && <button disabled={Boolean(saving)} aria-label={`${learner.status==='approved' ? 'Thu hồi quyền học' : 'Từ chối'} ${learner.email}`} onClick={()=>void mutate('/api/admin/enrollments',{course:data.course,userId:learner.id,status:'rejected'},learner.id,'Đã cập nhật quyền học của '+learner.name+'.')}>{learner.status==='approved' ? 'Thu hồi quyền học' : 'Từ chối'}</button>}</div></td></tr>)}</tbody></table></div>{!data.learners.length && <p>{search ? 'Không tìm thấy người học phù hợp trong lớp.' : 'Lớp chưa có người ghi danh.'}</p>}<div className="admin-pagination"><button disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Trang trước</button><span>Trang {page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}</span><button disabled={page * data.pageSize >= data.total} onClick={() => setPage(value => value + 1)}>Trang sau</button></div></>}
    </div></div>}{!data && loading && <LoadingScreen compact message="Đang tải ghi danh lớp học…"/>}
  </section>
}
