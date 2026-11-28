import UserAvatar from './UserAvatar'
import DesktopMenuArt from './DesktopMenuArt'
import AccountTierBadge, {accountTierForUser} from './AccountTierBadge'
import { courseForPath } from './courseAccess'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Gift, ArrowUpRight, ShieldCheck, LogIn, LogOut, X, ChevronDown } from 'lucide-react'
import { actionLabels, type ProtectedAction } from './authPolicy'
import { AuthContext, useAuth, type User } from './authState'
export function GoogleSignIn() {
  const { configured, loading, error, refresh } = useAuth()
  const returnTo = window.location.pathname + window.location.search + window.location.hash
  return <div className="auth-sign-in"><a className="auth-google-button" aria-disabled={loading || !configured} href={loading || !configured ? undefined : `/api/auth/google?return_to=${encodeURIComponent(returnTo)}`}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.6 4.6 0 0 1-2 3v2.5h3.3c1.9-1.8 2.9-4.3 2.9-7.4Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.7-5.6-4H3v2.6A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 14a6 6 0 0 1 0-4V7.4H3a10 10 0 0 0 0 9.2L6.4 14Z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.8A9.7 9.7 0 0 0 12 2a10 10 0 0 0-9 5.4L6.4 10c.8-2.3 3-4 5.6-4Z"/></svg>{loading ? 'Đang kiểm tra đăng nhập…' : 'Tiếp tục với Google'}</a>{error && <p className="auth-error" role="alert">{error}</p>}{!loading && !configured && <button className="auth-retry" onClick={() => void refresh()}>Thử lại</button>}</div>
}
function readCallbackError() {
  const messages: Record<string, string> = { cancelled: 'Bạn đã hủy đăng nhập. Có thể thử lại khi sẵn sàng.', expired: 'Phiên đăng nhập đã hết hạn. Vui lòng thử lại.', failed: 'Chưa đăng nhập được với Google. Vui lòng thử lại.', unavailable: 'Đăng nhập Google đang được cấu hình.' }
  const code = new URLSearchParams(window.location.search).get('auth_error')
  return code ? messages[code] || messages.failed : ''
}
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [configured, setConfigured] = useState(false)
  const [error, setError] = useState('')
  const [loginError, setLoginError] = useState(readCallbackError)
  const [reason, setReason] = useState<ProtectedAction | 'general' | null>(() => readCallbackError() ? 'general' : null)
  const dialog = useRef<HTMLDialogElement>(null)
  const requestVersion = useRef(0)
  const sessionRequest = useRef<{ version: number; promise: Promise<void> } | null>(null)
  const syncChannel = useRef<BroadcastChannel | null>(null)
  const invalidateRequests = useCallback(() => { requestVersion.current++ }, [])
  const refresh = useCallback(() => {
    // Focus, visibility and tab sync often fire together. Share their request.
    if (sessionRequest.current?.version === requestVersion.current) return sessionRequest.current.promise
    const version = ++requestVersion.current
    const promise = (async () => {
    try {
      const response = await fetch('/api/auth/session', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(10000) })
      if (!response.ok) throw new Error('SESSION_UNAVAILABLE')
      const session = await response.json() as { user: User | null; configured: boolean }
      if (version !== requestVersion.current) return
      setUser(session.user); setConfigured(session.configured)
      if (session.user) { setReason(null); setLoginError('') }
      setError(session.configured ? '' : 'Đăng nhập Google đang được cấu hình. Vui lòng thử lại sau.')
    } catch {
      if (version !== requestVersion.current) return
      // An unreachable server does not mean the session has expired.
      // Protected actions still require independent server authorization.
      setError('Chưa kết nối được dịch vụ đăng nhập. Vui lòng thử lại.')
    } finally { if (version === requestVersion.current) setLoading(false) }
    })()
    sessionRequest.current = { version, promise }
    void promise.finally(() => { if (sessionRequest.current?.version === version) sessionRequest.current = null })
    return promise
  }, [])
  useEffect(() => {
    if (!error) return
    const timer = window.setTimeout(() => {
      if (document.visibilityState === 'visible' && navigator.onLine) void refresh()
    }, 15000)
    return () => clearTimeout(timer)
  }, [error, refresh])
  useEffect(()=>{
    const expiry=user?.role==='student'?user.proExpiresAt:user?.role==='plus'?user.plusExpiresAt:null
    if(!expiry)return
    const timer=window.setTimeout(()=>void refresh(),Math.min(2147483647,Math.max(0,expiry-Date.now())+100))
    return()=>clearTimeout(timer)
  },[user,refresh])
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    const channel = new BroadcastChannel('datalab-auth')
    syncChannel.current = channel
    channel.onmessage = event => {
      if (event.data === 'logout') { ++requestVersion.current; setUser(null); setLoading(false); setReason(null) }
      else if (event.data === 'refresh') void refresh()
    }
    channel.postMessage('refresh')
    return () => { channel.close(); syncChannel.current = null }
  }, [refresh])
  useEffect(() => {
    const initial = window.setTimeout(() => void refresh(), 0)
    const onFocus = () => void refresh()
    const onVisibility = () => { if (document.visibilityState === 'visible') void refresh() }
    window.addEventListener('focus', onFocus)
    window.addEventListener('pageshow', onFocus)
    window.addEventListener('online', onFocus)
    document.addEventListener('visibilitychange', onVisibility)
    const interval = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh() }, 60000)
    return () => { invalidateRequests(); clearTimeout(initial); clearInterval(interval); window.removeEventListener('focus', onFocus); window.removeEventListener('pageshow', onFocus); window.removeEventListener('online', onFocus); document.removeEventListener('visibilitychange', onVisibility) }
  }, [refresh, invalidateRequests])
  useEffect(() => {
    const url = new URL(window.location.href)
    const code = url.searchParams.get('auth_error')
    if (!code) return
    url.searchParams.delete('auth_error')
    window.history.replaceState(null, '', url.pathname + url.search + url.hash)
  }, [])
  useEffect(() => {
    if (reason && !dialog.current?.open) dialog.current?.showModal()
    else if (!reason && dialog.current?.open) dialog.current?.close()
  }, [reason])
  const requireAccess = async (action: ProtectedAction) => {
    try {
      const response = await fetch('/api/auth/access', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, course: courseForPath(window.location.pathname)?.id }) })
      if (response.ok) return true
      if (response.status === 401) { requestVersion.current++; setUser(null); setError(''); setReason(action) }
      else if (response.status === 403) { const result = await response.json() as { role?: string; course?: string }; if (result.course) { window.dispatchEvent(new Event('datalab-enrollment-changed')); return false }; if (result.role === 'guest') setUser(current => current ? { ...current, role: 'guest' } : current); setError(''); setReason(action) }
      else { setError('Chưa xác nhận được phiên đăng nhập. Vui lòng thử lại.'); setReason(action) }
    } catch { setError('Chưa kết nối được dịch vụ đăng nhập. Vui lòng thử lại.'); setReason(action) }
    return false
  }
  const logout = async () => {
    ++requestVersion.current
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' })
      if (!response.ok) throw new Error('LOGOUT_FAILED')
      setUser(null); setError(''); setReason(null)
      syncChannel.current?.postMessage('logout')
    } catch { setError('Chưa đăng xuất được. Vui lòng thử lại.'); setReason('general') }
  }
  return <AuthContext.Provider value={{ user, loading, configured, error: loginError || error, refresh, requireAccess, requestLogin: action => { setLoginError(''); setReason(action || 'general') }, logout }}>{children}<dialog className="auth-dialog" ref={dialog} onClose={() => setReason(null)} onClick={event => { if (event.target === event.currentTarget) setReason(null) }} aria-labelledby="auth-dialog-title"><button className="auth-dialog-close" aria-label="Đóng" onClick={() => setReason(null)}><X size={20}/></button><LogIn size={26}/><h2 id="auth-dialog-title">{user && user.role !== 'student' && user.role !== 'admin' ? 'Dành cho học viên DUA Edu' : 'Đăng nhập để tiếp tục'}</h2><p>{user && user.role !== 'student' && user.role !== 'admin' ? 'Nâng cấp tài khoản để sử dụng quyền lợi phù hợp trên DUA DataLab.' : reason && reason !== 'general' ? `Đăng nhập bằng Google để ${actionLabels[reason]}.` : 'Dùng tài khoản Google của bạn để học và thực hành trên DataLab.'}</p>{user && user.role !== 'student' && user.role !== 'admin' ? <a className="auth-courses-link" href="https://duadata.net/courses">Xem các lớp học của DUA Edu <ArrowUpRight size={16}/></a> : <GoogleSignIn/>}</dialog></AuthContext.Provider>
}
export function AccountButton() {
  const { user, loading, requestLogin } = useAuth()
  if (!user) return <button className="auth-nav-login" aria-label={loading ? 'Đang tải đăng nhập' : 'Đăng nhập'} disabled={loading} onClick={() => requestLogin()}><LogIn size={16}/><span>{loading ? 'Đang tải…' : 'Đăng nhập'}</span></button>
  return <details className="auth-account"><summary aria-label="Menu tài khoản"><UserAvatar frame={user.avatarFrame} image={user.image} name={user.name} className="auth-avatar"/><span className="auth-account-name"><span className="auth-account-display-name">{user.name}</span> <AccountTierBadge tier={accountTierForUser(user)}/></span><ChevronDown className="auth-account-chevron" size={14} aria-hidden="true"/></summary><div className="auth-account-menu"><div className="auth-account-menu-header"><UserAvatar frame={user.avatarFrame} image={user.image} name={user.name} className="auth-avatar"/><div className="auth-account-menu-identity"><strong>{user.name}</strong><span>{user.email}</span><AccountTierBadge tier={accountTierForUser(user)}/></div></div><a href="/profile"><ShieldCheck size={15}/>Hồ sơ của tôi</a><AccountActions/></div></details>
}


export function AccountActions({illustrated=false,showLogout=true}:{illustrated?:boolean;showLogout?:boolean}={}){
 const {user,logout}=useAuth()
 if(!user)return null
 return <>
  <a href="/gifts">{illustrated?<DesktopMenuArt kind="missions"/>:<Gift size={16} aria-hidden="true"/>}Nhập mã nhận quà</a>
  {(user.role==='admin'||user.isMod)&&<a href="/dashboard">{illustrated?<DesktopMenuArt kind="dashboard"/>:<ShieldCheck size={16} aria-hidden="true"/>}Dashboard số liệu</a>}
  {user.role==='admin'&&<a href="/admin">{illustrated?<DesktopMenuArt kind="admin"/>:<ShieldCheck size={16} aria-hidden="true"/>}Trang admin</a>}
  {showLogout&&<button type="button" onClick={()=>void logout()}>{illustrated?<DesktopMenuArt kind="logout"/>:<LogOut size={16} aria-hidden="true"/>}Đăng xuất</button>}
 </>
}
