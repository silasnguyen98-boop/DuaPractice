import { createRoot } from 'react-dom/client'
import AuthProvider from '../../src/AuthContext'
import { useAuth } from '../../src/authState'

export function Probe() {
  const auth = useAuth()
  return <><output data-testid="session">{auth.loading ? 'loading' : auth.user?.id || 'anonymous'}</output>
    <output data-testid="error">{auth.error}</output>
    <output data-testid="configured">{String(auth.configured)}</output>
    <button onClick={() => void auth.refresh()}>Refresh session</button>
    <button onClick={() => void auth.logout()}>Logout</button>
    <button onClick={() => void auth.requireAccess('practice')}>Protected action</button></>
}
createRoot(document.getElementById('root')!).render(<AuthProvider><Probe/></AuthProvider>)
