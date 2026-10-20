import BadgeCelebration from './BadgeCelebration'
import CourseEnrollmentProvider from './CourseEnrollmentProvider'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import AdminEntry from './AdminEntry'
import AuthProvider from './AuthContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider><BadgeCelebration/><CourseEnrollmentProvider>{/^\/admin\/?$/.test(window.location.pathname) ? <AdminEntry /> : <App />}</CourseEnrollmentProvider></AuthProvider>
  </StrictMode>,
)
