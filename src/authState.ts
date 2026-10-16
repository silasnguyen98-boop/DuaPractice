import { createContext, useContext } from 'react'
import type { ProtectedAction } from './authPolicy'
export type UserRole = 'guest' | 'student' | 'admin'
export type User = { id: string; email: string; name: string; image: string | null; role: UserRole; hackerRankAccess?: boolean }
type AuthState = { user: User | null; loading: boolean; configured: boolean; error: string; refresh: () => Promise<void>; requireAccess: (action: ProtectedAction) => Promise<boolean>; requestLogin: (action?: ProtectedAction) => void; logout: () => Promise<void> }
export const AuthContext = createContext<AuthState | null>(null)
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('AuthProvider is required')
  return context
}
