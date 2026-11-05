import { courseReferral } from './courseReferral'
import PendingEnrollmentContact from './PendingEnrollmentContact'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from './authState'
import { CourseEnrollmentContext, type Enrollment, type CoursePolicy, type TheoryCourseInfo } from './courseEnrollmentState'
import { enrollmentIntentKey } from './courseAccess'
export default function CourseEnrollmentProvider({ children }: { children: ReactNode }) {
  const { user, refresh, loading: authLoading } = useAuth()
  const userId = user?.id
  const activeUser = useRef(userId)
  const [data, setData] = useState<{ owner?: string; ready: boolean; theoryCards?: TheoryCourseInfo[]; practiceCards?: TheoryCourseInfo[]; courses: CoursePolicy[]; enrollments: Enrollment[] }>({ ready: false, courses: [], enrollments: [] })
  const [error, setError] = useState('')
  const [pendingNotice,setPendingNotice]=useState<{course:string;owner:string}|null>(null)
  const [version, setVersion] = useState(0)
  useEffect(() => {
    activeUser.current = userId
    if (authLoading) return
    const controller = new AbortController()
    void (async () => {
      try {
        const [publicResponse, personalResponse] = await Promise.all([
          fetch('/api/learning/courses', { cache: 'no-store', signal: controller.signal }),
          userId ? fetch('/api/learning/enrollments', { credentials: 'same-origin', cache: 'no-store', signal: controller.signal }) : Promise.resolve(null),
        ])
        if (personalResponse?.status === 401) { void refresh(); throw new Error('Phiên đăng nhập đã hết hạn.') }
        if (!publicResponse.ok || (personalResponse && !personalResponse.ok)) throw new Error('Chưa tải được thông tin ghi danh.')
        const publicData = await publicResponse.json()
        let courses = publicData.courses as CoursePolicy[]
        const theoryCards = publicData.theoryCards as TheoryCourseInfo[] | undefined
        const practiceCards = publicData.practiceCards as TheoryCourseInfo[] | undefined
        let enrollments = personalResponse ? (await personalResponse.json()).enrollments as Enrollment[] : []
        if (controller.signal.aborted) return
        // A login only enrolls when the user explicitly clicked Ghi danh on this exact link.
        let intent: {course:string;returnTo:string;createdAt:number} | null = null
        try { intent = JSON.parse(sessionStorage.getItem(enrollmentIntentKey) || 'null') } catch { /* Explicit enrollment still works. */ }
        if (intent && (!Number.isFinite(intent.createdAt) || Date.now()-intent.createdAt > 900000)) { sessionStorage.removeItem(enrollmentIntentKey); intent = null }
        if (userId && intent?.returnTo === window.location.pathname + window.location.search + window.location.hash && !intent.course.startsWith('classes/') && courses.some(course => course.id === intent?.course)) {
          sessionStorage.removeItem(enrollmentIntentKey)
          if (!enrollments.some(item => item.course === intent?.course) || ((['plus','student','admin'].includes(user?.role ?? '') && (user?.role !== 'plus' || /^(theory|practice)\//.test(intent?.course ?? ''))) && enrollments.some(item => item.course === intent?.course && item.status !== 'approved'))) {
            const response = await fetch('/api/learning/enrollments', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({course:intent.course,referral:courseReferral(intent.course)}), signal: controller.signal })
            if (!response.ok) throw new Error('Chưa ghi danh được sau đăng nhập. Vui lòng thử lại.')
            const result = await response.json() as {enrollment:Enrollment}
            enrollments = [...enrollments.filter(item => item.course !== result.enrollment.course), result.enrollment]
            if (result.enrollment.status === 'pending') {setPendingNotice({course:intent.course,owner:userId});window.dispatchEvent(new Event('datalab-notifications-changed'))}
            if(result.enrollment.status === 'approved') courses = courses.map(item => item.id === intent?.course && item.participantCount !== undefined ? {...item, participantCount:item.participantCount+1} : item)
          }
        }
        if (!controller.signal.aborted) { setData({ owner:userId, ready:true, courses, theoryCards, practiceCards, enrollments }); setError('') }
      } catch { if (!controller.signal.aborted) setError('Chưa tải được thông tin ghi danh. Vui lòng thử lại.') }
    })()
    return () => controller.abort()
  }, [userId, version, refresh, authLoading])
  useEffect(() => {
    const reload = () => { if (document.visibilityState === 'visible') setVersion(value=>value+1) }
    window.addEventListener('focus', reload)
    window.addEventListener('online', reload)
    window.addEventListener('datalab-enrollment-changed', reload)
    const timer = window.setInterval(reload, 30000)
    return () => { window.removeEventListener('focus',reload); window.removeEventListener('online',reload); window.removeEventListener('datalab-enrollment-changed',reload); window.clearInterval(timer) }
  }, [])
  async function enroll(course: string, zaloPhone?: string, availability?: string) {
    if (!userId) return
    const response = await fetch('/api/learning/enrollments', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ course, referral:courseReferral(course), ...(zaloPhone ? { zaloPhone } : {}), ...(availability ? { availability } : {}) }) })
    if (response.status === 401) { await refresh(); throw new Error('Vui lòng đăng nhập lại để ghi danh.') }
    if (!response.ok) { const result = await response.json().catch(() => null); throw new Error(result?.error || 'Chưa ghi danh được. Vui lòng thử lại.') }
    const { enrollment } = await response.json() as { enrollment: Enrollment }
    if (activeUser.current === userId && enrollment.status === 'pending') setPendingNotice({course,owner:userId})
    window.dispatchEvent(new Event('datalab-notifications-changed'))
    if (activeUser.current === userId) setData(current => ({ ...current, owner: userId, courses: current.courses.map(item => item.id === course && item.participantCount !== undefined && enrollment.status === 'approved' && !current.enrollments.some(previous => previous.course === course && previous.status === 'approved') ? {...item, participantCount:item.participantCount+1} : item), enrollments: [...(current.owner === userId ? current.enrollments : []).filter(item => item.course !== course), enrollment] }))
  }
  return <CourseEnrollmentContext.Provider value={{ theoryCards:data.theoryCards, practiceCards:data.practiceCards, courses:data.courses, enrollments: data.owner === userId ? data.enrollments : [], loading: authLoading || !data.ready || data.owner !== userId, error, reload: () => setVersion(value => value + 1), enroll }}>{children}{pendingNotice && pendingNotice.owner===userId && user && <PendingEnrollmentContact autoOpen courseTitle={data.courses.find(course=>course.id===pendingNotice.course)?.title} email={user.email} onDismiss={()=>setPendingNotice(null)}/>}</CourseEnrollmentContext.Provider>
}
