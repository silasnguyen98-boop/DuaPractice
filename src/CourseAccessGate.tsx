import AuthGate from './AuthGate'
import { hasCourseTier } from './courseAccess'
import {useAuth} from './authState'
import CoursePrice from './CoursePrice'
import type { ReactNode } from 'react'
import { GraduationCap, Clock, ArrowLeft } from 'lucide-react'
import AppNavigation from './AppNavigation'
import CourseEnrollmentButton from './CourseEnrollmentButton'
import LoadingScreen from './LoadingScreen'
import { useCourseEnrollment } from './courseEnrollmentState'
import { courseForPath, isUpcomingDomainCourse, isProOnlyCourse, isAdminOnlyCourse, isLoginOnlyCourse } from './courseAccess'
import { routePath } from './routeModel'
import type useLearningRoute from './useLearningRoute'
export default function CourseAccessGate({route,children}:{route:ReturnType<typeof useLearningRoute>;children:ReactNode}) {
  const {user,loading:authLoading}=useAuth()
  const {courses,enrollments,loading,error,reload}=useCourseEnrollment()
  const baseCourse=courseForPath(routePath(route))
  const course=baseCourse ? {...baseCourse,...courses.find(item=>item.id===baseCourse.id)} : undefined
  if(isLoginOnlyCourse(baseCourse?.id)){
    if(authLoading)return <LoadingScreen message="Đang kiểm tra đăng nhập…"/>
    if(user)return children
    return <div className="app-shell general-shell"><AppNavigation hideEnrollment language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail="Đăng nhập"/><main className="course-access-preview"><AuthGate action="basic-practice">{children}</AuthGate></main></div>
  }
  if (isAdminOnlyCourse(baseCourse?.id??'')) {
    if (authLoading) return <LoadingScreen message="Đang kiểm tra quyền truy cập…"/>
    if (user?.role==='admin') return children
    return <div className="app-shell general-shell"><AppNavigation hideEnrollment language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail="Quyền truy cập"/><main className="course-access-preview"><section className="auth-gate"><h1>{isUpcomingDomainCourse(baseCourse?.id??'')?'Lớp học đang cập nhật':'Bạn không có quyền truy cập'}</h1><p>{isUpcomingDomainCourse(baseCourse?.id??'')?'Nội dung đang được hoàn thiện. Lớp học chưa mở ghi danh.':'Lớp này hiện chỉ dành cho quản trị viên.'}</p><a href="/theory">Về danh sách lớp học</a></section></main></div>
  }
  if(!course) return children
  if(course.id==='theory/domain-knowledge'&&user?.role==='admin')return children
  const sharedMemberCourse=isProOnlyCourse(course.id)&&!course.id.startsWith('elearning/')&&hasCourseTier('plus',course.id)
  const memberEligible=hasCourseTier(user?.role,course.id)
  const enrollment=enrollments.find(item=>item.course===course.id)
  if(!error && !loading && enrollment?.status==='approved' && (enrollment.giftAccess || !isProOnlyCourse(course.id) || hasCourseTier(user?.role, course.id))) return children
  const approval=(courses.find(item=>item.id===course.id)??course).mode==='approval'
  const pending=enrollment?.status==='pending', rejected=enrollment?.status==='rejected'
  return <div className="app-shell general-shell course-access-shell"><AppNavigation hideEnrollment language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail="Ghi danh lớp học"/><main className="course-access-preview"><a className="course-access-back" href={course.id.startsWith('practice/') ? '/practice' : '/theory'}><ArrowLeft size={16}/>Về danh sách lớp học</a><div className="course-access-card"><header className="course-access-heading"><span className="course-access-icon"><GraduationCap size={26}/></span><div><span className="eyebrow">{course.kind}</span><h1>{course.title}</h1></div></header><CoursePrice course={course.id}/>
    {error ? <div role="alert"><p>{error}</p><button onClick={reload}>Thử lại</button></div> : loading ? <LoadingScreen compact message="Đang kiểm tra quyền học…"/> : <><div className="course-access-message">{pending && <Clock size={20}/>}<h2>{sharedMemberCourse&&!memberEligible?'Khóa học miễn phí cho Plus và Pro':pending ? 'Yêu cầu ghi danh đang chờ duyệt' : rejected ? 'Yêu cầu chưa được chấp thuận' : 'Ghi danh để bắt đầu học'}</h2><p>{sharedMemberCourse?(memberEligible?'Ghi danh để vào học ngay bằng tài khoản Plus hoặc Pro.':'Nâng cấp Plus hoặc Pro để ghi danh và học khóa này.'):pending ? 'Bạn có thể vào học tại đây sau khi DUA Edu duyệt ghi danh.' : rejected ? 'Bạn chưa có quyền học lớp này. Vui lòng liên hệ quản trị viên nếu cần kiểm tra lại yêu cầu.' : approval ? 'Lớp này cần admin duyệt ghi danh trước khi vào học.' : 'Lớp này mở học ngay sau khi bạn ghi danh bằng tài khoản Google.'}</p></div>
    {!rejected && <CourseEnrollmentButton key={course.id} entry course={course.id} title={course.title}/>}{pending && <button className="course-access-refresh" onClick={reload}>Kiểm tra trạng thái</button>}
    <p className="course-access-return">Sau khi vào học, bạn sẽ tiếp tục tại bài đang mở.</p></>}
    </div>
  </main></div>
}
