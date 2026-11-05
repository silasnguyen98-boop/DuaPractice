import {isAdminOnlyCourse} from './courseAccess'
import PendingEnrollmentContact from './PendingEnrollmentContact'
import { useCourseEnrollment } from './courseEnrollmentState'
import LoadingScreen from './LoadingScreen'
import { ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react'
import AppNavigation from './AppNavigation'
import { useAuth } from './authState'
import { useLearningProgress } from './LearningProgress'
import learningCourses from './courseSummaries.json'
import type { LearningRoute } from './routeModel'
export default function MyLearningPage({ language, onLanguage, onSection }: { language: LearningRoute['language']; onLanguage: (language: LearningRoute['language']) => void; onSection: (section: LearningRoute['section']) => void }) {
  const { user, requestLogin } = useAuth()
  const { entries, status, retry } = useLearningProgress()
  const { courses: policies, enrollments, loading, error, reload } = useCourseEnrollment()
  const courses = learningCourses.filter(course => (!isAdminOnlyCourse(course.id) || user?.role==='admin') && !loading && !error && enrollments.some(item => item.course === course.id)).map(course => {
    const enrollment = enrollments.find(item => item.course === course.id)!
    const progress = entries.filter(entry => entry.course === course.id && course.lessons.some(lesson => lesson.id === entry.lesson)).sort((a,b) => b.updatedAt - a.updatedAt)
    const done = progress.filter(entry => entry.completed).length
    const recent = progress[0]
    const next = recent && !recent.completed ? course.lessons.find(lesson => lesson.id === recent.lesson)! : course.lessons.find(lesson => !progress.some(entry => entry.lesson === lesson.id && entry.completed)) ?? course.lessons[0]
    return { ...course, title: policies.find(item=>item.id===course.id)?.title ?? course.title, enrollment, progress, done, recent, next }
  })
  const latest = courses.filter(course => course.enrollment.status === 'approved' && course.recent).sort((a,b) => b.recent!.updatedAt - a.recent!.updatedAt)[0]
  const count = courses.reduce((total, course) => total + course.done, 0)
  const href = (course: typeof courses[number]) => `${course.path ?? '/' + course.id}?lesson=${encodeURIComponent(course.next.id)}`
  return <div className="app-shell general-shell"><AppNavigation section="my-learning" language={language} onLanguage={onLanguage} onSection={onSection} trail="Việc học của tôi" /><main className="my-learning-main">
    <header><p className="eyebrow">HÀNH TRÌNH HỌC TẬP</p><h1>Việc học của tôi</h1><p>{user ? `Chào ${user.name}, bạn đã hoàn thành ${count} bài học.` : 'Đăng nhập để lưu tiến độ và tiếp tục học trên mọi thiết bị.'}</p></header>
    {!user ? <button className="check-button" onClick={() => requestLogin()}>Đăng nhập để theo dõi tiến độ</button> : <>
      <div className="progress-sync-status" role="status">{status}{status.startsWith('Chưa') && <button onClick={retry}>Thử đồng bộ lại</button>}</div>
      {loading ? <LoadingScreen compact message="Đang tải lớp đã ghi danh…"/> : error ? <p role="alert">{error} <button onClick={reload}>Thử lại</button></p> : !courses.length ? <section className="learning-resume"><BookOpen size={28}/><div><h2>Bạn chưa ghi danh lớp nào</h2><p>Chọn lớp và ghi danh để bắt đầu học.</p></div><a className="check-button" href="/theory">Khám phá lớp học<ArrowRight size={16}/></a></section> : <>
      <section className="learning-resume"><BookOpen size={28}/><div><h2>{latest ? `Tiếp tục ${latest.title}` : 'Bắt đầu hành trình của bạn'}</h2><p>{latest ? latest.next.title : 'Các lớp bạn đã ghi danh nằm bên dưới.'}</p></div>{latest && <a className="check-button" href={href(latest)}>Tiếp tục học<ArrowRight size={16}/></a>}</section>
      <div className="learning-course-grid">{courses.map(course => <section className="learning-course-card" key={course.id}><span className="eyebrow">{course.kind}</span><h2>{course.title}</h2>{course.enrollment.status !== 'approved' ? <>{course.enrollment.status === 'pending' ? <PendingEnrollmentContact courseTitle={course.title} email={user?.email}/> : <p>Yêu cầu ghi danh chưa được chấp thuận.</p>}<a className="learning-course-action" href={href(course)}>Xem trạng thái<ArrowRight size={16}/></a></> : <><p>{course.done}/{course.lessons.length} bài hoàn thành <strong>· {Math.round(course.done/course.lessons.length*100)}%</strong></p><progress max={course.lessons.length} value={course.done} aria-label={`Tiến độ ${course.title} ${course.kind}`}/><p className="learning-next">{course.done === course.lessons.length ? 'Bạn đã hoàn thành tất cả bài học.' : `Bài tiếp theo: ${course.next.title}`}</p><a className="learning-course-action" href={href(course)}>{course.progress.length ? 'Tiếp tục học' : 'Bắt đầu học'}<ArrowRight size={16}/></a><details><summary>Xem tiến độ từng bài</summary><ul className="learning-lesson-list">{course.lessons.map(lesson => { const entry = course.progress.find(item => item.lesson === lesson.id); return <li key={lesson.id}><a href={`${course.path ?? '/' + course.id}?lesson=${encodeURIComponent(lesson.id)}`}>{lesson.title}</a><span className={entry?.completed ? 'learning-done' : ''}>{entry?.completed ? <><CheckCircle2 size={13}/>Hoàn thành</> : entry ? 'Đang học' : 'Chưa học'}</span></li> })}</ul></details></>}</section>)}</div>
      </>}
      {!loading && !error && courses.length > 0 && <p className="learning-explanation">Lý thuyết và hướng dẫn PL-300 được ghi nhận khi bạn bấm “Đã học xong”. Thực hành hoàn thành khi vượt qua kiểm tra bài.</p>}
    </>}
  </main></div>
}
