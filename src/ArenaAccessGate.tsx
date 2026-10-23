import type { ReactNode } from 'react'
import { LockKeyhole } from 'lucide-react'
import { GoogleSignIn } from './AuthContext'
import { useAuth } from './authState'
import AppNavigation from './AppNavigation'
import LoadingScreen from './LoadingScreen'
import type useLearningRoute from './useLearningRoute'

export default function ArenaAccessGate({ route, children }: { route: ReturnType<typeof useLearningRoute>; children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen message="Đang kiểm tra quyền truy cập…"/>
  if (user) return children
  return <div className="app-shell general-shell"><AppNavigation language={route.language} section={route.section} onLanguage={route.setLanguage} onSection={route.setSection} trail="DUA Arena"/><main><section className="auth-gate"><LockKeyhole size={28}/><h1>Cùng chơi DUA Arena</h1><p>Đăng nhập để chọn phòng và thi đấu cùng mọi người.</p>{!user && <GoogleSignIn/>}<a href="/world">Về bản đồ tri thức</a></section></main></div>
}
