import PendingEnrollmentContact from './PendingEnrollmentContact'
import { useEffect, useRef, useState } from 'react'
import { Check, UserPlus, Clock, Crown } from 'lucide-react'
import { useAuth } from './authState'
import { useCourseEnrollment } from './courseEnrollmentState'
import availabilityOptions from '../server/class-availability.json'
import { enrollmentIntentKey, isUpcomingDomainCourse, isProOnlyCourse } from './courseAccess'
export default function CourseEnrollmentButton({ course, title, entry = false, ctaLabel, showPendingContact = true }: { course: string; title: string; entry?: boolean; ctaLabel?: string; showPendingContact?: boolean }) {
  const { user, loading: authLoading, requestLogin } = useAuth()
  const { courses, enrollments, loading, error, reload, enroll } = useCourseEnrollment()
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [contactOpen, setContactOpen] = useState(false)
  const [zaloPhone, setZaloPhone] = useState('')
  const [availability, setAvailability] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const needsContact = course.startsWith('classes/')
  useEffect(() => {
    if (contactOpen && user && !dialog.current?.open) dialog.current?.showModal()
    else if (!contactOpen || !user) dialog.current?.close()
  }, [contactOpen, user])
  const enrollment = enrollments.find(item => item.course === course)
  const missingContact = needsContact && enrollment?.needsZaloPhone === true
  const status = enrollment?.status
  const approved = status === 'approved', pending = status === 'pending', rejected = status === 'rejected'
  const approval = isProOnlyCourse(course) || courses.find(item=>item.id===course)?.mode === 'approval'
  const proAccess = approval && !needsContact && (user?.role === 'student' || user?.role === 'admin')
  const immediateAccess = proAccess && !course.startsWith('elearning/')
  const updating = isUpcomingDomainCourse(course) && user?.role!=='admin'
  async function submit(withContact = false) {
    if (updating) return
    setNotice('')
    if (!user) {
      if (!needsContact) try { sessionStorage.setItem(enrollmentIntentKey, JSON.stringify({course,createdAt:Date.now(),returnTo:window.location.pathname + window.location.search + window.location.hash})) } catch { /* User can click again after login. */ }
      requestLogin(); return
    }
    if (error) { reload(); return }
    if (needsContact && !withContact) { setContactOpen(true); return }
    if (needsContact && !/^0[35789][0-9]{8}$/.test(zaloPhone.replace(/[\s().-]/g, '').replace(/^\+84/, '0'))) {
      setNotice('Vui lòng nhập SĐT Zalo Việt Nam hợp lệ (10 số hoặc +84).'); return
    }
    setSaving(true)
    try { await enroll(course, needsContact ? zaloPhone : undefined, needsContact ? availability : undefined); setContactOpen(false); setZaloPhone(''); setAvailability('') } catch (failure) { setNotice(failure instanceof Error ? failure.message : 'Chưa ghi danh được. Vui lòng thử lại.') }
    finally { setSaving(false) }
  }
  if(updating)return <div className="course-enrollment"><button type="button" className="course-enrollment-button" disabled aria-label={`Đang cập nhật: ${title}`}><Clock size={15}/><span>Đang cập nhật</span></button></div>
  if (approval && !needsContact && !proAccess && (!approved || isProOnlyCourse(course)) && !authLoading && !loading) return <div className="course-enrollment"><button type="button" className="course-enrollment-button is-upgrade" aria-label={`Nâng cấp: ${title}`} onClick={() => window.location.assign('/upgrade')}><Crown size={15}/><span>Nâng cấp</span></button></div>
  const label = missingContact ? 'Bổ sung SĐT Zalo' : approved ? 'Đã ghi danh' : pending && !immediateAccess ? 'Chờ admin duyệt' : rejected && !immediateAccess ? 'Chưa được chấp thuận' : entry && !user ? 'Đăng nhập Google để ghi danh' : entry && approval && !immediateAccess ? 'Gửi yêu cầu ghi danh' : ctaLabel ?? 'Ghi danh'
  return <div className="course-enrollment"><button type="button" title={error || undefined} className={`course-enrollment-button${approved ? ' is-enrolled' : pending ? ' is-pending' : ''}`} disabled={authLoading || (!error && loading) || saving || (Boolean(status) && !missingContact && !(immediateAccess && !approved))} aria-label={`${label}: ${title}`} onClick={() => void submit()}>{approved ? <Check size={15}/> : pending ? <Clock size={15}/> : <UserPlus size={15}/>}<span>{saving ? 'Đang ghi danh…' : error ? 'Thử lại ghi danh' : loading ? 'Đang tải…' : label}</span></button>{showPendingContact && pending && !immediateAccess && <PendingEnrollmentContact courseTitle={title} email={user?.email}/>}{notice && !contactOpen && <span className="course-enrollment-error" role="alert">{notice}</span>}{needsContact && <dialog ref={dialog} className="enrollment-contact-dialog" aria-labelledby={`contact-title-${course.replaceAll('/', '-')}`} onCancel={event => { if(saving) event.preventDefault() }} onClose={() => {setContactOpen(false); setNotice('')}}><form onSubmit={event => {event.preventDefault(); void submit(true)}}><h2 id={`contact-title-${course.replaceAll('/', '-')}`}>{missingContact ? 'Bổ sung SĐT Zalo' : 'Ghi danh lớp học'}</h2><p>{title}</p><label>Để lại SĐT Zalo (liên hệ)<input type="tel" autoComplete="tel" autoFocus required maxLength={32} value={zaloPhone} onChange={event => setZaloPhone(event.target.value)} placeholder="Ví dụ: 0912 345 678" disabled={saving}/></label><small>DUA Edu sẽ liên hệ qua Zalo để tư vấn, hướng dẫn chi tiết và hỗ trợ bạn chuẩn bị nhập học.</small><fieldset className="enrollment-availability" disabled={saving}><legend>Bạn rảnh khung giờ nào hơn?</legend>{availabilityOptions.map(option => <label key={option}><input type="radio" name={`availability-${course}`} value={option} checked={availability === option} onChange={() => setAvailability(option)}/><span>{option}</span></label>)}</fieldset>{notice && <p className="course-enrollment-error" role="alert">{notice}</p>}<div className="enrollment-contact-actions"><button type="button" disabled={saving} onClick={() => setContactOpen(false)}>Hủy</button><button type="submit" disabled={saving}>{saving ? 'Đang gửi…' : missingContact ? 'Lưu số liên hệ' : 'Xác nhận ghi danh'}</button></div></form></dialog>}</div>
}
