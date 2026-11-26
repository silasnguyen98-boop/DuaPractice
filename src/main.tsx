import WorldChat from './WorldChat'
import CourseEnrollmentProvider from './CourseEnrollmentProvider'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import AdminEntry from './AdminEntry'
import DailyUserDashboard from './DailyUserDashboard'
import AuthProvider from './AuthContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider><WorldChat/><CourseEnrollmentProvider>{/^\/admin\/?$/.test(window.location.pathname) ? <AdminEntry /> : /^\/dashboard\/?$/.test(window.location.pathname) ? <DailyUserDashboard /> : <App />}</CourseEnrollmentProvider></AuthProvider>
  </StrictMode>,
)
