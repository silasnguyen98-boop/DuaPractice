import NotificationBell from './NotificationBell'
import LoadingScreen from './LoadingScreen'
import { lazy, Suspense } from 'react'
import { ArrowLeft, BookOpen, ShieldCheck } from 'lucide-react'
import { AccountButton, GoogleSignIn } from './AuthContext'
import { useAuth } from './authState'
import './App.css'
const AdminPage = lazy(() => import('./AdminPage'))
export default function AdminEntry() {
  const { user, loading } = useAuth()
  return <div className="admin-shell"><header className="app-navigation"><div className="navigation-primary"><a className="navigation-brand" href="/theory/da101"><BookOpen size={20}/><strong>DataLab</strong></a><span className="admin-header-label"><ShieldCheck size={18}/>Quản trị</span><div className="navigation-account-actions"><NotificationBell/><AccountButton/></div></div></header>
    {loading ? <LoadingScreen message="Đang kiểm tra đăng nhập…"/> : !user ? <section className="auth-gate"><ShieldCheck size={28}/><h1>Đăng nhập để vào trang admin</h1><p>Trang này chỉ dành cho tài khoản có quyền quản trị viên.</p><GoogleSignIn/></section> : user.role !== 'admin' ? <section className="auth-gate"><ShieldCheck size={28}/><h1>Bạn không có quyền truy cập</h1><p>Chỉ tài khoản có role admin mới được vào trang quản trị.</p><a className="auth-courses-link" href="/theory/da101"><ArrowLeft size={16}/>Về trang học</a></section> : <Suspense fallback={<LoadingScreen message="Đang tải trang admin…"/>}><AdminPage/></Suspense>}
  </div>
}
