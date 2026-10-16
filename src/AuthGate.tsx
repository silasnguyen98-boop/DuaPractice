import { useCourseEnrollment } from './courseEnrollmentState'
import { courseForPath } from './courseAccess'
import LoadingScreen from './LoadingScreen'
import type { ReactNode } from 'react'
import { ArrowUpRight, LockKeyhole, LogIn } from 'lucide-react'
import { GoogleSignIn } from './AuthContext'
import { useAuth } from './authState'
import { canUseAction, actionLabels, type ProtectedAction } from './authPolicy'
const coursesUrl = 'https://duadata.net/courses'
export default function AuthGate({ action, children, inline = false }: { action: ProtectedAction; children: ReactNode; inline?: boolean }) {
  const { user, loading } = useAuth()
  const { enrollments } = useCourseEnrollment()
  const course = courseForPath(window.location.pathname)
  const approved = course && enrollments.some(item => item.course === course.id && item.status === 'approved')
  if (loading) return <LoadingScreen compact={inline} message="Đang kiểm tra đăng nhập…"/>
  if (canUseAction(user, action) || (action !== 'hackerrank-guide' && approved)) return children
  if (action === 'hackerrank-guide') return <section className="auth-gate cert-member-gate"><span className="cert-member-icon"><LockKeyhole size={28}/></span><h1>Hướng dẫn dành cho học viên lớp HackerRank</h1><p>Đăng nhập bằng email đã đăng ký lớp Tự học SQL qua chứng chỉ quốc tế trên HackerRank.</p>{user ? <p>Email {user.email} chưa được xác nhận trong danh sách học viên. Nếu đã đăng ký, vui lòng kiểm tra email hoặc thử lại sau.</p> : <GoogleSignIn/>}<a className="cert-member-cta" href={coursesUrl}>Trở thành học viên DUA Edu<ArrowUpRight size={17}/></a><a className="cert-member-back" href="/certification/sql">Quay lại danh sách chứng chỉ</a></section>
  if (action === 'certificate-guide') return <section className="auth-gate cert-member-gate"><span className="cert-member-icon"><LockKeyhole size={28}/></span><p className="eyebrow">CỘNG ĐỒNG HỌC VIÊN DUA EDU</p><h1>Hướng dẫn dành riêng cho học viên DUA Edu</h1><p>Tham gia lớp học để truy cập hướng dẫn luyện thi và đồng hành cùng cộng đồng học viên DUA Edu.</p><a className="cert-member-cta" href={coursesUrl}>Trở thành học viên DUA Edu<ArrowUpRight size={17}/></a>{!user && <div className="cert-member-signin"><p>Đã là học viên? Đăng nhập bằng tài khoản Google của bạn.</p><GoogleSignIn/></div>}<a className="cert-member-back" href="/certification/sql">Quay lại danh sách chứng chỉ</a></section>
  const Heading = inline ? 'h2' : 'h1'
  if (user?.role === 'guest' && action === 'practice') return <section className={`auth-gate ${inline ? 'auth-gate-inline' : ''}`}><LogIn size={28}/><Heading>Tính năng này chỉ dành cho học viên từ các lớp học của DUA Edu</Heading><p>Ghi danh vào lớp học để sử dụng phần học và thực hành này.</p><a className="auth-courses-link" href={coursesUrl}>Xem các lớp học của DUA Edu</a></section>
  return <section className={`auth-gate ${inline ? 'auth-gate-inline' : ''}`}><LogIn size={28}/><Heading>Đăng nhập để {actionLabels[action]}</Heading><p>Tiếp tục bằng tài khoản Google của bạn.</p><GoogleSignIn/></section>
}
