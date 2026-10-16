import { useState } from 'react'
import { Check, UserPlus, Clock } from 'lucide-react'
import { useAuth } from './authState'
import { useCourseEnrollment } from './courseEnrollmentState'
import { enrollmentIntentKey } from './courseAccess'
export default function CourseEnrollmentButton({ course, title, entry = false }: { course: string; title: string; entry?: boolean }) {
  const { user, loading: authLoading, requestLogin } = useAuth()
  const { courses, enrollments, loading, error, reload, enroll } = useCourseEnrollment()
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const enrollment = enrollments.find(item => item.course === course)
  const status = enrollment?.status
  const approved = status === 'approved', pending = status === 'pending', rejected = status === 'rejected'
  const approval = courses.find(item=>item.id===course)?.mode === 'approval'
  async function submit() {
    setNotice('')
    if (!user) {
      try { sessionStorage.setItem(enrollmentIntentKey, JSON.stringify({course,createdAt:Date.now(),returnTo:window.location.pathname + window.location.search + window.location.hash})) } catch { /* User can click again after login. */ }
      requestLogin(); return
    }
    if (error) { reload(); return }
    setSaving(true)
    try { await enroll(course) } catch (failure) { setNotice(failure instanceof Error ? failure.message : 'Chưa ghi danh được. Vui lòng thử lại.') }
    finally { setSaving(false) }
  }
  const label = approved ? 'Đã ghi danh' : pending ? 'Chờ admin duyệt' : rejected ? 'Chưa được chấp thuận' : entry && !user ? 'Đăng nhập Google để ghi danh' : entry && approval ? 'Gửi yêu cầu ghi danh' : 'Ghi danh'
  return <div className="course-enrollment"><button type="button" title={error || undefined} className={`course-enrollment-button${approved ? ' is-enrolled' : ''}`} disabled={authLoading || (!error && loading) || saving || Boolean(status)} aria-label={`${label}: ${title}`} onClick={() => void submit()}>{approved ? <Check size={15}/> : pending ? <Clock size={15}/> : <UserPlus size={15}/>}<span>{saving ? 'Đang ghi danh…' : error ? 'Thử lại ghi danh' : loading ? 'Đang tải…' : label}</span></button>{notice && <span className="course-enrollment-error" role="alert">{notice}</span>}</div>
}
