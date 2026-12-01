import {useEffect, useState, type FormEvent} from 'react'
import {useAuth} from './authState'
import {useCourseEnrollment, type ClassCohort} from './courseEnrollmentState'
import LoadingScreen from './LoadingScreen'

const endpoint = '/api/admin/class-cohorts'
const empty = {id:'classes/', title:'', scheduleLabel:'', startDate:'', timeLabel:'Lịch học chi tiết sẽ được thông báo', priceVnd:0, visible:false}
type Draft = typeof empty

export default function AdminClassCohorts({reload, onChanged}:{reload:number;onChanged:()=>void}) {
  const {refresh} = useAuth()
  const {reload: reloadEnrollment} = useCourseEnrollment()
  const [courses, setCourses] = useState<ClassCohort[]>([])
  const [draft, setDraft] = useState<Draft>(empty)
  const [creating, setCreating] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    void fetch(endpoint, {signal:controller.signal, cache:'no-store'}).then(async response => {
      if (response.status === 401 || response.status === 403) void refresh()
      if (!response.ok) throw new Error('Chưa tải được lịch khai giảng.')
      const result = await response.json() as {courses:ClassCohort[]}
      if (!controller.signal.aborted) setCourses(result.courses)
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason.message)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [refresh, reload])

  function edit(course?: ClassCohort) {
    setCreating(!course)
    setDraft(course ? {
      id:course.id, title:course.title, startDate:course.startDate, scheduleLabel:course.scheduleLabel,
      timeLabel:course.timeLabel, visible:course.visible, priceVnd:course.priceVnd ?? 0,
    } : {...empty})
    setError('')
    setNotice('')
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch(endpoint, {
        method:creating ? 'POST' : 'PATCH',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(draft),
      })
      if (response.status === 401 || response.status === 403) void refresh()
      if (!response.ok) throw new Error((await response.json()).error || 'Chưa lưu được đợt khai giảng.')
      setCreating(false)
      setNotice('Đã lưu đợt khai giảng.')
      reloadEnrollment()
      onChanged()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Chưa lưu được đợt khai giảng.')
    } finally {
      setSaving(false)
    }
  }

  return <section className="admin-course-manager" aria-label="Quản lý lớp Zoom">
    {error && <p role="alert" className="auth-error">{error}</p>}
    {notice && <p role="status" className="admin-notice">{notice}</p>}
    {loading ? <LoadingScreen compact message="Đang tải lịch khai giảng…"/> : <div className="admin-course-grid">
      <nav className="admin-course-list" aria-label="Danh sách đợt khai giảng">
        <button type="button" disabled={saving} aria-pressed={creating} onClick={()=>edit()}>Thêm đợt khai giảng</button>
        {courses.map(course => <button type="button" key={course.id} disabled={saving}
          aria-pressed={!creating && draft.id === course.id} onClick={()=>edit(course)}>
          <span><strong>{course.title}</strong><small>{course.visible ? 'Đang hiển thị' : 'Đã ẩn'}</small></span>
        </button>)}
      </nav>
      <div className="admin-course-editor">
        <form className="admin-theory-form" onSubmit={save}>
          <h3>{creating ? 'Thêm đợt khai giảng' : 'Chỉnh sửa đợt khai giảng'}</h3>
          <label>Mã lớp<input required value={draft.id.slice('classes/'.length)} readOnly={!creating}
            placeholder="binh-dan-hoc-data-2027-01" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={92}
            onChange={event=>setDraft({...draft,id:'classes/'+event.target.value})}/></label>
          <label>Tên lớp<input required maxLength={160} value={draft.title} onChange={event=>setDraft({...draft,title:event.target.value})}/></label>
          <div className="admin-theory-fields">
            <label>Ngày khai giảng<input required type="date" value={draft.startDate} onChange={event=>{
              const startDate = event.target.value
              const [year, month] = startDate.split('-')
              setDraft({...draft,startDate,scheduleLabel:creating && month ? `Tháng ${month}/${year}` : draft.scheduleLabel})
            }}/></label>
            <label>Nhãn đợt khai giảng<input required maxLength={160} value={draft.scheduleLabel} onChange={event=>setDraft({...draft,scheduleLabel:event.target.value})}/></label>
            <label>Học phí (VNĐ)<input required type="number" min={1} max={1000000000} value={draft.priceVnd || ''} onChange={event=>setDraft({...draft,priceVnd:Number(event.target.value)})}/></label>
          </div>
          <label>Giờ học<input required maxLength={160} value={draft.timeLabel} onChange={event=>setDraft({...draft,timeLabel:event.target.value})}/></label>
          <label className="admin-theory-visible"><input type="checkbox" checked={draft.visible} onChange={event=>setDraft({...draft,visible:event.target.checked})}/>Hiển thị trên trang Lớp học Zoom</label>
          <button disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu đợt khai giảng'}</button>
        </form>
        {!creating && <a className="admin-editor-roster" href={`/admin?tab=enrollments&view=access&course=${encodeURIComponent(draft.id)}`}>Xem danh sách ghi danh</a>}
      </div>
    </div>}
  </section>
}
